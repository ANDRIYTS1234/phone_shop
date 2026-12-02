import { getHotProducts, getBrandNewProducts } from '../../api/products';
import { ProductsSlider } from '../../components/ProductsSlider/ProductsSlider';
import { BannerSlider } from '../../components/BannerSlider/BannerSlider';
import { ShopByCategory } from '../../components/ShopByCategory/ShopByCategory';
import { Loader } from '../../components/Loader/Loader';
import { ErrorMessage } from '../../components/ErrorMessage/ErrorMessage';
import { useFetch } from '../../hooks/useFetch';
import styles from './HomePage.module.scss';

const loadHomeProducts = () =>
  Promise.all([getHotProducts(), getBrandNewProducts()]).then(
    ([hot, brandNew]) => ({ hot, brandNew }),
  );

export const HomePage = () => {
  const { data, isLoading, error, retry } = useFetch(loadHomeProducts, []);

  return (
    <div className={styles.page}>
      <h1 className="visually-hidden">Product Catalog</h1>

      <BannerSlider />

      {isLoading && <Loader />}

      {error && !isLoading && (
        <ErrorMessage title="Could not load products" onRetry={retry} />
      )}

      {data && !isLoading && (
        <>
          <ProductsSlider
            title="Brand new models"
            products={data.brandNew}
            hideOldPrice
          />

          <ShopByCategory />

          <ProductsSlider title="Hot prices" products={data.hot} />
        </>
      )}
    </div>
  );
};
