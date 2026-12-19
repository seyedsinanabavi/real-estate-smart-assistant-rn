import React from 'react';
import { I18nManager, StatusBar } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import TodayScreen from './src/screens/TodayScreen';
import BuyersScreen from './src/screens/BuyersScreen';
import FilesScreen from './src/screens/FilesScreen';
import BackupScreen from './src/screens/BackupScreen';

if (!I18nManager.isRTL) {
  try {
    I18nManager.allowRTL(true);
    I18nManager.forceRTL(true);
  } catch {}
}

const Tab = createBottomTabNavigator();

const AppTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#07090f',
    card: '#111827',
    text: '#f3f4f6',
    border: '#1f2937',
    primary: '#6366f1',
  },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor="#07090f" />
      <NavigationContainer theme={AppTheme}>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerStyle: { backgroundColor: '#111827' },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: '700' },
            tabBarStyle: {
              backgroundColor: '#111827',
              borderTopColor: '#1f2937',
              height: 64,
              paddingBottom: 8,
              paddingTop: 6,
            },
            tabBarActiveTintColor: '#818cf8',
            tabBarInactiveTintColor: '#9ca3af',
            tabBarIcon: ({ color, size }) => {
              let icon: keyof typeof Ionicons.glyphMap = 'home';
              if (route.name === 'Today') icon = 'sunny-outline';
              if (route.name === 'Buyers') icon = 'people-outline';
              if (route.name === 'Files') icon = 'business-outline';
              if (route.name === 'Backup') icon = 'cloud-download-outline';
              return <Ionicons name={icon} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen name="Today" component={TodayScreen} options={{ title: 'امروز' }} />
          <Tab.Screen name="Buyers" component={BuyersScreen} options={{ title: 'خریداران' }} />
          <Tab.Screen name="Files" component={FilesScreen} options={{ title: 'فایل‌ها' }} />
          <Tab.Screen name="Backup" component={BackupScreen} options={{ title: 'بک‌آپ' }} />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
