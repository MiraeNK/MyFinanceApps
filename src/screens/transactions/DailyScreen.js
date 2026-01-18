import { useContext, useMemo, useState } from 'react';
import { SectionList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import AnimatedNumber from '../../components/AnimatedNumber';
import FAB from '../../components/FAB';
import InputModal from '../../components/InputModal';
import COLORS from '../../constants/colors';
import { FinanceContext } from '../../context/FinanceContext';

const DailyScreen = () => {
  // Ambil selectedDate dari Context (dikendalikan oleh Header Atas)
  const { transactions, deleteTransaction, selectedDate } = useContext(FinanceContext);
  
  const [modalVisible, setModalVisible] = useState(false);
  const [transactionToEdit, setTransactionToEdit] = useState(null);

  // --- LOGIKA FILTER & GROUPING ---
  const { sections, monthSummary } = useMemo(() => {
    // Filter sesuai tanggal di Header Global
    const filtered = transactions.filter(t => {
        const tDate = new Date(t.date);
        return tDate.getMonth() === selectedDate.getMonth() && 
               tDate.getFullYear() === selectedDate.getFullYear();
    });

    const sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));

    const grouped = sorted.reduce((acc, item) => {
      const dateKey = new Date(item.date).toDateString(); 
      if (!acc[dateKey]) {
        acc[dateKey] = { title: item.date, data: [], dayIncome: 0, dayExpense: 0 };
      }
      acc[dateKey].data.push(item);
      if (item.type === 'income') acc[dateKey].dayIncome += item.amount;
      if (item.type === 'expense') acc[dateKey].dayExpense += item.amount;
      return acc;
    }, {});

    const summary = {
        income: filtered.filter(t => t.type === 'income').reduce((acc, c) => acc + c.amount, 0),
        expense: filtered.filter(t => t.type === 'expense').reduce((acc, c) => acc + c.amount, 0),
    };
    summary.total = summary.income - summary.expense;

    return { sections: Object.values(grouped), monthSummary: summary };
  }, [transactions, selectedDate]);

  const handleEdit = (item) => {
    setTransactionToEdit(item); 
    setModalVisible(true);
  };

  const handleAdd = () => {
    setTransactionToEdit(null); 
    setModalVisible(true);
  };

  const getAccountIcon = (type) => {
    switch (type) {
        case 'Bank': return 'bank';
        case 'E-Wallet': return 'cellphone-nfc';
        case 'Card': return 'credit-card';
        case 'Cash': return 'wallet';
        default: return 'wallet-outline';
    }
  };

  const renderSectionHeader = ({ section }) => {
    const dateObj = new Date(section.title);
    return (
      <View style={styles.sectionHeader}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <Text style={styles.dateNumber}>{dateObj.getDate()}</Text>
          <View style={{marginLeft: 8}}>
            <Text style={styles.dayName}>{dateObj.toLocaleDateString('id-ID', { weekday: 'long' })}</Text>
            <Text style={styles.monthYear}>{dateObj.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })}</Text>
          </View>
        </View>
        <View>
          {section.dayIncome > 0 && <Text style={styles.dayIncome}>+{section.dayIncome.toLocaleString()}</Text>}
          {section.dayExpense > 0 && <Text style={styles.dayExpense}>-{section.dayExpense.toLocaleString()}</Text>}
        </View>
      </View>
    );
  };

  const renderItem = ({ item }) => {
    let iconName = item.type === 'income' ? 'arrow-down' : (item.type === 'debt' ? 'hand-coin' : 'arrow-up');
    let color = item.type === 'income' ? COLORS.income : (item.type === 'debt' ? '#FF9800' : COLORS.primary);
    let sign = item.type === 'income' ? '+' : '';

    return (
      <TouchableOpacity onPress={() => handleEdit(item)} style={styles.rowItem} activeOpacity={0.7}>
        <View style={{flexDirection:'row', alignItems:'center', flex: 1}}>
          <View style={[styles.catIcon, { backgroundColor: color }]}>
             <Icon name={iconName} size={18} color="#FFF" />
          </View>
          <View style={{marginLeft: 12, flex: 1}}>
              <Text style={styles.rowCategory} numberOfLines={1}>{item.category}</Text>
              <View style={{flexDirection: 'row', alignItems: 'center', marginTop: 4}}>
                <View style={styles.accountBadge}>
                  <Icon name={getAccountIcon(item.accountType)} size={10} color="#CCC" style={{marginRight: 4}} />
                  <Text style={styles.accountText}>{item.account}</Text>
                </View>
                {item.note ? <Text style={styles.rowNote} numberOfLines={1}> • {item.note}</Text> : null}
              </View>
          </View>
        </View>
        <View style={{ alignItems: 'flex-end', marginLeft: 10 }}>
          <Text style={[styles.rowValue, { color: color }]}>{sign} Rp {item.amount.toLocaleString()}</Text>
          <TouchableOpacity onPress={() => deleteTransaction(item.id)} style={styles.deleteBtn} hitSlop={{top:10, bottom:10, left:10, right:10}}>
              <Icon name="trash-can-outline" size={14} color="#555" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* TIDAK ADA HEADER TANGGAL DISINI LAGI */}

      {/* Monthly Recap */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Income</Text>
          <AnimatedNumber value={monthSummary.income} style={styles.summaryValueIncome} prefix="Rp " />
        </View>
        <View style={[styles.summaryItem, styles.borderLeftRight]}>
          <Text style={styles.summaryLabel}>Expenses</Text>
          <AnimatedNumber value={monthSummary.expense} style={styles.summaryValueExpense} prefix="Rp " />
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Total</Text>
          <AnimatedNumber value={monthSummary.total} style={styles.summaryValue} prefix="Rp " />
        </View>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        renderSectionHeader={renderSectionHeader}
        contentContainerStyle={{paddingBottom: 100}}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={true}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconBg}><Icon name="calendar-blank-outline" size={50} color={COLORS.textSub} /></View>
            <Text style={styles.emptyTitle}>Kosong</Text>
            <Text style={styles.emptySubtitle}>Tidak ada transaksi bulan ini.</Text>
          </View>
        }
      />

      <InputModal visible={modalVisible} onClose={() => setModalVisible(false)} transactionToEdit={transactionToEdit} />
      <FAB onPress={handleAdd} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  summaryContainer: {
    flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 15, 
    backgroundColor: '#202020', borderBottomWidth: 1, borderBottomColor: '#333',
    elevation: 5, zIndex: 10,
  },
  summaryItem: { alignItems: 'center', flex: 1, paddingHorizontal: 5 },
  borderLeftRight: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#333' },
  summaryLabel: { color: COLORS.textSub, fontSize: 10, marginBottom: 4, textTransform: 'uppercase' },
  summaryValue: { color: COLORS.text, fontWeight: 'bold', fontSize: 12 },
  summaryValueIncome: { color: COLORS.income, fontWeight: 'bold', fontSize: 12 },
  summaryValueExpense: { color: COLORS.primary, fontWeight: 'bold', fontSize: 12 },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#181818',
    borderBottomWidth: 1, borderBottomColor: '#252525', borderTopWidth: 8, borderTopColor: COLORS.bg
  },
  dateNumber: { fontSize: 24, fontWeight: 'bold', color: COLORS.text },
  dayName: { fontSize: 14, fontWeight: 'bold', color: COLORS.text },
  monthYear: { fontSize: 10, color: COLORS.textSub },
  dayIncome: { fontSize: 11, color: COLORS.income, textAlign: 'right', fontWeight: '600' },
  dayExpense: { fontSize: 11, color: COLORS.primary, textAlign: 'right', fontWeight: '600' },
  rowItem: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: '#222', backgroundColor: COLORS.bg },
  catIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center', elevation: 2 },
  rowCategory: { color: COLORS.text, fontSize: 14, fontWeight: '600' },
  accountBadge: { flexDirection:'row', alignItems:'center', backgroundColor: '#333', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  accountText: { color: '#CCC', fontSize: 10, fontWeight: '500' },
  rowNote: { color: COLORS.textSub, fontSize: 11, fontStyle: 'italic', maxWidth: 120 },
  rowValue: { fontWeight: 'bold', fontSize: 14, marginBottom: 2 },
  deleteBtn: { marginTop: 8, opacity: 0.7 },
  emptyContainer: { alignItems: 'center', marginTop: 80, opacity: 0.8 },
  emptyIconBg: { width: 100, height: 100, backgroundColor: '#222', borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  emptyTitle: { color: COLORS.text, fontSize: 18, fontWeight: 'bold', marginBottom: 5 },
  emptySubtitle: { color: COLORS.textSub, fontSize: 14 }
});

export default DailyScreen;