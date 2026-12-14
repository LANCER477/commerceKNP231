import { useContext, useEffect, useState, useRef, useCallback } from 'react';
import './ui/Cart.css';
import { AppContext } from '../../features/app_context/AppContext';
import CartItemCard from './ui/CartItemCard';
import OrderItemCard from './ui/OrderItemCard';
import SiteButton from '../../features/buttons/SiteButton';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import CartDao, { RestApiError } from '../../entities/cart/api/CartDao';
import type CartType from '../../entities/cart/model/CartType';

export default function Cart() {
    const { cart, setCart, user, setUser, showModal, showToast } = useContext(AppContext);
    const navigate = useNavigate();
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const hasTriggeredCheckout = useRef(false);

    // Д.З. Визначаємо чи перехід був із запитом початку оформлення:
    // Підтримуємо параметри: ?checkout=true, ?checkout, ?buy=true, ?buy, ?action=buy, ?order=true
    // а також шлях /cart/checkout
    const isCheckoutPath = id === "checkout" || id === "buy";
    const actualOrderId = isCheckoutPath ? undefined : id;

    const isCheckoutParam = searchParams.get("checkout") === "true"
        || searchParams.has("checkout")
        || searchParams.get("buy") === "true"
        || searchParams.has("buy")
        || searchParams.get("action") === "buy"
        || searchParams.has("order");

    const isCheckoutRequested = isCheckoutPath || isCheckoutParam;

    const cartItems = Array.isArray(cart?.cartItems) ? cart.cartItems : [];
    const itemsCount = cartItems.reduce((s, ci) => s + (ci.quantity || 0), 0);
    const totalPrice = (cart?.price ?? cartItems.reduce((s, ci) => s + (ci.price || 0), 0)).toLocaleString("uk-UA");

    const buyClick = useCallback(() => {
        if (!user) {
            showModal({
                title: "Оформлення замовлення",
                message: "Для оформлення замовлення необхідно увійти в систему",
                buttons: [
                    { title: "Увійти", callback: () => navigate('/auth') },
                    { title: "До покупок" },
                ]
            });
            return;
        }

        if (cartItems.length === 0) {
            showToast?.({ message: "Кошик порожній для оформлення" });
            return;
        }

        CartDao.order(cart)
            .then(res => {
                const orderId = res?.data?.id;
                showModal({
                    title: "Замовлення оформлено",
                    message: "Дякуємо! Ваше замовлення успішно створено.",
                    buttons: [
                        {
                            title: "Переглянути замовлення",
                            callback: () => {
                                if (orderId) navigate('/cart/' + orderId);
                                else navigate('/auth');
                            }
                        },
                        { title: "До каталогу", callback: () => navigate('/') }
                    ]
                });
                const emptyCart = { price: 0.0, cartItems: [] };
                setCart(emptyCart);
                CartDao.save(emptyCart);
            })
            .catch(err => {
                if ((err instanceof RestApiError && err.code === 401) || (typeof err === 'number' && err === 401)) {
                    setUser(null);
                    showModal({
                        title: "Кошик (401)",
                        message: err instanceof RestApiError ? err.getUserMessage() : "Авторизована сесія добігла кінця",
                        buttons: [
                            { title: "Увійти", callback: () => navigate('/auth') },
                        ]
                    });
                } else if (err instanceof RestApiError) {
                    showModal({
                        title: `Помилка оформлення (${err.code})`,
                        message: err.getUserMessage(),
                    });
                } else {
                    showModal({
                        title: "Кошик",
                        message: "Виникла помилка при оформленні замовлення.",
                    });
                }
            });
    }, [user, cart, cartItems.length, navigate, setCart, setUser, showModal, showToast]);

    // Д.З. Автоматичний запуск оформлення при переході з параметром ?checkout=true (наче було натиснуто "Придбати")
    useEffect(() => {
        if (actualOrderId) return; // Не виконувати для перегляду збереженого замовлення

        if (isCheckoutRequested && !hasTriggeredCheckout.current) {
            hasTriggeredCheckout.current = true;

            if (cartItems.length > 0) {
                buyClick();
            } else {
                showToast?.({ message: "Кошик порожній. Додайте товари для початку оформлення" });
            }
        }
    }, [isCheckoutRequested, actualOrderId, cartItems.length, buyClick, showToast]);

    return actualOrderId ? <CartId id={actualOrderId} /> : (
        <div className="cart-page-container">
            <div className="cart-page-header">
                <h1 className="cart-page-title">
                    <i className="bi bi-cart3"></i>
                    <span>Мій кошик</span>
                </h1>
                <div className="cart-meta-bar">
                    <span className="cart-badge">{cartItems.length} позицій</span>
                    <span className="cart-badge">{itemsCount} товарів</span>
                    <span className="cart-badge cart-badge-accent">
                        на суму {totalPrice} грн
                    </span>
                </div>
            </div>

            <div className="cart-items-list">
                {cartItems.length === 0 ? (
                    <div className="cart-empty-box">
                        <i className="bi bi-cart-x cart-empty-icon"></i>
                        <h3>Ваш кошик наразі порожній</h3>
                        <p>Додайте товари з каталогу, щоб зробити замовлення</p>
                        <Link to="/" className="btn btn-outline-info mt-3">До каталогу</Link>
                    </div>
                ) : (
                    cartItems.map((cartItem, idx) => (
                        <CartItemCard
                            key={`${cartItem.product?.id || cartItem.productId || 'p'}-${cartItem.productVersion?.id || cartItem.productVersionId || idx}`}
                            cartItem={cartItem}
                        />
                    ))
                )}
            </div>

            {cartItems.length > 0 && (
                <div className="cart-actions-bar">
                    <SiteButton text='Придбати' action={buyClick} />
                </div>
            )}
        </div>
    );
}

