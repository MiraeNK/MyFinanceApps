import { useNavigation } from '@react-navigation/native';
import { useContext, useMemo, useState } from 'react';
import {
    FlatList,
    LayoutAnimation,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import COLORS from '../../constants/colors';
import { FinanceContext } from '../../context/FinanceContext';

const MonthlyScreen = () => {
  const navigation = useNavigation();
  const { transactions, selectedDate, setSelectedDate } = useContext(FinanceContext);
  
  // State Accordion
  const [expandedMonthId, setExpandedMonthId] = useState(null);

  const currentYear = selectedDate.getFullYear();

  // --- 1. OLAH DATA (Sama seperti sebelumnya) ---
  const yearlyData = useMemo(() => {
    const monthsMap = {};
    const yearTrans = transactions.filter(t => new Date(t.date).getFullYear() === currentYear);

    yearTrans.forEach(t => {
      const d = new Date(t.date);
      const monthIdx = d.getMonth(); 
      const dayKey = d.getDate();

      // Init Bulan
      if (!monthsMap[monthIdx]) {
        monthsMap[monthIdx] = {
          id: monthIdx,
          name: d.toLocaleDateString('id-ID', { month: 'long' }),
          income: 0, expense: 0, days: {}
        };
      }
      if (t.type === 'income') monthsMap[monthIdx].income += t.amount;
      if (t.type === 'expense') monthsMap[monthIdx].expense += t.amount;

      // Init Hari
      if (!monthsMap[monthIdx].days[dayKey]) {
        monthsMap[monthIdx].days[dayKey] = {
            dateObj: d, dateNum: dayKey,
            dayName: d.toLocaleDateString('id-ID', { weekday: 'short' }), // Misal: Min, Sab
            income: 0, expense: 0
        };
      }
      if (t.type === 'income') monthsMap[monthIdx].days[dayKey].income += t.amount;
      if (t.type === 'expense') monthsMap[monthIdx].days[dayKey].expense += t.amount;
    });

    return Object.values(monthsMap)
      .sort((a, b) => b.id - a.id) // Sort Bulan Desc
      .map(month => ({
          ...month,
          daysArray: Object.values(month.days).sort((a, b) => b.dateNum - a.dateNum) // Sort Hari Desc
      }));
  }, [transactions, currentYear]);

  // --- 2. SUMMARY TAHUNAN ---
  const yearSummary = useMemo(() => {
    const totalInc = yearlyData.reduce((acc, m) => acc + m.income, 0);
    const totalExp = yearlyData.reduce((acc, m) => acc + m.expense, 0);
    return { income: totalInc, expense: totalExp, total: totalInc - totalExp };
  }, [yearlyData]);

  // --- HANDLERS ---
  const handleToggleMonth = (monthId) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedMonthId(prev => prev === monthId ? null : monthId);
  };

  const handleDayPress = (dateObj) => {
    setSelectedDate(dateObj); 
    navigation.navigate('Daily'); 
  };

  // --- RENDERERS ---

  // 1. Baris Hari (Detailing View)
  const renderDayRow = (day) => {
    // Hitung Net harian untuk warna
    const net = day.income - day.expense;
    const isPositive = net >= 0;

    return (
        <TouchableOpacity 
            key={day.dateNum} 
            style={styles.dayRow} 
            onPress={() => handleDayPress(day.dateObj)}
            activeOpacity={0.7}
        >
            {/* Kiri: Tanggal & Hari (18 Min) */}
            <View style={{flexDirection: 'row', alignItems: 'center', width: 60}}>
                <Text style={styles.dayNumText}>{day.dateNum}</Text>
                <Text style={styles.dayNameText}>{day.dayName}</Text>
            </View>
            
            {/* Kanan: Total Amount Harian */}
            <View style={{flex: 1, alignItems:'flex-end'}}>
                 <Text style={[styles.dayValText, {color: isPositive ? COLORS.income : COLORS.primary}]}>
                    {isPositive ? '+' : ''}{net.toLocaleString()}
                 </Text>
            </View>

            {/* Icon Panah Kecil */}
            <Icon name="chevron-right" size={16} color="#444" style={{marginLeft: 10}}/>
        </TouchableOpacity>
    );
  };

  // 2. Baris Bulan (Induk)
  const renderMonthItem = ({ item }) => {
      const isExpanded = expandedMonthId === item.id;
      const net = item.income - item.expense;

      return (
          <View style={styles.monthContainer}>
              {/* Header Bulan */}
              <TouchableOpacity 
                style={styles.monthRow} 
                onPress={() => handleToggleMonth(item.id)} 
                activeOpacity={0.9}
              >
                  {/* Kiri: Badge Bulan Putih (Sesuai Screenshot) */}
                  <View style={{flex: 1, alignItems: 'flex-start'}}>
                      <View style={styles.monthBadge}>
                        <Text style={styles.monthText}>{item.name}</Text>
                      </View>
                  </View>

                  {/* Kanan: Income, Expense, Total */}
                  <View style={{alignItems: 'flex-end', marginRight: 10}}>
                      {/* Baris 1: Income (Biru) Expense (Merah) */}
                      <View style={{flexDirection:'row', marginBottom: 2}}>
                         {item.income > 0 && (
                            <Text style={styles.incText}>+{item.income.toLocaleString()}</Text>
                         )}
                         {item.expense > 0 && (
                            <Text style={[styles.expText, {marginLeft: 8}]}> -{item.expense.toLocaleString()}</Text>
                         )}
                      </View>
                      
                      {/* Baris 2: Total Net (Putih/Gray) */}
                      <Text style={styles.netText}>
                          {net >= 0 ? '+' : ''}{net.toLocaleString()}
                      </Text>
                  </View>
                  
                  {/* Icon Expand */}
                  <Icon 
                    name={isExpanded ? "chevron-up" : "chevron-down"} 
                    size={20} color={COLORS.textSub} 
                  />
              </TouchableOpacity>

              {/* Isi Accordion (Daftar Hari) */}
              {isExpanded && (
                  <View style={styles.daysContainer}>
                      {item.daysArray.map(day => renderDayRow(day))}
                  </View>
              )}
          </View>
      );
  };

  return (
    <View style={styles.container}>
        
        {/* Header Summary Tahunan */}
        <View style={styles.headerRow}>
             <View style={styles.headerCol}>
                 <Text style={styles.headerLabel}>YEARLY INCOME</Text>
                 <Text style={styles.headerValIncome}>{yearSummary.income.toLocaleString()}</Text>
             </View>
             <View style={styles.headerCol}>
                 <Text style={styles.headerLabel}>YEARLY EXPENSES</Text>
                 <Text style={styles.headerValExpense}>{yearSummary.expense.toLocaleString()}</Text>
             </View>
             <View style={styles.headerCol}>
                 <Text style={styles.headerLabel}>YEARLY TOTAL</Text>
                 <Text style={styles.headerValTotal}>{yearSummary.total.toLocaleString()}</Text>
             </View>
        </View>

        {/* List Bulan (Full Width) */}
        <FlatList 
            data={yearlyData}
            keyExtractor={item => item.id.toString()}
            renderItem={renderMonthItem}
            contentContainerStyle={{paddingBottom: 100}}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
                <View style={{alignItems:'center', marginTop: 100}}>
                    <Icon name="chart-timeline-variant" size={50} color="#333" />
                    <Text style={{color: COLORS.textSub, marginTop: 10}}>No transactions in {currentYear}</Text>
                </View>
            }
        />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' }, // Hitam pekat agar kontras

  // --- HEADER SUMMARY ---
  headerRow: { 
    flexDirection: 'row', 
    paddingVertical: 15, 
    backgroundColor: '#1E1E1E', // Dark Gray header
    borderBottomWidth: 1, 
    borderBottomColor: '#333' 
  },
  headerCol: { flex: 1, alignItems:'center' },
  headerLabel: { color: COLORS.textSub, fontSize: 10, marginBottom: 4, textTransform: 'uppercase' },
  headerValIncome: { color: COLORS.income, fontSize: 13, fontWeight:'bold' },
  headerValExpense: { color: COLORS.primary, fontSize: 13, fontWeight:'bold' },
  headerValTotal: { color: '#FFF', fontSize: 13, fontWeight:'bold' },

  // --- MONTH ROW (FULL WIDTH) ---
  monthContainer: {
      backgroundColor: '#181818', // Base background row
      borderBottomWidth: 1,
      borderBottomColor: '#252525'
  },
  monthRow: { 
      flexDirection: 'row', 
      justifyContent: 'space-between', 
      alignItems:'center', 
      paddingVertical: 15, 
      paddingHorizontal: 20, // Padding kiri kanan agar teks tidak nempel layar
      backgroundColor: '#1E1E1E' // Warna kartu bulan sedikit lebih terang dari background utama
  },
  
  // Badge Bulan Putih (Sesuai Screenshot)
  monthBadge: { 
      backgroundColor: '#FFF', 
      paddingHorizontal: 12, 
      paddingVertical: 6, 
      borderRadius: 6 
  },
  monthText: { 
      color: '#000', // Teks Hitam
      fontSize: 14, 
      fontWeight: 'bold' 
  },

  // Values di Row Bulan
  incText: { color: COLORS.income, fontSize: 12 },
  expText: { color: COLORS.primary, fontSize: 12 },
  netText: { color: '#CCC', fontSize: 12, marginTop: 2, fontWeight: 'bold' },

  // --- DAYS ACCORDION (Detail Harian) ---
  daysContainer: { 
      backgroundColor: '#121212', // Lebih gelap untuk detail
  },
  dayRow: { 
      flexDirection: 'row', 
      alignItems:'center', 
      justifyContent: 'space-between', 
      paddingVertical: 14, 
      paddingHorizontal: 20,
      borderBottomWidth: 1, 
      borderBottomColor: '#222' 
  },
  dayNumText: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginRight: 5 },
  dayNameText: { color: COLORS.textSub, fontSize: 12 },
  dayValText: { fontSize: 14, fontWeight: '500' },
});

export default MonthlyScreen;