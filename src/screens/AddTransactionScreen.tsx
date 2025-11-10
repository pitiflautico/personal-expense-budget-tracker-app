import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import TransactionForm from '../components/TransactionForm';
import transactionManager from '../services/transactionManager';
import categoryManager from '../services/categoryManager';
import { Category } from '../types';
import storage from '../services/storage';

const AddTransactionScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const [categories, setCategories] = useState<Category[]>([]);
  const [currency, setCurrency] = useState('USD');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const cats = await categoryManager.getAllCategories();
    setCategories(cats);

    const settings = await storage.getSettings() as { defaultCurrency?: string } | null;
    if (settings && settings.defaultCurrency) {
      setCurrency(settings.defaultCurrency);
    }
  };

  const handleSubmit = async (data: {
    type: 'income' | 'expense';
    amount: number;
    categoryId: string;
    date: string;
    note?: string;
  }) => {
    try {
      await transactionManager.createTransaction({
        ...data,
        currency,
      });

      Alert.alert(
        'Success',
        'Transaction added successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error('Error creating transaction:', error);
      Alert.alert('Error', 'Failed to add transaction. Please try again.');
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <TransactionForm
          categories={categories}
          onSubmit={handleSubmit}
          onCancel={() => navigation.goBack()}
          submitLabel="Add Transaction"
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
  },
});

export default AddTransactionScreen;
