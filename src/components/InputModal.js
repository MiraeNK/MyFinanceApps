import { useContext, useEffect, useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import COLORS from '../constants/colors';
import { FinanceContext } from '../context/FinanceContext';

const InputModal = ({ visible, onClose, transactionToEdit = null }) => {
  const { categories, accounts, addTransaction, editTransaction, addCategory } = useContext(FinanceContext);
  
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  
  // State Akun
  const [mainAccountType, setMainAccountType] = useState(null);
  const [selectedAccount, setSelectedAccount] = useState(null);
  
  const [note, setNote] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [isAddingCat, setIsAddingCat] = useState(false);
  const [date, setDate] = useState(new Date()); // State Tanggal (bisa dikembangkan jd datepicker)

  // --- EFFECT: PRE-FILL DATA SAAT EDIT ---
  useEffect(() => {
    if (visible) {
      if (transactionToEdit) {
        // Mode EDIT: Isi form dengan data lama
        setType(transactionToEdit.type);
        setAmount(transactionToEdit.amount.toString());
        setNote(transactionToEdit.note || '');
        setDate(new Date(transactionToEdit.date));
        
        // Set Kategori
        const foundCat = categories.find(c => c.name === transactionToEdit.category);
        setSelectedCategory(foundCat || { name: transactionToEdit.category, icon: 'tag' });

        // Set Akun
        const foundAcc = accounts.find(a => a.name === transactionToEdit.account);
        if (foundAcc) {
            setMainAccountType(foundAcc.type);
            setSelectedAccount(foundAcc);
        }
      } else {
        // Mode ADD BARU: Reset form
        resetForm();
      }
    }
  }, [visible, transactionToEdit]);

  const handleAccountTypeSelect = (type) => {
    setMainAccountType(type);
    if (type === 'Cash') {
      const cashAcc = accounts.find(a => a.type === 'Cash');
      setSelectedAccount(cashAcc);
    } else if (type === 'Card') {
      const cardAcc = accounts.find(a => a.type === 'Card');
      setSelectedAccount(cardAcc);
    } else {
      setSelectedAccount(null);
    }
  };

  const handleSave = () => {
    if (!amount || !selectedCategory || !selectedAccount) return;

    const transData = {
      date: transactionToEdit ? date.toISOString() : new Date().toISOString(), // Keep original date on edit or new date
      type,
      amount: parseFloat(amount),
      category: selectedCategory.name,
      account: selectedAccount.name,
      accountType: selectedAccount.type,
      note,
    };

    let result;
    if (transactionToEdit) {
        // Panggil fungsi EDIT
        result = editTransaction(transactionToEdit.id, transData);
    } else {
        // Panggil fungsi ADD
        transData.id = Date.now().toString(); // ID baru
        result = addTransaction(transData);
    }

    if (result.success) {
        resetForm();
        onClose();
    } else {
        Alert.alert("Gagal", result.message);
    }
  };

  const handleAddCategory = () => {
    if (newCatName) {
      addCategory(newCatName, type);
      setIsAddingCat(false);
      setNewCatName('');
    }
  };

  const resetForm = () => {
    setAmount(''); setNote(''); setSelectedCategory(null); setSelectedAccount(null); setMainAccountType(null); setType('expense');
  };

  const filteredCategories = categories.filter(c => c.type === type || (type === 'debt' && c.type === 'expense'));
  const filteredAccounts = accounts.filter(acc => acc.type === mainAccountType);

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          
          <View style={{flexDirection:'row', justifyContent:'space-between', marginBottom:15}}>
             <Text style={{color:'#FFF', fontSize:16, fontWeight:'bold'}}>
                {transactionToEdit ? 'Edit Transaction' : 'New Transaction'}
             </Text>
             <TouchableOpacity onPress={onClose}><Icon name="close" size={24} color="#FFF"/></TouchableOpacity>
          </View>

          {/* Header Tabs */}
          <View style={styles.tabContainer}>
            {['expense', 'income', 'debt'].map((t) => (
              <TouchableOpacity key={t} 
                style={[styles.tab, type === t && { backgroundColor: t === 'income' ? COLORS.income : (t === 'debt' ? '#FF9800' : COLORS.primary) }]}
                onPress={() => setType(t)}>
                <Text style={[styles.tabText, type === t && { color: '#FFF' }]}>{t.toUpperCase()}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Amount */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Amount (Rp)</Text>
              <TextInput 
                style={styles.inputAmount} keyboardType="numeric" placeholder="0" placeholderTextColor="#555"
                value={amount} onChangeText={setAmount}
              />
            </View>

            {/* Account */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Account / Wallet</Text>
              <View style={styles.mainAccountRow}>
                {['Cash', 'Bank', 'E-Wallet', 'Card'].map((accType) => {
                  const isSelected = mainAccountType === accType;
                  let icon = accType === 'Bank' ? 'bank' : accType === 'E-Wallet' ? 'cellphone-nfc' : accType === 'Card' ? 'credit-card' : 'wallet';
                  return (
                    <TouchableOpacity key={accType} 
                      style={[styles.mainAccountBox, isSelected && styles.mainAccountBoxActive]}
                      onPress={() => handleAccountTypeSelect(accType)}>
                      <Icon name={icon} size={20} color={isSelected ? '#FFF' : COLORS.textSub} />
                      <Text style={[styles.mainAccountText, isSelected && {color:'#FFF'}]}>{accType}</Text>
                    </TouchableOpacity>
                  )
                })}
              </View>
              {(mainAccountType === 'Bank' || mainAccountType === 'E-Wallet') && (
                <View style={styles.subAccountContainer}>
                  <View style={{flexDirection: 'row', flexWrap: 'wrap'}}>
                    {filteredAccounts.map(acc => (
                      <TouchableOpacity key={acc.id} 
                        style={[styles.chip, selectedAccount?.id === acc.id && styles.chipActiveAcc]}
                        onPress={() => setSelectedAccount(acc)}>
                        <Text style={[styles.chipText, selectedAccount?.id === acc.id && { color: '#FFF' }]}>{acc.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
            </View>

            {/* Category */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Category</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {filteredCategories.map(cat => (
                  <TouchableOpacity key={cat.id} 
                    style={[styles.chip, selectedCategory?.id === cat.id && styles.chipActive]}
                    onPress={() => setSelectedCategory(cat)}>
                    <Icon name={cat.icon} size={18} color={selectedCategory?.id === cat.id ? '#FFF' : COLORS.textSub} />
                    <Text style={[styles.chipText, selectedCategory?.id === cat.id && { color: '#FFF' }]}>{cat.name}</Text>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity style={[styles.chip, {borderColor: COLORS.income}]} onPress={() => setIsAddingCat(!isAddingCat)}>
                  <Icon name="plus" size={18} color={COLORS.income} />
                  <Text style={{color: COLORS.income, fontSize: 12, marginLeft:5}}>Add</Text>
                </TouchableOpacity>
              </ScrollView>
              {isAddingCat && (
                <View style={{flexDirection: 'row', marginTop: 10}}>
                  <TextInput style={[styles.inputSmall, {flex: 1}]} placeholder="New Category" placeholderTextColor="#555" value={newCatName} onChangeText={setNewCatName} />
                  <TouchableOpacity style={styles.btnSmall} onPress={handleAddCategory}><Text style={{color: '#FFF'}}>Save</Text></TouchableOpacity>
                </View>
              )}
            </View>

            {/* Note */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Note</Text>
              <TextInput style={styles.inputSmall} placeholder="Description..." placeholderTextColor="#555" value={note} onChangeText={setNote} />
            </View>

            <View style={styles.actionRow}>
              <TouchableOpacity onPress={handleSave} style={styles.btnSave}><Text style={{color: '#FFF', fontWeight: 'bold'}}>Save Transaction</Text></TouchableOpacity>
            </View>
            <View style={{height: 20}} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#202020', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '95%' },
  tabContainer: { flexDirection: 'row', backgroundColor: '#333', borderRadius: 10, padding: 2, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  tabText: { color: COLORS.textSub, fontWeight: 'bold', fontSize: 12 },
  inputGroup: { marginBottom: 20 },
  label: { color: COLORS.textSub, fontSize: 12, marginBottom: 8 },
  inputAmount: { fontSize: 24, color: COLORS.text, borderBottomWidth: 1, borderBottomColor: '#444', paddingVertical: 5 },
  inputSmall: { backgroundColor: '#333', color: '#FFF', padding: 10, borderRadius: 8 },
  mainAccountRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  mainAccountBox: { width: '23%', paddingVertical: 15, backgroundColor: '#333', borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#333' },
  mainAccountBoxActive: { backgroundColor: '#444', borderColor: COLORS.income },
  mainAccountText: { color: COLORS.textSub, fontSize: 10, marginTop: 5, fontWeight: 'bold' },
  subAccountContainer: { backgroundColor: '#2a2a2a', padding: 10, borderRadius: 10, marginTop: 5 },
  chip: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#444', marginRight: 8, marginBottom: 8, alignItems: 'center' },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipActiveAcc: { backgroundColor: COLORS.income, borderColor: COLORS.income },
  chipText: { color: COLORS.textSub, fontSize: 12, marginLeft: 5 },
  btnSmall: { backgroundColor: COLORS.income, padding: 10, borderRadius: 8, marginLeft: 10, justifyContent: 'center' },
  actionRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 10 },
  btnSave: { backgroundColor: COLORS.primary, paddingVertical: 15, paddingHorizontal: 50, borderRadius: 30, width:'100%', alignItems:'center' },
});

export default InputModal;