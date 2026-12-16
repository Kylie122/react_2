import { useEffect, useState } from 'react';
import {
 
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

import { useLocalSearchParams, useRouter } from 'expo-router';

import api from '../services/api';

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(/products/${id});
        setProduct(response.data.product);
      } catch (err: any) {
        setError(
          err.response?.data?.message ||
          'Unable to load product details.'
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#c65402" />
        <Text>Loading product details...</Text>
      </View>
    );
  }

  if (error || !product) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          {error || 'Product not found.'}
        </Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>{product.name}</Text>

      <View style={styles.card}>
        <Text style={styles.price}>
          ₱{Number(product.price).toFixed(2)}
        </Text>

        <Text style={styles.label}>Description</Text>
        <Text style={styles.value}>
          {product.description || 'No description provided.'}
        </Text>

        <Text style={styles.label}>Category</Text>
        <Text style={styles.value}>
          {product.category?.name || 'Uncategorized'}
        </Text>

        <Text style={styles.label}>Seller</Text>
        <Text style={styles.value}>
          {product.user?.name || 'Unknown'}
        </Text>

        <Text style={styles.label}>Status</Text>
        <Text style={styles.value}>{product.status}</Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.back()}
      >
        <Text style={styles.buttonText}>Back to Products</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
    paddingTop: 55,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  heading: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#c65402',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 14,
    elevation: 2,
  },
  price: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#c65402',
    marginBottom: 20,
  },
  label: {
    fontWeight: 'bold',
    marginTop: 15,
    color: '#444',
  },
  value: {
    color: '#666',
    marginTop: 5,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#c65402',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  error: {
    color: 'red',
    marginBottom: 15,
  },
  backText: {
    color: '#c65402',
    fontWeight: 'bold',
  },
});
