import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Product } from '../api/products';

export function ProductCard({ product, onPress }: { product: Product; onPress: () => void }) {
  const validPrice = typeof product.price === 'number' && Number.isFinite(product.price);
  return (
    <Pressable style={styles.card} onPress={onPress}>
      {product.image ? (
        <Image source={{ uri: product.image }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder]}><Text>Grocery</Text></View>
      )}
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>{product.name || 'Unnamed product'}</Text>
        <Text style={styles.category}>{product.category || 'General'}</Text>
        <Text style={styles.price}>{validPrice ? `$${product.price!.toFixed(2)}` : 'Price unavailable'}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', backgroundColor: '#fff', marginHorizontal: 12, marginVertical: 5, borderRadius: 12, overflow: 'hidden', elevation: 1 },
  image: { width: 92, height: 92 },
  placeholder: { backgroundColor: '#e6ece8', alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, padding: 10, justifyContent: 'center' },
  name: { fontSize: 16, fontWeight: '700' },
  category: { color: '#777', marginTop: 3 },
  price: { color: '#2f7d5b', fontWeight: '700', marginTop: 6 },
});
