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

export const filterProducts = (
  products: Product[],
  { query, minPrice, maxPrice, capacity, color }: ProductFilters,
): Product[] => {
  // Пошук за кожним словом окремо: "iphone 14 pro" знайде "Apple iPhone 14 Pro 128GB"
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);

  return products.filter(product => {
    const name = product.name.toLowerCase();
    const price = getProductPrice(product);

    return (
      words.every(word => name.includes(word)) &&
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
