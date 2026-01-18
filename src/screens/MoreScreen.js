import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import COLORS from '../constants/colors';
import { SETTINGS_MENU } from '../constants/mockData';

const MoreScreen = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={{ padding: 20 }}>
        <Text style={{ color: '#FFF', fontSize: 20, marginBottom: 20 }}>Settings</Text>
        <View style={styles.gridContainer}>
          {SETTINGS_MENU.map((item) => (
            <View key={item.id} style={styles.gridItem}>
              <Icon name={item.icon} size={30} color="#FFF" />
              <Text style={{ color: COLORS.textSub, marginTop: 10 }}>{item.title}</Text>
            </View>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridItem: {
    width: '30%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
});

export default MoreScreen;