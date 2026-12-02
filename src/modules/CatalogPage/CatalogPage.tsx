import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProductsByCategory } from '../../api/products';
import { ProductsList } from '../../components/ProductsList/ProductsList';
import { Pagination } from '../../components/Pagination/Pagination';
import { Breadcrumbs } from '../../components/Breadcrumbs/Breadcrumbs';
import { Select } from '../../components/Select/Select';
import { DebouncedInput } from '../../components/DebouncedInput/DebouncedInput';
import { Loader } from '../../components/Loader/Loader';
import { ErrorMessage } from '../../components/ErrorMessage/ErrorMessage';
import { useFetch } from '../../hooks/useFetch';
import { getSearchWith, SearchParamsUpdate } from '../../utils/searchHelper';
import {
  filterProducts,
  getCapacityOptions,
  getColorOptions,
  paginate,
  parsePrice,
  PER_PAGE_OPTIONS,
  SORT_OPTIONS,
  sortProducts,
  SortType,
} from '../../utils/catalog';
import styles from './CatalogPage.module.scss';

interface Props {
  category: 'phones' | 'tablets' | 'accessories';
}

const FILTER_KEYS = [
  'query',
  'model',
  'minPrice',
  'maxPrice',
  'capacity',
  'color',
];

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

export const CatalogPage = ({ category }: Props) => {
  const {
    data: products,
    isLoading,
    error,
    retry,
  } = useFetch(() => getProductsByCategory(category), [category]);

  const [searchParams, setSearchParams] = useSearchParams();

  // --- Читаємо стан з URL (так фільтри зберігаються при оновленні сторінки) ---
  const sortParam = searchParams.get('sort');
  const sortBy: SortType = SORT_OPTIONS.some(o => o.value === sortParam)
    ? (sortParam as SortType)
    : 'age';
  const perPageParam = searchParams.get('perPage') || 'all';
  const perPage = PER_PAGE_OPTIONS.includes(perPageParam)
    ? perPageParam
    : 'all';
  const pageParam = Number(searchParams.get('page') || 1);

  const query = searchParams.get('query') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const capacity = searchParams.get('capacity') || '';
  const color = searchParams.get('color') || '';
  const model = searchParams.get('model') || '';

  const hasActiveFilters = FILTER_KEYS.some(key => searchParams.has(key));

  // Будь-яка зміна фільтрів чи сортування повертає на першу сторінку
  const updateParams = (update: SearchParamsUpdate) => {
    setSearchParams(getSearchWith(searchParams, { ...update, page: null }));
  };

  const resetFilters = () => {
    const reset: SearchParamsUpdate = {};

    FILTER_KEYS.forEach(key => {
      reset[key] = null;
    });

    updateParams(reset);
  };

  const handlePageChange = (newPage: number) => {
    setSearchParams(getSearchWith(searchParams, { page: String(newPage) }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- Обчислення: перераховуються лише коли змінюються дані чи параметри ---
  const allProducts = useMemo(() => products || [], [products]);

  const capacityOptions = useMemo(
    () => getCapacityOptions(allProducts),
    [allProducts],
  );
  const colorOptions = useMemo(
    () => getColorOptions(allProducts),
    [allProducts],
  );

  const preparedProducts = useMemo(() => {
    const filtered = filterProducts(allProducts, {
      query: query.trim(),
      model,
      minPrice: parsePrice(minPrice),
      maxPrice: parsePrice(maxPrice),
      capacity,
      color,
    });

    return sortProducts(filtered, sortBy);
  }, [allProducts, query, model, minPrice, maxPrice, capacity, color, sortBy]);

  const itemsPerPage =
    perPage === 'all' ? preparedProducts.length || 1 : Number(perPage);
  const { items: visibleProducts, currentPage } = paginate(
    preparedProducts,
    itemsPerPage,
    pageParam,
  );

  const title = capitalize(category);

  const renderContent = () => {
    if (isLoading) {
      return <Loader />;
    }

    if (error) {
      return (
        <ErrorMessage title={`Could not load ${category}`} onRetry={retry} />
      );
    }

    if (allProducts.length === 0) {
      return (
        <p className={styles.page__message}>There are no {category} yet.</p>
      );
    }

    if (preparedProducts.length === 0) {
      return (
        <div className={styles.page__message}>
          <p>No {category} match your search or filters.</p>
          <button
            type="button"
            onClick={resetFilters}
            className={styles.page__reset_btn}
          >
            Reset filters
          </button>
        </div>
      );
    }

    return (
      <div className={styles.page__list_container}>
        <ProductsList products={visibleProducts} />

        {perPage !== 'all' && (
          <Pagination
            totalItems={preparedProducts.length}
            itemsPerPage={itemsPerPage}
            currentPage={currentPage}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    );
  };

  return (
    <div className={styles.page}>
      <Breadcrumbs category={category} />
      <h1 className={styles.page__title}>{title}</h1>

      {!isLoading && !error && (
        <span className={styles.page__count}>
          {preparedProducts.length === allProducts.length
            ? `${allProducts.length} models`
            : `${preparedProducts.length} of ${allProducts.length} models`}
        </span>
      )}

      {!isLoading && !error && allProducts.length > 0 && (
        <div className={styles.page__toolbar}>
          <div className={styles.page__search}>
            <DebouncedInput
              id="query"
              label="Search"
              value={query}
              placeholder={`Search in ${category}...`}
              onChange={value => updateParams({ query: value.trim() })}
            />
          </div>

          {model && (
            <div className={styles.page__chips}>
              <span className={styles.page__chip}>
                Model: {model.replace(/^Apple /, '')}
                <button
                  type="button"
                  className={styles.page__chip_remove}
                  aria-label="Remove model filter"
                  onClick={() => updateParams({ model: null })}
                >
                  ×
                </button>
              </span>
            </div>
          )}

          <div className={styles.page__filters}>
            <Select
              id="sort"
              label="Sort by"
              value={sortBy}
              options={SORT_OPTIONS}
              onChange={value =>
                updateParams({ sort: value === 'age' ? null : value })
              }
            />

            <Select
              id="perPage"
              label="Items on page"
              value={perPage}
              options={PER_PAGE_OPTIONS.map(option => ({
                value: option,
                label: option === 'all' ? 'All' : option,
              }))}
              onChange={value =>
                updateParams({ perPage: value === 'all' ? null : value })
              }
            />

            <Select
              id="capacity"
              label="Capacity"
              value={capacity}
              options={[
                { value: '', label: 'Any' },
                ...capacityOptions.map(option => ({
                  value: option,
                  label: option,
                })),
              ]}
              onChange={value => updateParams({ capacity: value })}
            />

            <Select
              id="color"
              label="Color"
              value={color}
              options={[
                { value: '', label: 'Any' },
                ...colorOptions.map(option => ({
                  value: option,
                  label: capitalize(option),
                })),
              ]}
              onChange={value => updateParams({ color: value })}
            />

            <DebouncedInput
              id="minPrice"
              label="Price from, $"
              type="number"
              value={minPrice}
              placeholder="0"
              onChange={value => updateParams({ minPrice: value })}
            />

            <DebouncedInput
              id="maxPrice"
              label="Price to, $"
              type="number"
              value={maxPrice}
              placeholder="Any"
              onChange={value => updateParams({ maxPrice: value })}
            />
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className={styles.page__reset_btn}
            >
              Reset filters
            </button>
          )}
        </div>
      )}

      {renderContent()}
    </div>
  );
};
