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
      {storageWarning ? <Text style={styles.warning}>{storageWarning}</Text> : null}
      {cart.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Your cart is empty.</Text>
          <Pressable style={styles.shop} onPress={() => navigation.navigate('Products')}><Text style={styles.shopText}>Browse products</Text></Pressable>
        </View>
      ) : (
        <FlatList
          data={cart}
          keyExtractor={(item) => item.rowKey}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>
                <Text>${(item.price ?? 0).toFixed(2)} each</Text>
              </View>
              <View style={styles.controls}>
                <Pressable style={styles.step} onPress={() => changeQuantity(item.rowKey, item.quantity - 1)}><Text style={styles.stepText}>−</Text></Pressable>
                <Text style={styles.quantity}>{item.quantity}</Text>
                <Pressable style={styles.step} onPress={() => changeQuantity(item.rowKey, item.quantity + 1)}><Text style={styles.stepText}>+</Text></Pressable>
              </View>
              <Pressable onPress={() => removeFromCart(item.rowKey)}><Text style={styles.remove}>Remove</Text></Pressable>
            </View>
          )}
          ListFooterComponent={<Text style={styles.total}>Total: ${total.toFixed(2)}</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7f8fa' },
  warning: { backgroundColor: '#fff3cd', color: '#664d03', padding: 8, textAlign: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 18, color: '#666' },
  shop: { backgroundColor: '#2f7d5b', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, marginTop: 12 },
  shopText: { color: '#fff', fontWeight: '700' },
  list: { padding: 12 },
  item: { backgroundColor: '#fff', borderRadius: 10, padding: 12, marginBottom: 8, flexDirection: 'row', alignItems: 'center' },
  info: { flex: 1 },
  name: { fontWeight: '700', fontSize: 15, marginBottom: 4 },
  controls: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 8 },
  step: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#dff3ea', alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 20, color: '#2f7d5b' },
  quantity: { width: 32, textAlign: 'center', fontWeight: '700' },
  remove: { color: '#a12626', marginLeft: 4 },
  total: { fontSize: 22, fontWeight: '800', textAlign: 'right', paddingVertical: 16 },
});
