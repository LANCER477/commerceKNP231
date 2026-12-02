import './ProductCard.css';
import type { ProductType, ProductVersionType } from "../model/ProductType";
import type CartType from '../../cart/model/CartType';
import Label from '../../../features/label/Label';
import LabelTypes from '../../../features/label/types/LabelTypes';
import SiteButton from '../../../features/buttons/SiteButton';
import { Link, useNavigate } from 'react-router-dom';
import { useContext, useState } from 'react';
import { AppContext } from '../../../features/app_context/AppContext';
import ButtonTypes from '../../../features/buttons/types/ButtonTypes';
import { resolveImageUrl, getSmartFallbackImage } from '../../../shared/utils/imageUtils';
import CartDao from '../../cart/api/CartDao';

export default function ProductCard({ product }: { product: ProductType }) {
    const { cart, setCart, showToast } = useContext(AppContext);
    const navigate = useNavigate();

    const versions = product.versions && product.versions.length > 0 ? product.versions : null;
    const versionsCount = versions ? versions.length : 1;
    const hasMultipleVersions = versionsCount > 1;
    const [selectedVersion, setSelectedVersion] = useState<ProductVersionType | null>(
        versions ? versions[0] : null
    );

    const activeVersion = selectedVersion || (versions ? versions[0] : null);
    const activePrice = activeVersion?.price ?? product.price ?? 0;
    const activeDiscount = activeVersion?.discount ?? product.discount;
    const activeStock = activeVersion?.stock ?? product.stock ?? 1;
    const activeImage = activeVersion?.imageUrl || product.imageUrl;

    const isInCart = Boolean(
        (cart?.cartItems ?? []).find(ci =>
            CartDao.matchesItem(ci, product.id, activeVersion?.id ?? null)
        )
    );

    const buyClick = () => {
        const currentItems = Array.isArray(cart?.cartItems) ? [...cart.cartItems] : [];
        const versionId = activeVersion?.id ?? null;
        const existingIdx = currentItems.findIndex(i =>
            CartDao.matchesItem(i, product.id, versionId)
        );

        if (existingIdx >= 0) {
            const existing = currentItems[existingIdx];
            const newQty = (existing.quantity || 1) + 1;
            currentItems[existingIdx] = {
                ...existing,
                quantity: newQty,
                price: newQty * activePrice
            };
        } else {
            currentItems.push({
                id: `${product.id}-${versionId || 'base'}-${Date.now()}`,
                productId: product.id,
                productVersionId: versionId ?? undefined,
                product: product,
                productVersion: activeVersion,
                quantity: 1,
                price: activePrice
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
        const colorLabel = activeVersion?.titleAddon ? ` (${activeVersion.titleAddon})` : "";
        showToast({ message: `Додано до кошику: ${product.title}${colorLabel}` });
    };

    const targetUrl = activeVersion?.slugAddon
        ? `/product/${activeVersion.slugAddon}`
        : `/product/${product.slug ?? product.id}`;

    return (
        <div className="product-card">
            <Link to={targetUrl}>
                {activeDiscount && activeDiscount > 0 && (
                    <div className='product-card-discount'>
                        <Label type={LabelTypes.Violet} title={activeDiscount + " ₴"} />
                    </div>
                )}

                <div className='product-card-imgs'>
                    <img
                        src={resolveImageUrl(activeImage, product.title, activeVersion?.titleAddon)}
                        alt={product.title + (activeVersion?.titleAddon ? ` ${activeVersion.titleAddon}` : "")}
                        loading="lazy"
                        onError={(e) => {
                            e.currentTarget.src = getSmartFallbackImage(product.title, activeVersion?.titleAddon);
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

            {hasMultipleVersions && versions && (
                <div className="product-card-colors">
                    <div className="product-card-colors-label">
                        Колір: <span>{activeVersion?.titleAddon || activeVersion?.title}</span>
                    </div>
                    <div className="product-card-swatches">
                        {versions.map(ver => {
                            const verInCart = Boolean(
                                (cart?.cartItems ?? []).find(ci =>
                                    CartDao.matchesItem(ci, product.id, ver.id)
                                )
                            );
                            const isSelected = activeVersion?.id === ver.id;
                            return (
                                <button
                                    key={ver.id}
                                    type="button"
                                    title={`${ver.titleAddon || ver.title}${verInCart ? " (у кошику)" : ""}`}
                                    className={`color-swatch-btn ${isSelected ? "active" : ""} ${verInCart ? "in-cart" : ""}`}
                                    style={{ backgroundColor: ver.colorHex || "#64748b" }}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setSelectedVersion(ver);
                                    }}
                                >
                                    {verInCart && <span className="swatch-check">✓</span>}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            <div className='product-card-footer'>
                {hasMultipleVersions ? (
                    <Link
                        to={`/product/${product.slug ?? product.id}`}
                        className="product-card-versions-count"
                    >
                        <i className="bi bi-layers"></i>&thinsp;
                        <span>{versionsCount} {"версі".ending(versionsCount, "й", "я", "ї")}</span>
                    </Link>
                ) : isInCart ? (
                    <SiteButton action={() => navigate("/cart?checkout=true")}>
                        <i className="bi bi-cart-check"></i>&thinsp;
                        <span>Оформити</span>
                    </SiteButton>
                ) : activeStock === 0 ? (
                    <SiteButton buttonType={ButtonTypes.White}>
                        <span>Нема</span>
                    </SiteButton>
                ) : (
                    <SiteButton action={buyClick}>
                        <i className="bi bi-cart"></i>&thinsp;
                        <span>Придбати</span>
                    </SiteButton>
                )}
                <span>{activePrice.toLocaleString("uk-UA")} грн</span>
            </div>
        </div>
    );
}
