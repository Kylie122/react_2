
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import api from '../services/api';

export default function EditProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [categories, setCategories] = useState<any[]>([]);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const [productResponse, categoryResponse] = await Promise.all([
          api.get(`/products/${id}`),
          api.get('/categories'),
        ]);

        const product = productResponse.data.product;

        setName(product.name);
        setDescription(product.description || '');
        setPrice(String(product.price));
        setCategoryId(Number(product.category_id));
        setCategories(categoryResponse.data.categories);
      } catch (error: any) {
        Alert.alert(
          'Error',
          error.response?.data?.message || 'Could not load product.'
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadProduct();
    }
  }, [id]);

  const handleUpdate = async () => {
    if (
      categoryId === null ||
      !name.trim() ||
      !description.trim() ||
      !price.trim()
    ) {
      Alert.alert('Missing information', 'Please complete all fields.');
      return;
    }

    if (Number.isNaN(Number(price)) || Number(price) < 0) {
      Alert.alert('Invalid price', 'Enter a valid price.');
      return;
    }

    try {
      setSaving(true);

      await api.put(`/products/${id}`, {
        category_id: categoryId,
        name: name.trim(),
        description: description.trim(),
        price: Number(price),
      });

      Alert.alert('Success', 'Product updated successfully!', [
        {
          text: 'OK',
          onPress: () => router.replace('/products'),
        },
      ]);
    } catch (error: any) {
      Alert.alert(
        'Update failed',
        error.response?.data?.message || 'Could not update product.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#c65402" />
        <Text>Loading product...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Edit Listing</Text>
      <Text style={styles.subtitle}>Update your product information.</Text>

      {/* Category Selector */}
      <Text style={styles.label}>Choose a Category</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryContainer}
      >
        {categories.map((category) => {
          const selected = categoryId === Number(category.id);

          return (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryOption,
                selected && styles.selectedCategory,
              ]}
              onPress={() => setCategoryId(Number(category.id))}
            >
              <Text
                style={[
                  styles.categoryText,
                  selected && styles.selectedCategoryText,
                ]}
              >
                {category.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {categoryId !== null && (
        <Text style={styles.selectedText}>
          Selected: {
            categories.find(
              category => Number(category.id) === categoryId
            )?.name || 'Category'
          }
        </Text>
      )}

      {/* Product Name */}
      <Text style={styles.label}>Product Name</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Product name"
        placeholderTextColor="#888"
      />

      {/* Description */}
      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={description}
        onChangeText={setDescription}
        multiline
        placeholder="Product description"
        placeholderTextColor="#888"
      />

      {/* Price */}
      <Text style={styles.label}>Price (₱)</Text>
      <TextInput
        style={styles.input}
        value={price}
        onChangeText={setPrice}
        keyboardType="decimal-pad"
        placeholder="Price"
        placeholderTextColor="#888"
      />

      {/* Save */}
      <TouchableOpacity
        style={styles.button}
        onPress={handleUpdate}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Save Changes</Text>
        )}
      </TouchableOpacity>

      {/* Cancel */}
      <TouchableOpacity
        style={styles.cancelButton}
        onPress={() => router.back()}
      >
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
    paddingTop: 55,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },

  heading: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#c65402',
  },

  subtitle: {
    color: '#666',
    marginBottom: 20,
  },

  label: {
    fontWeight: 'bold',
    marginBottom: 10,
    marginTop: 15,
    color: '#333',
  },

  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 9,
    padding: 13,
    color: '#222',
  },

  textArea: {
    height: 110,
    textAlignVertical: 'top',
  },

  categoryContainer: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 5,
  },

  categoryOption: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#ddd',
  },

  selectedCategory: {
    backgroundColor: '#c65402',
    borderColor: '#c65402',
  },

  categoryText: {
    color: '#555',
    fontWeight: '600',
  },

  selectedCategoryText: {
    color: '#fff',
  },

  selectedText: {
    color: '#c65402',
    marginTop: 8,
    fontWeight: '600',
  },

  button: {
    backgroundColor: '#c65402',
    padding: 16,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 25,
  },

  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },

  cancelButton: {
    padding: 14,
    alignItems: 'center',
    marginBottom: 30,
  },

  cancelText: {
    color: '#666',
    fontWeight: '600',
  },
});
