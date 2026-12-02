import { Link } from 'react-router-dom';
import cn from 'classnames';
import { Product } from '../../types/Product';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { addToCart } from '../../store/cartSlice';
import { toggleFavorite } from '../../store/favoritesSlice';
import styles from './ProductCard.module.scss';
import { getImageUrl } from '../../api/getImageUrl';
import {
  getProductFullPrice,
  getProductImage,
  getProductKey,
  getProductLink,
  getProductPrice,
} from '../../utils/product';

interface Props {
  product: Product;
  hideOldPrice?: boolean;
}

export const ProductCard = ({ product, hideOldPrice }: Props) => {
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector(state => state.cart.items);
  const favoritesItems = useAppSelector(state => state.favorites.items);

  const productKey = getProductKey(product);
  const isAddedToCart = cartItems.some(item => item.id === productKey);
  const isFavorite = favoritesItems.some(
    item => getProductKey(item) === productKey,
  );

  const productLink = getProductLink(product);
  const fullPrice = getProductFullPrice(product);

  const handleAddToCart = () => {
    if (!isAddedToCart) {
      dispatch(addToCart(product));
    }
  };

  const imageSrc = getImageUrl(getProductImage(product));

  return (
    <div className={styles.card}>
      <Link to={productLink} className={styles.card__image_link}>
        <img src={imageSrc} alt={product.name} className={styles.card__image} />
      </Link>

      <Link to={productLink} className={styles.card__title}>
        {product.name}
      </Link>

      <div className={styles.card__prices}>
        <span className={styles.card__price_current}>
          ${getProductPrice(product)}
        </span>
        {!hideOldPrice && !!fullPrice && (
          <span className={styles.card__price_full}>${fullPrice}</span>
        )}
      </div>

      <hr className={styles.card__divider} />

      <div className={styles.card__specs}>
        <div className={styles.card__spec}>
          <span className={styles.card__spec_title}>Screen</span>
          <span className={styles.card__spec_value}>{product.screen}</span>
        </div>
        <div className={styles.card__spec}>
          <span className={styles.card__spec_title}>Capacity</span>
          <span className={styles.card__spec_value}>{product.capacity}</span>
        </div>
        <div className={styles.card__spec}>
          <span className={styles.card__spec_title}>RAM</span>
          <span className={styles.card__spec_value}>{product.ram}</span>
        </div>
      </div>

      <div className={styles.card__actions}>
        <button
          type="button"
          onClick={handleAddToCart}
          className={cn(styles.card__button, {
            [styles.card__button_add]: !isAddedToCart,
            [styles.card__button_added]: isAddedToCart,
          })}
        >
          {isAddedToCart ? 'Added' : 'Add to cart'}
        </button>

        <button
          type="button"
          className={cn(styles.card__button, styles.card__button_fav, {
            [styles['card__button_fav--active']]: isFavorite,
          })}
          onClick={() => dispatch(toggleFavorite(product))}
        >
          <img
            src={isFavorite ? './img/heart-filled.png' : './img/heart.png'}
            alt="Favorite"
            className={styles.card__fav_icon}
          />
        </button>
      </div>
    </div>
  );
};
