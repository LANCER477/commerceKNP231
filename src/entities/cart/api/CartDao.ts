import BaseDao from "../../config/BaseDao";
import GlobalState from "../../../features/global_state/GlobalState";
import type CartType from "../model/CartType";
import type CartItem from "../model/CartItem";

export interface RestStatusType {
    isOk: boolean;
    code: number;
    message: string;
}

export interface RestResponseType<T = unknown> {
    status?: RestStatusType;
    meta?: {
        serviceName?: string;
        dataType?: string;
        serverTime?: number;
        cacheTime?: number;
        manipulations?: string[];
        links?: Record<string, string>;
        parameters?: Record<string, unknown> | null;
        pagination?: unknown;
    };
    data?: T;
}

export class RestApiError extends Error {
    code: number;
    statusMessage: string;
    detail?: string;
    restResponse?: RestResponseType;

    constructor(code: number, statusMessage: string, detail?: string, restResponse?: RestResponseType) {
        const fullMessage = detail ? `${statusMessage}: ${detail}` : statusMessage;
        super(fullMessage);
        this.name = "RestApiError";
        this.code = code;
        this.statusMessage = statusMessage;
        this.detail = detail;
        this.restResponse = restResponse;
    }

    getUserMessage(): string {
        return this.detail
            ? `[${this.code}] ${this.statusMessage} — ${this.detail}`
            : `[${this.code}] ${this.statusMessage}`;
    }
}

export default class CartDao {
    static #cartKey = "cart-231";
    static #historyKey = "cart-history-231";
    static #cartDefault: CartType = { cartItems: [], price: 0 };
    static #apiBaseUrl = "http://localhost:8080/java231web/cart";

