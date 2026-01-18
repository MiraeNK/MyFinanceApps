import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { useContext, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import COLORS from '../constants/colors';

// Import Context & Modals
import MonthYearModal from '../components/MonthYearModal';
import YearModal from '../components/YearModal';
import { FinanceContext } from '../context/FinanceContext';

// Import Screens (5 Layar Utama)
import CalendarScreen from '../screens/transactions/CalendarScreen';
import DailyScreen from '../screens/transactions/DailyScreen';
import MonthlyScreen from '../screens/transactions/MonthlyScreen';
import NoteScreen from '../screens/transactions/NoteScreen'; // <--- Screen Note Baru
import TotalScreen from '../screens/transactions/TotalScreen';

const TopTab = createMaterialTopTabNavigator();

const TopTabNavigator = () => {
  const { selectedDate, setSelectedDate } = useContext(FinanceContext);
  
  // State untuk melacak Tab mana yang aktif agar Header bisa menyesuaikan
  const [activeTab, setActiveTab] = useState('Daily');
  
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);

  // Cek apakah sedang di Tab Monthly (Tampilan Tahunan)
  const isYearView = activeTab === 'Monthly';

  // --- LOGIKA PANAH KIRI/KANAN ---
  const handleArrowPress = (direction) => {
    const newDate = new Date(selectedDate);
    if (isYearView) {
        // Jika di Monthly Tab, geser TAHUN
        newDate.setFullYear(newDate.getFullYear() + direction);
    } else {
        // Jika di Daily/Calendar/Total/Note Tab, geser BULAN
        newDate.setMonth(newDate.getMonth() + direction);
    }
    setSelectedDate(newDate);
  };

  // --- LOGIKA KLIK TEXT TANGGAL ---
  const handleDatePress = () => {
      if (isYearView) {
          setShowYearPicker(true);
      } else {
          setShowMonthPicker(true);
      }
  };

  // --- RENDER TEKS HEADER ---
  const getHeaderText = () => {
      if (isYearView) {
          // Tampilkan Tahun Saja (2026)
          return selectedDate.getFullYear().toString();
      } else {
          // Tampilkan Bulan & Tahun (Januari 2026)
          return selectedDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
      }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }} edges={['top']}>
      
      {/* --- HEADER UTAMA (LEFT ALIGNED) --- */}
      <View style={styles.headerContainer}>
        
        {/* GRUP KIRI: NAVIGASI TANGGAL */}
        <View style={styles.leftNavContainer}>
            <TouchableOpacity onPress={() => handleArrowPress(-1)} style={styles.arrowBtn}>
               <Icon name="chevron-left" size={28} color="#FFF" />
            </TouchableOpacity>

            <TouchableOpacity 
               style={styles.dateBtn} 
               onPress={handleDatePress}
               activeOpacity={0.7}
            >
               <Text style={styles.dateText}>{getHeaderText()}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => handleArrowPress(1)} style={styles.arrowBtn}>
               <Icon name="chevron-right" size={28} color="#FFF" />
            </TouchableOpacity>
        </View>

        {/* GRUP KANAN: IKON AKSI */}
        <View style={styles.rightIconsContainer}>
           <TouchableOpacity style={styles.iconBtn}>
              <Icon name="star-outline" size={24} color="#FFF" />
           </TouchableOpacity>
           <TouchableOpacity style={styles.iconBtn}>
              <Icon name="magnify" size={24} color="#FFF" />
           </TouchableOpacity>
           <TouchableOpacity style={styles.iconBtn}>
              <Icon name="tune" size={24} color="#FFF" />
           </TouchableOpacity>
        </View>

      </View>

      {/* --- MODALS --- */}
      <MonthYearModal 
        visible={showMonthPicker}
        onClose={() => setShowMonthPicker(false)}
        onSelect={setSelectedDate}
        initialDate={selectedDate}
      />

      <YearModal 
        visible={showYearPicker}
        onClose={() => setShowYearPicker(false)}
        onSelect={setSelectedDate}
        initialDate={selectedDate}
      />

      {/* --- TAB NAVIGATOR --- */}
      <TopTab.Navigator
        // Listener untuk mendeteksi perpindahan tab
        screenListeners={({ route }) => ({
            state: (e) => {
                const index = e.data.state.index;
                const routeName = e.data.state.routes[index].name;
                setActiveTab(routeName);
            },
        })}
        screenOptions={{
          tabBarStyle: { 
            backgroundColor: COLORS.bg, 
            elevation: 0, 
            shadowOpacity: 0, 
            borderBottomWidth: 1, 
            borderBottomColor: '#333' 
          },
          tabBarLabelStyle: { fontSize: 12, textTransform: 'capitalize', fontWeight: 'bold' },
          tabBarActiveTintColor: '#FFF',
          tabBarInactiveTintColor: COLORS.textSub,
          tabBarIndicatorStyle: { backgroundColor: COLORS.primary, height: 3 },
          tabBarScrollEnabled: false, // Tab rata lebarnya
        }}
      >
        <TopTab.Screen name="Daily" component={DailyScreen} />
        <TopTab.Screen name="Calendar" component={CalendarScreen} />
        <TopTab.Screen name="Monthly" component={MonthlyScreen} /> 
        <TopTab.Screen name="Total" component={TotalScreen} /> 
        <TopTab.Screen name="Note" component={NoteScreen} />
      </TopTab.Navigator>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', // Pisahkan Kiri dan Kanan
    paddingHorizontal: 10,
    paddingVertical: 12,
    backgroundColor: COLORS.bg,
  },
  
  // Gaya Grup Kiri
  leftNavContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  arrowBtn: {
    padding: 2,
  },
  dateBtn: {
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    color: '#FFF',
    fontSize: 20, 
    fontWeight: 'bold',
  },

  // Gaya Grup Kanan
  rightIconsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    marginLeft: 15,
  }
});

export default TopTabNavigator;