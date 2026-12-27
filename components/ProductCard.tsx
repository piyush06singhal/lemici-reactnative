import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Product } from '../api/products';
import { useCart } from '../store/CartContext';
import { getProductImageSource } from './productImages';

export function ProductCard({ product, onPress }: { product: Product; onPress: () => void }) {
  const validPrice = typeof product.price === 'number' && Number.isFinite(product.price);
  const { addToCart } = useCart();
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.imageWrap}>
        <Image source={getProductImageSource(product)} style={styles.image} resizeMode="cover" />
        {product.image === null ? (
          <View style={styles.photoBadge}>
            <Text style={styles.photoBadgeText}>PRODUCT PHOTO</Text>
          </View>
        ) : null}
        {validPrice ? null : <View style={styles.unavailable}><Text style={styles.unavailableText}>Unavailable</Text></View>}
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>{product.name || 'Unnamed product'}</Text>
        <Text style={styles.category}>{product.category || 'General'}</Text>
        <View style={styles.bottomRow}>
          <Text style={[styles.price, !validPrice && styles.noPrice]}>{validPrice ? `$${product.price!.toFixed(2)}` : 'No price'}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name} to cart`}
            disabled={!validPrice}
            onPress={(event) => {
              event.stopPropagation();
              addToCart(product);
            }}
            style={[styles.addButton, !validPrice && styles.addDisabled]}
          >
            <Text style={styles.addText}>+</Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, maxWidth: '48.5%', backgroundColor: '#fff', marginHorizontal: '0.75%', marginBottom: 12, borderRadius: 16, overflow: 'hidden', elevation: 2, shadowColor: '#1d2b24', shadowOpacity: 0.07, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } },
  imageWrap: { height: 128, backgroundColor: '#eef3ef' },
  image: { width: '100%', height: '100%' },
  photoBadge: { position: 'absolute', left: 8, bottom: 8, backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 4 },
  photoBadgeText: { color: '#257553', fontSize: 9, fontWeight: '900', letterSpacing: 0.3 },
  unavailable: { position: 'absolute', left: 8, top: 8, backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 4 },
  unavailableText: { color: '#9a5b21', fontSize: 10, fontWeight: '800' },
  body: { padding: 11 },
  name: { minHeight: 38, fontSize: 15, lineHeight: 19, fontWeight: '800', color: '#17251d' },
  category: { color: '#7b877f', marginTop: 3, fontSize: 12 },
  bottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  price: { color: '#257553', fontWeight: '900', fontSize: 16 },
  noPrice: { color: '#9a5b21', fontSize: 12 },
  addButton: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#257553', alignItems: 'center', justifyContent: 'center' },
  addDisabled: { backgroundColor: '#bdc5c0' },
  addText: { color: '#fff', fontSize: 24, lineHeight: 27, fontWeight: '700' },
});