    static #getAuthToken(): string | null {
        if (GlobalState.token) {
            return GlobalState.token;
        }
        try {
            const raw = window.localStorage.getItem("user-231");
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed?.token) return parsed.token;
            }
        } catch {
            // ignore storage parse error
        }
        return null;
    }

    /**
     * Єдиний приватний метод обміну даними CartDao з бекендом.
     * Парсить RestResponse та перетворює помилки статусу у RestApiError.
     */
    static async #requestApi<T>(endpoint: string = "", init?: RequestInit): Promise<T> {
        const url = endpoint.startsWith("http://") || endpoint.startsWith("https://")
            ? endpoint
            : `${CartDao.#apiBaseUrl}${endpoint}`;

        const headers = new Headers(init?.headers);
        const token = CartDao.#getAuthToken();
        if (token && !headers.has("authorization")) {
            headers.set("Authorization", "Bearer " + token);
        }

        const response = await BaseDao.request(url, {
            ...init,
            headers
        });

        let restResponse: RestResponseType<T> | null = null;
        try {
            restResponse = (await response.json()) as RestResponseType<T>;
        } catch {
            // відповідь не є валідним JSON
        }

        const restStatus = restResponse?.status;
        const isRestError =
            !response.ok ||
            (restStatus != null && (!restStatus.isOk || restStatus.code >= 400));

        if (isRestError) {
            const code = restStatus?.code ?? response.status;
            const statusMessage = restStatus?.message || response.statusText || "Помилка запиту";
            const detail = typeof restResponse?.data === "string" && restResponse.data.trim().length > 0
                ? restResponse.data
                : undefined;

            throw new RestApiError(code, statusMessage, detail, restResponse ?? undefined);
        }

        if (restResponse && "data" in restResponse) {
            return restResponse.data as T;
        }

        return restResponse as unknown as T;
    }

    static async loadActiveCart(): Promise<CartType> {
        const data = await CartDao.#requestApi<CartType>("");
        return CartDao.sanitizeCart(data);
    }

    static async loadOrderDetails(id: string): Promise<CartType> {
        try {
            const data = await CartDao.#requestApi<CartType>(`/id/${encodeURIComponent(id)}`);
            if (data && Array.isArray(data.cartItems)) {
                return CartDao.sanitizeCart(data);
            }
            throw new RestApiError(404, "Not Found", "Замовлення не знайдено");
        } catch (err) {
            if (err instanceof RestApiError) {
                // Якщо це локально збережене демо-замовлення (order-...) — дозволяємо перегляд із локальної історії
                const localFound = CartDao.getSavedOrMockHistory().find(h => h.id === id);
                if (localFound) {
                    return localFound;
                }
                throw err;
            }
            // Мережева помилка (бекенд вимкнений) — fallback на локальну історію
            return CartDao.getMockOrderDetails(id);
        }
    }

    static async loadHistory(): Promise<Array<CartType>> {
        try {
            const data = await CartDao.#requestApi<Array<CartType>>("/history");
            if (Array.isArray(data)) {
                return data.map(CartDao.sanitizeCart);
            }
            return [];
        } catch (err) {
            if (err instanceof RestApiError) {
                throw err;
            }
            // Мережева помилка (бекенд вимкнений) — fallback на локальну історію
            return CartDao.getSavedOrMockHistory();
        }
    }

    static async repeatOrder(id: string): Promise<CartType> {
        const data = await CartDao.#requestApi<CartType>(`/repeat/${encodeURIComponent(id)}`);
        const sanitized = CartDao.sanitizeCart(data);
        CartDao.save(sanitized);
        return sanitized;
    }

    static async addItem(productVersionId: string): Promise<unknown> {
        return CartDao.#requestApi("", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ pvid: productVersionId })
        });
    }

    static async updateItemQuantity(cartItemId: string, delta: number): Promise<unknown> {
        return CartDao.#requestApi("", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ciid: cartItemId, delta })
        });
    }

    static async removeItem(cartItemId: string): Promise<unknown> {
        return CartDao.#requestApi(`?ciid=${encodeURIComponent(cartItemId)}`, {
            method: "DELETE"
        });
    }

    static async order(cart: CartType): Promise<{ isOk: boolean; data: CartType }> {
        const saveLocalOrder = (backendCart?: CartType | null): { isOk: boolean; data: CartType } => {
            const newOrder: CartType = {
                id: backendCart?.id || ("order-" + Date.now().toString(36)),
                createDt: backendCart?.createDt || new Date().toISOString(),
                orderDt: backendCart?.orderDt || new Date().toISOString(),
                price: cart.price,
                cartItems: [...(cart.cartItems || [])]
            };
            try {
                const currentHist = CartDao.getSavedOrMockHistory();
                const updatedHist = [newOrder, ...currentHist];
                window.localStorage.setItem(CartDao.#historyKey, JSON.stringify(updatedHist));
            } catch {
                // ignore storage write error
            }
            return { isOk: true, data: newOrder };
        };

        try {
            const backendOrder = await CartDao.#requestApi<CartType>("/checkout", {
                method: "DELETE"
            });
            return saveLocalOrder(backendOrder);
        } catch (err) {
            if (err instanceof RestApiError) {
                // Прокидаємо реальні помилки RestResponse (401, 403, 404, 422, 500) у UI
                throw err;
            }
            // Мережева помилка (бекенд не запущений) — локальне збереження замовлення
            return saveLocalOrder(null);
        }
    }

    static getSavedOrMockHistory(): Array<CartType> {
        try {
            const localHist = window.localStorage.getItem(CartDao.#historyKey);
            if (localHist) {
                const parsed = JSON.parse(localHist);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    return parsed.map(CartDao.sanitizeCart);
                }
            }
        } catch {
            // ignore parse error
        }
        return CartDao.getMockHistory();
    }

    static getMockOrderDetails(id?: string): CartType {
        const history = CartDao.getSavedOrMockHistory();
        if (id) {
            const found = history.find(h => h.id === id);
            if (found) return found;
        }
        return history[0] || CartDao.getMockHistory()[0];
    }

    static getMockHistory(): Array<CartType> {
        return [
            {
                id: "a0eb18c9-d8ef-11f1-85e2-005056c00001",
                createDt: "2026-11-05T12:05:29",
                orderDt: "2026-11-05T12:05:29",
                price: 467967,
                cartItems: [
                    {
                        id: "item-apple-1",
                        quantity: 1,
                        price: 412412,
                        product: {
                            id: "f4a3c7e7-0c4c-45e6-8341-43d5ff4e87af",
                            title: "Apple",
                            slug: "apple-orange",
                            imageUrl: "/img/CosmicOrange-1397x1397.png.webp",
                            price: 412412
                        },
                        productVersion: {
                            id: "ae4a91bc-d440-46f5-95a4-e9c985de90f7",
                            titleAddon: "Cosmic Orange",
                            imageUrl: "/img/CosmicOrange-1397x1397.png.webp",
                            price: 412412
                        }
                    },
                    {
                        id: "item-headphones-2",
                        quantity: 1,
                        price: 55555,
                        product: {
                            id: "f4a3c7e7-0c4c-45e6-8341-43d5ff4e87b0",
                            title: "White headphones",
                            slug: "white-headphones",
                            imageUrl: "/img/headphonesfull.png.webp",
                            price: 55555
                        },
                        productVersion: {
                            id: "ae4a91bc-d440-46f5-95a4-e9c985de90f8",
                            titleAddon: "White Edition",
                            imageUrl: "/img/headphonesfull.png.webp",
                            price: 55555
                        }
                    }
                ]
            },
            {
                id: "a0115c6e-d0ea-11f1-85e2-005056c00001",
                createDt: "2026-11-05T11:30:22",
                orderDt: "2026-11-05T11:30:22",
                price: 4497,
                cartItems: [
                    {
                        id: "25adc3a2-0ca6-4b6d-8541-a42cbb4d47eb",
                        quantity: 2,
                        price: 1998,
                        product: {
                            id: "10fbf82c-a6c8-4a31-9bc3-6ef32be81485",
                            title: "XBox Joystick",
                            slug: "xbox-joystick",
                            imageUrl: "/img/gaming-acsfull.png.webp",
                            price: 999
                        },
                        productVersion: {
                            id: "bc68d77d-9d82-4f8d-92e1-61204366fa8b",
                            titleAddon: "Black Standard",
                            imageUrl: "/img/gaming-acsfull.png.webp",
                            price: 999
                        }
                    },
                    {
                        id: "dcbbb611-6e27-464b-99c8-f16c0366c311",
                        quantity: 1,
                        price: 2499,
                        product: {
                            id: "10fbf82c-a6c8-4a31-9bc3-6ef32be81485",
                            title: "XBox Joystick",
                            slug: "xbox-joystick",
                            imageUrl: "/img/gaming-acsfull.png.webp",
                            price: 2499
                        },
                        productVersion: {
                            id: "a6b32044-b221-4333-8bfa-627b972333f9",
                            titleAddon: "X-Ray White",
                            imageUrl: "/img/gaming-acsfull.png.webp",
                            price: 2499
                        }
                    }
                ]
            }
        ];
    }

    static save(cart: CartType) {
        try {
            window.localStorage.setItem(CartDao.#cartKey, JSON.stringify(CartDao.sanitizeCart(cart)));
        } catch (err) {
            console.error("Cart save error:", err);
        }
    }

    static restoreSaved(): CartType {
        const data = window.localStorage.getItem(CartDao.#cartKey);
        if (data) {
            try {
                const parsed = JSON.parse(data);
                if (parsed && typeof parsed === "object") {
                    return CartDao.sanitizeCart(parsed);
                }
            } catch (err) {
                console.error("Cart restore error:", err);
            }
        }
        return CartDao.#cartDefault;
    }

    static sanitizeCart(cart: any): CartType {
        if (!cart || typeof cart !== "object") {
            return { cartItems: [], price: 0 };
        }
        const rawItems = Array.isArray(cart.cartItems)
            ? cart.cartItems
            : (Array.isArray(cart.items) ? cart.items : []);

        const validItems: Array<CartItem> = [];
        let calcPrice = 0;

        for (let it of rawItems) {
            if (!it) continue;
            const product = it.product || it.productVersion?.product || {
                id: it.productId || it.id || "item-" + Math.random().toString(36).substring(2, 7),
                title: it.title || "Товар",
                price: typeof it.price === "number" ? it.price : 0,
                imageUrl: it.imageUrl || "/img/Frame-8full.png.webp"
            };

            const quantity = typeof it.quantity === "number" && it.quantity > 0 ? it.quantity : (it.cnt || 1);
            const price = typeof it.price === "number" ? it.price : (product.price || 0) * quantity;
            calcPrice += price;

            validItems.push({
                ...it,
                product: product,
                productVersion: it.productVersion || null,
                quantity: quantity,
                price: price
            });
        }

        return {
            ...cart,
            cartItems: validItems,
            price: typeof cart.price === "number" && cart.price > 0 ? cart.price : calcPrice
        };
    }

    static matchesItem(ci: CartItem, productId: string, versionId?: string | null): boolean {
        const ciProdId = ci.product?.id ?? ci.productId;
        const ciVerId = ci.productVersion?.id ?? ci.productVersionId ?? null;
        if (ciProdId !== productId) return false;
        if (versionId) {
            return ciVerId === versionId;
        }
        return !ciVerId;
    }

    static calcPrices(cart: CartType) {
        let total = 0.0;
        if (Array.isArray(cart.cartItems)) {
            for (let ci of cart.cartItems) {
                const unitPrice = ci.productVersion?.price || ci.product?.price || (ci.quantity ? ci.price / ci.quantity : 0);
                ci.price = unitPrice * (ci.quantity || 1);
                total += ci.price;
            }
        }
        cart.price = total;
    }
}
