import { StyleSheet, Text, View } from 'react-native';
import COLORS from '../constants/colors';

const SummaryHeader = () => {
  return (
    <View style={styles.summaryContainer}>
      <View style={styles.summaryItem}>
        <Text style={styles.summaryLabel}>Income</Text>
        <Text style={styles.summaryValueIncome}>780,000.00</Text>
      </View>
      <View style={styles.summaryItem}>
        <Text style={styles.summaryLabel}>Expenses</Text>
        <Text style={styles.summaryValueExpense}>0.00</Text>
      </View>
      <View style={styles.summaryItem}>
        <Text style={styles.summaryLabel}>Total</Text>
        <Text style={styles.summaryValue}>780,000.00</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    backgroundColor: '#252525',
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  summaryItem: { alignItems: 'center', flex: 1 },
  summaryLabel: { color: COLORS.textSub, fontSize: 12 },
  summaryValue: { color: COLORS.text, fontWeight: 'bold' },
  summaryValueIncome: { color: COLORS.income, fontWeight: 'bold' },
  summaryValueExpense: { color: COLORS.primary, fontWeight: 'bold' },
});

export default SummaryHeader;