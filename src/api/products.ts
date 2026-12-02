// src/api/products.ts
import { client } from './fetchClient';
import { Product, ProductDetails } from '../types/Product';

// Отримати всі продукти (з products.json)
export const getProducts = () => {
  return client.get<Product[]>('/products.json');
};

// Товари категорії беремо з products.json: там є year (для сортування "Newest"),
// price/fullPrice та itemId, спільний з детальними файлами категорій.
export const getProductsByCategory = async (category: string) => {
  const products = await getProducts();

  return products.filter(product => product.category === category);
};

export interface ProductDetailsResult {
  // Повні дані товару (опис, характеристики, галерея)
  details: ProductDetails;
  // Той самий товар з products.json — його кладемо в кошик/обране,
  // щоб картки всюди мали однакові дані (price, fullPrice, image, year)
  summary: Product | null;
  // Усі варіанти цієї моделі (інші кольори та об'єми)
  variants: ProductDetails[];
}

export const getProductDetails = async (
  productId: string,
): Promise<ProductDetailsResult> => {
  // Завантажуємо всі файли категорій паралельно
  const [phones, tablets, accessories, products] = await Promise.all([
    client.get<ProductDetails[]>('/phones.json').catch(() => []),
    client.get<ProductDetails[]>('/tablets.json').catch(() => []),
    client.get<ProductDetails[]>('/accessories.json').catch(() => []),
    getProducts().catch(() => []),
  ]);

  const allDetails = [...phones, ...tablets, ...accessories];
  const details = allDetails.find(p => p.id === productId);

  if (!details) {
    throw new Error('Product not found');
  }

  return {
    details,
    summary: products.find(p => p.itemId === details.id) || null,
    variants: allDetails.filter(p => p.namespaceId === details.namespaceId),
  };
};

const HOME_SLIDER_LIMIT = 12;

// Рекомендовані товари: перемішування Фішера–Єйтса (рівномірне)
export const getSuggestedProducts = async (excludeKey?: string) => {
  const allProducts = (await getProducts()).filter(
    product => product.itemId !== excludeKey,
  );

  for (let i = allProducts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [allProducts[i], allProducts[j]] = [allProducts[j], allProducts[i]];
  }

  return allProducts.slice(0, 8);
};

export const getHotProducts = async () => {
  const products = await getProducts();

  // Від найбільшої знижки до найменшої
  return products
    .sort((a, b) => {
      const discountA = (a.fullPrice || 0) - (a.price || 0);
      const discountB = (b.fullPrice || 0) - (b.price || 0);

      return discountB - discountA;
    })
    .slice(0, HOME_SLIDER_LIMIT);
};

export const getBrandNewProducts = async () => {
  const products = await getProducts();

  // Спочатку найновіші, при однаковому році — дорожчі
  return products
    .sort(
      (a, b) =>
        (b.year || 0) - (a.year || 0) || (b.price || 0) - (a.price || 0),
    )
    .slice(0, HOME_SLIDER_LIMIT);
};
