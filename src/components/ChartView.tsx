import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { PieChart, BarChart } from 'react-native-chart-kit';
import { useTheme } from '../contexts/ThemeContext';

const screenWidth = Dimensions.get('window').width;

interface ChartDataItem {
  name: string;
  value: number;
  color: string;
  legendFontColor?: string;
  legendFontSize?: number;
}

interface ChartViewProps {
  data: ChartDataItem[];
  type?: 'pie' | 'bar';
  title?: string;
}

const ChartView: React.FC<ChartViewProps> = ({ data, type = 'pie', title }) => {
  const { theme, isDark } = useTheme();

  if (!data || data.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: theme.card }]}>
        {title && <Text style={[styles.title, { color: theme.text }]}>{title}</Text>}
        <Text style={[styles.noData, { color: theme.textSecondary }]}>
          No data available
        </Text>
      </View>
    );
  }

  const chartData = data.map((item) => ({
    ...item,
    legendFontColor: theme.text,
    legendFontSize: 12,
  }));

  const chartConfig = {
    backgroundColor: theme.card,
    backgroundGradientFrom: theme.card,
    backgroundGradientTo: theme.card,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
    labelColor: (opacity = 1) => theme.text,
    style: {
      borderRadius: 16,
    },
    propsForLabels: {
      fontSize: 12,
    },
  };

  if (type === 'pie') {
    return (
      <View style={[styles.container, { backgroundColor: theme.card }]}>
        {title && <Text style={[styles.title, { color: theme.text }]}>{title}</Text>}
        <PieChart
          data={chartData}
          width={screenWidth - 40}
          height={220}
          chartConfig={chartConfig}
          accessor="value"
          backgroundColor="transparent"
          paddingLeft="15"
          absolute
        />
      </View>
    );
  }

  // Bar chart
  const barChartData = {
    labels: data.map((item) => item.name.substring(0, 8)),
    datasets: [
      {
        data: data.map((item) => item.value),
      },
    ],
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.card }]}>
      {title && <Text style={[styles.title, { color: theme.text }]}>{title}</Text>}
      <BarChart
        data={barChartData}
        width={screenWidth - 40}
        height={220}
        yAxisLabel="$"
        yAxisSuffix=""
        chartConfig={chartConfig}
        verticalLabelRotation={30}
        style={styles.chart}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  chart: {
    borderRadius: 16,
  },
  noData: {
    textAlign: 'center',
    padding: 20,
    fontSize: 14,
  },
});

export default ChartView;
