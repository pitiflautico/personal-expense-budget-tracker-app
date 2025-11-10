import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  TRANSACTIONS: '@expense_tracker_transactions',
  CATEGORIES: '@expense_tracker_categories',
  SETTINGS: '@expense_tracker_settings',
};

export const storage = {
  // Generic methods
  async getItem<T>(key: string): Promise<T | null> {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error(`Error getting item ${key}:`, error);
      return null;
    }
  },

  async setItem<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error setting item ${key}:`, error);
      throw error;
    }
  },

  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing item ${key}:`, error);
      throw error;
    }
  },

  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Error clearing storage:', error);
      throw error;
    }
  },

  // Specific methods
  async getTransactions() {
    const result = await this.getItem(KEYS.TRANSACTIONS);
    return result || [];
  },

  async setTransactions(transactions: any[]) {
    return this.setItem(KEYS.TRANSACTIONS, transactions);
  },

  async getCategories() {
    const result = await this.getItem(KEYS.CATEGORIES);
    return result || [];
  },

  async setCategories(categories: any[]) {
    return this.setItem(KEYS.CATEGORIES, categories);
  },

  async getSettings() {
    return this.getItem(KEYS.SETTINGS);
  },

  async setSettings(settings: any) {
    return this.setItem(KEYS.SETTINGS, settings);
  },

  // Export all data
  async exportData() {
    const [transactions, categories, settings] = await Promise.all([
      this.getTransactions(),
      this.getCategories(),
      this.getSettings(),
    ]);

    return {
      transactions,
      categories,
      settings,
      exportDate: new Date().toISOString(),
    };
  },

  // Import all data
  async importData(data: any) {
    try {
      if (data.transactions) await this.setTransactions(data.transactions);
      if (data.categories) await this.setCategories(data.categories);
      if (data.settings) await this.setSettings(data.settings);
      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  },
};

export default storage;
