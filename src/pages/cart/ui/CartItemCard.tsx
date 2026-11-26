import { useContext } from "react";
import type CartItem from "../../../entities/cart/model/CartItem";
import './CartItemCard.css';
import { AppContext } from "../../../features/app_context/AppContext";
import CartDao from "../../../entities/cart/api/CartDao";
import ButtonTypes from "../../../features/buttons/types/ButtonTypes";
import { resolveImageUrl, getSmartFallbackImage } from "../../../shared/utils/imageUtils";

export default function CartItemCard({ cartItem }: { cartItem: CartItem }) {
    const { cart, setCart, showModal } = useContext(AppContext);

    const product = cartItem.product || cartItem.productVersion?.product || {
        id: cartItem.productId || "unknown",
        title: "Товар",
        price: cartItem.price || 0,
        imageUrl: "/img/Frame-8full.png.webp"
    };

    const itemProductId = product.id || cartItem.productId || cartItem.id || "unknown";
    const itemVersionId = cartItem.productVersion?.id ?? cartItem.productVersionId ?? null;
    const quantity = cartItem.quantity || 1;
    const unitPrice = cartItem.productVersion?.price || product.price || (cartItem.price ? cartItem.price / quantity : 0);
    const totalPrice = typeof cartItem.price === 'number' && cartItem.price > 0
        ? cartItem.price
        : unitPrice * quantity;

    const formattedTotalPrice = totalPrice.toLocaleString("uk-UA").replace(/\u00a0/g, " ");
    const maxStock = cartItem.productVersion?.stock ?? product.stock;

    const incClick = () => {
        if (maxStock && maxStock <= quantity) {
            return;
        }
        const items = [...(cart.cartItems || [])];
        const idx = items.findIndex(ci => CartDao.matchesItem(ci, itemProductId, itemVersionId));
        if (idx >= 0) {
            const nextQty = (items[idx].quantity || 1) + 1;
            items[idx] = {
                ...items[idx],
                quantity: nextQty,
                price: nextQty * unitPrice
            };
            const newCart = { ...cart, cartItems: items };
            CartDao.calcPrices(newCart);
            setCart(newCart);
            CartDao.save(newCart);
        }
    };

    const decClick = () => {
        if (quantity <= 1) {
            return;
        }
        const items = [...(cart.cartItems || [])];
        const idx = items.findIndex(ci => CartDao.matchesItem(ci, itemProductId, itemVersionId));
        if (idx >= 0) {
            const nextQty = (items[idx].quantity || 1) - 1;
            items[idx] = {
                ...items[idx],
                quantity: nextQty,
                price: nextQty * unitPrice
            };
            const newCart = { ...cart, cartItems: items };
            CartDao.calcPrices(newCart);
            setCart(newCart);
            CartDao.save(newCart);
        }
    };

    const removeClick = () => {
        const versionLabel = cartItem.productVersion?.titleAddon ? ` (${cartItem.productVersion.titleAddon})` : "";
        showModal({
            title: "Незворотня дія",
            message: `Після видалення відновити позицію "${product.title}${versionLabel}" можна лише з прайсу. Підтверджуєте видалення?`,
            buttons: [
                {
                    title: "Так", callback: () => {
                        const remaining = (cart.cartItems || []).filter(ci =>
                            !CartDao.matchesItem(ci, itemProductId, itemVersionId)
                        );
                        const newCart = {
                            ...cart,
                            cartItems: remaining,
                            price: remaining.reduce((s, ci) => s + (ci.price || 0), 0)
                        };
                        setCart(newCart);
                        CartDao.save(newCart);
                    }
                },
                { title: "Ні", type: ButtonTypes.White },
            ]
        });
    };

    const imgSrc = resolveImageUrl(cartItem.productVersion?.imageUrl || product.imageUrl, product.title, cartItem.productVersion?.titleAddon);

    return (
        <div className="cart-active-item-card">
            <div className="cart-item-img-col">
                <img
                    src={imgSrc}
                    alt={product.title}
                    onError={(e) => {
                        e.currentTarget.src = getSmartFallbackImage(product.title, cartItem.productVersion?.titleAddon);
                    }}
                    className="cart-item-img"
                />
                <div className="cart-qty-controls">
                    <button className="cart-qty-btn" onClick={decClick} aria-label="Зменшити">-</button>
                    <span className="cart-qty-val">{quantity}</span>
                    <button className="cart-qty-btn" onClick={incClick} aria-label="Збільшити">+</button>
                </div>
            </div>

            <div className="cart-item-info-col">
                <h3 className="cart-item-title">{product.title}</h3>
                {cartItem.productVersion?.titleAddon && (
                    <span className="cart-item-addon-tag">
                        {cartItem.productVersion.colorHex && (
                            <span
                                style={{
                                    display: "inline-block",
                                    width: 10,
                                    height: 10,
                                    borderRadius: "50%",
                                    backgroundColor: cartItem.productVersion.colorHex,
                                    border: "1px solid rgba(255,255,255,0.4)",
                                    marginRight: 6,
                                    verticalAlign: "middle"
                                }}
                            />
                        )}
                        {cartItem.productVersion.titleAddon}
                    </span>
                )}
                <div className="cart-item-warranty">Гарантія 1 рік від {Math.round(totalPrice * 0.1).toLocaleString("uk-UA")} грн</div>
                <div className="cart-item-warranty">Гарантія 2 роки від {Math.round(totalPrice * 0.15).toLocaleString("uk-UA")} грн</div>
            </div>

            <div className="cart-item-price-col">
                <div className="cart-item-total-price">{formattedTotalPrice} грн</div>
                {product.discount && product.discount > 0 && (
                    <div className="cart-item-old-price">
                        {((unitPrice + product.discount) * quantity).toLocaleString("uk-UA")} грн
                    </div>
                )}
                <div className="cart-item-unit-note">
                    {unitPrice.toLocaleString("uk-UA")} грн / шт.
                </div>
            </div>

            <div className="cart-item-delete-col">
                <button className="cart-item-del-btn" title="Видалити з кошика" onClick={removeClick}>
                    <i className="bi bi-trash3"></i>
                </button>
            </div>
        </div>
    );
}
