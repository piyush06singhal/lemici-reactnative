import { getProducts, products, searchProducts } from './products';

describe('fake grocery API', () => {
  beforeEach(() => {
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('generates 200 products with 20-product pages', async () => {
    expect(products).toHaveLength(200);
    await expect(getProducts(1)).resolves.toHaveLength(20);
    await expect(getProducts(10)).resolves.toHaveLength(20);
  });

  it('creates duplicate IDs while preserving unique row keys', () => {
    const duplicateIds = products.filter((product) => product.id === products[0].id);
    expect(duplicateIds.length).toBeGreaterThan(1);
    expect(new Set(products.map((product) => product.rowKey)).size).toBe(products.length);
  });

  it('includes messy products without crashing', () => {
    expect(products.some((product) => product.image === null)).toBe(true);
    expect(products.some((product) => product.price === null)).toBe(true);
  });

  it('searches names and categories case-insensitively', async () => {
    const results = await searchProducts('APPLE');
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((product) =>
      `${product.name} ${product.category}`.toLowerCase().includes('apple')
    )).toBe(true);
  });
});
