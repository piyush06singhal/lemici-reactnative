import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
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
const navigationRef = createNavigationContainerRef<RootStackParamList>();

function AppNavigation() {
  const { cart, cartHydrated, cartNotice, dismissCartNotice } = useCart();
  const insets = useSafeAreaInsets();
  if (!cartHydrated) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#257553" />
        <Text style={styles.loadingText}>Preparing your basket…</Text>
      </View>
    );
  }
  return (
    <View style={styles.app}>
      <NavigationContainer ref={navigationRef}>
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
            options={{
              title: '',
              headerShown: false,
            }}
          />
          <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: 'Product' }} />
          <Stack.Screen name="Cart" component={CartScreen} />
        </Stack.Navigator>
      </NavigationContainer>
      {cartNotice ? (
        <View
          accessibilityLiveRegion="polite"
          style={[styles.toast, { bottom: Math.max(insets.bottom, 12) + 12 }]}
        >
          <View style={styles.toastCheck}><Text style={styles.toastCheckText}>✓</Text></View>
          <Text style={styles.toastMessage} numberOfLines={2}>{cartNotice.message}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View cart"
            onPress={() => {
              dismissCartNotice();
              if (navigationRef.isReady()) navigationRef.navigate('Cart');
            }}
            style={styles.toastAction}
          >
            <Text style={styles.toastActionText}>VIEW CART</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss cart confirmation"
            onPress={dismissCartNotice}
            hitSlop={8}
            style={styles.toastClose}
          >
            <Text style={styles.toastCloseText}>×</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f7f8fa' },
  loadingText: { color: '#65736a', marginTop: 12, fontWeight: '700' },
  toast: {
    position: 'absolute',
    left: 14,
    right: 14,
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#17251d',
    borderRadius: 16,
    paddingHorizontal: 13,
    paddingVertical: 10,
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },
  toastCheck: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#257553', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  toastCheckText: { color: '#fff', fontWeight: '900', fontSize: 17 },
  toastMessage: { flex: 1, color: '#fff', fontSize: 13, fontWeight: '800', marginRight: 6 },
  toastAction: { paddingHorizontal: 7, paddingVertical: 8 },
  toastActionText: { color: '#b8e2c9', fontSize: 11, fontWeight: '900', letterSpacing: 0.3 },
  toastClose: { marginLeft: 4, paddingHorizontal: 3, paddingVertical: 4 },
  toastCloseText: { color: '#aebbb2', fontSize: 21, lineHeight: 23 },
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
