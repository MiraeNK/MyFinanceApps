import { useMemo, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import COLORS from '../constants/colors';

const BudgetAnalysisModal = ({ visible, onClose, transactions, currentMonthIncome }) => {
  const [targetSavings, setTargetSavings] = useState('');

  // --- LOGIKA ANALISA HABIT ---
  const analysis = useMemo(() => {
    // 1. Ambil data 3 bulan terakhir (sebagai sampel habit)
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    const historyTrans = transactions.filter(t => 
      new Date(t.date) >= threeMonthsAgo && t.type === 'expense'
    );

    // 2. Grouping per Kategori & Hitung Rata-rata
    const catMap = {};
    historyTrans.forEach(t => {
      if (!catMap[t.category]) catMap[t.category] = 0;
      catMap[t.category] += t.amount;
    });

    const categories = Object.keys(catMap).map(key => ({
      name: key,
      avg: catMap[key] / 3, // Rata-rata 3 bulan
      suggested: catMap[key] / 3 // Saran budget = rata-rata
    }));

    const totalAvgExpense = categories.reduce((acc, c) => acc + c.avg, 0);
    
    // 3. Hitung Rekomendasi
    const comfortableBudget = totalAvgExpense; // Hidup nyaman (sesuai habit)
    const strictBudget = totalAvgExpense * 0.8; // Hemat (potong 20%)
    
    // 4. Hitung Potensi Tabungan
    const potentialSavings = currentMonthIncome - comfortableBudget;

    return { categories, totalAvgExpense, comfortableBudget, strictBudget, potentialSavings };
  }, [transactions, currentMonthIncome]);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Smart Budget Analysis</Text>
            <TouchableOpacity onPress={onClose}><Icon name="close" size={24} color="#FFF"/></TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* 1. ANALISA HABIT */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Habit Pengeluaran (Avg 3 Bulan)</Text>
              <Text style={styles.desc}>Berdasarkan data historis, berikut adalah rata-rata pengeluaran Anda untuk hidup nyaman:</Text>
              
              {analysis.categories.map((cat, index) => (
                <View key={index} style={styles.row}>
                  <Text style={styles.label}>{cat.name}</Text>
                  <Text style={styles.value}>Rp {cat.avg.toLocaleString(undefined, {maximumFractionDigits:0})}</Text>
                </View>
              ))}
              <View style={[styles.row, {borderTopWidth:1, borderColor:'#333', marginTop:10, paddingTop:5}]}>
                 <Text style={[styles.label, {fontWeight:'bold', color:'#FFF'}]}>Total Kebutuhan</Text>
                 <Text style={[styles.value, {fontWeight:'bold', color:COLORS.primary}]}>Rp {analysis.totalAvgExpense.toLocaleString()}</Text>
              </View>
            </View>

            {/* 2. REKOMENDASI BUDGET */}
            <View style={styles.card}>
              <Icon name="robot-confused" size={30} color={COLORS.income} style={{marginBottom:10}}/>
              <Text style={styles.cardTitle}>Saran AI</Text>
              <Text style={styles.cardText}>
                Untuk mempertahankan gaya hidup saat ini, Anda butuh minimal <Text style={{fontWeight:'bold', color:'#FFF'}}>Rp {analysis.comfortableBudget.toLocaleString()}</Text>.
              </Text>
              <Text style={[styles.cardText, {marginTop:10}]}>
                Jika ingin berhemat (Strict Mode), coba tekan pengeluaran hingga <Text style={{fontWeight:'bold', color:COLORS.income}}>Rp {analysis.strictBudget.toLocaleString()}</Text>.
              </Text>
            </View>

            {/* 3. TARGET SAVINGS */}
            <View style={styles.section}>
               <Text style={styles.sectionTitle}>Target Simpanan</Text>
               <Text style={styles.desc}>Pemasukan Bulan Ini: Rp {currentMonthIncome.toLocaleString()}</Text>
               
               <View style={styles.row}>
                  <Text style={styles.label}>Potensi Simpanan (Comfort):</Text>
                  <Text style={[styles.value, {color:COLORS.income}]}>
                    {analysis.potentialSavings > 0 ? `Rp ${analysis.potentialSavings.toLocaleString()}` : 'Tidak ada (Defisit)'}
                  </Text>
               </View>

               <Text style={[styles.desc, {marginTop:15}]}>Set Target Manual:</Text>
               <View style={styles.inputContainer}>
                  <Text style={{color:COLORS.textSub, marginRight:5}}>Rp</Text>
                  <TextInput 
                    style={styles.input} 
                    placeholder="Contoh: 5000000" 
                    placeholderTextColor="#555"
                    keyboardType="numeric"
                    value={targetSavings}
                    onChangeText={setTargetSavings}
                  />
               </View>
            </View>

            <TouchableOpacity style={styles.btnSave} onPress={onClose}>
               <Text style={{color:'#FFF', fontWeight:'bold'}}>Terapkan Target</Text>
            </TouchableOpacity>

          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  container: { backgroundColor: '#1E1E1E', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, height: '85%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  section: { marginBottom: 20 },
  sectionTitle: { color: COLORS.income, fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  desc: { color: COLORS.textSub, fontSize: 12, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  label: { color: '#CCC', fontSize: 14 },
  value: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  
  card: { backgroundColor: '#2A2A2A', padding: 15, borderRadius: 10, marginBottom: 20, alignItems:'center' },
  cardTitle: { color: '#FFF', fontWeight: 'bold', marginBottom: 5 },
  cardText: { color: COLORS.textSub, textAlign: 'center', fontSize: 13 },

  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#333', borderRadius: 8, paddingHorizontal: 10 },
  input: { flex: 1, color: '#FFF', paddingVertical: 10 },
  btnSave: { backgroundColor: COLORS.primary, padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 }
});

export default BudgetAnalysisModal;