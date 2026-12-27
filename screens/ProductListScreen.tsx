import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../App';
import { getProducts, searchProducts, Product } from '../api/products';
import { ProductCard } from '../components/ProductCard';

const CACHE_KEY = '@lemici/products';
type Props = NativeStackScreenProps<RootStackParamList, 'Products'>;

export function ProductListScreen({ navigation }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [sort, setSort] = useState<'default' | 'name' | 'price'>('default');
  const [retryNonce, setRetryNonce] = useState(0);
  const latestSearch = useRef(0);
  const requestedQuery = useRef('');
  const cachedProducts = useRef<Product[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(CACHE_KEY).then((cached) => {
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          cachedProducts.current = parsed;
          setProducts(parsed);
        }
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => setOffline(!state.isConnected));
    return unsubscribe;
  }, []);

  const loadPage = useCallback(async (nextPage = 1, refresh = false) => {
    if (nextPage === 1) setLoading(refresh ? false : true);
    else setLoadingMore(true);
    setError(null);
    try {
      const state = await NetInfo.fetch();
      if (!state.isConnected) {
        if (cachedProducts.current.length > 0) setProducts(cachedProducts.current);
        throw new Error('You are offline. Showing cached products.');
      }
      const data = await getProducts(nextPage);
      const next = nextPage === 1 ? data : [...cachedProducts.current, ...data];
      cachedProducts.current = next;
      setProducts(next);
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(next)).catch(() => {});
      setPage(nextPage);
      setHasMore(data.length === 20);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load products.');
    } finally {
      setLoading(false); setLoadingMore(false); setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadPage(1); }, [loadPage]);

  useEffect(() => {
    requestedQuery.current = query;
    const token = ++latestSearch.current;
    if (!query.trim()) {
      setError(null);
      loadPage(1);
      return;
    }
    setLoading(true); setError(null); setProducts([]);
    const timer = setTimeout(async () => {
      try {
        const network = await NetInfo.fetch();
        if (!network.isConnected) {
          const normalized = query.trim().toLowerCase();
          const cachedMatches = cachedProducts.current.filter((product) =>
            `${product.name} ${product.category}`.toLowerCase().includes(normalized)
          );
          if (token !== latestSearch.current || requestedQuery.current !== query) return;
          setProducts(cachedMatches);
          setOffline(true);
          setLoading(false);
          setHasMore(false);
          return;
        }
        const results = await searchProducts(query);
        if (token !== latestSearch.current || requestedQuery.current !== query) return;
        setProducts(results);
        setOffline(false);
        setHasMore(false);
      } catch (caught) {
        if (token !== latestSearch.current || requestedQuery.current !== query) return;
        const network = await NetInfo.fetch();
        if (!network.isConnected) {
          const normalized = query.trim().toLowerCase();
          const cachedMatches = cachedProducts.current.filter((product) =>
            `${product.name} ${product.category}`.toLowerCase().includes(normalized)
          );
          setProducts(cachedMatches);
          setOffline(true);
          setHasMore(false);
        } else {
          setError(caught instanceof Error ? caught.message : 'Search failed.');
        }
      } finally {
        if (token === latestSearch.current) setLoading(false);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [query, retryNonce, loadPage]);

  const onRefresh = () => { setRefreshing(true); loadPage(1, true); };
  const displayed = [...products].sort((a, b) => {
    if (sort === 'name') return a.name.localeCompare(b.name);
    if (sort === 'price') return (a.price ?? Infinity) - (b.price ?? Infinity);
    return 0;
  });

  return (
    <View style={styles.container}>
      {offline ? <Text style={styles.offline}>Offline: showing cached or available products.</Text> : null}
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search groceries"
        style={styles.search}
        autoCorrect={false}
      />
      <View style={styles.sortRow}>
        {(['default', 'name', 'price'] as const).map((option) => (
          <Pressable key={option} onPress={() => setSort(option)} style={[styles.sort, sort === option && styles.sortActive]}>
            <Text>{option === 'default' ? 'Default' : option === 'name' ? 'Name' : 'Price'}</Text>
          </Pressable>
        ))}
      </View>
      {loading && !refreshing ? <ActivityIndicator size="large" style={styles.center} /> : null}
      {!loading && error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable
            style={styles.retry}
            onPress={() => query.trim() ? setRetryNonce((current) => current + 1) : loadPage(1)}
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
          keyExtractor={(item) => item.rowKey}
          renderItem={({ item }) => (
            <ProductCard product={item} onPress={() => navigation.navigate('ProductDetail', { product: item })} />
          )}
          onEndReached={() => {
            if (!query.trim() && hasMore && !loadingMore) loadPage(page + 1);
          }}
          onEndReachedThreshold={0.35}
          refreshing={refreshing}
          onRefresh={onRefresh}
          ListFooterComponent={loadingMore ? <ActivityIndicator style={styles.footer} /> : <></>}
          initialNumToRender={8}
          maxToRenderPerBatch={10}
          windowSize={7}
          removeClippedSubviews
          contentContainerStyle={styles.list}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7f8fa' },
  search: { margin: 12, marginBottom: 6, backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', borderRadius: 10, paddingHorizontal: 12, height: 44 },
  sortRow: { flexDirection: 'row', paddingHorizontal: 12, paddingBottom: 6 },
  sort: { borderWidth: 1, borderColor: '#bbb', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 6, marginRight: 8 },
  sortActive: { backgroundColor: '#dff3ea', borderColor: '#2f7d5b' },
  offline: { backgroundColor: '#fff3cd', color: '#664d03', padding: 8, textAlign: 'center' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  centerText: { textAlign: 'center', marginTop: 40, color: '#666' },
  errorText: { color: '#9b1c1c', marginBottom: 12, textAlign: 'center' },
  retry: { backgroundColor: '#2f7d5b', borderRadius: 8, paddingHorizontal: 18, paddingVertical: 10 },
  retryText: { color: '#fff', fontWeight: '700' },
  footer: { marginVertical: 16 },
  list: { paddingBottom: 20 },
});
