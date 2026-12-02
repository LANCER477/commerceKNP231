import BaseDao from "../../config/BaseDao";
import type ProductPageType from "../model/ProductPageType";
import type { ProductType } from "../model/ProductType";

const p1: ProductType = {
    id: "1",
    title: "Apple iPhone 17 Pro Max",
    slug: "apple-iphone-17-pro-max-256gb-orange",
    price: 73499, discount: 6050, rating: 5,
    imageUrl: "/img/CosmicOrange-1397x1397.png.webp",
    stock: 10,
    versions: [
        {
            id: "v1",
            titleAddon: "256GB (Cosmic Orange)",
            descriptionAddon: "Модель з накопичувачем 256GB у яскравому кольорі Cosmic Orange",
            slugAddon: "256gb-orange",
            price: 73499,
            discount: 6050,
            stock: 10,
            imageUrl: "/img/CosmicOrange-1397x1397.png.webp"
        },
        {
            id: "v2",
            titleAddon: "512GB (Deep Blue)",
            descriptionAddon: "Модель з накопичувачем 512GB у глибокому синьому кольорі Deep Blue",
            slugAddon: "512gb-dark-blue",
            price: 83699,
            discount: 13050,
            stock: 3,
            imageUrl: "/img/deepBlue-(4)-1397x1397.png.webp"
        },
        {
            id: "v3",
            titleAddon: "1TB (Titanium Silver)",
            descriptionAddon: "Максимальна версія з 1TB пам'яті у витонченому сріблястому титані",
            slugAddon: "1tb-titanium-silver",
            price: 94999,
            discount: 0,
            stock: 0,
            imageUrl: "/img/CosmicOrange-1397x1397.png.webp"
        }
    ]
};
const p2: ProductType = {
    id: "2", title: "Навушники Apple AirPods Pro 3 (MFHP4) (2025)",
    slug: "navushnyky-apple-airpods-pro-3",
    price: 11899, discount: 2200, rating: 5,
    imageUrl: "/img/vbfbg-1397x1397.png.webp",
    stock: 3
};
const p3: ProductType = {
    id: "814897", title: "Apple iPhone 15 256GB (Pink)",
    slug: "apple-iphone-15-256gb--pink-",
    price: 37999, discount: 2800, rating: 5,
    imageUrl: "/img/pink (1)-1397x1397.jpeg.webp",
    stock: 0
};
const p4: ProductType = {
    id: "842447", title: "MacBook Air 13 Retina, Midnight, 256GB, 10 CPU / 8 GPU, 16GB RAM with Apple M4 (2025) (MW123)",
    slug: "macbook-air-13-retina-midnight-256gb-8-cpu--10-gpu-16gb-ram-with-apple-m4-2025-mw123",
    price: 41999, discount: 8000, rating: 1,
    imageUrl: "/img/midnight-1-1397x1397.png.webp",
    stock: 10
};
const p5: ProductType = {
    id: "855417", title: "Apple iPhone 17 Pro Max 512GB (Deep Blue)",
    slug: "apple-iphone-17-pro-max-512gb-dark-blue",
    price: 83699, discount: 13050, rating: 3,
    imageUrl: "/img/deepBlue-(4)-1397x1397.png.webp",
    stock: 3
};
const p6: ProductType = {
    id: "842247", title: "Apple iPad 11 128GB, Wi-Fi (Silver) (2025) (MD3Y4)",
    slug: "apple-ipad-11-128gb-wi-fi-silver-2025-md3y4",
    price: 17199, discount: 1300, rating: 5,
    imageUrl: "/img/ipad-2022-hero-silver-wifi-selec-1397x1397.jpg.webp",
    stock: 10
};

