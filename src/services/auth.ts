
import * as SecureStore from 'expo-secure-store';
import api from './api';

export async function register(
  name: string,
  email: string,
  password: string,
  password_confirmation: string
) {
  const response = await api.post('/register', {
    name,
    email,
    password,
    password_confirmation,
  });

  const token = response.data.token;

  await SecureStore.setItemAsync('auth_token', token);

  return response.data;
}

export async function login(email: string, password: string) {
  const response = await api.post('/login', {
    email,
    password,
  });

  const token = response.data.token;

  await SecureStore.setItemAsync('auth_token', token);

  return response.data;
}

export async function logout() {
  const token = await SecureStore.getItemAsync('auth_token');

  if (token) {
    await api.post(
      '/logout',
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  await SecureStore.deleteItemAsync('auth_token');
}

export async function getToken() {
  return await SecureStore.getItemAsync('auth_token');
}
