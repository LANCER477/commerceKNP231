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

    const itemId = product.id || cartItem.productId || cartItem.id;
    const quantity = cartItem.quantity || 1;
    const unitPrice = product.price || (cartItem.price ? cartItem.price / quantity : 0);
    const totalPrice = typeof cartItem.price === 'number' && cartItem.price > 0
        ? cartItem.price
        : unitPrice * quantity;

    const formattedTotalPrice = totalPrice.toLocaleString("uk-UA").replace(/\u00a0/g, " ");

    const incClick = () => {
        if (product.stock && product.stock <= quantity) {
            return;
        }
        const items = [...(cart.cartItems || [])];
        const item = items.find(ci => (ci.product?.id ?? ci.productId) === itemId);
        if (item) {
            item.quantity = (item.quantity || 1) + 1;
            item.price = item.quantity * unitPrice;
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
        const item = items.find(ci => (ci.product?.id ?? ci.productId) === itemId);
        if (item) {
            item.quantity = (item.quantity || 1) - 1;
            item.price = item.quantity * unitPrice;
            const newCart = { ...cart, cartItems: items };
            CartDao.calcPrices(newCart);
            setCart(newCart);
            CartDao.save(newCart);
        }
    };

    const removeClick = () => {
        showModal({
            title: "Незворотня дія",
            message: `Після видалення відновити позицію "${product.title}" можна лише з прайсу. Підтверджуєте видалення?`,
            buttons: [
                {
                    title: "Так", callback: () => {
                        const remaining = (cart.cartItems || []).filter(ci =>
                            (ci.product?.id ?? ci.productId) !== itemId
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

    const imgSrc = resolveImageUrl(cartItem.productVersion?.imageUrl || product.imageUrl, product.title);

    return (
        <div className="cart-active-item-card">
            <div className="cart-item-img-col">
                <img
                    src={imgSrc}
                    alt={product.title}
                    onError={(e) => {
                        e.currentTarget.src = getSmartFallbackImage(product.title);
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
                    <span className="cart-item-addon-tag">{cartItem.productVersion.titleAddon}</span>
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
