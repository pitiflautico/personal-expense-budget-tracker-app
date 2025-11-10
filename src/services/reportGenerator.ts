import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import Papa from 'papaparse';
import { Transaction } from '../types';
import transactionManager from './transactionManager';
import categoryManager from './categoryManager';

class ReportGenerator {
  async generateCSVReport(
    startDate: string,
    endDate: string,
    filename: string = 'expense_report.csv'
  ): Promise<string | null> {
    try {
      const transactions = await transactionManager.getTransactionsByDateRange(startDate, endDate);
      const categories = await categoryManager.getAllCategories();

      // Prepare data for CSV
      const csvData = await Promise.all(
        transactions.map(async (transaction) => {
          const category = categories.find(c => c.id === transaction.categoryId);
          return {
            Date: new Date(transaction.date).toLocaleDateString(),
            Type: transaction.type,
            Category: category?.name || 'Unknown',
            Amount: transaction.amount,
            Currency: transaction.currency,
            Note: transaction.note || '',
          };
        })
      );

      // Convert to CSV
      const csv = Papa.unparse(csvData);

      // Save to file
      const fileUri = `${FileSystem.documentDirectory}${filename}`;
      await FileSystem.writeAsStringAsync(fileUri, csv, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      return fileUri;
    } catch (error) {
      console.error('Error generating CSV report:', error);
      return null;
    }
  }

  async shareCSVReport(startDate: string, endDate: string): Promise<boolean> {
    try {
      const filename = `expense_report_${new Date().getTime()}.csv`;
      const fileUri = await this.generateCSVReport(startDate, endDate, filename);

      if (!fileUri) return false;

      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/csv',
          dialogTitle: 'Share Expense Report',
        });
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error sharing CSV report:', error);
      return false;
    }
  }

  async getCategoryReport(categoryId: string, startDate: string, endDate: string) {
    const transactions = await transactionManager.getTransactionsByDateRange(startDate, endDate);
    const categoryTransactions = transactions.filter(t => t.categoryId === categoryId);
    const category = await categoryManager.getCategoryById(categoryId);

    const total = categoryTransactions.reduce((sum, t) => sum + t.amount, 0);
    const average = categoryTransactions.length > 0 ? total / categoryTransactions.length : 0;

    return {
      category,
      transactions: categoryTransactions,
      total,
      average,
      count: categoryTransactions.length,
    };
  }

  async getDateRangeReport(startDate: string, endDate: string) {
    const transactions = await transactionManager.getTransactionsByDateRange(startDate, endDate);
    const categories = await categoryManager.getAllCategories();

    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const categoryBreakdown: { [key: string]: { name: string; total: number; color: string; count: number } } = {};

    transactions.forEach(transaction => {
      if (!categoryBreakdown[transaction.categoryId]) {
        const category = categories.find(c => c.id === transaction.categoryId);
        categoryBreakdown[transaction.categoryId] = {
          name: category?.name || 'Unknown',
          total: 0,
          color: category?.color || '#999',
          count: 0,
        };
      }
      categoryBreakdown[transaction.categoryId].total += transaction.amount;
      categoryBreakdown[transaction.categoryId].count += 1;
    });

    return {
      startDate,
      endDate,
      totalIncome: income,
      totalExpenses: expenses,
      balance: income - expenses,
      transactionCount: transactions.length,
      categoryBreakdown: Object.keys(categoryBreakdown).map(id => ({
        categoryId: id,
        ...categoryBreakdown[id],
      })),
    };
  }

  async exportBackup(): Promise<string | null> {
    try {
      const data = await storage.exportData();
      const filename = `backup_${new Date().getTime()}.json`;
      const fileUri = `${FileSystem.documentDirectory}${filename}`;

      await FileSystem.writeAsStringAsync(fileUri, JSON.stringify(data, null, 2), {
        encoding: FileSystem.EncodingType.UTF8,
      });

      return fileUri;
    } catch (error) {
      console.error('Error exporting backup:', error);
      return null;
    }
  }

  async shareBackup(): Promise<boolean> {
    try {
      const fileUri = await this.exportBackup();
      if (!fileUri) return false;

      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'application/json',
          dialogTitle: 'Share Backup',
        });
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error sharing backup:', error);
      return false;
    }
  }
}

// Import storage at the top level to avoid circular dependency
import storage from './storage';

export default new ReportGenerator();
