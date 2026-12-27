import { products, productImageKeys } from '../api/products';
import { getProductImageSource } from './productImages';

describe('bundled product photos', () => {
  it('provides a local photo source for every product photo key', () => {
    for (const image of productImageKeys) {
      expect(getProductImageSource({ image, name: '', category: 'Unknown' })).toBeDefined();
    }
  });

  it('shows a relevant real photo when the fake API deliberately omits one', () => {
    const withoutImage = products.filter((product) => product.image === null);
    expect(withoutImage.length).toBeGreaterThan(0);
    for (const product of withoutImage) {
      expect(getProductImageSource(product)).toBeDefined();
      expect(product.description.toLowerCase()).toContain(product.category.toLowerCase());
      expect(product.description.toLowerCase()).toContain(product.name.split(' ')[0].toLowerCase());
    }
  });
});
