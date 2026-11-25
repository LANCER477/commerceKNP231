import { useState } from "react";
import type CartItem from "../../../entities/cart/model/CartItem";
import "./OrderItemCard.css";

interface OrderItemCardProps {
    item: CartItem;
}

function resolveImageUrl(raw?: string | null, title?: string, addon?: string): string {
    if (!raw || raw === "null" || raw === "undefined" || raw.trim() === "") {
        return getSmartFallback(title, addon);
    }
    if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("/")) {
        return raw;
    }
    return `http://localhost:8080/java231web/storage/${raw}`;
}

function getSmartFallback(title?: string, addon?: string): string {
    const text = `${title || ""} ${addon || ""}`.toLowerCase();
    if (text.includes("apple") || text.includes("iphone") || text.includes("orange") || text.includes("айфон")) {
        return "/img/CosmicOrange-1397x1397.png.webp";
    }
    if (text.includes("headphone") || text.includes("airpod") || text.includes("навуш")) {
        return "/img/headphonesfull.png.webp";
    }
    if (text.includes("joystick") || text.includes("джойстик") || text.includes("геймпад") || text.includes("xbox")) {
        return "/img/gaming-acsfull.png.webp";
    }
    if (text.includes("клавіатур") || text.includes("keyboard") || text.includes("ajazz")) {
        return "/img/gaming-micefull.png.webp";
    }
    if (text.includes("samsung") || text.includes("galaxy") || text.includes("phone") || text.includes("смартфон")) {
        return "/img/Frame-8full.png.webp";
    }
    if (text.includes("телевізор") || text.includes("tv")) {
        return "/img/image24full.png.webp";
    }
    return "/img/Frame-8full.png.webp";
}

function formatPrice(price: number | undefined | null): string {
    if (typeof price !== "number" || isNaN(price)) return "0";
    return price.toLocaleString("uk-UA").replace(/\u00a0/g, " ");
}

export default function OrderItemCard({ item }: OrderItemCardProps) {
    const product = item.product || { title: "Товар", price: item.price };
    const version = item.productVersion;

    const rawImage = version?.imageUrl || product.imageUrl;
    const initialSrc = resolveImageUrl(rawImage, product.title, version?.titleAddon);
    const [imgSrc, setImgSrc] = useState<string>(initialSrc);

    const handleError = () => {
        setImgSrc(getSmartFallback(product.title, version?.titleAddon));
    };

    const title = product.title || "Товар";
    const addon = version?.titleAddon || version?.title;
    const formattedPrice = formatPrice(item.price);

    return (
        <div className="order-item-card">
            <div className="order-item-media">
                <img
                    src={imgSrc}
                    alt={title}
                    onError={handleError}
                    loading="lazy"
                />
            </div>

            <div className="order-item-content">
                <div className="order-item-title-row">
                    <h3 className="order-item-title">{title}</h3>
                    {addon && <span className="order-item-addon-badge">{addon}</span>}
                </div>
                {product.description && (
                    <p className="order-item-desc">{product.description}</p>
                )}
            </div>

            <div className="order-item-pricing">
                <span className="order-item-price">{formattedPrice} грн</span>
                <span className="order-item-qty">{item.quantity} шт.</span>
            </div>
        </div>
    );
}
