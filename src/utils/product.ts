import { Product } from '../types/Product';

// У products.json id — число, а itemId — рядок ("apple-iphone-11-128gb-black").
// У phones/tablets/accessories.json id — це вже той самий рядок.
// Тому єдиний спільний ключ товару — itemId, а якщо його немає — id.
export const getProductKey = (product: Product): string =>
  product.itemId || String(product.id);

export const getProductImage = (product: Product): string =>
  product.image || product.imageUrl || product.images?.[0] || '';

export const getProductPrice = (product: Product): number =>
  product.price ?? product.priceDiscount ?? 0;

export const getProductFullPrice = (product: Product): number | undefined =>
  product.fullPrice ?? product.priceRegular;

export const getProductLink = (product: Product): string =>
  `/${product.category}/${getProductKey(product)}`;
