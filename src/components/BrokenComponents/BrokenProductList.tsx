/* eslint-disable no-console */
/* eslint-disable no-param-reassign */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react/jsx-key */
/* eslint-disable react/jsx-no-bind */
import React, { useState } from 'react';
import { Product } from '../../types/Product';

interface Props {
  products: Product[];
  onItemClick: (product: Product) => void;
}

export const BrokenProductList: React.FC<Props> = ({
  products,
  onItemClick,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  // 1. Direct prop mutation (anti-pattern)
  products.forEach(product => {
    // modifying prop directly which is strict anti-pattern in React
    product.year = product.year || 2026;
  });

  // 2. Heavy unmemoized calculation in the render path
  console.log('BrokenProductList rendering...');
  const filteredProducts = products.filter(product => {
    // Heavy computational loop simulation
    let sum = 0;

    for (let i = 0; i < 5000000; i++) {
      sum += Math.sqrt(i) * Math.sin(i);
    }

    // Just to keep the lint happy and use sum
    if (sum === -1) {
      console.log('Impossible');
    }

    return product.name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // 3. Defining a nested component inside another component (anti-pattern)
  // This causes the nested component to be re-created on every render, destroying its DOM state.
  const BrokenProductItem: React.FC<{ item: Product }> = ({ item }) => {
    const [clickCount, setClickCount] = useState(0);

    return (
      <div
        className="broken-list_wrapper--active__item-box_inner-class" // 4. Violation of BEM methodology
        style={{
          // 5. Inline styling for layout and complex style structures
          display: 'flex',
          flexDirection: 'column',
          border: '3px solid #ff007f',
          backgroundColor: '#ffe6f2',
          padding: '12px',
          borderRadius: '8px',
          margin: '10px 0',
          cursor: 'pointer',
          boxShadow: '0px 4px 10px rgba(255, 0, 127, 0.3)',
          transition: 'all 0.3s ease',
        }}
        onClick={() => {
          setClickCount(prev => prev + 1);
          onItemClick(item);
        }}
      >
        <span
          style={{ fontWeight: 'bold', fontSize: '18px', color: '#b30059' }}
        >
          {item.name}
        </span>
        <span style={{ color: '#666', fontSize: '12px' }}>
          Clicked: {clickCount} times (will reset on parent render!)
        </span>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '8px',
          }}
        >
          <span style={{ textDecoration: 'line-through', color: '#999' }}>
            ${item.fullPrice}
          </span>
          <span style={{ color: '#e60000', fontWeight: 'bold' }}>
            ${item.price}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        padding: '20px',
        backgroundColor: '#fff0f5',
        borderRadius: '12px',
        margin: '24px 0',
        border: '2px dashed #ff007f',
      }}
    >
      <h3 style={{ color: '#cc0066', marginBottom: '12px' }}>
        Broken Product List (Memoization & Renders Test)
      </h3>

      <input
        type="text"
        placeholder="Search product..."
        value={searchTerm}
        onChange={e => setSearchTerm(e.target.value)}
        style={{
          width: '100%',
          padding: '8px 12px',
          border: '2px solid #ff007f',
          borderRadius: '4px',
          marginBottom: '16px',
        }}
      />

      <div className="broken-products-list">
        {filteredProducts.map(product => (
          // 6. Using Math.random() as key (major key rendering anti-pattern)
          <BrokenProductItem key={Math.random()} item={product} />
        ))}
      </div>
    </div>
  );
};