export const OFFICIAL_GAMEPADS: Array<ProductType> = [
    {
        id: "ps5-dualsense",
        title: "Геймпад Sony PlayStation 5 DualSense",
        description: "Офіційний бездротовий контролер Sony DualSense з тактильною віддачею та адаптивними тригерами",
        slug: "sony-dualsense",
        price: 2999,
        discount: null,
        rating: 5,
        imageUrl: "/img/gamepads/dualsense-white.jpg",
        stock: 20,
        versions: [
            {
                id: "ds-white",
                productId: "ps5-dualsense",
                titleAddon: "White",
                descriptionAddon: "Офіційний класичний колір Sony DualSense White",
                slugAddon: "dualsense-white",
                colorHex: "#f8fafc",
                price: 2999,
                stock: 15,
                imageUrl: "/img/gamepads/dualsense-white.jpg"
            },
            {
                id: "ds-midnight-black",
                productId: "ps5-dualsense",
                titleAddon: "Midnight Black",
                descriptionAddon: "Офіційний колір Sony DualSense Midnight Black",
                slugAddon: "dualsense-midnight-black",
                colorHex: "#18181b",
                price: 2999,
                stock: 12,
                imageUrl: "/img/gamepads/dualsense-black.jpg"
            },
            {
                id: "ds-cosmic-red",
                productId: "ps5-dualsense",
                titleAddon: "Cosmic Red",
                descriptionAddon: "Офіційний колір Sony DualSense Cosmic Red",
                slugAddon: "dualsense-cosmic-red",
                colorHex: "#be123c",
                price: 3199,
                stock: 10,
                imageUrl: "/img/gamepads/dualsense-red.jpg"
            },
            {
                id: "ds-starlight-blue",
                productId: "ps5-dualsense",
                titleAddon: "Starlight Blue",
                descriptionAddon: "Офіційний колір Sony DualSense Starlight Blue",
                slugAddon: "dualsense-starlight-blue",
                colorHex: "#0ea5e9",
                price: 3199,
                stock: 8,
                imageUrl: "/img/gamepads/dualsense-blue.jpg"
            },
            {
                id: "ds-galactic-purple",
                productId: "ps5-dualsense",
                titleAddon: "Galactic Purple",
                descriptionAddon: "Офіційний колір Sony DualSense Galactic Purple",
                slugAddon: "dualsense-galactic-purple",
                colorHex: "#7e22ce",
                price: 3199,
                stock: 9,
                imageUrl: "/img/gamepads/dualsense-purple.jpg"
            },
            {
                id: "ds-nova-pink",
                productId: "ps5-dualsense",
                titleAddon: "Nova Pink",
                descriptionAddon: "Офіційний колір Sony DualSense Nova Pink",
                slugAddon: "dualsense-nova-pink",
                colorHex: "#ec4899",
                price: 3199,
                stock: 7,
                imageUrl: "/img/gamepads/dualsense-pink.jpg"
            },
            {
                id: "ds-sterling-silver",
                productId: "ps5-dualsense",
                titleAddon: "Sterling Silver",
                descriptionAddon: "Офіційний лімітований колір Sony DualSense Sterling Silver",
                slugAddon: "dualsense-sterling-silver",
                colorHex: "#cbd5e1",
                price: 3399,
                stock: 5,
                imageUrl: "/img/gaming-acsfull.png.webp"
            }
        ]
    },
    {
        id: "xbox-wireless-controller",
        title: "Геймпад Microsoft Xbox Wireless Controller",
        description: "Офіційний бездротовий геймпад Xbox для ПК, Xbox Series X|S та мобільних пристроїв",
        slug: "xbox-wireless-controller",
        price: 2499,
        discount: null,
        rating: 5,
        imageUrl: "/img/gamepads/xbox-white.jpg",
        stock: 25,
        versions: [
            {
                id: "xb-robot-white",
                productId: "xbox-wireless-controller",
                titleAddon: "Robot White",
                descriptionAddon: "Офіційний колір Xbox Wireless Controller Robot White",
                slugAddon: "xbox-robot-white",
                colorHex: "#f8fafc",
                price: 2499,
                stock: 18,
                imageUrl: "/img/gamepads/xbox-white.jpg"
            },
            {
                id: "xb-carbon-black",
                productId: "xbox-wireless-controller",
                titleAddon: "Carbon Black",
                descriptionAddon: "Офіційний колір Xbox Wireless Controller Carbon Black",
                slugAddon: "xbox-carbon-black",
                colorHex: "#18181b",
                price: 2499,
                stock: 20,
                imageUrl: "/img/gamepads/xbox-black.jpg"
            },
            {
                id: "xb-shock-blue",
                productId: "xbox-wireless-controller",
                titleAddon: "Shock Blue",
                descriptionAddon: "Офіційний колір Xbox Wireless Controller Shock Blue",
                slugAddon: "xbox-shock-blue",
                colorHex: "#0284c7",
                price: 2699,
                stock: 11,
                imageUrl: "/img/gamepads/xbox-blue.jpg"
            },
            {
                id: "xb-pulse-red",
                productId: "xbox-wireless-controller",
                titleAddon: "Pulse Red",
                descriptionAddon: "Офіційний колір Xbox Wireless Controller Pulse Red",
                slugAddon: "xbox-pulse-red",
                colorHex: "#dc2626",
                price: 2699,
                stock: 9,
                imageUrl: "/img/gamepads/xbox-red.jpg"
            },
            {
                id: "xb-velocity-green",
                productId: "xbox-wireless-controller",
                titleAddon: "Velocity Green",
                descriptionAddon: "Офіційний колір Xbox Wireless Controller Velocity Green",
                slugAddon: "xbox-velocity-green",
                colorHex: "#84cc16",
                price: 2799,
                stock: 10,
                imageUrl: "/img/gamepads/xbox-green.jpg"
            },
            {
                id: "xb-astral-purple",
                productId: "xbox-wireless-controller",
                titleAddon: "Astral Purple",
                descriptionAddon: "Офіційний колір Xbox Wireless Controller Astral Purple",
                slugAddon: "xbox-astral-purple",
                colorHex: "#7c3aed",
                price: 2799,
                stock: 6,
                imageUrl: "/img/gamepads/xbox-purple.jpg"
            },
            {
                id: "xb-deep-pink",
                productId: "xbox-wireless-controller",
                titleAddon: "Deep Pink",
                descriptionAddon: "Офіційний колір Xbox Wireless Controller Deep Pink",
                slugAddon: "xbox-deep-pink",
                colorHex: "#db2777",
                price: 2799,
                stock: 8,
                imageUrl: "/img/gamepads/xbox-pink.jpg"
            }
        ]
    },
    {
        id: "xbox-elite-series-2",
        title: "Геймпад Microsoft Xbox Elite Series 2",
        description: "Професійний бездротовий геймпад із регульованими стіками та пелюстками",
        slug: "xbox-elite-series-2",
        price: 5999,
        discount: 500,
        rating: 5,
        imageUrl: "/img/gamepads/xbox-black.jpg",
        stock: 7,
        versions: [
            {
                id: "xb-elite-black",
                productId: "xbox-elite-series-2",
                titleAddon: "Black",
                descriptionAddon: "Єдина базова версія Xbox Elite Series 2 Black",
                slugAddon: "xbox-elite-black",
                colorHex: "#18181b",
                price: 5999,
                stock: 7,
                imageUrl: "/img/gamepads/xbox-black.jpg"
            }
        ]
    }
];

