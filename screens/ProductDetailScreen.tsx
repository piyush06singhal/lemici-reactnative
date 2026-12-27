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
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.imageWrap}>
          {product.image ? <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" /> : (
            <View style={[styles.image, styles.placeholder]}>
              <Text style={styles.emoji}>{product.emoji || '🛒'}</Text>
              <Text style={styles.imageText}>Image unavailable</Text>
            </View>
          )}
          <View style={styles.categoryBadge}><Text style={styles.categoryBadgeText}>{product.category || 'General'}</Text></View>
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.name}>{product.name || 'Unnamed product'}</Text>
          <Text style={styles.price}>{validPrice ? `$${product.price!.toFixed(2)}` : 'Price unavailable'}</Text>
          <View style={styles.divider} />
          <Text style={styles.aboutTitle}>About this product</Text>
          <Text style={styles.description}>{product.description || 'No description available.'}</Text>
          <View style={styles.featureRow}>
            <View style={styles.feature}><Text style={styles.featureIcon}>✓</Text><Text style={styles.featureText}>Fresh</Text></View>
            <View style={styles.feature}><Text style={styles.featureIcon}>↻</Text><Text style={styles.featureText}>Easy return</Text></View>
            <View style={styles.feature}><Text style={styles.featureIcon}>⚡</Text><Text style={styles.featureText}>Fast pickup</Text></View>
          </View>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <View>
          <Text style={styles.footerLabel}>Total price</Text>
          <Text style={styles.footerPrice}>{validPrice ? `$${product.price!.toFixed(2)}` : 'Unavailable'}</Text>
        </View>
        <Pressable style={[styles.button, !validPrice && styles.disabled]} disabled={!validPrice} onPress={() => addToCart(product)}>
          <Text style={styles.buttonText}>{validPrice ? 'Add to cart' : 'Unavailable'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f7f8fa' },
  container: { paddingBottom: 8 },
  imageWrap: { height: 300, backgroundColor: '#edf5ef' },
  image: { width: '100%', height: '100%' },
  placeholder: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#edf5ef' },
  emoji: { fontSize: 90 },
  imageText: { marginTop: 8, color: '#7b877f', fontWeight: '700' },
  categoryBadge: { position: 'absolute', left: 16, bottom: 16, borderRadius: 16, backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 7 },
  categoryBadgeText: { color: '#257553', fontSize: 12, fontWeight: '900' },
  infoCard: { marginTop: -8, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: '#fff', padding: 20, paddingBottom: 12 },
  name: { fontSize: 25, lineHeight: 31, fontWeight: '900', color: '#17251d' },
  price: { fontSize: 21, color: '#257553', fontWeight: '900', marginTop: 8 },
  divider: { height: 1, backgroundColor: '#edf0ed', marginVertical: 18 },
  aboutTitle: { fontSize: 16, fontWeight: '900', color: '#17251d' },
  description: { fontSize: 14, lineHeight: 22, marginTop: 8, color: '#647168' },
  featureRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 18 },
  feature: { flex: 1, alignItems: 'center', backgroundColor: '#f5f8f6', borderRadius: 12, marginHorizontal: 4, paddingVertical: 12 },
  featureIcon: { color: '#257553', fontSize: 16, fontWeight: '900' },
  featureText: { color: '#65736a', fontSize: 11, marginTop: 5, fontWeight: '700' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#edf0ed' },
  footerLabel: { color: '#87928c', fontSize: 11, fontWeight: '700' },
  footerPrice: { color: '#17251d', fontSize: 20, fontWeight: '900', marginTop: 2 },
  button: { minWidth: 150, backgroundColor: '#257553', borderRadius: 12, alignItems: 'center', paddingVertical: 15 },
  disabled: { backgroundColor: '#999' },
  buttonText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
