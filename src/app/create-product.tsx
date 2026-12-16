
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
  Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import api from '../services/api';

export default function CreateProductScreen() {
  const router = useRouter();

  const [categories, setCategories] = useState<any[]>([]);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [selectedImage, setSelectedImage] =
    useState<ImagePicker.ImagePickerAsset | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories');
        setCategories(response.data.categories);
      } catch {
        Alert.alert('Error', 'Could not load categories.');
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  const pickImage = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        'Permission required',
        'Please allow CampusHub to access your photos.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0]);
    }
  };

  const handleCreate = async () => {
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
      Alert.alert('Invalid price', 'Please enter a valid price.');
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append('category_id', String(categoryId));
      formData.append('name', name.trim());
      formData.append('description', description.trim());
      formData.append('price', String(Number(price)));

      if (selectedImage) {
        const uri = selectedImage.uri;
        const fileName = uri.split('/').pop() || 'product.jpg';

        const extension = fileName.split('.').pop()?.toLowerCase();
        const mimeType =
          extension === 'png'
            ? 'image/png'
            : extension === 'webp'
              ? 'image/webp'
              : 'image/jpeg';

        formData.append('image', {
          uri,
          name: fileName,
          type: mimeType,
        } as any);
      }

      await api.post('/products', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      Alert.alert('Success', 'Product created successfully!', [
        {
          text: 'OK',
          onPress: () => router.replace('/products'),
        },
      ]);
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        'Could not create product. Please try again.';

      Alert.alert('Creation failed', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Create Listing</Text>
      <Text style={styles.subtitle}>Sell something on CampusHub.</Text>

      {/* Product Image */}
      <Text style={styles.label}>Product Image</Text>

      {selectedImage ? (
        <View>
          <Image
            source={{ uri: selectedImage.uri }}
            style={styles.previewImage}
          />

          <TouchableOpacity
            style={styles.removeImageButton}
            onPress={() => setSelectedImage(null)}
          >
            <Text style={styles.removeImageText}>Remove Photo</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.imagePicker}
          onPress={pickImage}
        >
          <Text style={styles.imagePickerIcon}>＋</Text>
          <Text style={styles.imagePickerText}>Choose Photo</Text>
          <Text style={styles.imagePickerHint}>
            Select a product photo from your gallery
          </Text>
        </TouchableOpacity>
      )}

      {/* Category Selector */}
      <Text style={styles.label}>Choose a Category</Text>

      {loadingCategories ? (
        <ActivityIndicator color="#c65402" />
      ) : categories.length === 0 ? (
        <Text style={styles.emptyText}>No categories available.</Text>
      ) : (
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
      )}

      {categoryId !== null && (
        <Text style={styles.selectedText}>
          Selected: {categories.find(
            (category) => Number(category.id) === categoryId
          )?.name}
        </Text>
      )}

      {/* Product Name */}
      <Text style={styles.label}>Product Name</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Enter product name"
        placeholderTextColor="#888"
      />

      {/* Description */}
      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={description}
        onChangeText={setDescription}
        placeholder="Describe your product"
        placeholderTextColor="#888"
        multiline
      />

      {/* Price */}
      <Text style={styles.label}>Price (₱)</Text>
      <TextInput
        style={styles.input}
        value={price}
        onChangeText={setPrice}
        keyboardType="decimal-pad"
        placeholder="Enter price"
        placeholderTextColor="#888"
      />

      {/* Publish */}
      <TouchableOpacity
        style={[
          styles.button,
          (loading || loadingCategories) && styles.disabledButton,
        ]}
        onPress={handleCreate}
        disabled={loading || loadingCategories}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Publish Listing</Text>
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

  heading: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#c65402',
  },

  subtitle: {
    color: '#666',
    marginBottom: 25,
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

  imagePicker: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderStyle: 'dashed',
    borderRadius: 10,
    padding: 25,
    alignItems: 'center',
  },

  imagePickerIcon: {
    fontSize: 35,
    color: '#c65402',
  },

  imagePickerText: {
    color: '#c65402',
    fontWeight: 'bold',
    fontSize: 16,
    marginTop: 5,
  },

  imagePickerHint: {
    color: '#888',
    fontSize: 12,
    marginTop: 5,
  },

  previewImage: {
    width: '100%',
    height: 220,
    borderRadius: 10,
    resizeMode: 'cover',
  },

  removeImageButton: {
    alignSelf: 'center',
    padding: 10,
  },

  removeImageText: {
    color: '#d32f2f',
    fontWeight: 'bold',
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

  emptyText: {
    color: '#888',
  },

  button: {
    backgroundColor: '#c65402',
    padding: 16,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 25,
  },

  disabledButton: {
    opacity: 0.6,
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
