export function resolveImageUrl(raw?: string | null, title?: string, addon?: string): string {
    if (!raw || raw === "null" || raw === "undefined" || raw.trim() === "") {
        return getSmartFallbackImage(title, addon);
    }
    if (raw.startsWith("http://localhost:8080/") || raw.startsWith("http://127.0.0.1:8080/")) {
        return raw;
    }
    if (raw.startsWith("http://") || raw.startsWith("https://")) {
        // If it was teacher's localhost:7015 (C# backend which might be offline), return fallback
        if (raw.includes("localhost:7015")) {
            return getSmartFallbackImage(title, addon);
        }
        return raw;
    }
    if (raw.startsWith("/")) {
        return raw;
    }
    // Relative filename (UUID or simple name)
    return `http://localhost:8080/java231web/storage/${raw}`;
}

export function getSmartFallbackImage(title?: string, addon?: string): string {
    const text = `${title || ""} ${addon || ""}`.toLowerCase();
    
    if (text.includes("apple") || text.includes("iphone") || text.includes("orange") || text.includes("айфон")) {
        return "/img/CosmicOrange-1397x1397.png.webp";
    }
    if (text.includes("headphone") || text.includes("airpod") || text.includes("навуш")) {
        return "/img/headphonesfull.png.webp";
    }
    if (text.includes("joystick") || text.includes("джойстик") || text.includes("геймпад") || text.includes("xbox") || text.includes("acs")) {
        return "/img/gaming-acsfull.png.webp";
    }
    if (text.includes("клавіатур") || text.includes("keyboard") || text.includes("ajazz") || text.includes("mice") || text.includes("миш")) {
        return "/img/gaming-micefull.png.webp";
    }
    if (text.includes("samsung") || text.includes("galaxy") || text.includes("phone") || text.includes("смартфон") || text.includes("android")) {
        return "/img/Frame-8full.png.webp";
    }
    if (text.includes("телевізор") || text.includes("tv")) {
        return "/img/image24full.png.webp";
    }
    if (text.includes("консол") || text.includes("ps5") || text.includes("playstation")) {
        return "/img/big-ps5full.png.webp";
    }
    if (text.includes("ноутбук") || text.includes("nout") || text.includes("macbook")) {
        return "/img/wide-noutfull.png.webp";
    }
    if (text.includes("гармін") || text.includes("garmin")) {
        return "/img/wide-garminfull.png.webp";
    }
    return "/img/Frame-8full.png.webp";
}
