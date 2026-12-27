jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import type { Product } from '../api/products';
import {
  addCartItem,
  calculateCartTotal,
  changeCartQuantity,
  removeCartItem,
  type CartItem,
} from './CartContext';

const product: Product = {
  id: 1,
  rowKey: 'product-1',
  name: 'Apple',
  category: 'Fruits',
  price: 2.5,
  image: null,
  description: 'Fresh apple',
};

describe('cart helpers', () => {
  it('adds a product once and increments it on a duplicate add', () => {
    const once = addCartItem([], product);
    expect(once).toHaveLength(1);
    expect(once[0].quantity).toBe(1);
    expect(addCartItem(once, product)[0].quantity).toBe(2);
  });

  it('changes quantity and removes at zero', () => {
    const cart: CartItem[] = [{ ...product, quantity: 1 }];
    expect(changeCartQuantity(cart, product.rowKey, 3)[0].quantity).toBe(3);
    expect(changeCartQuantity(cart, product.rowKey, 0)).toHaveLength(0);
  });

  it('removes items and never includes null prices in the total', () => {
    const cart: CartItem[] = [
      { ...product, quantity: 2 },
      { ...product, id: 2, rowKey: 'product-2', price: null, quantity: 4 },
    ];
    expect(removeCartItem(cart, product.rowKey)).toHaveLength(1);
    expect(calculateCartTotal(cart)).toBe(5);
  });

  it('ignores invalid quantities instead of allowing a NaN total', () => {
    const cart: CartItem[] = [{ ...product, quantity: Number.NaN }];
    expect(calculateCartTotal(cart)).toBe(0);
    expect(changeCartQuantity(cart, product.rowKey, Number.NaN)).toBe(cart);
  });
});
