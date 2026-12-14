import { useContext, useEffect, useState } from "react";
import { AppContext } from "../../../features/app_context/AppContext";
import SiteButton from "../../../features/buttons/SiteButton";
import ButtonTypes from "../../../features/buttons/types/ButtonTypes";
import type CartType from "../../../entities/cart/model/CartType";
import CartDao, { RestApiError } from "../../../entities/cart/api/CartDao";
import { Link } from "react-router-dom";
import BaseDao from "../../../entities/config/BaseDao";
import "./Profile.css";

export default function Profile() {
    const { user, setUser, showToast } = useContext(AppContext);
    const [history, setHistory] = useState<Array<CartType>>([]);
    const [historyError, setHistoryError] = useState<string | null>(null);

    useEffect(() => {
        if (!user) {
            setHistory([]);
            setHistoryError(null);
        }
        else {
            setHistoryError(null);
            CartDao.loadHistory()
                .then(setHistory)
                .catch(err => {
                    const msg = err instanceof RestApiError
                        ? err.getUserMessage()
                        : "Помилка завантаження історії замовлень";
                    setHistoryError(msg);
                    showToast({ message: msg, timeout: 4000 });
                });
        }
    }, [user]);

    const exitAuth = () => {
        window.localStorage.removeItem("user-231");
        setUser(null);
    };

    const testAuth = (mode: "valid" | "none" | "malformed" | "invalid") => {
        let token: string | null = "";

        switch (mode) {
            case "valid":
                token = user?.token ?? null;
                break;
            case "none":
                token = null;
                break;
            case "malformed":
                token = user?.token?.substring(0, 10) ?? "broken";
                break;
            case "invalid":
                token = (user?.token ?? "") + "modified";
                break;
        }

        const headers: HeadersInit = {};
        if (token) {
            headers['Authorization'] = 'Bearer ' + token;
        }

        BaseDao.request("api://product/123", {
            headers: headers
        })
            .then(async r => {
                if (r.ok) {
                    const data = await r.json();
                    showToast({ message: "Успіх: дані отримано!" });
                    console.log(data);
                } else {
                    let errorMsg = `Помилка: ${r.status} ${r.statusText}`;
                    try {
                        const errorData = await r.json();
                        if (errorData.message) errorMsg += ` - ${errorData.message}`;
                    } catch {
                    }
                    showToast({ message: errorMsg, timeout: 5000 });
                }
            })
            .catch(err => {
                showToast({ message: "Помилка мережі: " + err.message });
            });
    };

    return <>
        <h1 className="display-4 text-center">Кабінет користувача</h1>
        <div className="row">
            <div className="col col-6 offset-1 border text-center p-3">
                <div className="row">
                    <div className="col col-4 offset-4">
                        <img src={user?.imageUrl} alt={user?.login} className="w-100 rounded-circle" />
                    </div>
                </div>
                <h2 className="display-5">{user?.name}</h2>
                <div className="row text-start mt-3">
                    <div className="col col-3 offset-2">Ім'я</div>
                    <div className="col col-5">{user?.name}</div>
                    <div className="col col-1"><i className="bi bi-pencil"></i></div>
                </div>
                <div className="row text-start mt-3">
                    <div className="col col-3 offset-2">E-mail</div>
                    <div className="col col-5">{user?.email}</div>
                    <div className="col col-1"><i className="bi bi-pencil"></i></div>
                </div>
                <div className="row text-start mt-3">
                    <div className="col col-3 offset-2">Адреса</div>
                    <div className="col col-5">{user?.address}</div>
                    <div className="col col-1"><i className="bi bi-pencil"></i></div>
                </div>

                <div className="row mt-5">
                    <div className="col col-10 offset-1 mt-4">
                        <div className="row g-2">
                            <div className="col col-6">
                                <SiteButton
                                    text="Валідний токен"
                                    buttonType={ButtonTypes.White}
                                    action={() => testAuth("valid")} />
                            </div>
                            <div className="col col-6">
                                <SiteButton
                                    text="Без токена"
                                    buttonType={ButtonTypes.White}
                                    action={() => testAuth("none")} />
                            </div>
                            <div className="col col-6">
                                <SiteButton
                                    text="Обрізаний токен"
                                    buttonType={ButtonTypes.White}
                                    action={() => testAuth("malformed")} />
                            </div>
                            <div className="col col-6">
                                <SiteButton
                                    text="Невірний токен"
                                    buttonType={ButtonTypes.White}
                                    action={() => testAuth("invalid")} />
                            </div>
                        </div>
                    </div>

                    <div className="col col-4 offset-4 mt-4">
                        <div className="row">
                            <SiteButton
                                text="Вихід"
                                buttonType={ButtonTypes.Red}
                                action={exitAuth} />
                        </div>
                    </div>
                </div>

            </div>

            <div className="col col-4 offset-1 order-history-col">
                <h2 className="display-6 mb-3">
                    <i className="bi bi-clock-history me-2 text-info"></i>Історія замовлень
                </h2>
                {historyError && (
                    <div className="alert alert-danger py-2 px-3 small" role="alert">
                        {historyError}
                    </div>
                )}
                {history.length === 0 ? (
                    <p className="text-muted">Немає збережених замовлень</p>
                ) : (
                    <div className="profile-orders-list">
                        {history.map((cart, i) => {
                            const cnt = cart.cartItems ? cart.cartItems.reduce((n, item) => n + item.quantity, 0) : 0;
                            const formattedPrice = (cart.price || 0).toLocaleString("uk-UA").replace(/\u00a0/g, " ");
                            const dateRaw = cart.orderDt || cart.createDt;
                            const dateStr = dateRaw ? new Date(dateRaw).pretty() : "Замовлення";
                            return (
                                <Link to={"/cart/" + cart.id} key={cart.id ?? i} className="profile-order-card text-decoration-none">
                                    <div className="profile-order-card-header">
                                        <span className="profile-order-date">
                                            <i className="bi bi-calendar3 me-1"></i>{dateStr}
                                        </span>
                                        <span className="profile-order-badge">
                                            {cnt} {cnt === 1 ? "товар" : cnt < 5 ? "товари" : "товарів"}
                                        </span>
                                    </div>
                                    <div className="profile-order-items-preview">
                                        {cart.cartItems && cart.cartItems.slice(0, 3).map((ci, itemIndex) => (
                                            <span key={itemIndex} className="profile-order-item-title">
                                                • {ci.product?.title || "Товар"}{ci.productVersion?.titleAddon ? ` (${ci.productVersion.titleAddon})` : ""}
                                            </span>
                                        ))}
                                        {cart.cartItems && cart.cartItems.length > 3 && (
                                            <span className="profile-order-item-more">ще +{cart.cartItems.length - 3}...</span>
                                        )}
                                    </div>
                                    <div className="profile-order-card-footer">
                                        <span className="profile-order-price-label">Сума:</span>
                                        <span className="profile-order-price">{formattedPrice} грн</span>
                                        <span className="profile-order-arrow">Детальніше →</span>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    </>;
}
