import { useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import COLORS from '../constants/colors';

const MonthYearModal = ({ visible, onClose, onSelect, initialDate }) => {
  const [tempDate, setTempDate] = useState(new Date());

  useEffect(() => {
    if (visible) {
      setTempDate(new Date(initialDate));
    }
  }, [visible, initialDate]);

  const changeYear = (val) => {
    const newDate = new Date(tempDate);
    newDate.setFullYear(tempDate.getFullYear() + val);
    setTempDate(newDate);
  };

  const selectMonth = (monthIndex) => {
    const newDate = new Date(tempDate);
    newDate.setMonth(monthIndex);
    setTempDate(newDate);
  };

  const handleConfirm = () => {
    onSelect(tempDate);
    onClose();
  };

  // List Bulan Singkatan
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>
          
          {/* --- YEAR SELECTOR --- */}
          <View style={styles.yearRow}>
            <TouchableOpacity onPress={() => changeYear(-1)} style={styles.arrowBtn}>
              <Icon name="chevron-left" size={30} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.yearText}>{tempDate.getFullYear()}</Text>
            <TouchableOpacity onPress={() => changeYear(1)} style={styles.arrowBtn}>
              <Icon name="chevron-right" size={30} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          {/* --- MONTH GRID --- */}
          <View style={styles.monthGrid}>
            {months.map((m, index) => {
              const isSelected = index === tempDate.getMonth();
              return (
                <TouchableOpacity 
                  key={m} 
                  style={[styles.monthItem, isSelected && styles.monthItemActive]}
                  onPress={() => selectMonth(index)}
                >
                  <Text style={[styles.monthText, isSelected && {color: '#FFF', fontWeight:'bold'}]}>
                    {m}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>

          {/* --- ACTION BUTTONS --- */}
          <View style={styles.actionRow}>
            <TouchableOpacity onPress={onClose} style={styles.btnCancel}>
              <Text style={{color: COLORS.textSub}}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleConfirm} style={styles.btnConfirm}>
              <Text style={{color: '#FFF', fontWeight: 'bold'}}>OK</Text>
            </TouchableOpacity>
          </View>

        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  container: { width: 300, backgroundColor: '#202020', borderRadius: 15, padding: 20, elevation: 10 },
  
  yearRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  yearText: { color: COLORS.text, fontSize: 22, fontWeight: 'bold' },
  arrowBtn: { padding: 5 },

  monthGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  monthItem: { width: '30%', paddingVertical: 15, alignItems: 'center', borderRadius: 8, marginBottom: 10, borderWidth: 1, borderColor: '#333' },
  monthItemActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  monthText: { color: COLORS.textSub, fontSize: 16 },

  actionRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10, borderTopWidth: 1, borderTopColor: '#333', paddingTop: 15 },
  btnCancel: { marginRight: 20 },
  btnConfirm: { backgroundColor: COLORS.income, paddingHorizontal: 20, paddingVertical: 5, borderRadius: 5 }
});

export default MonthYearModal;