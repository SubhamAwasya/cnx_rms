import { MaterialIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const INACTIVE = '#9ca3af';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: 6,
        },
      }}
    >
      {/* Dashboard */}
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused, size }) => (
            <MaterialIcons
              name="dashboard"
              size={size}
              color={focused ? '#f89007ff' : INACTIVE}
            />
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={{ fontSize: 11, fontWeight: '600', color: focused ? '#f89007ff' : INACTIVE }}>
              Dashboard
            </Text>
          ),
        }}
      />

      {/* Statistics */}
      <Tabs.Screen
        name="statistics"
        options={{
          tabBarIcon: ({ focused, size }) => (
            <MaterialIcons
              name="equalizer"
              size={size}
              color={focused ? '#7c3aed' : INACTIVE}
            />
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={{ fontSize: 11, fontWeight: '600', color: focused ? '#7c3aed' : INACTIVE }}>
              Statistics
            </Text>
          ),
        }}
      />
      {/* Fault*/}
      <Tabs.Screen
        name="faults"
        options={{
          tabBarIcon: ({ focused, size }) => (
            <MaterialIcons
              name="report-problem"
              // name="error-outline"
              // name = "warning-amber"
              // name ="notification-important"
              // name = "priority-high"
              // name = "dangerous"
              // name = "bug-report"
              // name =  "sync-problem"
              size={size}
              color={focused ? '#ed3a3aff' : INACTIVE}
            />
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={{ fontSize: 11, fontWeight: '600', color: focused ? '#ed3a3aff' : INACTIVE }}>
              Faults
            </Text>
          ),
        }}
      />

      {/* Profile */}
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused, size }) => (
            <MaterialIcons
              name="account-circle"
              size={size}
              color={focused ? '#16a34a' : INACTIVE}
            />
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={{ fontSize: 11, fontWeight: '600', color: focused ? '#16a34a' : INACTIVE }}>
              Profile
            </Text>
          ),
        }}
      />
    </Tabs>
  );
}
