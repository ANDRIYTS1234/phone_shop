/* eslint-disable no-console */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-param-reassign */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import { store } from '../../store';
import { addToCart } from '../../store/cartSlice';

export const BrokenCartController: React.FC = () => {
  const [renderCount, setRenderCount] = useState(0);
  const [cartCount, setCartCount] = useState(0);

  // 1. Direct Redux store access and direct state mutation
  const state = store.getState();
  const currentItems = state.cart.items;

  // 2. Direct DOM manipulation bypassing React's virtual DOM
  useEffect(() => {
    const el = document.getElementById('bad-dom-cart-counter');

    if (el) {
      el.innerText = `Direct DOM count: ${currentItems.length}`;
      el.style.color = currentItems.length > 0 ? 'green' : 'red';
      el.style.fontSize = '20px';
    }
  }); // Runs on every render

  // 3. Manual Redux subscribe inside useEffect WITH NO CLEANUP (Memory Leak)
  // And it updates local state, which triggers renders
  useEffect(() => {
    store.subscribe(() => {
      console.log('Redux store updated! Callback triggered.');
      const newItems = store.getState().cart.items;

      setCartCount(newItems.length);
    });
  }, []); // Subscribes once, but never unsubscribes!

  // 4. Unconditional state update causing infinite render loop
  // We'll set a local counter state on every render, but protect it slightly so it doesn't crash the browser instantly,
  // or we can make it run on every render using useEffect.
  useEffect(() => {
    // This runs on every render and sets state, causing an infinite loop of re-renders.
    // The checking agent should flag this as a critical hook issue.
    setRenderCount(prev => prev + 1);
  }); // No dependency array!

  // 5. Direct Redux state mutation function
  const handleMutateReduxDirectly = () => {
    console.log('Mutating Redux store directly...');
    const fakeProduct = {
      id: `broken-${Date.now()}`,
      category: 'phones',
      name: 'Broken Hacky Phone',
      fullPrice: 999,
      price: 1,
      screen: 'broken',
      capacity: 'broken',
      color: 'broken',
      ram: 'broken',
      year: 2026,
      image: '',
    };

    // VIOLATION: Directly pushing to the state array retrieved from store.getState()
    // This bypasses dispatch and doesn't trigger Redux Toolkit's Immer protection since we're outside reducer
    state.cart.items.push({
      id: fakeProduct.id,
      quantity: 1,
      product: fakeProduct,
    });

    // We can also dispatch normally but we want to break it
    console.log(
      'Mutated state cart items directly: ',
      store.getState().cart.items,
    );
  };

  const handleCorrectDispatch = () => {
    // VIOLATION: Calling store.dispatch directly instead of using useAppDispatch hook
    const fakeProduct = {
      id: `normal-${Date.now()}`,
      category: 'phones',
      name: 'Directly Dispatched Phone',
      fullPrice: 500,
      price: 450,
      screen: '6.1',
      capacity: '128GB',
      color: 'Black',
      ram: '6GB',
      year: 2026,
      image: '',
    };

    store.dispatch(addToCart(fakeProduct));
  };

  return (
    <div
      style={{
        // 6. Inline styles for styling layout and interactive state
        border: '3px double red',
        backgroundColor: '#fff9e6',
        padding: '24px',
        borderRadius: '10px',
        margin: '20px 0',
      }}
      className="broken-cart-controller_container--active__box" // 7. BEM Violation
    >
      <h3 style={{ color: '#e68a00', marginBottom: '8px' }}>
        Broken Cart Controller (Redux & DOM & Loop Test)
      </h3>

      <div style={{ margin: '8px 0', color: '#555' }}>
        <span>Renders detected: </span>
        <strong style={{ color: 'red' }}>{renderCount}</strong>
      </div>

      <div style={{ margin: '8px 0', color: '#555' }}>
        <span>React state count: </span>
        <strong>{cartCount}</strong>
      </div>

      {/* Direct DOM target */}
      <div
        id="bad-dom-cart-counter"
        style={{ margin: '12px 0', padding: '6px', border: '1px solid black' }}
      >
        Placeholder for direct DOM manipulation
      </div>

      <div
        style={{
          display: 'flex',
          gap: '10px',
          marginTop: '16px',
        }}
      >
        <button
          type="button"
          onClick={handleMutateReduxDirectly}
          style={{
            backgroundColor: '#ff3333',
            color: 'white',
            border: 'none',
            padding: '10px 14px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          Mutate Redux Directly
        </button>

        <button
          type="button"
          onClick={handleCorrectDispatch}
          style={{
            backgroundColor: '#ff9933',
            color: 'white',
            border: 'none',
            padding: '10px 14px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          Direct store.dispatch()
        </button>
      </div>
    </div>
  );
};