export default class ProductDao {
    static getProduct(slugOrId: string): Promise<ProductPageType> {
        return new Promise((resolve, reject) => {
            // 1. Спробувати Java-сервлет
            fetch("http://localhost:8080/java231web/product/" + encodeURIComponent(slugOrId))
                .then(r => {
                    if (r.ok) return r.json();
                    throw new Error("HTTP " + r.status);
                })
                .then(j => {
                    if (j?.data) {
                        resolve({
                            product: j.data,
                            recommended: OFFICIAL_GAMEPADS
                        });
                        return;
                    }
                    throw new Error("Java product null");
                })
                .catch(() => {
                    // 2. Спробувати C# BaseDao
                    BaseDao.request("api://product/" + slugOrId)
                        .then(r => r.json())
                        .then(j => {
                            if (j?.meta?.dataType === 'object' && j.data) {
                                if (j.data?.product) {
                                    resolve(j.data);
                                } else {
                                    resolve({
                                        product: j.data,
                                        recommended: []
                                    });
                                }
                            } else {
                                ProductDao.getProductMock(slugOrId).then(resolve).catch(reject);
                            }
                        })
                        .catch(() => {
                            ProductDao.getProductMock(slugOrId).then(resolve).catch(reject);
                        });
                });
        });
    }

    static getProductMock(slugOrId: string): Promise<ProductPageType> {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const allProducts = [...OFFICIAL_GAMEPADS, p1, p2, p3, p4, p5, p6];
                let p = allProducts.find(x => x.slug === slugOrId || x.id === slugOrId);
                if (!p) {
                    p = allProducts.find(x => x.versions?.some(v => v.slugAddon === slugOrId || v.slug === slugOrId || v.id === slugOrId));
                }
                if (!p) {
                    reject("Not Found: " + slugOrId);
                } else {
                    resolve({
                        product: p,
                        recommended: allProducts.filter(x => x.id !== p.id)
                    });
                }
            }, 150);
        });
    }
}
