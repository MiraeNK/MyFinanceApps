import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import COLORS from '../constants/colors';

// Import Screens & Navigators
import AccountsScreen from '../screens/AccountsScreen';
import MoreScreen from '../screens/MoreScreen';
import StatsScreen from '../screens/StatsScreen';
import TopTabNavigator from './TopTabNavigator';

const Tab = createBottomTabNavigator();

const BottomTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.tabBar,
          borderTopWidth: 0,
          height: 60,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSub,
        tabBarIcon: ({ color }) => {
          let iconName;
          if (route.name === 'Trans.') iconName = 'book-open-page-variant';
          else if (route.name === 'Stats') iconName = 'chart-bar';
          else if (route.name === 'Accounts') iconName = 'wallet';
          else if (route.name === 'More') iconName = 'dots-horizontal';
          return <Icon name={iconName} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Trans." component={TopTabNavigator} />
      <Tab.Screen name="Stats" component={StatsScreen} />
      <Tab.Screen name="Accounts" component={AccountsScreen} />
      <Tab.Screen name="More" component={MoreScreen} />
    </Tab.Navigator>
  );
};

export default BottomTabNavigator;