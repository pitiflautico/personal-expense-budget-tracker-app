import { Transaction, MonthlyStats, DateRange } from '../types';
import storage from './storage';
import categoryManager from './categoryManager';

class TransactionManager {
  async getAllTransactions(): Promise<Transaction[]> {
    const transactions = await storage.getTransactions() as Transaction[];
    return transactions || [];
  }

  async getTransactionById(id: string): Promise<Transaction | undefined> {
    const transactions = await this.getAllTransactions();
    return transactions.find(t => t.id === id);
  }

  async createTransaction(transaction: Omit<Transaction, 'id' | 'createdAt'>): Promise<Transaction> {
    const transactions = await this.getAllTransactions();
    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };

    transactions.push(newTransaction);
    await storage.setTransactions(transactions);
    return newTransaction;
  }

  async updateTransaction(id: string, updates: Partial<Transaction>): Promise<Transaction | null> {
    const transactions = await this.getAllTransactions();
    const index = transactions.findIndex(t => t.id === id);

    if (index === -1) return null;

    transactions[index] = { ...transactions[index], ...updates };
    await storage.setTransactions(transactions);
    return transactions[index];
  }

  async deleteTransaction(id: string): Promise<boolean> {
    const transactions = await this.getAllTransactions();
    const filteredTransactions = transactions.filter(t => t.id !== id);

    if (filteredTransactions.length === transactions.length) return false;

    await storage.setTransactions(filteredTransactions);
    return true;
  }

  async getTransactionsByDateRange(startDate: string, endDate: string): Promise<Transaction[]> {
    const transactions = await this.getAllTransactions();
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();

    return transactions.filter(t => {
      const transactionDate = new Date(t.date).getTime();
      return transactionDate >= start && transactionDate <= end;
    });
  }

  async getTransactionsByCategory(categoryId: string): Promise<Transaction[]> {
    const transactions = await this.getAllTransactions();
    return transactions.filter(t => t.categoryId === categoryId);
  }

  async getMonthlyStats(month: number, year: number): Promise<MonthlyStats> {
    const startDate = new Date(year, month, 1).toISOString();
    const endDate = new Date(year, month + 1, 0, 23, 59, 59).toISOString();
    const transactions = await this.getTransactionsByDateRange(startDate, endDate);
    const categories = await categoryManager.getAllCategories();

    let totalIncome = 0;
    let totalExpense = 0;
    const categoryTotals: { [key: string]: { name: string; total: number; color: string } } = {};

    transactions.forEach(transaction => {
      if (transaction.type === 'income') {
        totalIncome += transaction.amount;
      } else {
        totalExpense += transaction.amount;
      }

      if (!categoryTotals[transaction.categoryId]) {
        const category = categories.find(c => c.id === transaction.categoryId);
        categoryTotals[transaction.categoryId] = {
          name: category?.name || 'Unknown',
          total: 0,
          color: category?.color || '#999',
        };
      }
      categoryTotals[transaction.categoryId].total += transaction.amount;
    });

    const categoryBreakdown = Object.keys(categoryTotals).map(categoryId => ({
      categoryId,
      categoryName: categoryTotals[categoryId].name,
      total: categoryTotals[categoryId].total,
      color: categoryTotals[categoryId].color,
    }));

    return {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      categoryBreakdown,
    };
  }

  async getTotalBalance(): Promise<number> {
    const transactions = await this.getAllTransactions();
    return transactions.reduce((balance, transaction) => {
      return transaction.type === 'income'
        ? balance + transaction.amount
        : balance - transaction.amount;
    }, 0);
  }

  async getRecentTransactions(limit: number = 10): Promise<Transaction[]> {
    const transactions = await this.getAllTransactions();
    return transactions
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limit);
  }
}

export default new TransactionManager();
