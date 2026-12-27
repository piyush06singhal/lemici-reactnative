import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../App';
import { useCart } from '../store/CartContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Cart'>;

export function CartScreen({ navigation }: Props) {
  const { cart, removeFromCart, changeQuantity, total, storageWarning } = useCart();
  return (
    <View style={styles.container}>
      {storageWarning ? <View style={styles.warningWrap}><Text style={styles.warning}>{storageWarning}</Text></View> : null}
      {cart.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}><Text style={styles.emptyEmoji}>🛒</Text></View>
          <Text style={styles.emptyTitle}>Your basket is empty</Text>
          <Text style={styles.emptyText}>Add fresh groceries to start your order.</Text>
          <Pressable style={styles.shop} onPress={() => navigation.navigate('Products')}><Text style={styles.shopText}>Browse products</Text></Pressable>
        </View>
      ) : (
        <>
          <FlatList
            data={cart}
            keyExtractor={(item) => item.rowKey}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <View style={styles.item}>
                <View style={styles.cartImage}><Text style={styles.cartEmoji}>{item.emoji || '🛒'}</Text></View>
                <View style={styles.info}>
                  <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
                  <Text style={styles.unitPrice}>
                    {typeof item.price === 'number' && Number.isFinite(item.price)
                      ? `$${item.price.toFixed(2)} each`
                      : 'Price unavailable'}
                  </Text>
                </View>
                <View style={styles.rightControls}>
                  <Pressable accessibilityLabel={`Remove ${item.name}`} onPress={() => removeFromCart(item.rowKey)}>
                    <Text style={styles.remove}>Remove</Text>
                  </Pressable>
                  <View style={styles.controls}>
                    <Pressable style={styles.step} onPress={() => changeQuantity(item.rowKey, item.quantity - 1)}><Text style={styles.stepText}>−</Text></Pressable>
                    <Text style={styles.quantity}>{item.quantity}</Text>
                    <Pressable style={styles.step} onPress={() => changeQuantity(item.rowKey, item.quantity + 1)}><Text style={styles.stepText}>+</Text></Pressable>
                  </View>
                </View>
              </View>
            )}
          />
          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>${total.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery</Text>
              <Text style={styles.free}>FREE</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.total}>${total.toFixed(2)}</Text>
            </View>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7f8fa' },
  warningWrap: { backgroundColor: '#fff3cd', paddingVertical: 9 },
  warning: { color: '#664d03', textAlign: 'center', fontSize: 12, fontWeight: '700' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  emptyIcon: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#edf5ef', alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { fontSize: 21, color: '#17251d', fontWeight: '900' },
  emptyText: { fontSize: 14, color: '#718078', marginTop: 7, textAlign: 'center' },
  shop: { backgroundColor: '#257553', paddingHorizontal: 18, paddingVertical: 12, borderRadius: 10, marginTop: 18 },
  shopText: { color: '#fff', fontWeight: '700' },
  list: { padding: 12 },
  item: { backgroundColor: '#fff', borderRadius: 14, padding: 10, marginBottom: 9, flexDirection: 'row', alignItems: 'center' },
  cartImage: { width: 68, height: 68, borderRadius: 12, backgroundColor: '#edf5ef', alignItems: 'center', justifyContent: 'center' },
  cartEmoji: { fontSize: 34 },
  info: { flex: 1 },
  name: { fontWeight: '800', fontSize: 14, color: '#17251d', marginHorizontal: 10, minHeight: 36 },
  unitPrice: { color: '#718078', fontSize: 12, marginLeft: 10, marginTop: 3 },
  rightControls: { alignItems: 'flex-end' },
  controls: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  step: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#dfeee5', alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 18, color: '#257553', lineHeight: 21 },
  quantity: { width: 28, textAlign: 'center', fontWeight: '900', color: '#17251d' },
  remove: { color: '#a12626', fontSize: 11, fontWeight: '700' },
  summary: { backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#edf0ed', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel: { color: '#718078', fontSize: 14 },
  summaryValue: { color: '#17251d', fontSize: 14, fontWeight: '800' },
  free: { color: '#257553', fontSize: 12, fontWeight: '900' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#edf0ed', paddingTop: 10, marginTop: 3 },
  totalLabel: { color: '#17251d', fontSize: 18, fontWeight: '900' },
  total: { color: '#17251d', fontSize: 20, fontWeight: '900' },
});
