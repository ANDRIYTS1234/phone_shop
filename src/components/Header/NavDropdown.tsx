import { FocusEvent, KeyboardEvent, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import cn from 'classnames';
import { getSubNavLink, NavItem } from '../../constants/navigation';
import styles from './Header.module.scss';

interface Props {
  item: NavItem;
  linkClassName: ({ isActive }: { isActive: boolean }) => string;
}

// Пункт головного меню з підменю: відкривається при наведенні
// та з клавіатури (Tab), закривається при кліку, Escape або втраті фокусу.
export const NavDropdown = ({ item, linkClassName }: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const submenuId = `submenu-${item.text.toLowerCase()}`;

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsOpen(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div
      className={styles.header__item}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onFocus={() => setIsOpen(true)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    >
      <NavLink
        to={item.to}
        className={linkClassName}
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-controls={submenuId}
      >
        {item.text}
        <span
          className={cn(styles.header__chevron, {
            [styles['header__chevron--open']]: isOpen,
          })}
          aria-hidden="true"
        />
      </NavLink>

      <ul
        id={submenuId}
        className={cn(styles.header__submenu, {
          [styles['header__submenu--open']]: isOpen,
        })}
      >
        <li>
          <Link
            to={item.to}
            className={cn(
              styles.header__sublink,
              styles['header__sublink--all'],
            )}
            onClick={() => setIsOpen(false)}
          >
            All {item.text.toLowerCase()}
          </Link>
        </li>
        {item.children?.map(child => (
          <li key={child.model}>
            <Link
              to={getSubNavLink(item, child)}
              className={styles.header__sublink}
              onClick={() => setIsOpen(false)}
            >
              {child.text}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};
