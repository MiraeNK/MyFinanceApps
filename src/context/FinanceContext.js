import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useEffect, useState } from 'react';
import { LayoutAnimation, Platform, UIManager } from 'react-native';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export const FinanceContext = createContext();

export const FinanceProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  
  // --- GLOBAL DATE STATE (Agar Daily & Monthly Sync) ---
  const [selectedDate, setSelectedDate] = useState(new Date()); 

  const defaultCategories = [
    { id: '1', name: 'Food', type: 'expense', icon: 'food' },
    { id: '2', name: 'Transport', type: 'expense', icon: 'bus' },
    { id: '3', name: 'Salary', type: 'income', icon: 'cash' },
    { id: '4', name: 'Bonus', type: 'income', icon: 'gift' },
    { id: '5', name: 'Shopping', type: 'expense', icon: 'cart' },
  ];
  const [categories, setCategories] = useState(defaultCategories);

  const defaultAccounts = [
    { id: 'cash', name: 'Cash', type: 'Cash', color: '#4CAF50' },
    { id: 'card', name: 'Card', type: 'Card', color: '#9C27B0' },
    { id: 'bri', name: 'BRI', type: 'Bank', color: '#00529C' },
    { id: 'chase', name: 'Chase', type: 'Bank', color: '#117ACA' },
    { id: 'jago', name: 'Jago', type: 'Bank', color: '#F6A000' },
    { id: 'seabank', name: 'Seabank', type: 'Bank', color: '#FF5A00' },
    { id: 'bca', name: 'BCA', type: 'Bank', color: '#003F97' },
    { id: 'mandiri', name: 'Mandiri', type: 'Bank', color: '#FFB700' },
    { id: 'bsi', name: 'BSI', type: 'Bank', color: '#00A39D' },
    { id: 'gopay', name: 'Gopay', type: 'E-Wallet', color: '#00AED6' },
    { id: 'shopeepay', name: 'ShopeePay', type: 'E-Wallet', color: '#EE4D2D' },
    { id: 'dana', name: 'Dana', type: 'E-Wallet', color: '#118EEA' },
    { id: 'ovo', name: 'Ovo', type: 'E-Wallet', color: '#4C3494' },
  ];
  const [accounts, setAccounts] = useState(defaultAccounts);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const storedTrans = await AsyncStorage.getItem('transactions');
      const storedCats = await AsyncStorage.getItem('categories');
      if (storedTrans) setTransactions(JSON.parse(storedTrans));
      if (storedCats) setCategories(JSON.parse(storedCats));
    } catch (e) { console.error("Load Error", e); }
  };

  const saveData = async (key, value) => {
    try { await AsyncStorage.setItem(key, JSON.stringify(value)); } 
    catch (e) { console.error("Save Error", e); }
  };

  const getAccountBalance = (accountName) => {
    const accTrans = transactions.filter(t => t.account === accountName);
    const income = accTrans.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
    const expense = accTrans.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
    return income - expense; 
  };

  const addTransaction = (transaction) => {
    if (transaction.type === 'expense') {
        const currentBalance = getAccountBalance(transaction.account);
        if (currentBalance < transaction.amount) {
            return { success: false, message: `Saldo ${transaction.account} tidak cukup! Sisa: Rp ${currentBalance.toLocaleString()}` };
        }
    }
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const newTrans = [transaction, ...transactions];
    setTransactions(newTrans);
    saveData('transactions', newTrans);
    return { success: true };
  };

  const editTransaction = (id, updatedTransaction) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const updatedList = transactions.map(t => t.id === id ? { ...updatedTransaction, id } : t);
    setTransactions(updatedList);
    saveData('transactions', updatedList);
    return { success: true };
  };

  const deleteTransaction = (id) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const filtered = transactions.filter(t => t.id !== id);
    setTransactions(filtered);
    saveData('transactions', filtered);
  };

  const addCategory = (name, type) => {
    const newCat = { id: Date.now().toString(), name, type, icon: 'tag' };
    const newList = [...categories, newCat];
    setCategories(newList);
    saveData('categories', newList);
  };

  const getSummary = () => {
    const income = transactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
    const debt = transactions.filter(t => t.type === 'debt').reduce((acc, curr) => acc + curr.amount, 0);
    return { income, expense, total: income - expense, debt };
  };

  return (
    <FinanceContext.Provider value={{
      transactions, categories, accounts, selectedDate, setSelectedDate, // <--- EXPORT INI
      addTransaction, editTransaction, deleteTransaction, addCategory, getSummary, getAccountBalance
    }}>
      {children}
    </FinanceContext.Provider>
  );
};