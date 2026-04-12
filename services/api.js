import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Platform } from 'react-native';

const API_BASE_URL = 'https://tappaypk-backend.vercel.app/api';

let memoryToken = null;

async function saveToken(token) {
  memoryToken = token;
  try {
    if (Platform.OS === 'web') {
      localStorage.setItem('AUTH_TOKEN', token);
    } else {
      await AsyncStorage.setItem('AUTH_TOKEN', token);
    }
  } catch (e) {
    console.log('Storage save error:', e);
  }
}

async function getToken() {
  if (memoryToken) return memoryToken;
  try {
    if (Platform.OS === 'web') {
      return localStorage.getItem('AUTH_TOKEN');
    } else {
      return await AsyncStorage.getItem('AUTH_TOKEN');
    }
  } catch (e) {
    return null;
  }
}

async function removeToken() {
  memoryToken = null;
  try {
    if (Platform.OS === 'web') {
      localStorage.removeItem('AUTH_TOKEN');
    } else {
      await AsyncStorage.removeItem('AUTH_TOKEN');
    }
  } catch (e) {
    console.log('Storage remove error:', e);
  }
}

export async function setToken(token) {
  await saveToken(token);
}

export async function clearToken() {
  await removeToken();
}

export async function logout() {
  memoryToken = null;
  try {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('AUTH_TOKEN');
    } else {
      await AsyncStorage.removeItem('AUTH_TOKEN');
    }
  } catch (e) {
    console.log('Logout storage error:', e);
  }
}

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  async (config) => {
    const token = await getToken();
    console.log('Token from storage:', token ? 'EXISTS' : 'NULL');
    console.log('Request URL:', config.url);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export async function login(phone, pin) {
  const response = await axiosInstance.post('/auth/login', { phone, pin });
  const data = response.data || {};

  if (data.token) {
    await setToken(data.token);
    const savedToken = await getToken();
    console.log('Token saved after login:', savedToken ? 'YES' : 'NO');
  }

  return data;
}

export async function register(name, phone, pin) {
    const response = await axiosInstance.post('/auth/register', { name, phone, pin });
    const data = response.data || {};
    if (data.token) {
        await setToken(data.token);
        const savedToken = await getToken();
        console.log('Token saved after register:', savedToken ? 'YES' : 'NO');
    }
    return data;
}

export async function getBalance() {
  const response = await axiosInstance.get('/wallet/balance');
  const data = response.data || {};
  console.log('getBalance raw response:', response);
  console.log('getBalance data:', data);
  const balance = data.data?.balance ?? data.balance ?? data.amount ?? 0;
  console.log('getBalance parsed balance:', balance);
  return typeof balance === 'string' ? parseFloat(balance) : balance;
}

export async function getTransactions() {
  const response = await axiosInstance.get('/transactions');
  const data = response.data || {};
  console.log('getTransactions raw response:', response);
  console.log('getTransactions data:', data);
  const transactions = data?.data?.transactions || data?.transactions || data?.data || [];
  console.log('getTransactions extracted transactions:', transactions);
  return Array.isArray(transactions) ? transactions : [];
}

export async function sendMoney(recipientPhone, recipientName, amount) {
  const response = await axiosInstance.post('/transactions/send', {
    recipientPhone,
    recipientName,
    amount,
  });
  return response.data || {};
}

export async function topUp(amount, method) {
  const response = await axiosInstance.post('/wallet/topup', {
    amount,
    method,
  });
  return response.data || {};
}

export async function getCards() {
  const response = await axiosInstance.get('/cards');
  const data = response.data || {};
  const cards = data?.data?.cards || data?.data || data?.cards || []
  return Array.isArray(cards) ? cards : []
}

export async function addCard(cardData) {
  const response = await axiosInstance.post('/cards', cardData);
  return response.data || {};
}

export async function deleteCard(cardId) {
  const response = await axiosInstance.delete(`/cards/${cardId}`);
  return response.data || {};
}

export async function payBill(category, provider, referenceNumber, amount) {
  const response = await axiosInstance.post('/bills/pay', {
    category,
    provider,
    referenceNumber,
    amount,
  });
  return response.data || {};
}
