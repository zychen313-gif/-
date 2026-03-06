import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal } from 'react-native';
import { TextInput, Button, SegmentedButtons, Text, useTheme, Card, IconButton } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import * as LucideIcons from 'lucide-react-native';
import { addTransaction, getAccounts, getCategories, addCategory, deleteCategory } from '../db/database';

const ICON_LIST = ['Utensils', 'ShoppingBag', 'Car', 'Home', 'Smartphone', 'Gift', 'GraduationCap', 'Heart', 'Plane', 'Dumbbell', 'Music', 'Coffee'];

const AddTransactionScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [accountId, setAccountId] = useState(1);
  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [note, setNote] = useState('');
  const [isModalVisible, setModalVisible] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('Utensils');

  const fetchData = async () => {
    const accs = await getAccounts();
    const cats = await getCategories(type);
    setAccounts(accs);
    setCategories(cats);
    if (accs.length > 0 && !accountId) setAccountId(accs[0].id);
    if (cats.length > 0) setCategory(cats[0].name);
  };

  useFocusEffect(useCallback(() => { fetchData(); }, [type]));

  const handleSave = async () => {
    if (!amount || isNaN(parseFloat(amount))) return Alert.alert('提示', '请输入正确金额');
    await addTransaction(parseFloat(amount), type, category, note, Date.now(), accountId);
    setAmount(''); setNote(''); navigation.navigate('首页');
  };

  const handleAddCat = async () => {
    if (!newCatName) return;
    await addCategory(newCatName, type, selectedIcon);
    setNewCatName(''); setModalVisible(false); fetchData();
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Card style={styles.card}>
        <Card.Content>
          <SegmentedButtons value={type} onValueChange={setType} buttons={[{ value: 'expense', label: '支出' }, { value: 'income', label: '收入' }]} />
          <TextInput label="金额" value={amount} onChangeText={setAmount} keyboardType="numeric" mode="outlined" style={styles.input} left={<TextInput.Affix text="¥" />} />
          
          <View style={styles.headerRow}>
            <Text variant="titleMedium" style={{ fontWeight: 'bold' }}>选择分类</Text>
            <IconButton icon="plus-circle-outline" onPress={() => setModalVisible(true)} />
          </View>
          <View style={styles.grid}>
            {categories.map((item) => {
              const IconComp = LucideIcons[item.icon] || LucideIcons.HelpCircle;
              const isSelected = category === item.name;
              return (
                <TouchableOpacity key={item.id} onPress={() => setCategory(item.name)} style={[styles.categoryBtn, isSelected && { backgroundColor: colors.primaryContainer }]}>
                  <IconComp size={24} color={isSelected ? colors.primary : colors.secondary} />
                  <Text style={[styles.categoryLabel, isSelected && { color: colors.primary }]}>{item.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text variant="titleMedium" style={styles.sectionTitle}>支付账户</Text>
          <View style={styles.accGrid}>
            {accounts.map((acc) => (
              <TouchableOpacity key={acc.id} onPress={() => setAccountId(acc.id)} style={[styles.accBtn, accountId === acc.id && { borderColor: colors.primary, backgroundColor: colors.primaryContainer }]}>
                <Text style={{ fontSize: 13, color: accountId === acc.id ? colors.primary : 'gray' }}>{acc.name}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput label="备注" value={note} onChangeText={setNote} mode="outlined" style={styles.input} />
          <Button mode="contained" onPress={handleSave} style={styles.saveBtn}>确认保存</Button>
        </Card.Content>
      </Card>

      <Modal visible={isModalVisible} transparent animationType="slide">
        <View style={styles.modalBg}>
          <Card style={styles.modalCard}>
            <Card.Content>
              <Text variant="titleLarge">新增分类</Text>
              <TextInput label="分类名称" value={newCatName} onChangeText={setNewCatName} mode="outlined" style={{ marginVertical: 12 }} />
              <Text style={{ marginBottom: 8 }}>选择一个图标</Text>
              <View style={styles.iconGrid}>
                {ICON_LIST.map(icon => {
                  const IconComp = LucideIcons[icon];
                  return (
                    <TouchableOpacity key={icon} onPress={() => setSelectedIcon(icon)} style={[styles.iconBtn, selectedIcon === icon && { backgroundColor: colors.primaryContainer }]}>
                      <IconComp size={24} color={selectedIcon === icon ? colors.primary : 'gray'} />
                    </TouchableOpacity>
                  );
                })}
              </View>
              <View style={styles.btnRow}>
                <Button onPress={() => setModalVisible(false)}>取消</Button>
                <Button mode="contained" onPress={handleAddCat}>确定</Button>
              </View>
            </Card.Content>
          </Card>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  card: { borderRadius: 24, elevation: 4 },
  input: { marginTop: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  categoryBtn: { width: '23%', alignItems: 'center', marginBottom: 12, paddingVertical: 10, borderRadius: 12, marginRight: '2%' },
  categoryLabel: { fontSize: 11, marginTop: 4 },
  sectionTitle: { marginTop: 16, fontWeight: 'bold', marginBottom: 12 },
  accGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  accBtn: { padding: 10, borderRadius: 12, borderWidth: 1, borderColor: '#EEE', marginRight: 8, marginBottom: 8 },
  saveBtn: { marginTop: 24, borderRadius: 16 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalCard: { borderRadius: 24 },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 },
  iconBtn: { padding: 12, borderRadius: 12, marginRight: 8, marginBottom: 8 },
  btnRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16 },
});

export default AddTransactionScreen;
