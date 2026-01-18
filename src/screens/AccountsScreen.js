import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import COLORS from '../constants/colors';
import { MOCK_ACCOUNTS } from '../constants/mockData';

const AccountsScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Accounts</Text>
        <View style={{ flex: 1 }} />
        <Icon name="chart-bar" size={24} color="#FFF" style={{ marginRight: 10 }} />
        <Icon name="dots-vertical" size={24} color="#FFF" />
      </View>

      <View style={styles.assetHeader}>
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.label}>Assets</Text>
          <Text style={[styles.amount, { color: COLORS.income }]}>1,656,500.00</Text>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.label}>Liabilities</Text>
          <Text style={[styles.amount, { color: COLORS.primary }]}>212,600.00</Text>
        </View>
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.label}>Total</Text>
          <Text style={styles.amount}>1,443,900.00</Text>
        </View>
      </View>

      <FlatList
        data={MOCK_ACCOUNTS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.accountRow}>
            <View>
              <Text style={{ color: COLORS.textSub }}>{item.type}</Text>
              <Text style={{ color: COLORS.text, fontSize: 16 }}>{item.name}</Text>
            </View>
            <Text style={{ color: item.color }}>Rp {item.amount.toLocaleString()}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { flexDirection: 'row', padding: 15, alignItems: 'center' },
  headerTitle: { color: COLORS.text, fontSize: 18 },
  assetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: '#202020',
  },
  label: { color: COLORS.textSub, fontSize: 12, marginBottom: 5 },
  amount: { color: COLORS.text, fontSize: 14, fontWeight: 'bold' },
  accountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
});

export default AccountsScreen;