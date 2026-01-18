import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FinanceProvider } from './src/context/FinanceContext'; // <--- PENTING: Import ini
import BottomTabNavigator from './src/navigation/BottomTabNavigator';

export default function App() {
  return (
    // PENTING: Bungkus semuanya dengan FinanceProvider
    <FinanceProvider> 
      <SafeAreaProvider>
        <NavigationContainer>
          <BottomTabNavigator />
        </NavigationContainer>
      </SafeAreaProvider>
    </FinanceProvider>
  );
}