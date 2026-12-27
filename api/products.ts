export const productImageKeys = [
  'apple',
  'milk',
  'bread',
  'banana',
  'carrot',
  'cheese',
  'rice',
  'orange',
  'eggs',
  'tomato',
] as const;

export type ProductImageKey = (typeof productImageKeys)[number];
type ProductCategory = 'Fruits' | 'Vegetables' | 'Dairy' | 'Bakery' | 'Pantry' | 'Drinks';

export type Product = {
  id: number;
  rowKey: string;
  name: string;
  category: string;
  price: number | null;
  image: ProductImageKey | null;
  description: string;
  emoji?: string;
};

const names: ProductImageKey[] = [...productImageKeys];
const displayNames: Record<ProductImageKey, string> = {
  apple: 'Apple',
  milk: 'Milk',
  bread: 'Bread',
  banana: 'Banana',
  carrot: 'Carrot',
  cheese: 'Cheese',
  rice: 'Rice',
  orange: 'Orange',
  eggs: 'Eggs',
  tomato: 'Tomato',
};
const categoryByImageKey: Record<ProductImageKey, ProductCategory> = {
  apple: 'Fruits',
  milk: 'Dairy',
  bread: 'Bakery',
  banana: 'Fruits',
  carrot: 'Vegetables',
  cheese: 'Dairy',
  rice: 'Pantry',
  orange: 'Fruits',
  eggs: 'Dairy',
  tomato: 'Vegetables',
};
const emojis: Record<string, string> = {
  Fruits: '🍎',
  Vegetables: '🥕',
  Dairy: '🥛',
  Bakery: '🥖',
  Pantry: '🍚',
  Drinks: '🥤',
};

export const products: Product[] = Array.from({ length: 200 }, (_, index) => {
  const id = index < 8 ? 100 + (index % 4) : 1000 + index;
  const imageKey = names[index % names.length];
  const name = `${displayNames[imageKey]} ${index + 1}`;
  const category = categoryByImageKey[imageKey];
  return {
    id,
    rowKey: `product-${index}-${id}`,
    name,
    category,
    price: index % 29 === 0 ? null : Number((1.5 + (index % 50) * 0.37).toFixed(2)),
    image: index % 31 === 0 ? null : imageKey,
    description: `Fresh ${name.toLowerCase()} from the ${category.toLowerCase()} aisle.`,
    emoji: emojis[category],
  };
});

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function unreliableResponse<T>(value: T, wait: number): Promise<T> {
  await delay(wait);
  if (Math.random() < 0.15) throw new Error('The grocery service is temporarily unavailable.');
  return value;
}

export async function getProducts(page: number): Promise<Product[]> {
  const start = Math.max(0, (page - 1) * 20);
  const slice = products.slice(start, start + 20);
  return unreliableResponse(slice, 300 + Math.floor(Math.random() * 1201));
}

export async function searchProducts(query: string): Promise<Product[]> {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];
  const matches = products.filter((product) =>
    `${product.name} ${product.category}`.toLowerCase().includes(normalized),
  );
  const wait = 300 + Math.max(0, 900 - normalized.length * 170) + Math.floor(Math.random() * 300);
  return unreliableResponse(matches, wait);
}
