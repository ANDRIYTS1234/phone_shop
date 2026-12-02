import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import cn from 'classnames';
import { getSubNavLink, NAV_ITEMS } from '../../constants/navigation';
import { useAppSelector } from '../../store/hooks';
import styles from './MobileMenu.module.scss';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileMenu = ({ isOpen, onClose }: Props) => {
  // Розкрито одночасно лише одне підменю
  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  const toggleItem = (to: string) => {
    setExpandedItem(current => (current === to ? null : to));
  };

  const cartItems = useAppSelector(state => state.cart.items);
  const favoritesItems = useAppSelector(state => state.favorites.items);

  const cartTotalQuantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );
  const favTotalQuantity = favoritesItems.length;

  return (
    <aside className={cn(styles.menu, { [styles['menu--open']]: isOpen })}>
      <nav className={styles.menu__nav}>
        {NAV_ITEMS.map(item => {
          const isExpanded = expandedItem === item.to;
          const submenuId = `mobile-submenu-${item.text.toLowerCase()}`;

          return (
            <div key={item.to} className={styles.menu__item}>
              <div className={styles.menu__row}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    cn(styles.menu__link, {
                      [styles['menu__link--active']]: isActive,
                    })
                  }
                  onClick={onClose}
                >
                  {item.text}
                </NavLink>

                {item.children && (
                  <button
                    type="button"
                    className={cn(styles.menu__toggle, {
                      [styles['menu__toggle--open']]: isExpanded,
                    })}
                    aria-label={`${isExpanded ? 'Hide' : 'Show'} ${item.text} models`}
                    aria-expanded={isExpanded}
                    aria-controls={submenuId}
                    onClick={() => toggleItem(item.to)}
                  />
                )}
              </div>

              {item.children && isExpanded && (
                <ul id={submenuId} className={styles.menu__submenu}>
                  {item.children.map(child => (
                    <li key={child.model}>
                      <Link
                        to={getSubNavLink(item, child)}
                        className={styles.menu__sublink}
                        onClick={onClose}
                      >
                        {child.text}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      <div className={styles.menu__footer}>
        <NavLink
          to="/favorites"
          onClick={onClose}
          className={({ isActive }) =>
            cn(styles.menu__icon_wrap, {
              [styles['menu__icon_wrap--active']]: isActive,
            })
          }
        >
          <img src="./img/heart.png" alt="Favorites" />
          {favTotalQuantity > 0 && (
            <span className={styles.menu__badge}>{favTotalQuantity}</span>
          )}
        </NavLink>

        <NavLink
          to="/cart"
          onClick={onClose}
          className={({ isActive }) =>
            cn(styles.menu__icon_wrap, {
              [styles['menu__icon_wrap--active']]: isActive,
            })
          }
        >
          <img src="./img/bag.png" alt="Cart" />
          {cartTotalQuantity > 0 && (
            <span className={styles.menu__badge}>{cartTotalQuantity}</span>
          )}
        </NavLink>
      </div>
    </aside>
  );
};
