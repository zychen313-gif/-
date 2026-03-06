import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, Modal } from 'react-native';
import { Text, Card, useTheme, Avatar, IconButton, TextInput, Button, SegmentedButtons } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { getAccounts, addAccount } from '../db/database';
import { CreditCard, Wallet, Smartphone, Banknote, Plus } from 'lucide-react-native';

const getAccountIcon = (type) => {
  switch (type) {
    case 'alipay': return <Smartphone color="#108EE9" size={24} />;
    case 'bank': return <CreditCard color="#FF9800" size={24} />;
    default: return <Banknote color="#607D8B" size={24} />;
  }
};

const AccountScreen = () => {
  const { colors } = useTheme();
  const [accounts, setAccounts] = useState([]);
  const [isModalVisible, setModalVisible] = useState(false);
  const [newAccName, setNewAccName] = useState('');
  const [newAccType, setNewAccType] = useState('bank');
  const [newAccBalance, setNewAccBalance] = useState('0');

  const fetchAccounts = async () => {
    const data = await getAccounts();
    setAccounts(data);
  };

  useFocusEffect(useCallback(() => { fetchAccounts(); }, []));

  const handleAddAccount = async () => {
    if (!newAccName) return;
    await addAccount(newAccName, newAccType, parseFloat(newAccBalance) || 0);
    setModalVisible(false);
    setNewAccName('');
    fetchAccounts();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View style={styles.headerRow}>
          <Text variant="titleLarge" style={styles.sectionTitle}>我的账户</Text>
          <IconButton icon="plus-circle" iconColor={colors.primary} size={28} onPress={() => setModalVisible(true)} />
        </View>
        
        {accounts.map((acc) => (
          <Card key={acc.id} style={styles.accountCard}>
            <Card.Content style={styles.row}>
              <View style={styles.iconContainer}>{getAccountIcon(acc.type)}</View>
              <View style={styles.textContainer}>
                <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>{acc.name}</Text>
                <Text variant="bodySmall" style={{ color: 'gray' }}>余额轨迹</Text>
              </View>
              <Text variant="titleLarge" style={{ fontWeight: 'bold' }}>¥ {acc.balance.toFixed(2)}</Text>
            </Card.Content>
          </Card>
        ))}
      </ScrollView>

      <Modal visible={isModalVisible} transparent animationType="slide">
        <View style={styles.modalBg}>
          <Card style={styles.modalCard}>
            <Card.Content>
              <Text variant="titleLarge" style={{ marginBottom: 16 }}>新建账户</Text>
              <TextInput label="账户名称 (如: 我的私房钱)" value={newAccName} onChangeText={setNewAccName} mode="outlined" style={styles.input} />
              <TextInput label="初始余额" value={newAccBalance} onChangeText={setNewAccBalance} keyboardType="numeric" mode="outlined" style={styles.input} left={<TextInput.Affix text="¥" />} />
              <Text variant="bodyMedium" style={{ marginTop: 16, marginBottom: 8 }}>账户类型</Text>
              <SegmentedButtons value={newAccType} onValueChange={setNewAccType} buttons={[{ value: 'bank', label: '银行卡' }, { value: 'alipay', label: '第三方支付' }, { value: 'cash', label: '现金' }]} />
              <View style={styles.btnRow}>
                <Button onPress={() => setModalVisible(false)}>取消</Button>
                <Button mode="contained" onPress={handleAddAccount} style={{ marginLeft: 12 }}>保存账户</Button>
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
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  sectionTitle: { fontWeight: 'bold' },
  accountCard: { borderRadius: 20, marginBottom: 12, elevation: 2, backgroundColor: '#FFFFFF' },
  row: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: { padding: 12, borderRadius: 12, backgroundColor: '#F5F5F5', marginRight: 16 },
  textContainer: { flex: 1 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalCard: { borderRadius: 24 },
  input: { marginBottom: 12 },
  btnRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 24 },
});

export default AccountScreen;
