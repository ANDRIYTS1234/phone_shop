// Єдине джерело пунктів меню для хедера (десктоп) і мобільного меню.
// Пункт підменю відкриває каталог з фільтром за моделлю (?model=...).
// "Apple iPhone 14" показує всю лінійку: iPhone 14 і iPhone 14 Pro.

export interface SubNavItem {
  text: string;
  model: string;
}

export interface NavItem {
  to: string;
  text: string;
  children?: SubNavItem[];
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', text: 'Home' },
  {
    to: '/phones',
    text: 'Phones',
    children: [
      { text: 'iPhone 14', model: 'Apple iPhone 14' },
      { text: 'iPhone 13', model: 'Apple iPhone 13' },
      { text: 'iPhone 12', model: 'Apple iPhone 12' },
      { text: 'iPhone 11', model: 'Apple iPhone 11' },
      { text: 'iPhone XS', model: 'Apple iPhone XS' },
      { text: 'iPhone XR', model: 'Apple iPhone XR' },
      { text: 'iPhone 8', model: 'Apple iPhone 8' },
      { text: 'iPhone 7', model: 'Apple iPhone 7' },
    ],
  },
  {
    to: '/tablets',
    text: 'Tablets',
    children: [
      { text: 'iPad Pro', model: 'Apple iPad Pro' },
      { text: 'iPad Air', model: 'Apple iPad Air' },
      { text: 'iPad mini', model: 'Apple iPad Mini' },
      { text: 'iPad 10.2', model: 'Apple iPad 10.2' },
    ],
  },
  {
    to: '/accessories',
    text: 'Accessories',
    children: [
      { text: 'Apple Watch Series 6', model: 'Apple Watch Series 6' },
      { text: 'Apple Watch Series 5', model: 'Apple Watch Series 5' },
      { text: 'Apple Watch Series 4', model: 'Apple Watch Series 4' },
      { text: 'Apple Watch Series 3', model: 'Apple Watch Series 3' },
      { text: 'Apple Watch SE', model: 'Apple Watch SE' },
    ],
  },
];

export const getSubNavLink = (item: NavItem, child: SubNavItem) =>
  `${item.to}?${new URLSearchParams({ model: child.model })}`;
