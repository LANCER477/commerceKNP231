import { useParams, useNavigate } from "react-router-dom";
import "./ui/Product.css";
import { useContext, useEffect, useState, useRef, type MouseEventHandler } from "react";
import ProductDao from "../../entities/product/api/ProductDao";
import { AppContext } from "../../features/app_context/AppContext";
import type ProductPageType from "../../entities/product/model/ProductPageType";
import type { ProductVersionType } from "../../entities/product/model/ProductType";
import ProductCard from "../../entities/product/ui/ProductCard";
import SiteButton from "../../features/buttons/SiteButton";
import ButtonTypes from "../../features/buttons/types/ButtonTypes";
import CartDao from "../../entities/cart/api/CartDao";
import type CartType from "../../entities/cart/model/CartType";
import { resolveImageUrl, getSmartFallbackImage } from "../../shared/utils/imageUtils";

export default function Product() {
    const { setBusy, isBusy, cart, setCart, showToast } = useContext(AppContext);
    const navigate = useNavigate();
    const { slug } = useParams<string>();
    const [pageData, setPageData] = useState<ProductPageType | null>(null);
    const [selectedVersion, setSelectedVersion] = useState<ProductVersionType | null>(null);

    useEffect(() => {
        if (slug) {
            setBusy(true);
            ProductDao
                .getProduct(slug)
                .then((data) => {
                    setPageData(data);
                    if (data?.product?.versions && data.product.versions.length > 0) {
                        const matched = data.product.versions.find(
                            (v) => v.slugAddon === slug || v.slug === slug
                        );
                        setSelectedVersion(matched || data.product.versions[0]);
                    } else {
                        setSelectedVersion(null);
                    }
                })
                .catch((err) => {
                    setPageData(null);
                    setSelectedVersion(null);
                    console.error(err);
                })
                .finally(() => setBusy(false));
        }
    }, [slug]);

    if (pageData === undefined) return <h1>Loading...</h1>;
    if (isBusy) return <></>;
    if (pageData === null) return <h1>Not Found</h1>;

    const { product } = pageData;
    const versions = product.versions;
    const hasMultipleVersions = Boolean(versions && versions.length > 1);

    const activeVersion = selectedVersion || (versions && versions.length > 0 ? versions[0] : null);

    const isVersionInCart = (ver: ProductVersionType | null) => Boolean(
        (cart?.cartItems ?? []).find(ci =>
            CartDao.matchesItem(ci, product.id, ver?.id ?? null)
        )
    );

    const isCurrentInCart = isVersionInCart(activeVersion);

    const buyVersion = (ver: ProductVersionType | null) => {
        const currentItems = Array.isArray(cart?.cartItems) ? [...cart.cartItems] : [];
        const versionId = ver?.id ?? null;
        const itemPrice = ver?.price || product.price || 0;
        const itemTitle = product.title + (ver?.titleAddon ? ` (${ver.titleAddon})` : "");

        const existingIdx = currentItems.findIndex(i =>
            CartDao.matchesItem(i, product.id, versionId)
        );

        if (existingIdx >= 0) {
            const existing = currentItems[existingIdx];
            const newQty = (existing.quantity || 1) + 1;
            currentItems[existingIdx] = {
                ...existing,
                quantity: newQty,
                price: newQty * itemPrice
            };
        } else {
            currentItems.push({
                id: `${product.id}-${versionId || 'base'}-${Date.now()}`,
                productId: product.id,
                productVersionId: versionId ?? undefined,
                product: product,
                productVersion: ver,
                quantity: 1,
                price: itemPrice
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
        showToast({ message: "Додано до кошику: " + itemTitle });
    };

    const buyActive = () => buyVersion(activeVersion);

    return (
        <div className="product-page-container">
            {hasMultipleVersions && activeVersion ? (
                /* Д.З. Якщо у товару є декілька версій:
                   - спільну для всіх назву один раз заголовком сторінки
                   - різні версії відображати тільки з додатками (Addon) */
                <div className="product-multiple-versions-layout">
                    {/* Спільна назва для всіх один раз як заголовок сторінки */}
                    <div className="product-common-header">
                        <h1 className="product-common-title">{product.title}</h1>
                        <span className="product-versions-count-badge">
                            {versions!.length} версії в наявності
                        </span>
                    </div>

                    <div className="row product-main-row">
                        <div className="col col-5 product-image-col">
                            <img
                                className="w-100 product-hero-img"
                                src={resolveImageUrl(activeVersion.imageUrl || product.imageUrl, product.title, activeVersion.titleAddon)}
                                alt={activeVersion.titleAddon || activeVersion.title || product.title}
                                onError={(e) => {
                                    e.currentTarget.src = getSmartFallbackImage(product.title, activeVersion.titleAddon);
                                }}
                            />
                        </div>
                        <div className="col col-7 product-info">
                            {/* Відображення активної версії ТІЛЬКИ з додатком (Addon) */}
                            <div className="version-active-badge">Версія товару:</div>
                            <h2 className="product-version-addon-title">
                                {activeVersion.titleAddon || activeVersion.title}
                            </h2>

                            {activeVersion.descriptionAddon && (
                                <p className="product-version-desc">
                                    {activeVersion.descriptionAddon}
                                </p>
                            )}

                            <div>
                                <div className="product-rating">★★★★★ ({product.rating ?? 5})</div>
                                {activeVersion.stock === 0 ? (
                                    <div className="product-unavailable">Передзамовлення</div>
                                ) : activeVersion.stock && activeVersion.stock > 0 && activeVersion.stock < 5 ? (
                                    <div className="product-low-stock">
                                        Залишилось мало ({activeVersion.stock} шт.)
                                    </div>
                                ) : (
                                    <div className="product-available">У наявності</div>
                                )}
                            </div>

                            <div className="product-prices-block">
                                {(activeVersion.discount ?? product.discount ?? 0) > 0 && (
                                    <div className="product-old-price">
                                        {activeVersion.price + (activeVersion.discount ?? product.discount ?? 0)} ₴
                                    </div>
                                )}
                                <div className="product-new-price">{activeVersion.price} ₴</div>
                            </div>

                            <div className="product-buy-btn-wrapper mt-3 mb-3">
                                {isCurrentInCart ? (
                                    <SiteButton action={() => navigate("/cart?checkout=true")}>
                                        <i className="bi bi-cart-check"></i>&thinsp;
                                        <span>Оформити замовлення</span>
                                    </SiteButton>
                                ) : (activeVersion.stock === 0) ? (
                                    <SiteButton buttonType={ButtonTypes.White} action={() => {}}>
                                        <span>Передзамовлення</span>
                                    </SiteButton>
                                ) : (
                                    <SiteButton action={buyActive}>
                                        <i className="bi bi-cart-plus"></i>&thinsp;
                                        <span>Купити</span>
                                    </SiteButton>
                                )}
                            </div>

                            {/* Перемикач версій з відображенням ТІЛЬКИ додатків (Addon) */}
                            <div className="product-addons-selector">
                                <div className="addons-selector-title">
                                    Оберіть модифікацію (Addon):
                                </div>
                                <div className="addons-chips-list">
                                    {versions!.map((ver) => (
                                        <button
                                            key={ver.id}
                                            type="button"
                                            className={`addon-chip-btn ${ver.id === activeVersion.id ? "active" : ""}`}
                                            onClick={() => setSelectedVersion(ver)}
                                        >
                                            <span className="addon-chip-title">
                                                {ver.colorHex && (
                                                    <span
                                                        style={{
                                                            display: "inline-block",
                                                            width: 12,
                                                            height: 12,
                                                            borderRadius: "50%",
                                                            backgroundColor: ver.colorHex,
                                                            border: "1px solid rgba(255,255,255,0.45)",
                                                            marginRight: 7,
                                                            verticalAlign: "middle"
                                                        }}
                                                    />
                                                )}
                                                {ver.titleAddon || ver.title}
                                            </span>
                                            <span className="addon-chip-price">
                                                {ver.price} ₴
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Перелік усіх версій тільки з додатками (Addon) */}
                    <div className="product-versions-detail-block">
                        <h3 className="versions-detail-heading">Всі доступні версії товару:</h3>
                        <div className="versions-cards-grid">
                            {versions!.map((ver) => {
                                const verInCart = isVersionInCart(ver);
                                return (
                                    <div
                                        key={ver.id}
                                        className={`version-summary-card ${ver.id === activeVersion.id ? "active" : ""}`}
                                        onClick={() => setSelectedVersion(ver)}
                                    >
                                        {ver.imageUrl && (
                                            <img
                                                src={resolveImageUrl(ver.imageUrl, product.title, ver.titleAddon)}
                                                alt={ver.titleAddon || ver.title}
                                                className="version-summary-img"
                                                onError={(e) => {
                                                    e.currentTarget.src = getSmartFallbackImage(product.title, ver.titleAddon);
                                                }}
                                            />
                                        )}
                                        <div className="version-summary-info">
                                            <div className="version-summary-addon">
                                                {ver.colorHex && (
                                                    <span
                                                        style={{
                                                            display: "inline-block",
                                                            width: 11,
                                                            height: 11,
                                                            borderRadius: "50%",
                                                            backgroundColor: ver.colorHex,
                                                            border: "1px solid rgba(255,255,255,0.45)",
                                                            marginRight: 6,
                                                            verticalAlign: "middle"
                                                        }}
                                                    />
                                                )}
                                                {ver.titleAddon || ver.title}
                                            </div>
                                            <div className="version-summary-price">
                                                {ver.price} ₴
                                            </div>
                                            <div className={`version-summary-stock ${ver.stock === 0 ? "out" : (ver.stock && ver.stock < 5 ? "low" : "in")}`}>
                                                {ver.stock === 0
                                                    ? "Передзамовлення"
                                                    : ver.stock && ver.stock < 5
                                                    ? "Залишилось мало"
                                                    : "У наявності"}
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            className="version-summary-select-btn"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedVersion(ver);
                                                if (ver.stock !== 0) {
                                                    buyVersion(ver);
                                                }
                                            }}
                                        >
                                            {verInCart ? "У кошику (+1)" : "Купити"}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            ) : (
                /* Д.З. Якщо версія одна, то лишити структуру БЕЗ ЗМІН */
                <div className="row">
                    <div className="col col-5">
                        <img className="w-100" src={product.imageUrl} alt={product.title} />
                    </div>
                    <div className="col col-7 product-info">
                        <h1>{product.title}</h1>
                        <div>
                            <div className="product-rating">★★★★★ ({product.rating ?? 5})</div>
                            {product.stock === 0 ? (
                                <div className="product-unavailable">Передзамовлення</div>
                            ) : product.stock && product.stock > 0 && product.stock < 5 ? (
                                <div className="product-low-stock">Залишилось мало</div>
                            ) : (
                                <div className="product-available">У наявності</div>
                            )}
                        </div>
                        <div className="product-old-price">
                            {product.price + (product.discount ?? 0)}
                        </div>
                        <div className="product-new-price">{product.price}</div>
                        <div className="product-buy-btn-wrapper mt-3">
                            {isCurrentInCart ? (
                                <SiteButton action={() => navigate("/cart?checkout=true")}>
                                    <i className="bi bi-cart-check"></i>&thinsp;
                                    <span>Оформити замовлення</span>
                                </SiteButton>
                            ) : (
                                <SiteButton action={buyActive}>
                                    <i className="bi bi-cart-plus"></i>&thinsp;
                                    <span>Купити</span>
                                </SiteButton>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <br />
            <Recommended pageData={pageData} />
        </div>
    );
}

function Recommended({ pageData }: { pageData: ProductPageType }) {
    const scrollRightRef = useRef<HTMLDivElement>(null);

    const scrollRightClick: MouseEventHandler<HTMLDivElement> = (e) => {
        e.preventDefault();
        scrollRightRef.current?.scrollBy({
            left: 150,
            behavior: "smooth",
        });
    };
    const scrollLeftClick: MouseEventHandler<HTMLDivElement> = (e) => {
        e.preventDefault();
        scrollRightRef.current?.scrollBy({
            left: -150,
            behavior: "smooth",
        });
    };

    return (
        <div className="recommended-box">
            <div className="recommended-container" ref={scrollRightRef}>
                <div className="recommended-row">
                    {pageData?.recommended?.map((prod) => (
                        <ProductCard product={prod} key={prod.id} />
                    ))}
                </div>
            </div>

            <div className="scroll-left" role="button" onClick={scrollLeftClick}>
                &lt;
            </div>
            <div className="scroll-right" role="button" onClick={scrollRightClick}>
                &gt;
            </div>
        </div>
    );
}
