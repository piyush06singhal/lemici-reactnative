export type Product = {
  id: number;
  rowKey: string;
  name: string;
  category: string;
  price: number | null;
  image: string | null;
  description: string;
  emoji?: string;
};

const categories = ['Fruits', 'Vegetables', 'Dairy', 'Bakery', 'Pantry', 'Drinks'];
const names = ['Apple', 'Milk', 'Bread', 'Banana', 'Carrot', 'Cheese', 'Rice', 'Orange', 'Eggs', 'Tomato'];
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
  const name = `${names[index % names.length]} ${index + 1}`;
  const category = categories[index % categories.length];
  return {
    id,
    rowKey: `product-${index}-${id}`,
    name,
    category,
    price: index % 29 === 0 ? null : Number((1.5 + (index % 50) * 0.37).toFixed(2)),
    image: index % 31 === 0 ? null : `https://picsum.photos/seed/grocery-${index}/300/300`,
    description: `Fresh ${name.toLowerCase()} from the ${categories[index % categories.length].toLowerCase()} aisle.`,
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
