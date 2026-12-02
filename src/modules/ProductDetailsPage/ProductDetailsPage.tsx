import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Product } from '../../types/Product';
import { getProductDetails, getSuggestedProducts } from '../../api/products';
import { Breadcrumbs } from '../../components/Breadcrumbs/Breadcrumbs';
import { ProductsSlider } from '../../components/ProductsSlider/ProductsSlider';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { addToCart } from '../../store/cartSlice';
import { toggleFavorite } from '../../store/favoritesSlice';
import cn from 'classnames';
import styles from './ProductDetailsPage.module.scss';
import { getImageUrl } from '../../api/getImageUrl';
import { NotFoundError } from '../../api/fetchClient';
import { useFetch } from '../../hooks/useFetch';
import { Loader } from '../../components/Loader/Loader';
import { ErrorMessage } from '../../components/ErrorMessage/ErrorMessage';
import { ShareButtons } from '../../components/ShareButtons/ShareButtons';
import { getProductKey } from '../../utils/product';

// Ключі без пробілів: "space gray" і "spacegray" дають один колір
const COLOR_HEX: Record<string, string> = {
  black: '#1F2020',
  spacegray: '#4C4C4C',
  spaceblack: '#403E3D',
  silver: '#F0F0F0',
  white: '#FBFBFB',
  gold: '#F3D2B3',
  rosegold: '#F6CDC4',
  yellow: '#FFE681',
  green: '#AEE1CD',
  midnightgreen: '#4E5851',
  purple: '#D1CDDA',
  red: '#C92127',
  coral: '#F96F59',
  midnight: '#232A31',
  blue: '#215E7C',
  skyblue: '#B9D3E8',
  sierrablue: '#9BB5CE',
  pink: '#FAE0D8',
  graphite: '#54524F',
  starlight: '#F9F3EE',
};

const getColorHex = (color: string) =>
  COLOR_HEX[color.toLowerCase().replace(/\s/g, '')] || '#ccc';

