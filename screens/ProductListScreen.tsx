import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../App';
import { getProducts, searchProducts, Product } from '../api/products';
import { ProductCard } from '../components/ProductCard';
import { useCart } from '../store/CartContext';

const CACHE_KEY = '@lemici/products';
type Props = NativeStackScreenProps<RootStackParamList, 'Products'>;

export function ProductListScreen({ navigation }: Props) {
  const { cart } = useCart();
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cacheWarning, setCacheWarning] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [sort, setSort] = useState<'default' | 'name' | 'price'>('default');
  const [retryNonce, setRetryNonce] = useState(0);
  const [category, setCategory] = useState('All');
  const [failedPage, setFailedPage] = useState<number | null>(null);
  const requestVersion = useRef(0);
  const activePageRequest = useRef<number | null>(null);
  const requestedQuery = useRef('');
  const cachedProducts = useRef<Product[]>([]);
  const networkProductsLoaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(CACHE_KEY).then((cached) => {
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          const validProducts = parsed.filter((item): item is Product =>
            item !== null &&
            typeof item === 'object' &&
            typeof item.rowKey === 'string' &&
            typeof item.name === 'string' &&
            typeof item.category === 'string'
          );
          if (!networkProductsLoaded.current) cachedProducts.current = validProducts;
          setProducts((current) =>
            current.length > 0 || requestedQuery.current.trim() || networkProductsLoaded.current
              ? current
              : validProducts
          );
        }
      }
    }).catch(() => setCacheWarning('Saved products could not be read. Refresh while online to rebuild the cache.'));
  }, []);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) =>
      setOffline(state.isConnected === false || state.isInternetReachable === false)
    );
    return unsubscribe;
  }, []);

  const loadPage = useCallback(async (nextPage = 1, refresh = false, expectedVersion?: number) => {
    const version = expectedVersion ?? ++requestVersion.current;
    if (version !== requestVersion.current || requestedQuery.current.trim()) return;
    if (nextPage > 1 && activePageRequest.current !== null) return;
    activePageRequest.current = version;
    if (nextPage === 1) setLoading(!refresh);
    else setLoadingMore(true);
    setError(null);
    setFailedPage(null);
    try {
      const state = await NetInfo.fetch();
      if (version !== requestVersion.current) return;
      if (state.isConnected === false || state.isInternetReachable === false) {
        setOffline(true);
        if (cachedProducts.current.length > 0) {
          setProducts(cachedProducts.current);
          setHasMore(false);
          setError(null);
        } else {
          setError('You are offline and no saved products are available yet.');
        }
        return;
      }
      const data = await getProducts(nextPage);
      if (version !== requestVersion.current) return;
      networkProductsLoaded.current = true;
      const next = nextPage === 1
        ? data
        : [...cachedProducts.current, ...data.filter((item) =>
          !cachedProducts.current.some((cached) => cached.rowKey === item.rowKey)
        )];
      cachedProducts.current = next;
      setProducts(next);
      setOffline(false);
      try {
        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(next));
        setCacheWarning(null);
      } catch {
        setCacheWarning('Products loaded, but could not be saved for offline use.');
      }
      if (version !== requestVersion.current) return;
      setPage(nextPage);
      setHasMore(data.length === 20);
    } catch (caught) {
      if (version === requestVersion.current) {
        setError(caught instanceof Error ? caught.message : 'Could not load products.');
        setFailedPage(nextPage);
      }
    } finally {
      if (version === requestVersion.current) {
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
      if (activePageRequest.current === version) activePageRequest.current = null;
    }
  }, []);

  useEffect(() => {
    requestedQuery.current = query;
    const token = ++requestVersion.current;
    activePageRequest.current = null;
    setFailedPage(null);
    if (!query.trim()) {
      setError(null);
      setPage(1);
      setHasMore(true);
      void loadPage(1, false, token);
      return;
    }
    setLoading(true); setError(null); setProducts([]);
    const timer = setTimeout(async () => {
      try {
        const network = await NetInfo.fetch();
        if (token !== requestVersion.current || requestedQuery.current !== query) return;
        if (network.isConnected === false || network.isInternetReachable === false) {
          const normalized = query.trim().toLowerCase();
          const cachedMatches = cachedProducts.current.filter((product) =>
            `${product.name} ${product.category}`.toLowerCase().includes(normalized)
          );
          setProducts(cachedMatches);
          setOffline(true);
          setHasMore(false);
          if (cachedMatches.length === 0) setError('You are offline and no matching saved products are available.');
          return;
        }
        const results = await searchProducts(query);
        if (token !== requestVersion.current || requestedQuery.current !== query) return;
        setProducts(results);
        setOffline(false);
        setHasMore(false);
      } catch (caught) {
        if (token !== requestVersion.current || requestedQuery.current !== query) return;
        try {
          const network = await NetInfo.fetch();
          if (token !== requestVersion.current || requestedQuery.current !== query) return;
          if (network.isConnected === false || network.isInternetReachable === false) {
            const normalized = query.trim().toLowerCase();
            const cachedMatches = cachedProducts.current.filter((product) =>
              `${product.name} ${product.category}`.toLowerCase().includes(normalized)
            );
            setProducts(cachedMatches);
            setOffline(true);
            setHasMore(false);
            if (cachedMatches.length === 0) setError('You are offline and no matching saved products are available.');
          } else {
            setError(caught instanceof Error ? caught.message : 'Search failed.');
          }
        } catch {
          if (token === requestVersion.current && requestedQuery.current === query) {
            setError(caught instanceof Error ? caught.message : 'Search failed.');
          }
        }
      } finally {
        if (token === requestVersion.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [query, retryNonce, loadPage]);

  const onRefresh = () => {
    setRefreshing(true);
    if (query.trim()) setRetryNonce((current) => current + 1);
    else void loadPage(1, true);
  };
  const onQueryChange = (value: string) => {
    requestVersion.current += 1;
    activePageRequest.current = null;
    requestedQuery.current = value;
    setQuery(value);
    setProducts([]);
    setLoading(true);
    setLoadingMore(false);
    setRefreshing(false);
    setError(null);
    setPage(1);
    setHasMore(true);
  };
  const displayed = [...products].sort((a, b) => {
    if (sort === 'name') return a.name.localeCompare(b.name);
    if (sort === 'price') return (a.price ?? Infinity) - (b.price ?? Infinity);
    return 0;
  }).filter((product) => category === 'All' || product.category === category);
  const categories = ['All', 'Fruits', 'Vegetables', 'Dairy', 'Bakery', 'Pantry', 'Drinks'];

  return (
    <SafeAreaView style={styles.container}>
      {offline ? (
        <View style={styles.offline}>
          <Text style={styles.offlineText}>Offline - showing saved products</Text>
        </View>
      ) : null}
      {cacheWarning ? <Text style={styles.cacheWarning}>{cacheWarning}</Text> : null}
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>Fresh delivery</Text>
          <Text style={styles.title}>Lemici Grocery</Text>
        </View>
        <Pressable
          style={styles.cartButton}
          accessibilityLabel={`Open cart, ${cartCount} items`}
          onPress={() => navigation.navigate('Cart')}
        >
          <Text style={styles.cartIcon}>🛒</Text>
          {cartCount > 0 ? (
            <View style={styles.cartBadge}><Text style={styles.cartBadgeText}>{cartCount}</Text></View>
          ) : null}
        </Pressable>
      </View>
      <View style={styles.searchWrap}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          value={query}
          onChangeText={onQueryChange}
          placeholder="Search groceries"
          placeholderTextColor="#91a097"
          style={styles.search}
          autoCorrect={false}
        />
        {query.length > 0 ? (
          <Pressable onPress={() => onQueryChange('')} style={styles.clearSearch} accessibilityLabel="Clear search">
            <Text style={styles.clearText}>×</Text>
          </Pressable>
        ) : null}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
        {categories.map((item) => (
          <Pressable key={item} onPress={() => setCategory(item)} style={[styles.categoryChip, category === item && styles.categoryActive]}>
            <Text style={[styles.categoryText, category === item && styles.categoryActiveText]}>{item}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>{query.trim() ? 'Search results' : category === 'All' ? 'Popular products' : category}</Text>
        <View style={styles.sortRow}>
        {(['default', 'name', 'price'] as const).map((option) => (
          <Pressable key={option} onPress={() => setSort(option)} style={[styles.sort, sort === option && styles.sortActive]}>
            <Text style={[styles.sortText, sort === option && styles.sortTextActive]}>{option === 'default' ? 'Default' : option === 'name' ? 'Name' : 'Price'}</Text>
          </Pressable>
        ))}
        </View>
      </View>
      {loading && !refreshing ? <ActivityIndicator size="large" style={styles.center} /> : null}
      {!loading && error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable
            style={styles.retry}
            onPress={() => query.trim()
              ? setRetryNonce((current) => current + 1)
              : void loadPage(failedPage ?? 1, (failedPage ?? 1) === 1)}
          >
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : null}
      {!loading && !error && displayed.length === 0 ? (
        <Text style={styles.centerText}>No products found.</Text>
      ) : null}
      {!loading || displayed.length > 0 ? (
        <FlatList
          data={displayed}
          numColumns={2}
          columnWrapperStyle={displayed.length > 1 ? styles.columns : undefined}
          keyExtractor={(item) => item.rowKey}
          renderItem={({ item }) => (
            <ProductCard product={item} onPress={() => navigation.navigate('ProductDetail', { product: item })} />
          )}
          onEndReached={() => {
            if (!query.trim() && !loading && !error && hasMore && !loadingMore) void loadPage(page + 1);
          }}
          onEndReachedThreshold={0.35}
          refreshing={refreshing}
          onRefresh={onRefresh}
          ListFooterComponent={loadingMore ? <ActivityIndicator style={styles.footer} /> : <></>}
          initialNumToRender={8}
          maxToRenderPerBatch={10}
          windowSize={7}
          removeClippedSubviews
          contentContainerStyle={[styles.list, displayed.length === 0 && styles.emptyList]}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7f8fa' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 },
  eyebrow: { color: '#7c8b82', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
  title: { color: '#17251d', fontSize: 23, fontWeight: '900', marginTop: 2 },
  cartButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#dceee3', alignItems: 'center', justifyContent: 'center' },
  cartIcon: { fontSize: 19 },
  cartBadge: { position: 'absolute', right: -3, top: -3, minWidth: 19, height: 19, borderRadius: 10, backgroundColor: '#e46b4f', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  cartBadgeText: { color: '#fff', fontSize: 10, fontWeight: '900' },
  searchWrap: { height: 48, marginHorizontal: 16, marginBottom: 10, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e6ece8', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 },
  searchIcon: { color: '#257553', fontSize: 24, marginRight: 7, transform: [{ rotate: '-20deg' }] },
  search: { flex: 1, height: 46, color: '#17251d', fontSize: 15 },
  clearSearch: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#edf1ee', alignItems: 'center', justifyContent: 'center' },
  clearText: { color: '#67756d', fontSize: 20, lineHeight: 22 },
  categoryRow: { paddingHorizontal: 16, paddingBottom: 10 },
  categoryChip: { height: 34, borderRadius: 17, borderWidth: 1, borderColor: '#dde5df', backgroundColor: '#fff', paddingHorizontal: 13, justifyContent: 'center', marginRight: 8 },
  categoryActive: { backgroundColor: '#257553', borderColor: '#257553' },
  categoryText: { color: '#65736a', fontSize: 13, fontWeight: '700' },
  categoryActiveText: { color: '#fff' },
  listHeader: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  sectionTitle: { color: '#17251d', fontSize: 17, fontWeight: '900' },
  sortRow: { flexDirection: 'row' },
  sort: { borderRadius: 12, paddingHorizontal: 8, paddingVertical: 7, marginLeft: 3 },
  sortActive: { backgroundColor: '#dfeee5' },
  sortText: { color: '#7b877f', fontSize: 11, fontWeight: '800' },
  sortTextActive: { color: '#257553' },
  offline: { backgroundColor: '#fff3cd', paddingVertical: 8, alignItems: 'center' },
  offlineText: { color: '#664d03', fontSize: 12, fontWeight: '800' },
  cacheWarning: { color: '#8a5b1d', backgroundColor: '#fff8e8', paddingHorizontal: 12, paddingVertical: 6, fontSize: 11 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  centerText: { textAlign: 'center', marginTop: 40, color: '#666' },
  errorText: { color: '#9b1c1c', marginBottom: 12, textAlign: 'center' },
  retry: { backgroundColor: '#2f7d5b', borderRadius: 8, paddingHorizontal: 18, paddingVertical: 10 },
  retryText: { color: '#fff', fontWeight: '700' },
  footer: { marginVertical: 16 },
  columns: { justifyContent: 'space-between', paddingHorizontal: 16 },
  list: { paddingBottom: 24 },
  emptyList: { flexGrow: 1 },
});
