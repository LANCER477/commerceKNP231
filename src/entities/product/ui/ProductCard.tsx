import './ProductCard.css';
import type { ProductType } from "../model/ProductType";
import type CartType from '../../cart/model/CartType';
import Label from '../../../features/label/Label';
import LabelTypes from '../../../features/label/types/LabelTypes';
import SiteButton from '../../../features/buttons/SiteButton';
import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AppContext } from '../../../features/app_context/AppContext';
import ButtonTypes from '../../../features/buttons/types/ButtonTypes';
import { resolveImageUrl, getSmartFallbackImage } from '../../../shared/utils/imageUtils';
import CartDao from '../../cart/api/CartDao';

export default function ProductCard({ product }: { product: ProductType }) {
    const { cart, setCart, showToast } = useContext(AppContext);
    const navigate = useNavigate();

    const buyClick = () => {
        const currentItems = Array.isArray(cart?.cartItems) ? [...cart.cartItems] : [];
        const existingIdx = currentItems.findIndex(i =>
            (i.product?.id ?? i.productId) === product.id
        );

        if (existingIdx >= 0) {
            const existing = currentItems[existingIdx];
            const newQty = (existing.quantity || 1) + 1;
            currentItems[existingIdx] = {
                ...existing,
                quantity: newQty,
                price: newQty * (product.price || 0)
            };
        } else {
            currentItems.push({
                productId: product.id,
                product: product,
                quantity: 1,
                price: product.price || 0
            });
        }

        const newTotal = currentItems.reduce((sum, item) => sum + (item.price || 0), 0);
        const newCart: CartType = {
            ...cart,
            cartItems: currentItems,
            price: newTotal
        };

        setCart(newCart);
        CartDao.save(newCart);
        showToast({ message: "Додано до кошику: " + product.title });
    };

    const isInCart = Boolean(
        (cart?.cartItems ?? []).find(ci => (ci.product?.id ?? ci.productId) === product.id)
    );

    return (
        <div className="product-card">
            <Link to={"/product/" + (product.slug ?? product.id)}>
                {product.discount && product.discount > 0 && (
                    <div className='product-card-discount'>
                        <Label type={LabelTypes.Violet} title={product.discount + " ₴"} />
                    </div>
                )}

                <div className='product-card-imgs'>
                    <img
                        src={resolveImageUrl(product.imageUrl, product.title)}
                        alt={product.title}
                        loading="lazy"
                        onError={(e) => {
                            e.currentTarget.src = getSmartFallbackImage(product.title);
                        }}
                    />
                </div>

                <div className='product-card-rating' title={`Середня оцінка: ${product.rating}`}>
                    {Array.from({ length: Math.round(product.rating ?? 1) },
                        (_, i) => <span key={i}>★</span>)}
                    {Array.from({ length: Math.round(5 - (product.rating ?? 1)) },
                        (_, i) => <span key={Math.round(product.rating ?? 1) + i}>☆</span>)}
                </div>

                <p className='two-line-ellipsis'>{product.title}</p>
            </Link>

            <div className='product-card-footer'>
                {isInCart ? (
                    <SiteButton action={() => navigate("/cart?checkout=true")}>
                        <i className="bi bi-cart-check"></i>&thinsp;
                        <span>Оформити</span>
                    </SiteButton>
                ) : (product.stock ?? 1) === 0 ? (
                    <SiteButton buttonType={ButtonTypes.White}>
                        <span>Нема</span>
                    </SiteButton>
                ) : (
                    <SiteButton action={buyClick}>
                        <i className="bi bi-cart"></i>&thinsp;
                        <span>Купити</span>
                    </SiteButton>
                )}
                <span>{(product.price || 0).toLocaleString("uk-UA")} грн</span>
            </div>
        </div>
    );
}
