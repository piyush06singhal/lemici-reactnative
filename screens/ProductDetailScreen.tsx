import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../App';
import { useCart } from '../store/CartContext';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductDetail'>;

export function ProductDetailScreen({ route }: Props) {
  const { product } = route.params;
  const { addToCart } = useCart();
  const validPrice = typeof product.price === 'number' && Number.isFinite(product.price);
  return (
    <ScrollView contentContainerStyle={styles.container}>
      {product.image ? <Image source={{ uri: product.image }} style={styles.image} /> : (
        <View style={[styles.image, styles.placeholder]}><Text>Image unavailable</Text></View>
      )}
      <Text style={styles.name}>{product.name || 'Unnamed product'}</Text>
      <Text style={styles.category}>{product.category || 'General'}</Text>
      <Text style={styles.price}>{validPrice ? `$${product.price!.toFixed(2)}` : 'Price unavailable'}</Text>
      <Text style={styles.description}>{product.description || 'No description available.'}</Text>
      <Pressable style={[styles.button, !validPrice && styles.disabled]} disabled={!validPrice} onPress={() => addToCart(product)}>
        <Text style={styles.buttonText}>{validPrice ? 'Add to cart' : 'Unavailable'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#fff', flexGrow: 1 },
  image: { width: '100%', height: 280, borderRadius: 12 },
  placeholder: { backgroundColor: '#e6ece8', alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 24, fontWeight: '800', marginTop: 16 },
  category: { color: '#777', marginTop: 4 },
  price: { fontSize: 20, color: '#2f7d5b', fontWeight: '700', marginTop: 10 },
  description: { fontSize: 16, lineHeight: 23, marginTop: 16, color: '#444' },
  button: { backgroundColor: '#2f7d5b', borderRadius: 10, alignItems: 'center', paddingVertical: 14, marginTop: 24 },
  disabled: { backgroundColor: '#999' },
  buttonText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
