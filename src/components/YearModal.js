import { useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import COLORS from '../constants/colors';

const YearModal = ({ visible, onClose, onSelect, initialDate }) => {
  const [tempYear, setTempYear] = useState(new Date().getFullYear());

  useEffect(() => {
    if (visible) {
      setTempYear(initialDate.getFullYear());
    }
  }, [visible, initialDate]);

  const changeYear = (val) => {
    setTempYear(prev => prev + val);
  };

  const handleConfirm = () => {
    // Kembalikan Date object baru dengan tahun yang dipilih, bulan/tanggal tetap sama
    const newDate = new Date(initialDate);
    newDate.setFullYear(tempYear);
    onSelect(newDate);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Select Year</Text>
          
          <View style={styles.yearRow}>
            <TouchableOpacity onPress={() => changeYear(-1)} style={styles.arrowBtn}>
              <Icon name="chevron-left" size={40} color={COLORS.text} />
            </TouchableOpacity>
            
            <Text style={styles.yearText}>{tempYear}</Text>
            
            <TouchableOpacity onPress={() => changeYear(1)} style={styles.arrowBtn}>
              <Icon name="chevron-right" size={40} color={COLORS.text} />
            </TouchableOpacity>
          </View>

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
  container: { width: 280, backgroundColor: '#202020', borderRadius: 15, padding: 20, elevation: 10 },
  title: { color: COLORS.textSub, fontSize: 14, textAlign: 'center', marginBottom: 15, textTransform: 'uppercase' },
  yearRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  yearText: { color: '#FFF', fontSize: 32, fontWeight: 'bold' },
  arrowBtn: { padding: 5 },
  actionRow: { flexDirection: 'row', justifyContent: 'flex-end', borderTopWidth: 1, borderTopColor: '#333', paddingTop: 15 },
  btnCancel: { marginRight: 20, padding: 5 },
  btnConfirm: { backgroundColor: COLORS.income, paddingHorizontal: 20, paddingVertical: 5, borderRadius: 5 }
});

export default YearModal;