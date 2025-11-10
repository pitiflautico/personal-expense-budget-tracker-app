import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { useTheme } from '../contexts/ThemeContext';
import SummaryCard from '../components/SummaryCard';
import ChartView from '../components/ChartView';
import transactionManager from '../services/transactionManager';
import categoryManager from '../services/categoryManager';
import adsManager from '../services/adsManager';
import { MonthlyStats } from '../types';

const DashboardScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const [stats, setStats] = useState<MonthlyStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currency, setCurrency] = useState('USD');

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const loadDashboardData = async () => {
    try {
      const monthlyStats = await transactionManager.getMonthlyStats(currentMonth, currentYear);
      setStats(monthlyStats);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const chartData = stats?.categoryBreakdown.map((cat) => ({
    name: cat.categoryName,
    value: cat.total,
    color: cat.color,
  })) || [];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Dashboard</Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </Text>
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryContainer}>
          <SummaryCard
            title="Total Income"
            amount={stats?.totalIncome || 0}
            currency="$"
            icon="💰"
            color={theme.success}
          />
          <SummaryCard
            title="Total Expenses"
            amount={stats?.totalExpense || 0}
            currency="$"
            icon="💸"
            color={theme.error}
          />
          <SummaryCard
            title="Balance"
            amount={stats?.balance || 0}
            currency="$"
            icon="💵"
            color={stats && stats.balance >= 0 ? theme.success : theme.error}
          />
        </View>

        {/* Ad Banner */}
        <View style={styles.adContainer}>
          <BannerAd
            unitId={adsManager.getBannerAdUnitId()}
            size={BannerAdSize.BANNER}
            requestOptions={{
              requestNonPersonalizedAdsOnly: true,
            }}
          />
        </View>

        {/* Category Breakdown Chart */}
        {chartData.length > 0 && (
          <View style={styles.chartContainer}>
            <ChartView
              data={chartData}
              type="pie"
              title="Expenses by Category"
            />
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Quick Actions</Text>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.primary }]}
            onPress={() => navigation.navigate('AddTransaction')}
          >
            <Text style={styles.actionButtonText}>➕ Add Transaction</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.secondary }]}
            onPress={() => navigation.navigate('Reports')}
          >
            <Text style={styles.actionButtonText}>📊 View Reports</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.primary }]}
            onPress={() => navigation.navigate('Categories')}
          >
            <Text style={styles.actionButtonText}>📁 Manage Categories</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
  },
  summaryContainer: {
    paddingHorizontal: 20,
  },
  adContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  chartContainer: {
    paddingHorizontal: 20,
  },
  actionsContainer: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  actionButton: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default DashboardScreen;
