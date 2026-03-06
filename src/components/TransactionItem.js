import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Card, useTheme } from 'react-native-paper';
import * as LucideIcons from 'lucide-react-native';

const TransactionItem = ({ item }) => {
  const { colors } = useTheme();
  const isExpense = item.type === 'expense';
  const IconComp = LucideIcons[item.icon] || LucideIcons.HelpCircle;
  
  return (
    <Card style={styles.card} mode="elevated">
      <Card.Content style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: colors.surfaceVariant }]}>
          <IconComp color={colors.primary} size={20} />
        </View>
        <View style={styles.textContainer}>
          <Text variant="titleMedium" style={{ fontWeight: '600' }}>{item.category}</Text>
          <Text variant="bodySmall" style={{ color: 'gray' }}>{new Date(item.date).toLocaleDateString()} | {item.accountName || '现金'}</Text>
        </View>
        <View style={styles.amountContainer}>
          <Text variant="titleMedium" style={{ color: isExpense ? colors.error : colors.income, fontWeight: '700' }}>
            {isExpense ? '-' : '+'}{item.amount.toFixed(2)}
          </Text>
          {item.note ? <Text variant="bodySmall" style={{ color: 'gray', textAlign: 'right' }}>{item.note}</Text> : null}
        </View>
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { marginHorizontal: 16, marginBottom: 12, backgroundColor: '#FFFFFF', borderRadius: 16, elevation: 2 },
  content: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: { padding: 12, borderRadius: 12, marginRight: 16 },
  textContainer: { flex: 1 },
  amountContainer: { alignItems: 'flex-end' },
});

export default TransactionItem;
