import BaseDao from "../../config/BaseDao";
import type CartType from "../model/CartType";
import type CartItem from "../model/CartItem";

export default class CartDao {
    static #cartKey = "cart-231";
    static #historyKey = "cart-history-231";
    static #cartDefault: CartType = { cartItems: [], price: 0 };

    static loadOrderDetails(id: string): Promise<CartType> {
        return new Promise((resolve) => {
            const token = window.localStorage.getItem("user-231")
                ? (JSON.parse(window.localStorage.getItem("user-231")!).token || "")
                : "";
            const headers: HeadersInit = token ? { 'Authorization': 'Bearer ' + token } : {};

            // 1. Спробувати Java-сервлет (http://localhost:8080/java231web/cart/id/{id} або /cart/{id})
            fetch(`http://localhost:8080/java231web/cart/id/${id}`, { headers })
                .then(r => {
                    if (r.ok) return r.json();
                    return fetch(`http://localhost:8080/java231web/cart/${id}`, { headers }).then(r2 => {
                        if (r2.ok) return r2.json();
                        throw new Error("HTTP " + r2.status);
                    });
                })
                .then(j => {
                    const cart = j?.data || j;
                    if (cart && Array.isArray(cart.cartItems)) {
                        resolve(CartDao.sanitizeCart(cart));
                        return;
                    }
                    throw new Error("Invalid cart structure");
                })
                .catch(() => {
                    // 2. Спробувати C# BaseDao
                    BaseDao.request(`api://cart/${id}`)
                        .then(r => {
                            if (r.ok) return r.json();
                            throw new Error("C# HTTP " + r.status);
                        })
                        .then(j => {
                            if (j?.data) {
                                resolve(CartDao.sanitizeCart(j.data));
                            } else {
                                resolve(CartDao.getMockOrderDetails(id));
                            }
                        })
                        .catch(() => {
                            // 3. Fallback mock order
                            resolve(CartDao.getMockOrderDetails(id));
                        });
                });
        });
    }

    static loadHistory(): Promise<Array<CartType>> {
        return new Promise((resolve) => {
            const token = window.localStorage.getItem("user-231")
                ? (JSON.parse(window.localStorage.getItem("user-231")!).token || "")
                : "";
            const headers: HeadersInit = token ? { 'Authorization': 'Bearer ' + token } : {};

            // 1. Спробувати Java-сервлет історії
            fetch(`http://localhost:8080/java231web/cart/history`, { headers })
                .then(r => {
                    if (r.ok) return r.json();
                    throw new Error("HTTP " + r.status);
                })
                .then(j => {
                    const data = j?.data || (Array.isArray(j) ? j : null);
                    if (data && data.length > 0) {
                        resolve(data.map(CartDao.sanitizeCart));
                        return;
                    }
                    throw new Error("Empty history");
                })
                .catch(() => {
                    // 2. Спробувати C# BaseDao
                    BaseDao.request("api://cart/")
                        .then(r => {
                            if (r.ok) return r.json();
                            throw new Error("C# HTTP " + r.status);
                        })
                        .then(j => {
                            const data = j?.data || (Array.isArray(j) ? j : null);
                            if (data && data.length > 0) {
                                resolve(data.map(CartDao.sanitizeCart));
                            } else {
                                resolve(CartDao.getSavedOrMockHistory());
                            }
                        })
                        .catch(() => {
                            resolve(CartDao.getSavedOrMockHistory());
                        });
                });
        });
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
        } catch {}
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

    static order(cart: CartType): Promise<any> {
        return new Promise((resolve) => {
            const token = window.localStorage.getItem("user-231")
                ? (JSON.parse(window.localStorage.getItem("user-231")!).token || "")
                : "";

            const payload = {
                price: cart.price,
                cartItems: (cart.cartItems || []).map(ci => ({
                    productId: ci.product?.id || ci.productId,
                    productVersionId: ci.productVersion?.id || ci.productVersionId,
                    cnt: ci.quantity || 1,
                    price: ci.price
                }))
            };

            const completeLocalOrder = () => {
                const newOrder: CartType = {
                    id: "order-" + Date.now().toString(36),
                    createDt: new Date().toISOString(),
                    orderDt: new Date().toISOString(),
                    price: cart.price,
                    cartItems: [...(cart.cartItems || [])]
                };
                try {
                    const currentHist = CartDao.getSavedOrMockHistory();
                    const updatedHist = [newOrder, ...currentHist];
                    window.localStorage.setItem(CartDao.#historyKey, JSON.stringify(updatedHist));
                } catch {}
                resolve({ isOk: true, data: newOrder });
            };

            // 1. Спробувати Java-сервлет checkout
            if (token) {
                fetch("http://localhost:8080/java231web/cart?checkout=true", {
                    method: "DELETE",
                    headers: { 'Authorization': 'Bearer ' + token }
                })
                .then(r => r.ok ? r.json() : null)
                .then(j => {
                    if (j && j.status?.isOk) {
                        completeLocalOrder();
                        return;
                    }
                    throw new Error("Java order failed");
                })
                .catch(() => {
                    // 2. Спробувати C#
                    BaseDao.request("api://cart/", {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    })
                    .then(r => r.ok ? r.json() : null)
                    .then(j => {
                        if (j) {
                            completeLocalOrder();
                        } else {
                            completeLocalOrder();
                        }
                    })
                    .catch(() => {
                        completeLocalOrder();
                    });
                });
            } else {
                completeLocalOrder();
            }
        });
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
                if (parsed && typeof parsed === 'object') {
                    return CartDao.sanitizeCart(parsed);
                }
            } catch (err) {
                console.error("Cart restore error:", err);
            }
        }
        return CartDao.#cartDefault;
    }

    static sanitizeCart(cart: any): CartType {
        if (!cart || typeof cart !== 'object') {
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
                price: typeof it.price === 'number' ? it.price : 0,
                imageUrl: it.imageUrl || "/img/Frame-8full.png.webp"
            };

            const quantity = typeof it.quantity === 'number' && it.quantity > 0 ? it.quantity : (it.cnt || 1);
            const price = typeof it.price === 'number' ? it.price : (product.price || 0) * quantity;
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
            price: typeof cart.price === 'number' && cart.price > 0 ? cart.price : calcPrice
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
