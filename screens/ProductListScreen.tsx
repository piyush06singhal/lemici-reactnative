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
  const [offline, setOffline] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [sort, setSort] = useState<'default' | 'name' | 'price'>('default');
  const [retryNonce, setRetryNonce] = useState(0);
  const [category, setCategory] = useState('All');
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
  }).filter((product) => category === 'All' || product.category === category);
  const categories = ['All', 'Fruits', 'Vegetables', 'Dairy', 'Bakery', 'Pantry', 'Drinks'];

  return (
    <SafeAreaView style={styles.container}>
      {offline ? (
        <View style={styles.offline}>
          <Text style={styles.offlineText}>Offline - showing saved products</Text>
        </View>
      ) : null}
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
          onChangeText={setQuery}
          placeholder="Search groceries"
          placeholderTextColor="#91a097"
          style={styles.search}
          autoCorrect={false}
        />
        {query.length > 0 ? (
          <Pressable onPress={() => setQuery('')} style={styles.clearSearch} accessibilityLabel="Clear search">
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
          numColumns={2}
          columnWrapperStyle={displayed.length > 1 ? styles.columns : undefined}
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
