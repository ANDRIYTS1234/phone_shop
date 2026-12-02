import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../../api/products';
import styles from './ShopByCategory.module.scss';

export const ShopByCategory = () => {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    getProducts()
      .then(products => {
        const result: Record<string, number> = {};

        products.forEach(({ category }) => {
          result[category] = (result[category] || 0) + 1;
        });

        setCounts(result);
      })
      .catch(() => setCounts({}));
  }, []);

  const formatCount = (category: string) =>
    category in counts ? `${counts[category]} models` : '';

  return (
    <section className={styles.category}>
      <h2 className={styles.category__title}>Shop by category</h2>

      <div className={styles.category__grid}>
        <Link to="/phones" className={styles.category__card}>
          <div className={styles.category__photo_wrap}>
            <img
              src="./img/category-phones.webp"
              loading="lazy"
              decoding="async"
              alt="Mobile phones"
              className={styles.category__photo}
            />
          </div>
          <div className={styles.category__info}>
            <h3 className={styles.category__name}>Mobile phones</h3>
            <span className={styles.category__count}>
              {formatCount('phones')}
            </span>
          </div>
        </Link>

        <Link to="/tablets" className={styles.category__card}>
          <div className={styles.category__photo_wrap}>
            <img
              src="./img/category-tablets.webp"
              loading="lazy"
              decoding="async"
              alt="Tablets"
              className={styles.category__photo}
            />
          </div>
          <div className={styles.category__info}>
            <h3 className={styles.category__name}>Tablets</h3>
            <span className={styles.category__count}>
              {formatCount('tablets')}
            </span>
          </div>
        </Link>

        <Link to="/accessories" className={styles.category__card}>
          <div className={styles.category__photo_wrap}>
            <img
              src="./img/category-accessories.webp"
              loading="lazy"
              decoding="async"
              alt="Accessories"
              className={styles.category__photo}
            />
          </div>
          <div className={styles.category__info}>
            <h3 className={styles.category__name}>Accessories</h3>
            <span className={styles.category__count}>
              {formatCount('accessories')}
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
};
