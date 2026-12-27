import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import type { Product } from './api/products';
import { CartProvider, useCart } from './store/CartContext';
import { ProductListScreen } from './screens/ProductListScreen';
import { ProductDetailScreen } from './screens/ProductDetailScreen';
import { CartScreen } from './screens/CartScreen';

export type RootStackParamList = {
  Products: undefined;
  ProductDetail: { product: Product };
  Cart: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function AppNavigation() {
  const { cart, cartHydrated } = useCart();
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  if (!cartHydrated) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#257553" />
        <Text style={styles.loadingText}>Preparing your basket…</Text>
      </View>
    );
  }
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator screenOptions={{
        headerStyle: { backgroundColor: '#f7f8fa' },
        headerTintColor: '#257553',
        headerTitleStyle: { fontWeight: '800', color: '#17251d' },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: '#f7f8fa' },
      }}>
        <Stack.Screen
          name="Products"
          component={ProductListScreen}
          options={({ navigation }) => ({
            title: '',
            headerShown: false,
            headerRight: () => (
              <Pressable
                onPress={() => navigation.navigate('Cart')}
                style={{ paddingHorizontal: 8, paddingVertical: 6 }}
              >
                <Text style={{ color: '#2f7d5b', fontWeight: '800' }}>Cart ({count})</Text>
              </Pressable>
            ),
          })}
        />
        <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: 'Product' }} />
        <Stack.Screen name="Cart" component={CartScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f7f8fa' },
  loadingText: { color: '#65736a', marginTop: 12, fontWeight: '700' },
});

export default function App() {
  return (
    <SafeAreaProvider>
      <CartProvider>
        <AppNavigation />
      </CartProvider>
    </SafeAreaProvider>
  );
}
