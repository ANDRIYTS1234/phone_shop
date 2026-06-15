/* eslint-disable max-len */
import { useState, useEffect } from 'react';
import { Product } from '../../types/Product';
import { getHotProducts, getBrandNewProducts } from '../../api/products';
import { ProductsSlider } from '../../components/ProductsSlider/ProductsSlider';
import { BannerSlider } from '../../components/BannerSlider/BannerSlider';
import { ShopByCategory } from '../../components/ShopByCategory/ShopByCategory'; // ДОДАНО ІМПОРТ
import { BrokenProductList } from '../../components/BrokenComponents/BrokenProductList';
import { BrokenCartController } from '../../components/BrokenComponents/BrokenCartController';

export const HomePage = () => {
  const [hotProducts, setHotProducts] = useState<Product[]>([]);
  const [newProducts, setNewProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([getHotProducts(), getBrandNewProducts()])
      .then(([hot, brandNew]) => {
        setHotProducts(hot);
        setNewProducts(brandNew);
      })
      // eslint-disable-next-line no-console
      .catch(err => console.error('Error loading homepage data', err))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px 16px' }}>
      <h1 className="visually-hidden">Product Catalog</h1>

      <BannerSlider />

      {/* Render the broken test components */}
      <div
        style={{
          border: '4px dashed red',
          padding: '15px',
          margin: '20px 0',
          borderRadius: '10px',
        }}
      >
        <h2 style={{ color: 'red', textAlign: 'center', marginBottom: '15px' }}>
          ⚠️ WARNING: Architecture & Memoization Testing Area ⚠️
        </h2>
        <BrokenCartController />
        {newProducts.length > 0 && (
          <BrokenProductList
            products={newProducts}
            onItemClick={product => {
              // eslint-disable-next-line no-console
              console.log('Clicked product in broken list:', product);
            }}
          />
        )}
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '50px' }}>Loading...</div>
      ) : (
        <>
          <ProductsSlider
            title="Brand new models"
            products={newProducts}
            hideOldPrice={true}
          />

          <ShopByCategory />

          <ProductsSlider title="Hot prices" products={hotProducts} />
        </>
      )}
    </div>
  );
};
