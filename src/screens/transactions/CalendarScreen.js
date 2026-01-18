import { useContext, useEffect, useMemo, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AnimatedNumber from '../../components/AnimatedNumber';
import FAB from '../../components/FAB';
import InputModal from '../../components/InputModal';
import COLORS from '../../constants/colors';
import { FinanceContext } from '../../context/FinanceContext';

const { width } = Dimensions.get('window');
const CELL_WIDTH = width / 7;

const CalendarScreen = () => {
  // Gunakan selectedDate dari Context (Global Header)
  const { transactions, selectedDate } = useContext(FinanceContext);
  
  const [selectedDay, setSelectedDay] = useState(new Date().getDate());
  const [modalVisible, setModalVisible] = useState(false);
  const [transactionToEdit, setTransactionToEdit] = useState(null);

  useEffect(() => {
    setSelectedDay(1);
  }, [selectedDate.getMonth()]);

  const { calendarGrid, dailyMap, monthSummary, selectedDayList } = useMemo(() => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const map = {};
    let mIncome = 0;
    let mExpense = 0;

    transactions.forEach(t => {
      const tDate = new Date(t.date);
      if (tDate.getMonth() === month && tDate.getFullYear() === year) {
        const day = tDate.getDate();
        if (!map[day]) map[day] = { income: 0, expense: 0, transactions: [] };
        map[day].transactions.push(t);
        if (t.type === 'income') { map[day].income += t.amount; mIncome += t.amount; }
        if (t.type === 'expense') { map[day].expense += t.amount; mExpense += t.amount; }
      }
    });

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayIndex = new Date(year, month, 1).getDay();
    
    const grid = [];
    for (let i = 0; i < firstDayIndex; i++) grid.push(null); 
    for (let i = 1; i <= daysInMonth; i++) grid.push(i);

    const dayList = map[selectedDay] ? map[selectedDay].transactions : [];
    dayList.sort((a, b) => new Date(b.date) - new Date(a.date));

    return { 
        calendarGrid: grid, dailyMap: map, selectedDayList: dayList,
        monthSummary: { income: mIncome, expense: mExpense, total: mIncome - mExpense },
    };
  }, [transactions, selectedDate, selectedDay]);

  const handleDayPress = (day) => { setSelectedDay(day); };

  const handleEdit = (item) => {
    setTransactionToEdit(item);
    setModalVisible(true);
  };

  const handleAdd = () => {
    setTransactionToEdit(null); 
    setModalVisible(true);
  };

  const renderCalendarCell = (day, index) => {
    if (!day) return <View key={`empty-${index}`} style={styles.cell} />;
    const data = dailyMap[day];
    const isSelected = day === selectedDay;
    return (
      <TouchableOpacity key={day} style={[styles.cell, isSelected && styles.cellSelected]} onPress={() => handleDayPress(day)} activeOpacity={0.7}>
        <Text style={[styles.cellText, isSelected && {color: COLORS.bg, fontWeight: 'bold'}]}>{day}</Text>
        <View style={{height: 24, justifyContent:'flex-end'}}> 
            {data?.income > 0 && <Text style={styles.smallIncome} numberOfLines={1}>{(data.income/1000).toFixed(0)}k</Text>}
            {data?.expense > 0 && <Text style={styles.smallExpense} numberOfLines={1}>{(data.expense/1000).toFixed(0)}k</Text>}
        </View>
      </TouchableOpacity>
    );
  };

  const renderListItem = ({ item }) => {
    let iconName = item.type === 'income' ? 'arrow-down' : 'arrow-up';
    let color = item.type === 'income' ? COLORS.income : COLORS.primary;
    return (
      <TouchableOpacity onPress={() => handleEdit(item)} style={styles.rowItem}>
        <View style={{flexDirection:'row', alignItems:'center', flex: 1}}>
          <View style={[styles.catIcon, { backgroundColor: color }]}>
             <Icon name={iconName} size={18} color="#FFF" />
          </View>
          <View style={{marginLeft: 12, flex: 1}}>
              <Text style={styles.rowCategory}>{item.category}</Text>
              <Text style={styles.accountText}>{item.account}</Text>
          </View>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={[styles.rowValue, { color: color }]}>{item.type === 'income' ? '+' : ''} Rp {item.amount.toLocaleString()}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* TIDAK ADA HEADER TANGGAL */}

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

      <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.calendarContainer}>
              <View style={styles.weekHeader}>
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => (
                      <Text key={d} style={[styles.weekText, i===0 && {color: COLORS.primary}]}>{d}</Text>
                  ))}
              </View>
              <View style={styles.grid}>
                  {calendarGrid.map((day, index) => renderCalendarCell(day, index))}
              </View>
          </View>

          <View style={styles.detailHeader}>
              <Text style={styles.detailDateText}>
                  {selectedDay} {selectedDate.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })}
              </Text>
          </View>

          {selectedDayList.length > 0 ? (
              selectedDayList.map(item => <View key={item.id}>{renderListItem({item})}</View>)
          ) : (
              <View style={styles.emptyState}><Text style={{color: COLORS.textSub, fontSize: 12}}>No transactions</Text></View>
          )}
          <View style={{height: 100}} /> 
      </ScrollView>

      <InputModal visible={modalVisible} onClose={() => setModalVisible(false)} transactionToEdit={transactionToEdit} />
      <FAB onPress={handleAdd} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  summaryContainer: { flexDirection: 'row', paddingVertical: 15, backgroundColor: '#202020', borderBottomWidth: 1, borderBottomColor: '#333' },
  summaryItem: { alignItems: 'center', flex: 1 },
  borderLeftRight: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#333' },
  summaryLabel: { color: COLORS.textSub, fontSize: 10, textTransform: 'uppercase' },
  summaryValue: { color: COLORS.text, fontWeight: 'bold', fontSize: 12 },
  summaryValueIncome: { color: COLORS.income, fontWeight: 'bold', fontSize: 12 },
  summaryValueExpense: { color: COLORS.primary, fontWeight: 'bold', fontSize: 12 },
  calendarContainer: { paddingVertical: 10 },
  weekHeader: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 5 },
  weekText: { color: COLORS.textSub, width: CELL_WIDTH, textAlign: 'center', fontSize: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: CELL_WIDTH, height: 60, alignItems: 'center', paddingTop: 5, borderTopWidth: 1, borderColor: '#222' },
  cellSelected: { backgroundColor: '#333', borderRadius: 4 },
  cellText: { color: COLORS.text, fontSize: 14 },
  smallIncome: { color: COLORS.income, fontSize: 9 },
  smallExpense: { color: COLORS.primary, fontSize: 9 },
  detailHeader: { padding: 15, backgroundColor: '#181818', borderBottomWidth: 1, borderBottomColor: '#333' },
  detailDateText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  rowItem: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: '#222', backgroundColor: COLORS.bg },
  catIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  rowCategory: { color: COLORS.text, fontSize: 14, fontWeight: '600' },
  accountText: { color: '#CCC', fontSize: 10 },
  rowValue: { fontWeight: 'bold', fontSize: 14 },
  emptyState: { padding: 30, alignItems: 'center' }
});

export default CalendarScreen;