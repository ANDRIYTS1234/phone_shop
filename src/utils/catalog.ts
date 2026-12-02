import { Product } from '../types/Product';
import { getProductPrice } from './product';

export type SortType = 'age' | 'title' | 'price';

export const SORT_OPTIONS: { value: SortType; label: string }[] = [
  { value: 'age', label: 'Newest' },
  { value: 'title', label: 'Alphabetically' },
  { value: 'price', label: 'Cheapest' },
];

export const PER_PAGE_OPTIONS = ['all', '4', '8', '16'];

export interface ProductFilters {
  query: string;
  // Модель або сімейство моделей з підменю: "Apple iPhone 14" (= 14 і 14 Pro)
  model: string;
  minPrice: number | null;
  maxPrice: number | null;
  capacity: string;
  color: string;
}

// "128GB" < "1TB": переводимо об'єм у гігабайти, щоб коректно сортувати опції
const capacityToGb = (capacity: string): number => {
  const value = parseFloat(capacity);

  if (Number.isNaN(value)) {
    return 0;
  }

  return /tb/i.test(capacity) ? value * 1024 : value;
};

// "Apple iPad Pro 11 (2021)" -> ["apple", "ipad", "pro", "11", "2021"]
const splitWords = (text: string): string[] =>
  text
    .toLowerCase()
    .split(/[\s()]+/)
    .filter(Boolean);

// Слово запиту підходить, якщо слово назви з нього починається.
// Для чисел продовженням можуть бути лише літери:
// "12" -> "12" ✓, "128gb" ✗;  "128" -> "128gb" ✓;  "4" -> "40mm" ✗
const matchesWord = (nameWord: string, queryWord: string): boolean => {
  if (!nameWord.startsWith(queryWord)) {
    return false;
  }

  const next = nameWord.charAt(queryWord.length);

  return !/\d$/.test(queryWord) || !next || !/[\d.]/.test(next);
};

// "Apple iPhone 11 Pro 128GB Black" -> "Apple iPhone 11 Pro"
export const getModelName = (product: Product): string =>
  product.name.replace(/\s\d+(\.\d+)?\s?(GB|TB|mm)\b.*$/i, '');

// "Apple iPhone 14" підходить для "Apple iPhone 14" і "Apple iPhone 14 Pro",
// але не для "Apple iPhone 14X" чи "Apple iPhone 1"
const matchesModel = (product: Product, model: string): boolean => {
  const name = getModelName(product).toLowerCase();
  const target = model.toLowerCase();

  return name === target || name.startsWith(`${target} `);
};

export const filterProducts = (
  products: Product[],
  { query, model, minPrice, maxPrice, capacity, color }: ProductFilters,
): Product[] => {
  // Кожне слово запиту має збігтися з початком якогось слова в назві:
  // "iphone 14 pro" знайде "Apple iPhone 14 Pro 128GB"
  const queryWords = splitWords(query);

  return products.filter(product => {
    const nameWords = splitWords(product.name);
    const price = getProductPrice(product);

    return (
      queryWords.every(word => nameWords.some(w => matchesWord(w, word))) &&
      (!model || matchesModel(product, model)) &&
      (minPrice === null || price >= minPrice) &&
      (maxPrice === null || price <= maxPrice) &&
      (!capacity || product.capacity === capacity) &&
      (!color || product.color === color)
    );
  });
};

export const sortProducts = (
  products: Product[],
  sortBy: SortType,
): Product[] => {
  return [...products].sort((a, b) => {
    switch (sortBy) {
      case 'title':
        return a.name.localeCompare(b.name);
      case 'price':
        return getProductPrice(a) - getProductPrice(b);
      case 'age':
      default:
        return (b.year || 0) - (a.year || 0);
    }
  });
};

export interface PaginationResult<T> {
  items: T[];
  currentPage: number;
  totalPages: number;
}

// Некоректна сторінка (0, NaN, більше за кількість сторінок) обмежується
export const paginate = <T>(
  items: T[],
  perPage: number,
  requestedPage: number,
): PaginationResult<T> => {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const currentPage = Number.isInteger(requestedPage)
    ? Math.min(Math.max(requestedPage, 1), totalPages)
    : 1;
  const start = (currentPage - 1) * perPage;

  return {
    items: items.slice(start, start + perPage),
    currentPage,
    totalPages,
  };
};

// Унікальні значення для випадних списків фільтрів
export const getCapacityOptions = (products: Product[]): string[] =>
  Array.from(new Set(products.map(p => p.capacity).filter(Boolean))).sort(
    (a, b) => capacityToGb(a) - capacityToGb(b),
  );

export const getColorOptions = (products: Product[]): string[] =>
  Array.from(new Set(products.map(p => p.color).filter(Boolean))).sort();

export const parsePrice = (value: string | null): number | null => {
  if (!value) {
    return null;
  }

  const price = Number(value);

  return Number.isFinite(price) && price >= 0 ? price : null;
};