export const ProductDetailsPage = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const {
    data: result,
    isLoading,
    error,
    retry,
  } = useFetch(() => getProductDetails(productId || ''), [productId]);

  // Рекомендації завантажуємо окремо: якщо вони не прийдуть,
  // сторінка товару все одно відкриється, просто без слайдера
  const { data: suggested } = useFetch(
    () => getSuggestedProducts(productId),
    [productId],
  );

  const product = result?.details || null;
  const summary = result?.summary || null;
  const variants = result?.variants || [];

  const [mainImage, setMainImage] = useState('');

  const cartItems = useAppSelector(state => state.cart.items);
  const favoritesItems = useAppSelector(state => state.favorites.items);

  // У кошик/обране кладемо товар з products.json, якщо він є
  const productForStore: Product | null = summary || product;
  const productKey = productForStore ? getProductKey(productForStore) : '';

  const isAddedToCart = cartItems.some(item => item.id === productKey);
  const isFavorite = favoritesItems.some(
    item => getProductKey(item) === productKey,
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [productId]);

  useEffect(() => {
    setMainImage(product?.images?.[0] || product?.image || '');
  }, [product]);

  // Шукаємо реальний варіант моделі замість того, щоб "склеювати" id з рядків
  const goToVariant = (color: string, capacity: string) => {
    if (!product) {
      return;
    }

    const variant =
      variants.find(v => v.color === color && v.capacity === capacity) ||
      variants.find(v =>
        color !== product.color ? v.color === color : v.capacity === capacity,
      );

    if (variant && variant.id !== product.id) {
      navigate(`/${variant.category}/${variant.id}`);
    }
  };

  const handleColorChange = (newColor: string) => {
    if (product && product.color !== newColor) {
      goToVariant(newColor, product.capacity);
    }
  };

  const handleCapacityChange = (newCapacity: string) => {
    if (product && product.capacity !== newCapacity) {
      goToVariant(product.color, newCapacity);
    }
  };

  const handleAddToCart = () => {
    if (productForStore && !isAddedToCart) {
      dispatch(addToCart(productForStore));
    }
  };

  const handleToggleFavorite = () => {
    if (productForStore) {
      dispatch(toggleFavorite(productForStore));
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  if (error instanceof NotFoundError) {
    return (
      <div className={styles.not_found}>
        <h1 className={styles.title}>Product not found</h1>
        <Link to="/" className={styles.not_found__link}>
          Go to Home page
        </Link>
      </div>
    );
  }

  if (error || !product) {
    return <ErrorMessage title="Could not load the product" onRetry={retry} />;
  }

  return (
    <div className={styles.container}>
      <Breadcrumbs category={product.category} productName={product.name} />

      <button
        onClick={() => navigate(`/${product.category}`)}
        className={styles.back_button}
      >
        {'<'} Back
      </button>

      <h1 className={styles.title}>{product.name}</h1>

      <div className={styles.main_grid}>
        <div className={styles.gallery}>
          <div className={styles.thumbnails}>
            {product.images?.map(img => (
              <div
                key={img}
                className={cn(styles.thumb, {
                  [styles.thumb_active]: mainImage === img,
                })}
                onClick={() => setMainImage(img)}
              >
                {/* ВИКОРИСТОВУЄМО getImageUrl */}
                <img src={getImageUrl(img)} alt="thumb" />
              </div>
            ))}
          </div>
          <div className={styles.main_image}>
            {/* ВИКОРИСТОВУЄМО getImageUrl */}
            <img src={getImageUrl(mainImage)} alt={product.name} />
          </div>
        </div>

        <div className={styles.controls}>
          <div className={styles.section}>
            <div className={styles.section_header}>
              <span className={styles.section_label}>Available colors</span>
              <span className={styles.item_id}>
                ID: {summary?.id ?? product.id}
              </span>
            </div>

            <div className={styles.colors}>
              {product.colorsAvailable.map(color => (
                <div
                  key={color}
                  className={cn(styles.color_circle, {
                    [styles.color_circle_active]: product.color === color,
                  })}
                  style={{ backgroundColor: getColorHex(color) }}
                  onClick={() => handleColorChange(color)}
                />
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <span className={styles.section_label}>Select capacity</span>
            <div className={styles.capacities}>
              {product.capacityAvailable.map(cap => (
                <div
                  key={cap}
                  className={cn(styles.cap_box, {
                    [styles.cap_box_active]: product.capacity === cap,
                  })}
                  onClick={() => handleCapacityChange(cap)}
                >
                  {cap}
                </div>
              ))}
            </div>
          </div>

          <div className={styles.price_block}>
            <span className={styles.price_discount}>
              ${product.priceDiscount || product.price}
            </span>
            <span className={styles.price_regular}>
              ${product.priceRegular || product.fullPrice}
            </span>
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className={cn(styles.add_to_cart, {
                [styles.added_to_cart]: isAddedToCart,
              })}
              onClick={handleAddToCart}
            >
              {isAddedToCart ? 'Added' : 'Add to cart'}
            </button>
            <button
              type="button"
              className={cn(styles.fav_button, {
                [styles.fav_button_active]: isFavorite,
              })}
              onClick={handleToggleFavorite}
            >
              {/* ВИКОРИСТОВУЄМО getImageUrl */}
              <img
                src={getImageUrl(
                  isFavorite ? 'img/heart-filled.png' : 'img/heart.png',
                )}
                alt="Favorite"
                className={styles.fav_icon}
              />
            </button>
          </div>

          <ShareButtons
            title={product.name}
            text={`${product.name} — $${summary?.price ?? product.priceDiscount} at Nice Gadgets`}
          />

          <div className={styles.quick_specs}>
            <div className={styles.spec_item}>
              <span>Screen</span> <span>{product.screen}</span>
            </div>
            <div className={styles.spec_item}>
              <span>Resolution</span> <span>{product.resolution}</span>
            </div>
            <div className={styles.spec_item}>
              <span>Processor</span> <span>{product.processor}</span>
            </div>
            <div className={styles.spec_item}>
              <span>RAM</span> <span>{product.ram}</span>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.details_grid}>
        <div className={styles.about}>
          <h2 className={styles.section_title}>About</h2>
          {product.description?.map(desc => (
            <div key={desc.title} className={styles.desc_block}>
              <h3>{desc.title}</h3>
              {desc.text.map((p, index) => (
                <p key={index}>{p}</p>
              ))}
            </div>
          ))}
        </div>

        <div className={styles.tech_specs}>
          <h2 className={styles.section_title}>Tech specs</h2>
          <div className={styles.specs_table}>
            <div className={styles.spec_row}>
              <span>Screen</span> <span>{product.screen}</span>
            </div>
            <div className={styles.spec_row}>
              <span>Resolution</span> <span>{product.resolution}</span>
            </div>
            <div className={styles.spec_row}>
              <span>Processor</span> <span>{product.processor}</span>
            </div>
            <div className={styles.spec_row}>
              <span>RAM</span> <span>{product.ram}</span>
            </div>
            <div className={styles.spec_row}>
              <span>Capacity</span> <span>{product.capacity}</span>
            </div>
            <div className={styles.spec_row}>
              <span>Camera</span> <span>{product.camera}</span>
            </div>
            <div className={styles.spec_row}>
              <span>Zoom</span> <span>{product.zoom}</span>
            </div>
            <div className={styles.spec_row}>
              <span>Cell</span> <span>{product.cell?.join(', ') || 'N/A'}</span>
            </div>
          </div>
        </div>
      </div>

      {suggested && suggested.length > 0 && (
        <div className={styles.suggested}>
          <ProductsSlider title="You may also like" products={suggested} />
        </div>
      )}
    </div>
  );
};
