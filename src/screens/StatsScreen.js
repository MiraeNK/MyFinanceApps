import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { SafeAreaView } from 'react-native-safe-area-context';
import SummaryHeader from '../components/SummaryHeader';
import COLORS from '../constants/colors';

const SCREEN_WIDTH = Dimensions.get('window').width;

const StatsScreen = () => {
  const data = [
    {
      name: 'Petty cash',
      population: 780000,
      color: COLORS.primary,
      legendFontColor: '#FFF',
      legendFontSize: 12,
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Jan 2026</Text>
      </View>
      <SummaryHeader />

      <View style={styles.chartContainer}>
        <PieChart
          data={data}
          width={SCREEN_WIDTH}
          height={220}
          chartConfig={{ color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})` }}
          accessor={'population'}
          backgroundColor={'transparent'}
          paddingLeft={'15'}
          absolute
          hasLegend={false}
        />
        <View style={styles.legendOverlay}>
          <Text style={styles.legendText}>💵 Petty cash</Text>
          <Text style={styles.legendText}>100.0 %</Text>
        </View>
      </View>

      <View style={styles.listItem}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={styles.percentBadge}>100%</Text>
          <Text style={{ color: COLORS.text }}>Petty cash</Text>
        </View>
        <Text style={{ color: COLORS.text }}>Rp 780,000.00</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { padding: 15, alignItems: 'center' },
  headerTitle: { color: COLORS.text, fontSize: 18 },
  chartContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  legendOverlay: { position: 'absolute', bottom: 10, right: 60 },
  legendText: { color: '#FFF', fontSize: 12 },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    marginTop: 20,
    borderLeftWidth: 5,
    borderLeftColor: COLORS.primary,
  },
  percentBadge: {
    color: COLORS.bg,
    backgroundColor: COLORS.primary,
    padding: 2,
    fontSize: 10,
    marginRight: 5,
  },
});

export default StatsScreen;