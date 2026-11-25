import type { ProductType, ProductVersionType } from "../../product/model/ProductType";

export default interface CartItem {
    id?: string;
    cartId?: string;
    productId?: string;
    productVersionId?: string;
    product: ProductType;
    productVersion?: ProductVersionType | null;
    quantity: number;
    price: number;
}
