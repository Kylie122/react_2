import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { login } from '../services/auth';

export default function HomeScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Missing information', 'Please enter your email and password.');
      return;
    }

    try {
      setLoading(true);
      await login(email, password);
      router.replace('/products');
    } catch (error: any) {
      const message =
        error.response?.data?.message ||
        'Unable to connect to CampusHub. Please try again.';

      Alert.alert('Login failed', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>CampusHub</Text>
      <Text style={styles.subtitle}>Your Campus Marketplace</Text>

      <View style={styles.card}>
        <Text style={styles.heading}>Welcome Back!</Text>
        <Text style={styles.description}>
          Log in to your student account.
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Email address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.disabledButton]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Login</Text>
          )}
        </TouchableOpacity>

        <View style={styles.registerContainer}>
          <Text style={styles.registerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/register')}>
            <Text style={styles.registerLink}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.footer}>
        CampusHub Mobile • Student Marketplace
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F5EF',
    paddingHorizontal: 24,
    paddingVertical: 40,
    justifyContent: 'center',
  },

  logo: {
    fontSize: 36,
    fontWeight: '800',
    color: '#17243A',
    textAlign: 'center',
    letterSpacing: -1,
  },

  subtitle: {
    textAlign: 'center',
    color: '#737B87',
    fontSize: 14,
    marginTop: 6,
    marginBottom: 32,
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ECE8DE',
    elevation: 4,
    shadowColor: '#17243A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
  },

  heading: {
    fontSize: 25,
    fontWeight: '800',
    color: '#17243A',
    marginBottom: 8,
  },

  description: {
    color: '#737B87',
    fontSize: 14,
    marginBottom: 25,
    lineHeight: 21,
  },

  input: {
    backgroundColor: '#FBFAF7',
    padding: 16,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E8E2D5',
    color: '#17243A',
    fontSize: 15,
  },

  button: {
    backgroundColor: '#F5A34B',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    elevation: 2,
  },

  disabledButton: {
    opacity: 0.6,
  },

  buttonText: {
    color: '#17243A',
    fontWeight: '800',
    fontSize: 16,
  },

  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
    flexWrap: 'wrap',
  },

  registerText: {
    color: '#737B87',
  },

  registerLink: {
    color: '#D87929',
    fontWeight: '800',
  },

  footer: {
    textAlign: 'center',
    color: '#8A8F96',
    marginTop: 32,
    fontSize: 12,
  },
});
