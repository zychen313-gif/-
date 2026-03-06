import React, { useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, SafeAreaView, Modal } from 'react-native';
import { Text, useTheme, ActivityIndicator, ProgressBar, Card, IconButton, TextInput, Button } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { getTransactions, getMonthlyStats, getBudget, setBudget } from '../db/database';
import TransactionItem from '../components/TransactionItem';

const HomeScreen = () => {
  const { colors } = useTheme();
  const [transactions, setTransactions] = useState([]);
  const [stats, setStats] = useState({ income: 0, expense: 0 });
  const [budget, setBudgetAmount] = useState(2000);
  const [loading, setLoading] = useState(true);
  const [isBudgetModalVisible, setBudgetModalVisible] = useState(false);
  const [newBudgetInput, setNewBudgetInput] = useState('2000');

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getTransactions();
      const monthlyData = await getMonthlyStats();
      const currentMonth = new Date().toISOString().slice(0, 7);
      const budgetData = await getBudget(currentMonth);
      
      let inc = 0, exp = 0;
      monthlyData.forEach(s => { if (s.type === 'income') inc = s.total || 0; else exp = s.total || 0; });
      setTransactions(data || []);
      setStats({ income: inc, expense: exp });
      if (budgetData) {
        setBudgetAmount(budgetData.limit_amount);
        setNewBudgetInput(budgetData.limit_amount.toString());
      }
    } finally { setLoading(false); }
  };

  useFocusEffect(useCallback(() => { fetchData(); }, []));

  const handleUpdateBudget = async () => {
    const amount = parseFloat(newBudgetInput);
    if (isNaN(amount)) return;
    const currentMonth = new Date().toISOString().slice(0, 7);
    await setBudget(currentMonth, amount);
    setBudgetAmount(amount);
    setBudgetModalVisible(false);
  };

  const budgetProgress = budget > 0 ? Math.min(stats.expense / budget, 1) : 0;

  const renderHeader = () => (
    <View style={styles.header}>
      <LinearGradient colors={['#7C4DFF', '#9C27B0']} style={styles.summaryCard}>
        <View style={styles.row}>
          <Text style={styles.balanceLabel}>本月结余 (CNY)</Text>
          <IconButton icon="pencil-outline" iconColor="white" size={20} onPress={() => setBudgetModalVisible(true)} />
        </View>
        <Text style={styles.balanceValue}>¥ {(stats.income - stats.expense).toFixed(2)}</Text>
        <View style={styles.budgetBox}>
          <View style={styles.row}>
            <Text style={styles.subLabel}>预算剩余: ¥ {(budget - stats.expense).toFixed(2)}</Text>
            <Text style={styles.subLabel}>{Math.round(budgetProgress * 100)}%</Text>
          </View>
          <ProgressBar progress={budgetProgress} color={budgetProgress > 0.8 ? colors.error : colors.secondary} style={styles.progress} />
        </View>
      </LinearGradient>
      <Text variant="titleMedium" style={styles.recentTitle}>最近明细</Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {loading ? <ActivityIndicator animating={true} color={colors.primary} style={{ marginTop: 20 }} /> : (
        <FlatList data={transactions} keyExtractor={(item) => item.id.toString()} renderItem={({ item }) => <TransactionItem item={item} />} ListHeaderComponent={renderHeader} ListEmptyComponent={<Text style={styles.empty}>暂无数据</Text>} />
      )}

      <Modal visible={isBudgetModalVisible} transparent animationType="fade">
        <View style={styles.modalBg}>
          <Card style={styles.modalCard}>
            <Card.Content>
              <Text variant="titleLarge">设置本月预算</Text>
              <TextInput label="输入预算金额" value={newBudgetInput} onChangeText={setNewBudgetInput} keyboardType="numeric" mode="outlined" style={{ marginVertical: 20 }} left={<TextInput.Affix text="¥" />} />
              <View style={styles.btnRow}>
                <Button onPress={() => setBudgetModalVisible(false)}>取消</Button>
                <Button mode="contained" onPress={handleUpdateBudget} style={{ marginLeft: 12 }}>确认修改</Button>
              </View>
            </Card.Content>
          </Card>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 16 },
  summaryCard: { borderRadius: 24, padding: 24, elevation: 8 },
  balanceLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 14, flex: 1 },
  balanceValue: { color: '#FFFFFF', fontSize: 36, fontWeight: 'bold', marginBottom: 20 },
  budgetBox: { marginTop: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  subLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginBottom: 4 },
  progress: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.2)' },
  recentTitle: { marginTop: 24, marginBottom: 12, fontWeight: 'bold', fontSize: 18 },
  empty: { textAlign: 'center', marginTop: 40, color: 'gray' },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalCard: { borderRadius: 24 },
  btnRow: { flexDirection: 'row', justifyContent: 'flex-end' },
});

export default HomeScreen;
