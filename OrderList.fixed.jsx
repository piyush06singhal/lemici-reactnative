import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, ActivityIndicator, Pressable } from 'react-native';

const normalizeOrders = (data) => {
  if (!Array.isArray(data)) throw new Error('The orders response was not a list.');
  return data
    .filter((order) => order && typeof order === 'object' && !Array.isArray(order))
    .map((order, index) => ({
      ...order,
      rowKey: `${String(order.id ?? 'order')}-${index}`,
      qty: Number.isFinite(Number(order.qty)) ? Number(order.qty) : 0,
    }));
};

export default function OrderList({ userId }) {
  const [orders, setOrders] = useState([]);
  const [query, setQuery] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (userId === null || userId === undefined || userId === '') {
      setOrders([]);
      setLoading(false);
      setError('A user ID is required to load orders.');
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setOrders([]);

    fetch(`https://api.example.com/users/${encodeURIComponent(userId)}/orders`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error(`Request failed (${response.status})`);
        return response.json();
      })
      .then((data) => setOrders(normalizeOrders(data)))
      .catch((caught) => {
        if (caught instanceof Error && caught.name === 'AbortError') return;
        setError(caught instanceof Error ? caught.message : 'Could not load orders.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [userId, retryCount]);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((current) => current + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const removeOrder = (rowKey) => {
    setOrders((current) => current.filter((order) => order.rowKey !== rowKey));
  };

  const addTwo = (rowKey) => {
    setOrders((current) => current.map((order) =>
      order.rowKey === rowKey ? { ...order, qty: order.qty + 2 } : order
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
      {error ? (
        <View>
          <Text>{error}</Text>
          <Pressable onPress={() => setRetryCount((current) => current + 1)}>
            <Text>Retry</Text>
          </Pressable>
        </View>
      ) : null}
      {!loading && !error && filtered.length === 0 ? <Text>No orders found.</Text> : null}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.rowKey}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => removeOrder(item.rowKey)}
            onLongPress={() => addTwo(item.rowKey)}
          >
            <Text>{String(item.name || 'Unnamed order')} x {item.qty}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
