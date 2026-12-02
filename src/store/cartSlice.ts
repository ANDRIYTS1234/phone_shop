/* eslint-disable no-param-reassign */
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem } from '../types/CartItem';
import { Product } from '../types/Product';
import { getProductKey } from '../utils/product';

export interface CartState {
  items: CartItem[];
}

const loadCartFromStorage = (): CartItem[] => {
  try {
    const saved = localStorage.getItem('cart');
    const items: CartItem[] = saved ? JSON.parse(saved) : [];

    // Перераховуємо id, щоб старі записи (з числовим id) теж мали спільний ключ
    return Array.isArray(items)
      ? items.map(item => ({ ...item, id: getProductKey(item.product) }))
      : [];
  } catch (e) {
    return [];
  }
};

const initialState: CartState = {
  items: loadCartFromStorage(),
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<Product>) => {
      const product = action.payload;
      const id = getProductKey(product);
      const existingItem = state.items.find(cartItem => cartItem.id === id);

      if (existingItem) {
        return;
      }

      state.items.push({
        id,
        quantity: 1,
        product,
      });
    },

    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(
        cartItem => cartItem.id !== action.payload,
      );
    },

    updateQuantity: (
      state,
      action: PayloadAction<{ id: string; quantity: number }>,
    ) => {
      const { id, quantity } = action.payload;
      const itemToUpdate = state.items.find(cartItem => cartItem.id === id);

      if (itemToUpdate && quantity > 0) {
        itemToUpdate.quantity = quantity;
      }
    },

    clearCart: state => {
      state.items = [];
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } =
  cartSlice.actions;

export default cartSlice.reducer;
