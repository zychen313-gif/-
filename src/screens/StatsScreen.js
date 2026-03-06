import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Dimensions, SafeAreaView } from 'react-native';
import { Text, useTheme, Card, SegmentedButtons, ActivityIndicator } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { BarChart, LineChart, PieChart } from 'react-native-chart-kit';
import { getCategoryStats, getDailyStatsForMonth, getMonthlyStatsForYear } from '../db/database';

const screenWidth = Dimensions.get('window').width;

const StatsScreen = () => {
  const { colors } = useTheme();
  const [viewType, setViewType] = useState('month');
  const [dailyData, setDailyData] = useState(null);
  const [yearlyData, setYearlyData] = useState(null);
  const [pieData, setPieData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    const now = new Date();
    const currentMonth = now.toISOString().slice(0, 7);
    const currentYear = now.getFullYear().toString();

    // 1. 获取本月日趋势
    const dailyRaw = await getDailyStatsForMonth(currentMonth);
    const dayLabels = dailyRaw.map(d => d.day);
    const dayValues = dailyRaw.map(d => d.total);
    setDailyData(dayValues.length > 0 ? {
      labels: dayLabels.filter((_, i) => i % 5 === 0), // 每隔5天显示一个标签
      datasets: [{ data: dayValues }]
    } : null);

    // 2. 获取年度月趋势
    const yearlyRaw = await getMonthlyStatsForYear(currentYear);
    const monthValues = new Array(12).fill(0);
    yearlyRaw.filter(d => d.type === 'expense').forEach(d => {
      monthValues[parseInt(d.month) - 1] = d.total;
    });
    setYearlyData({
      labels: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
      datasets: [{ data: monthValues, color: () => colors.primary }]
    });

    // 3. 获取分类占比
    const cats = await getCategoryStats();
    setPieData(cats.map((c, i) => ({
      name: c.category, amount: c.total, color: `hsl(${i * 45}, 70%, 50%)`, legendFontColor: '#7F7F7F'
    })));

    setLoading(false);
  };

  useFocusEffect(useCallback(() => { fetchStats(); }, []));

  const chartConfig = {
    backgroundGradientFrom: "#fff", backgroundGradientTo: "#fff",
    color: (opacity = 1) => `rgba(124, 77, 255, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    strokeWidth: 2, barPercentage: 0.5,
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <SegmentedButtons
          value={viewType}
          onValueChange={setViewType}
          buttons={[ { value: 'month', label: '本月日支出' }, { value: 'year', label: '全年趋势分析' } ]}
          style={styles.toggle}
        />

        {loading ? (
          <ActivityIndicator animating={true} style={{ marginTop: 50 }} />
        ) : (
          <>
            <Card style={styles.chartCard}>
              <Card.Content>
                <Text variant="titleMedium" style={styles.title}>{viewType === 'month' ? '本月每日消费波动' : '年度月度支出走势'}</Text>
                {viewType === 'month' ? (
                  dailyData ? <BarChart data={dailyData} width={screenWidth - 64} height={220} chartConfig={chartConfig} verticalLabelRotation={0} fromZero /> : <Text style={styles.noData}>本月暂无每日明细数据</Text>
                ) : (
                  <LineChart data={yearlyData} width={screenWidth - 64} height={220} chartConfig={chartConfig} bezier style={{ borderRadius: 16 }} />
                )}
              </Card.Content>
            </Card>

            <Card style={styles.chartCard}>
              <Card.Content>
                <Text variant="titleMedium" style={styles.title}>全品类分布占比</Text>
                {pieData.length > 0 ? (
                  <PieChart data={pieData} width={screenWidth - 64} height={200} chartConfig={chartConfig} accessor="amount" backgroundColor="transparent" paddingLeft="15" absolute />
                ) : <Text style={styles.noData}>暂无分类统计数据</Text>}
              </Card.Content>
            </Card>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  toggle: { marginBottom: 20 },
  chartCard: { borderRadius: 24, marginBottom: 16, elevation: 4 },
  title: { fontWeight: 'bold', marginBottom: 16 },
  noData: { textAlign: 'center', marginVertical: 40, color: 'gray' }
});

export default StatsScreen;
