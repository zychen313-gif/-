import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { PaperProvider } from 'react-native-paper';
import { Layout, Home, Wallet, PlusCircle, PieChart } from 'lucide-react-native';
import { initDB } from './src/db/database';
import { theme } from './src/theme/theme';
import HomeScreen from './src/screens/HomeScreen';
import AddTransactionScreen from './src/screens/AddTransactionScreen';
import StatsScreen from './src/screens/StatsScreen';
import AccountScreen from './src/screens/AccountScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  const [dbInitialized, setDbInitialized] = useState(false);

  useEffect(() => {
    const setupDB = async () => {
      await initDB();
      setDbInitialized(true);
    };
    setupDB();
  }, []);

  if (!dbInitialized) return null;

  return (
    <PaperProvider theme={theme}>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarIcon: ({ color, size }) => {
              if (route.name === '首页') return <Home color={color} size={size} />;
              if (route.name === '记账') return <PlusCircle color={color} size={size + 6} />;
              if (route.name === '统计') return <PieChart color={color} size={size} />;
              if (route.name === '资产') return <Wallet color={color} size={size} />;
              return null;
            },
            tabBarActiveTintColor: theme.colors.primary,
            tabBarInactiveTintColor: 'gray',
            headerStyle: { backgroundColor: theme.colors.surface, elevation: 0, shadowOpacity: 0 },
            headerTitleStyle: { fontWeight: 'bold', fontSize: 20, color: theme.colors.text },
          })}
        >
          <Tab.Screen name="首页" component={HomeScreen} options={{ title: '我的钱包' }} />
          <Tab.Screen name="统计" component={StatsScreen} options={{ title: '收支分析' }} />
          <Tab.Screen name="记账" component={AddTransactionScreen} options={{ title: '记一笔' }} />
          <Tab.Screen name="资产" component={AccountScreen} options={{ title: '资产中心' }} />
        </Tab.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}
