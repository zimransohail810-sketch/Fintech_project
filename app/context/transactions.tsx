import * as api from '@/services/api';
import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';

export type TransactionMethod = 'NFC' | 'QR' | 'Transfer' | 'TopUp';
export type TransactionStatus = 'Completed' | 'Pending' | 'Failed';

export type User = {
  name: string;
  phone: string;
};

export type Transaction = {
  id: string;
  merchant: string;
  icon: string;
  date: string;
  time: string;
  amount: number;
  status: TransactionStatus;
  method: TransactionMethod;
  txnId: string;
};

export type CardItem = {
  _id: string;
  id?: string;
  bankName: string;
  cardNumber: string;
  cardHolder: string;
  expiry: string;
  type: 'Debit' | 'Credit';
  color: string;
};

const INITIAL_TRANSACTIONS: Transaction[] = [];

const INITIAL_CARDS: CardItem[] = [];

type TransactionsContextValue = {
  transactions: Transaction[];
  addTransaction: (tx: Transaction) => void;
  balance: number | null;
  updateBalance: (amount: number) => void;
  cards: CardItem[];
  addCard: (card: Omit<CardItem, 'id'>) => void;
  removeCard: (cardId: string) => Promise<any>;
  user: User | null;
  setUser: (user: User | null) => void;
  sendMoney: (recipientPhone: string, recipientName: string, amount: number) => Promise<any>;
  topUp: (amount: number, method: string) => Promise<any>;
  refreshBalance: () => Promise<void>;
  refreshTransactions: () => Promise<void>;
  refreshCards: () => Promise<void>;
  logout: () => Promise<void>;
  toast: { message: string; visible: boolean };
  showToast: (message: string) => void;
  loading: boolean;
};

const TransactionsContext = createContext<TransactionsContextValue | undefined>(undefined);

export function TransactionsProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [balance, setBalance] = useState<number | null>(null);
  const [cards, setCards] = useState<CardItem[]>(INITIAL_CARDS);
  const [toast, setToast] = useState({ message: '', visible: false });
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadRemoteData = async () => {
      try {
        await refreshBalance();
        await refreshTransactions();
        await refreshCards();
      } catch (error) {
        console.warn('Unable to load remote data', error);
      }
    };

    loadRemoteData();
  }, []);

  const showToast = (message: string) => {
    setToast({ message, visible: true });
    setTimeout(() => setToast({ message: '', visible: false }), 3000);
  };

  const updateBalance = (amount: number) => {
    setBalance((prev) => Math.max(0, prev + amount));
  };

  const addCard = async (cardData: Omit<CardItem, 'id'>) => {
    try {
      console.log('Context addCard called with:', JSON.stringify(cardData))
      const result = await api.addCard(cardData)
      console.log('Context addCard result:', JSON.stringify(result))
      await refreshCards()
      console.log('Cards refreshed after addCard')
      return result
    } catch (error: any) {
      console.log('Context addCard error:', error.message || error)
      throw error
    }
  }

  const removeCard = async (cardId: string) => {
    try {
      await api.deleteCard(cardId)
      await refreshCards()
    } catch (error: any) {
      Alert.alert('Error', 'Failed to remove card. Please try again.')
      throw error
    }
  }

  const addTransaction = (tx: Transaction) => {
    setTransactions((prev) => [tx, ...prev]);
  };

  const refreshBalance = async () => {
    try {
      const remoteBalance = await api.getBalance();
      console.log('refreshBalance: setting balance to', remoteBalance);
      setBalance(remoteBalance);
    } catch (error) {
      console.warn('Failed to refresh balance', error);
    }
  };

  const refreshTransactions = async () => {
    try {
      const result = await api.getTransactions();
      console.log('Raw transactions from API:', JSON.stringify(result));
      console.log('Transactions count:', result.length);

      // Map backend transaction format to our Transaction type
      const mappedTransactions = result.map((tx: any) => ({
        id: tx._id || tx.id || tx.transactionId,
        merchant: tx.recipientName || tx.merchant || tx.description || 'Unknown',
        icon: tx.type === 'send' ? 'send' : tx.type === 'topup' ? 'wallet-plus' : tx.type === 'bill' ? 'receipt' : 'cash',
        date: tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : 'Unknown',
        time: tx.createdAt ? new Date(tx.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Unknown',
        amount: tx.type === 'send' || tx.type === 'bill' ? -Math.abs(tx.amount) : Math.abs(tx.amount),
        status: tx.status || 'Completed',
        method: tx.type || 'Transfer',
        txnId: tx.transactionId || tx._id,
      }));

      console.log('Mapped transactions:', JSON.stringify(mappedTransactions));
      setTransactions(mappedTransactions);
    } catch (error) {
      console.warn('Failed to refresh transactions', error);
    }
  };

  const refreshCards = async () => {
    try {
      const result = await api.getCards()
      console.log('Refreshed cards raw:', JSON.stringify(result))
      const cardsArray = Array.isArray(result) ? result
        : result?.data?.cards || result?.cards || result?.data || []
      setCards(Array.isArray(cardsArray) ? cardsArray : [])
    } catch (error: any) {
      console.log('refreshCards error:', error.message)
      setCards([])
    }
  }

  const sendMoney = async (recipientPhone: string, recipientName: string, amount: number) => {
    console.log('TransactionContext sendMoney called:', { recipientPhone, recipientName, amount });
    try {
      setLoading(true);
      const result = await api.sendMoney(recipientPhone, recipientName, amount);
      console.log('SendMoney API result:', JSON.stringify(result));
      if (result?.data?.newBalance !== undefined) {
        setBalance(result.data.newBalance);
      } else if (result?.newBalance !== undefined) {
        setBalance(result.newBalance);
      }
      await refreshTransactions();
      console.log('TransactionContext sendMoney completed, returning result');
      return result;
    } catch (error) {
      console.log('SendMoney error:', (error as Error).message);
      Alert.alert('Transfer Failed', (error as Error).message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const topUp = async (amount: number, method: string) => {
    try {
      setLoading(true);
      const result = await api.topUp(amount, method);
      console.log('TopUp result:', JSON.stringify(result));
      if (result?.data?.newBalance !== undefined) {
        setBalance(result.data.newBalance);
      } else if (result?.newBalance !== undefined) {
        setBalance(result.newBalance);
      }
      await refreshTransactions();
      return result;
    } catch (error) {
      console.log('TopUp error:', error.message);
      Alert.alert('Top Up Failed', error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.clearToken();
      setUser(null);
      setTransactions([]);
      setBalance(null);
      setCards([]);
    } catch (error) {
      console.warn('Failed to clear local data on logout', error);
    }
  };

  const value = {
    transactions,
    addTransaction,
    balance,
    updateBalance,
    cards,
    addCard,
    removeCard,
    user,
    setUser,
    sendMoney,
    topUp,
    refreshBalance,
    refreshTransactions,
    refreshCards,
    logout,
    toast,
    showToast,
    loading,
  };

  return <TransactionsContext.Provider value={value}>{children}</TransactionsContext.Provider>;
}

export function useTransactions() {
  const context = useContext(TransactionsContext);
  if (!context) {
    throw new Error('useTransactions must be used within a TransactionsProvider');
  }
  return context;
}
