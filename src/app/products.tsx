
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Alert,
  TextInput,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { logout } from '../services/auth';
import api from '../services/api';

export default function ProductsScreen() {
  const router = useRouter();

  const [products, setProducts] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Load products from Laravel
  const fetchProducts = async () => {
    try {
      setError('');

      const response = await api.get('/products', {
        params: {
          search: search.trim(),
        },
      });

      setProducts(response.data.products);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Could not load products. Please try again.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Load logged-in user
  const fetchCurrentUser = async () => {
    try {
      const response = await api.get('/user');
      setCurrentUser(response.data.user);
    } catch {
      setError('Could not load your account information.');
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search]);

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  // Logout
  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/');
    } catch {
      Alert.alert('Error', 'Could not log out. Please try again.');
    }
  };

  // Delete product
  const handleDelete = (id: number) => {
    Alert.alert(
      'Delete Listing',
      'Are you sure you want to delete this product?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/products/${id}`);
              Alert.alert('Success', 'Product deleted successfully.');
              fetchProducts();
            } catch (err: any) {
              Alert.alert(
                'Delete failed',
                err.response?.data?.message ||
                'Could not delete product.'
              );
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#c65402" />
        <Text>Loading products...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>CampusHub Products</Text>
      <Text style={styles.subtitle}>Available campus listings</Text>

      {/* Search */}
      <TextInput
        style={styles.searchInput}
        placeholder="Search products..."
        placeholderTextColor="#888"
        value={search}
        onChangeText={setSearch}
      />

      {/* Logout */}
      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>

      {/* Create Listing */}
      <TouchableOpacity
        style={styles.createButton}
        onPress={() => router.push('/create-product')}
      >
        <Text style={styles.createButtonText}>+ Create Listing</Text>
      </TouchableOpacity>

      {/* Error message and product list */}
      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.error}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={fetchProducts}
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchProducts();
              }}
            />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>No products found.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() =>
                  router.push({
                    pathname: '/product-details',
                    params: { id: item.id.toString() },
                  })
                }
              >
                {item.image_url ? (
                  <Image
                    source={{ uri: item.image_url }}
                    style={styles.productImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.noImage}>
                    <Text style={styles.noImageText}>
                      No image available
                    </Text>
                  </View>
                )}

                <Text style={styles.productName}>{item.name}</Text>

                <Text style={styles.description}>
                  {item.description}
                </Text>

                <Text style={styles.price}>
                  ₱{Number(item.price).toFixed(2)}
                </Text>

                <Text style={styles.seller}>
                  Seller: {item.user?.name || 'Unknown'}
                </Text>

                <Text style={styles.category}>
                  Category: {item.category?.name || 'Uncategorized'}
                </Text>
              </TouchableOpacity>

              {/* Owner controls */}
              {currentUser && (
                <>
                  {item.user_id === currentUser.id && (
                    <>
                      <TouchableOpacity
                        style={styles.editButton}
                        onPress={() =>
                          router.push({
                            pathname: '/edit-product',
                            params: { id: item.id.toString() },
                          })
                        }
                      >
                        <Text style={styles.buttonText}>
                          Edit Listing
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => handleDelete(item.id)}
                      >
                        <Text style={styles.buttonText}>
                          Delete Listing
                        </Text>
                      </TouchableOpacity>
                    </>
                  )}

                  {currentUser.role === 'admin' &&
                    item.user_id !== currentUser.id && (
                      <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => handleDelete(item.id)}
                      >
                        <Text style={styles.buttonText}>
                          Delete Listing
                        </Text>
                      </TouchableOpacity>
                    )}
                </>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 20,
    paddingTop: 55,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },

  heading: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#c65402',
  },

  subtitle: {
    color: '#666',
    marginBottom: 15,
  },

  searchInput: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 12,
    fontSize: 15,
    color: '#222',
  },

  logoutButton: {
    backgroundColor: '#555',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },

  createButton: {
    backgroundColor: '#c65402',
    padding: 13,
    borderRadius: 9,
    alignItems: 'center',
    marginBottom: 15,
  },

  createButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },

  listContent: {
    paddingBottom: 30,
  },

  card: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 12,
    marginBottom: 14,
    elevation: 2,
  },

  productImage: {
    width: '100%',
    height: 180,
    borderRadius: 10,
    marginBottom: 12,
    backgroundColor: '#eee',
  },

  noImage: {
    width: '100%',
    height: 120,
    borderRadius: 10,
    backgroundColor: '#eee',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  noImageText: {
    color: '#888',
  },

  productName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
  },

  description: {
    color: '#666',
    marginTop: 6,
  },

  price: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#c65402',
    marginTop: 10,
  },

  seller: {
    color: '#555',
    marginTop: 8,
  },

  category: {
    color: '#777',
    marginTop: 4,
  },

  editButton: {
    backgroundColor: '#333',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },

  deleteButton: {
    backgroundColor: '#c0392b',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },

  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  empty: {
    textAlign: 'center',
    marginTop: 30,
    color: '#777',
  },

  errorContainer: {
    alignItems: 'center',
    marginTop: 25,
  },

  error: {
    color: 'red',
    textAlign: 'center',
  },

  retryButton: {
    backgroundColor: '#c65402',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
});
