import { getProducts, products, searchProducts } from './products';

describe('fake grocery API', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('generates 200 products with 20-product pages', async () => {
    expect(products).toHaveLength(200);
    const firstPage = getProducts(1);
    await jest.advanceTimersByTimeAsync(901);
    await expect(firstPage).resolves.toHaveLength(20);

    const lastPage = getProducts(10);
    await jest.advanceTimersByTimeAsync(901);
    await expect(lastPage).resolves.toHaveLength(20);

    const beyondLastPage = getProducts(11);
    await jest.advanceTimersByTimeAsync(901);
    await expect(beyondLastPage).resolves.toHaveLength(0);
  });

  it('creates duplicate IDs while preserving unique row keys', () => {
    const duplicateIds = products.filter((product) => product.id === products[0].id);
    expect(duplicateIds.length).toBeGreaterThan(1);
    expect(new Set(products.map((product) => product.rowKey)).size).toBe(products.length);
  });

  it('includes messy products without crashing', () => {
    expect(products.some((product) => product.image === null)).toBe(true);
    expect(products.some((product) => product.price === null)).toBe(true);
    expect(products.every((product) =>
      product.description.toLowerCase().includes(product.category.toLowerCase())
    )).toBe(true);
  });

  it('searches names and categories case-insensitively', async () => {
    const search = searchProducts('APPLE');
    await jest.advanceTimersByTimeAsync(501);
    const results = await search;
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((product) =>
      `${product.name} ${product.category}`.toLowerCase().includes('apple')
    )).toBe(true);
  });

  it('waits 300-1500ms and fails about 15% of requests', async () => {
    const random = jest.spyOn(Math, 'random')
      .mockReturnValueOnce(0)
      .mockReturnValueOnce(0.5)
      .mockReturnValueOnce(0.9999)
      .mockReturnValueOnce(0.5)
      .mockReturnValueOnce(0.5)
      .mockReturnValueOnce(0.1);

    const fastest = getProducts(1);
    await jest.advanceTimersByTimeAsync(299);
    await expect(Promise.race([fastest, Promise.resolve('pending')])).resolves.toBe('pending');
    await jest.advanceTimersByTimeAsync(1);
    await expect(fastest).resolves.toHaveLength(20);

    const slowest = getProducts(1);
    await jest.advanceTimersByTimeAsync(1499);
    await expect(Promise.race([slowest, Promise.resolve('pending')])).resolves.toBe('pending');
    await jest.advanceTimersByTimeAsync(1);
    await expect(slowest).resolves.toHaveLength(20);

    const failed = getProducts(1);
    const failure = expect(failed).rejects.toThrow('temporarily unavailable');
    await jest.advanceTimersByTimeAsync(901);
    await failure;
    expect(random).toHaveBeenCalledTimes(6);
  });

  it('makes short searches slower than longer searches', async () => {
    let shortResolved = false;
    const short = searchProducts('a').then((value) => {
      shortResolved = true;
      return value;
    });
    const long = searchProducts('apple');
    await jest.advanceTimersByTimeAsync(500);
    await long;
    expect(shortResolved).toBe(false);
    await jest.advanceTimersByTimeAsync(700);
    await short;
    expect(shortResolved).toBe(true);
  });
});
