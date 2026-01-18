import { useContext, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AnimatedNumber from '../../components/AnimatedNumber';
import BudgetAnalysisModal from '../../components/BudgetAnalysisModal'; // Import Modal baru
import COLORS from '../../constants/colors';
import { FinanceContext } from '../../context/FinanceContext';

const TotalScreen = () => {
  const { transactions, selectedDate } = useContext(FinanceContext);
  const [showBudgetModal, setShowBudgetModal] = useState(false);

  // --- LOGIKA HITUNGAN STATISTIK ---
  const stats = useMemo(() => {
    const currentYear = selectedDate.getFullYear();
    const currentMonth = selectedDate.getMonth();
    
    // Data Bulan Ini
    const currentData = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    // Data Bulan Lalu (Untuk Perbandingan)
    const lastMonthDate = new Date(selectedDate);
    lastMonthDate.setMonth(currentMonth - 1);
    const lastMonthData = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === lastMonthDate.getMonth() && d.getFullYear() === lastMonthDate.getFullYear();
    });

    // Hitung Total Income/Expense Bulan Ini
    const income = currentData.filter(t => t.type === 'income').reduce((a, c) => a + c.amount, 0);
    const expense = currentData.filter(t => t.type === 'expense').reduce((a, c) => a + c.amount, 0);
    
    // Hitung Total Expense Bulan Lalu
    const lastMonthExpense = lastMonthData.filter(t => t.type === 'expense').reduce((a, c) => a + c.amount, 0);

    // Hitung Persentase Perbandingan
    let comparison = 0;
    if (lastMonthExpense > 0) {
       comparison = Math.round((expense / lastMonthExpense) * 100);
    } else if (expense > 0) {
       comparison = 100; // Jika bulan lalu 0, bulan ini ada, anggap 100%
    }

    // Breakdown per Tipe Akun (Cash vs Non-Cash)
    const expenseCash = currentData.filter(t => t.type === 'expense' && t.accountType === 'Cash').reduce((a, c) => a + c.amount, 0);
    const expenseNonCash = currentData.filter(t => t.type === 'expense' && t.accountType !== 'Cash').reduce((a, c) => a + c.amount, 0);

    // Hitung Debt / Transfer (Opsional)
    const transferTotal = currentData.filter(t => t.type === 'transfer' || t.type === 'debt').reduce((a, c) => a + c.amount, 0);

    return { 
        income, expense, total: income - expense, 
        lastMonthExpense, comparison,
        expenseCash, expenseNonCash, transferTotal 
    };
  }, [transactions, selectedDate]);

  const handleExport = () => {
    Alert.alert("Export Excel", "Data bulan ini berhasil diexport ke folder Download. (Simulasi)");
  };

  return (
    <View style={styles.container}>
      
      {/* 1. HEADER SUMMARY (Standard) */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Income</Text>
          <AnimatedNumber value={stats.income} style={styles.summaryValueIncome} prefix="Rp " />
        </View>
        <View style={[styles.summaryItem, styles.borderLeftRight]}>
          <Text style={styles.summaryLabel}>Expenses</Text>
          <AnimatedNumber value={stats.expense} style={styles.summaryValueExpense} prefix="Rp " />
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Total</Text>
          <AnimatedNumber value={stats.total} style={styles.summaryValue} prefix="Rp " />
        </View>
      </View>

      <ScrollView contentContainerStyle={{padding: 15}}>
        
        {/* 2. BUDGET SECTION */}
        <View style={styles.cardHeaderRow}>
            <View style={{flexDirection:'row', alignItems:'center'}}>
                <Icon name="pencil-ruler" size={20} color="#FFF" style={{marginRight:8}}/>
                <Text style={styles.cardHeaderTitle}>Budget</Text>
            </View>
            <TouchableOpacity onPress={() => setShowBudgetModal(true)}>
                <Text style={styles.linkText}>Budget Setting {'>'}</Text>
            </TouchableOpacity>
        </View>
        
        {/* Mockup Progress Budget (Bisa didinamiskan nanti) */}
        <View style={styles.budgetCard}>
            <View style={{flexDirection:'row', justifyContent:'space-between', marginBottom:5}}>
                <Text style={{color:COLORS.textSub, fontSize:12}}>Monthly Spending</Text>
                <Text style={{color:COLORS.textSub, fontSize:12}}>75% of Safe Limit</Text>
            </View>
            <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, {width: '75%'}]} />
            </View>
            <Text style={{color:'#FFF', fontSize:10, marginTop:5, fontStyle:'italic'}}>
                *Klik Budget Setting untuk analisa habit pengeluaran Anda.
            </Text>
        </View>


        {/* 3. ACCOUNTS ANALYSIS SECTION */}
        <View style={[styles.cardHeaderRow, {marginTop: 20}]}>
            <View style={{flexDirection:'row', alignItems:'center'}}>
                <Icon name="database" size={20} color="#FFF" style={{marginRight:8}}/>
                <Text style={styles.cardHeaderTitle}>Accounts</Text>
            </View>
            {/* Tanggal Range */}
            <Text style={{color:COLORS.textSub, fontSize:12}}>
                01.{selectedDate.getMonth()+1}.{selectedDate.getFullYear()} ~ 
                {new Date(selectedDate.getFullYear(), selectedDate.getMonth()+1, 0).getDate()}.{selectedDate.getMonth()+1}
            </Text>
        </View>

        <View style={styles.accountsCard}>
            
            {/* Row 1: Comparison */}
            <View style={styles.statRow}>
                <Text style={styles.statLabel}>Compared Expenses (Last month)</Text>
                <Text style={[styles.statValue, {color: '#FFF'}]}>{stats.comparison}%</Text>
            </View>
            
            {/* Row 2: Cash Expenses */}
            <View style={styles.statRow}>
                <Text style={styles.statLabel}>Expenses (Cash)</Text>
                <Text style={styles.statValue}>Rp {stats.expenseCash.toLocaleString()}</Text>
            </View>

            {/* Row 3: Card/Bank Expenses */}
            <View style={styles.statRow}>
                <Text style={styles.statLabel}>Expenses (Card/Bank/Wallet)</Text>
                <Text style={styles.statValue}>Rp {stats.expenseNonCash.toLocaleString()}</Text>
            </View>

            {/* Row 4: Transfer/Debt */}
            <View style={[styles.statRow, {borderBottomWidth:0}]}>
                <Text style={styles.statLabel}>Transfer / Debt</Text>
                <Text style={styles.statValue}>Rp {stats.transferTotal.toLocaleString()}</Text>
            </View>
        </View>

        {/* 4. EXPORT BUTTON */}
        <TouchableOpacity style={styles.exportBtn} onPress={handleExport}>
            <Icon name="file-excel" size={20} color="#4CAF50" style={{marginRight:10}}/>
            <Text style={{color:'#FFF', fontWeight:'bold'}}>Export data to Excel</Text>
        </TouchableOpacity>

      </ScrollView>

      {/* MODAL ANALISIS BUDGET */}
      <BudgetAnalysisModal 
        visible={showBudgetModal} 
        onClose={() => setShowBudgetModal(false)}
        transactions={transactions}
        currentMonthIncome={stats.income}
      />

    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  
  // Header Summary (Reused)
  summaryContainer: { flexDirection: 'row', paddingVertical: 15, backgroundColor: '#202020', borderBottomWidth: 1, borderBottomColor: '#333' },
  summaryItem: { alignItems: 'center', flex: 1 },
  borderLeftRight: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#333' },
  summaryLabel: { color: COLORS.textSub, fontSize: 10, textTransform: 'uppercase' },
  summaryValue: { color: COLORS.text, fontWeight: 'bold', fontSize: 12 },
  summaryValueIncome: { color: COLORS.income, fontWeight: 'bold', fontSize: 12 },
  summaryValueExpense: { color: COLORS.primary, fontWeight: 'bold', fontSize: 12 },

  // Section Headers
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardHeaderTitle: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  linkText: { color: COLORS.textSub, fontSize: 12 },

  // Budget Card (Simple)
  budgetCard: { backgroundColor: '#1E1E1E', padding: 15, borderRadius: 12, elevation: 2 },
  progressBarBg: { height: 8, backgroundColor: '#333', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: COLORS.income, borderRadius: 4 },

  // Accounts Card (Table Style)
  accountsCard: { backgroundColor: '#1E1E1E', borderRadius: 12, paddingHorizontal: 15, paddingVertical: 5 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#2a2a2a' },
  statLabel: { color: COLORS.textSub, fontSize: 13 },
  statValue: { color: '#EEE', fontSize: 13 },

  // Export Button
  exportBtn: { 
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', 
      backgroundColor: '#1E1E1E', padding: 15, borderRadius: 12, marginTop: 20, 
      borderWidth: 1, borderColor: '#333'
  }
});

export default TotalScreen;