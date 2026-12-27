import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';

export default function OrderList({ userId }) {
  const [orders, setOrders] = useState([]);
  const [query, setQuery] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(`https://api.example.com/users/${encodeURIComponent(userId)}/orders`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error(`Request failed (${response.status})`);
        return response.json();
      })
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch((caught) => {
        if (caught.name !== 'AbortError') setError(caught.message || 'Could not load orders.');
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [userId]);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((current) => current + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const removeOrder = (orderId) => {
    setOrders((current) => current.filter((order) => order.id !== orderId));
  };

  const addTwo = (orderId) => {
    setOrders((current) => current.map((order) =>
      order.id === orderId ? { ...order, qty: (Number(order.qty) || 0) + 2 } : order
    ));
  };

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = orders.filter((order) =>
    String(order.name || '').toLowerCase().includes(normalizedQuery)
  );

  return (
    <View>
      <TextInput value={query} onChangeText={setQuery} placeholder="Search" />
      <Text>Open for {seconds}s</Text>
      {loading ? <ActivityIndicator /> : null}
      {error ? <Text>{error}</Text> : null}
      {!loading && !error && filtered.length === 0 ? <Text>No orders found.</Text> : null}
      <FlatList
        data={filtered}
        keyExtractor={(item, index) => String(item.id ?? `order-${index}`)}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => removeOrder(item.id)}
            onLongPress={() => addTwo(item.id)}
          >
            <Text>{item.name || 'Unnamed order'} x {Number(item.qty) || 0}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
