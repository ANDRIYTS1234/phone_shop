// src/api/products.ts
import { client, NotFoundError } from './fetchClient';
import { Product, ProductDetails } from '../types/Product';

// Кеш запиту products.json. На головній його одночасно просять "Hot prices",
// "Brand new models" і "Shop by category" — раніше це були 3 однакові запити.
// Зберігаємо сам Promise, тож навіть одночасні виклики чекають один запит.
let productsRequest: Promise<Product[]> | null = null;

// Отримати всі продукти (з products.json)
export const getProducts = (): Promise<Product[]> => {
  if (!productsRequest) {
    productsRequest = client.get<Product[]>('/products.json').catch(error => {
      // Після помилки дозволяємо повторити запит (кнопка "Try again")
      productsRequest = null;
      throw error;
    });
  }

  // Кожен викликач отримує власну копію масиву: sort() в одній функції
  // не повинен змінювати порядок для інших
  return productsRequest.then(products => [...products]);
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
  // Завантажуємо всі файли категорій паралельно.
  // Помилку мережі не "ковтаємо": інакше вона виглядала б як "товар не знайдено".
  // products.json тут необов'язковий — без нього просто не буде summary.
  const [phones, tablets, accessories, products] = await Promise.all([
    client.get<ProductDetails[]>('/phones.json'),
    client.get<ProductDetails[]>('/tablets.json'),
    client.get<ProductDetails[]>('/accessories.json'),
    getProducts().catch((): Product[] => []),
  ]);

  const allDetails = [...phones, ...tablets, ...accessories];
  const details = allDetails.find(p => p.id === productId);

  if (!details) {
    throw new NotFoundError(`Product "${productId}" not found`);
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
