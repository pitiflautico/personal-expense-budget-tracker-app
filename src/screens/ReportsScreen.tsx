import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { useTheme } from '../contexts/ThemeContext';
import ChartView from '../components/ChartView';
import reportGenerator from '../services/reportGenerator';
import adsManager from '../services/adsManager';

const ReportsScreen = () => {
  const { theme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');
  const [reportData, setReportData] = useState<any>(null);

  useEffect(() => {
    loadReport();
  }, [period]);

  const loadReport = async () => {
    setLoading(true);
    try {
      const { startDate, endDate } = getDateRange();
      const data = await reportGenerator.getDateRangeReport(startDate, endDate);
      setReportData(data);
    } catch (error) {
      console.error('Error loading report:', error);
      Alert.alert('Error', 'Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  const getDateRange = () => {
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'week':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
    }

    return {
      startDate: startDate.toISOString(),
      endDate: now.toISOString(),
    };
  };

  const handleExportCSV = async () => {
    // Show interstitial ad before export
    const adShown = await adsManager.showInterstitialAd();

    setLoading(true);
    try {
      const { startDate, endDate } = getDateRange();
      const success = await reportGenerator.shareCSVReport(startDate, endDate);

      if (success) {
        Alert.alert('Success', 'Report exported successfully!');
      } else {
        Alert.alert('Error', 'Failed to export report. Please try again.');
      }
    } catch (error) {
      console.error('Error exporting CSV:', error);
      Alert.alert('Error', 'Failed to export report');
    } finally {
      setLoading(false);
    }
  };

  const chartData = reportData?.categoryBreakdown.map((cat: any) => ({
    name: cat.name,
    value: cat.total,
    color: cat.color,
  })) || [];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Reports</Text>
        </View>

        {/* Period Selector */}
        <View style={styles.periodContainer}>
          <TouchableOpacity
            style={[
              styles.periodButton,
              period === 'week' && { backgroundColor: theme.primary },
              period !== 'week' && { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
            onPress={() => setPeriod('week')}
          >
            <Text
              style={[
                styles.periodButtonText,
                { color: period === 'week' ? '#FFF' : theme.text },
              ]}
            >
              Week
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.periodButton,
              period === 'month' && { backgroundColor: theme.primary },
              period !== 'month' && { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
            onPress={() => setPeriod('month')}
          >
            <Text
              style={[
                styles.periodButtonText,
                { color: period === 'month' ? '#FFF' : theme.text },
              ]}
            >
              Month
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.periodButton,
              period === 'year' && { backgroundColor: theme.primary },
              period !== 'year' && { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
            onPress={() => setPeriod('year')}
          >
            <Text
              style={[
                styles.periodButtonText,
                { color: period === 'year' ? '#FFF' : theme.text },
              ]}
            >
              Year
            </Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.primary} />
          </View>
        ) : (
          <>
            {/* Summary Cards */}
            {reportData && (
              <View style={styles.summaryContainer}>
                <View style={[styles.summaryCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                    Total Income
                  </Text>
                  <Text style={[styles.summaryValue, { color: theme.success }]}>
                    ${reportData.totalIncome.toFixed(2)}
                  </Text>
                </View>

                <View style={[styles.summaryCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                    Total Expenses
                  </Text>
                  <Text style={[styles.summaryValue, { color: theme.error }]}>
                    ${reportData.totalExpenses.toFixed(2)}
                  </Text>
                </View>

                <View style={[styles.summaryCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                    Balance
                  </Text>
                  <Text
                    style={[
                      styles.summaryValue,
                      { color: reportData.balance >= 0 ? theme.success : theme.error },
                    ]}
                  >
                    ${reportData.balance.toFixed(2)}
                  </Text>
                </View>

                <View style={[styles.summaryCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>
                    Transactions
                  </Text>
                  <Text style={[styles.summaryValue, { color: theme.text }]}>
                    {reportData.transactionCount}
                  </Text>
                </View>
              </View>
            )}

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

            {/* Charts */}
            {chartData.length > 0 ? (
              <View style={styles.chartSection}>
                <ChartView
                  data={chartData}
                  type="pie"
                  title="Expenses by Category"
                />
                <ChartView
                  data={chartData}
                  type="bar"
                  title="Category Comparison"
                />
              </View>
            ) : (
              <View style={[styles.noDataContainer, { backgroundColor: theme.card }]}>
                <Text style={[styles.noDataText, { color: theme.textSecondary }]}>
                  No transactions found for this period
                </Text>
              </View>
            )}

            {/* Export Button */}
            <View style={styles.exportContainer}>
              <TouchableOpacity
                style={[styles.exportButton, { backgroundColor: theme.primary }]}
                onPress={handleExportCSV}
                disabled={!reportData || chartData.length === 0}
              >
                <Text style={styles.exportButtonText}>📊 Export to CSV</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  periodContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 20,
  },
  periodButton: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  periodButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  summaryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 12,
  },
  summaryCard: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  summaryLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  adContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  chartSection: {
    paddingHorizontal: 20,
  },
  noDataContainer: {
    margin: 20,
    padding: 40,
    borderRadius: 12,
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 16,
    textAlign: 'center',
  },
  exportContainer: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  exportButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  exportButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default ReportsScreen;
