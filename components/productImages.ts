import type { ImageSourcePropType } from 'react-native';
import type { Product, ProductImageKey } from '../api/products';

const productImages: Record<ProductImageKey, ImageSourcePropType> = {
  apple: require('../assets/products/apple.jpg'),
  milk: require('../assets/products/milk.jpg'),
  bread: require('../assets/products/bread.jpg'),
  banana: require('../assets/products/banana.jpg'),
  carrot: require('../assets/products/carrot.jpg'),
  cheese: require('../assets/products/cheese.jpg'),
  rice: require('../assets/products/rice.jpg'),
  orange: require('../assets/products/orange.jpg'),
  eggs: require('../assets/products/eggs.jpg'),
  tomato: require('../assets/products/tomato.jpg'),
};

const categoryFallback: Record<string, ProductImageKey> = {
  Fruits: 'apple',
  Vegetables: 'carrot',
  Dairy: 'milk',
  Bakery: 'bread',
  Pantry: 'rice',
  Drinks: 'orange',
};

function isProductImageKey(value: unknown): value is ProductImageKey {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(productImages, value);
}

export function getProductImageSource(product: Pick<Product, 'image' | 'name' | 'category'>): ImageSourcePropType {
  if (isProductImageKey(product.image)) return productImages[product.image];

  const nameKey = typeof product.name === 'string'
    ? product.name.trim().split(/\s+/)[0]?.toLowerCase()
    : null;
  if (isProductImageKey(nameKey)) return productImages[nameKey];

  return productImages[categoryFallback[product.category] ?? 'apple'];
}