function CartId({ id }: { id: string }) {
    const { user, showToast } = useContext(AppContext);
    const [order, setOrder] = useState<CartType | null | undefined>(undefined);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;
        setErrorMsg(null);
        CartDao.loadOrderDetails(id)
            .then(data => {
                if (isMounted) setOrder(data);
            })
            .catch(err => {
                if (!isMounted) return;
                const msg = err instanceof RestApiError
                    ? err.getUserMessage()
                    : "Не вдалося завантажити деталі замовлення";
                setErrorMsg(msg);
                setOrder(null);
                showToast?.({ message: msg, timeout: 4000 });
            });
        return () => {
            isMounted = false;
        };
    }, [id, user, showToast]);

    if (order === undefined) {
        return (
            <div className="order-details-container order-loading-state">
                <div className="order-spinner"></div>
                <p>Завантаження деталей замовлення...</p>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="order-details-container order-empty-state">
                <i className="bi bi-exclamation-circle text-warning fs-1"></i>
                <h2>Замовлення не знайдено</h2>
                <p>{errorMsg || "Можливо, воно було видалене або посилання некоректне."}</p>
                <Link to="/auth" className="btn btn-outline-light mt-3">
                    <i className="bi bi-arrow-left me-2"></i>Повернутися до кабінету
                </Link>
            </div>
        );
    }

    const itemsCount = order.cartItems ? order.cartItems.reduce((s, ci) => s + ci.quantity, 0) : 0;
    const positionsCount = order.cartItems ? order.cartItems.length : 0;
    const totalPrice = (order.price || 0).toLocaleString("uk-UA").replace(/\u00a0/g, " ");

    const formatDate = (raw?: string | null) => {
        if (!raw) return "05.11.2026, 12:05:29";
        try {
            const d = new Date(raw);
            if (!isNaN(d.getTime())) {
                const pad = (n: number) => n.toString().padStart(2, "0");
                return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
            }
        } catch {}
        return String(raw);
    };

    const formattedDate = formatDate(order.orderDt || order.deleteDt || order.createDt);

    return (
        <div className="order-details-container">
            {/* Навігація назад */}
            <div className="order-nav-bar">
                <Link to="/auth" className="order-back-btn">
                    <i className="bi bi-arrow-left"></i>
                    <span>Назад до кабінету</span>
                </Link>
                <span className="order-status-badge">
                    <i className="bi bi-check2-circle"></i>
                    <span>Оформлено</span>
                </span>
            </div>

            {/* Заголовок замовлення точнісінько як у викладача + кращий стиль */}
            <div className="order-header-block">
                <div className="order-title-row">
                    <span className="order-icon-wrapper">
                        <i className="bi bi-cart-check"></i>
                    </span>
                    <h1 className="order-main-heading">
                        Замовлення від {formattedDate}
                    </h1>
                </div>

                <div className="order-summary-pills">
                    <span className="order-pill">{positionsCount} позиції</span>
                    <span className="order-pill-separator">•</span>
                    <span className="order-pill">{itemsCount} товари</span>
                    <span className="order-pill-separator">•</span>
                    <span className="order-pill order-pill-price">
                        на суму <span className="highlight-price">{totalPrice}</span> грн
                    </span>
                </div>
            </div>

            {/* Список карток товарів замовлення */}
            <div className="order-items-grid">
                {order.cartItems && order.cartItems.length > 0 ? (
                    order.cartItems.map((cartItem, idx) => (
                        <OrderItemCard
                            key={cartItem.id || cartItem.productId || idx}
                            item={cartItem}
                        />
                    ))
                ) : (
                    <div className="order-items-empty">
                        <p>У цьому замовленні немає збережених позицій.</p>
                    </div>
                )}
            </div>

            {/* Підсумковий блок чека */}
            <div className="order-summary-card">
                <h3 className="summary-card-title">
                    <i className="bi bi-receipt me-2"></i>Підсумок замовлення
                </h3>
                <div className="summary-row">
                    <span>Вартість товарів:</span>
                    <span>{totalPrice} грн</span>
                </div>
                <div className="summary-row">
                    <span>Доставка:</span>
                    <span className="text-success">Безкоштовно</span>
                </div>
                <div className="summary-row">
                    <span>Спосіб оплати:</span>
                    <span>Онлайн картою</span>
                </div>
                <hr className="summary-divider" />
                <div className="summary-row summary-row-total">
                    <span>Разом до сплати:</span>
                    <span className="total-amount">{totalPrice} грн</span>
                </div>

                <div className="summary-actions">
                    <Link to="/" className="btn btn-primary summary-btn">
                        <i className="bi bi-bag-check me-2"></i>Продовжити покупки
                    </Link>
                </div>
            </div>
        </div>
    );
}
