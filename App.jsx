import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "./src/constants/colors.jsx";
import { AppProvider, useApp } from "./src/context/AppContext.js";

// Import screens
import WelcomeScreen from "./src/screens/WelcomeScreen.jsx";
import SignInScreen from "./src/screens/SignInScreen.jsx";
import SignUpScreen from "./src/screens/SignUpScreen.jsx";
import HomeScreen from "./src/screens/HomeScreen.jsx";
import NewTestScreen from "./src/screens/NewTestScreen.jsx";
import ScanTestScreen from "./src/screens/ScanTestScreen.jsx";
import TestResultsScreen from "./src/screens/TestResultsScreen.jsx";
import ExportScreen from "./src/screens/ExportScreen.jsx";
import SettingsScreen from "./src/screens/SettingsScreen.jsx";
import ScanMCQScreen from "./src/screens/ScanMCQScreen.jsx";
import ScanEssayScreen from "./src/screens/ScanEssayScreen.jsx";
import ScanPhraseScreen from "./src/screens/ScanPhraseScreen.jsx";

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Main App Tabs
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === "Home") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "NewTest") {
            iconName = focused ? "add-circle" : "add-circle-outline";
          } else if (route.name === "ScanTest") {
            iconName = focused ? "camera" : "camera-outline";
          } else if (route.name === "Results") {
            iconName = focused ? "analytics" : "analytics-outline";
          } else if (route.name === "Settings") {
            iconName = focused ? "settings" : "settings-outline";
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: {
          backgroundColor: Colors.background,
          borderTopColor: Colors.border,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "500",
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: "Home",
        }}
      />
      <Tab.Screen
        name="NewTest"
        component={NewTestScreen}
        options={{ tabBarLabel: "New Test" }}
      />
      <Tab.Screen
        name="ScanTest"
        component={ScanTestScreen}
        options={{ tabBarLabel: "Scan" }}
      />
      <Tab.Screen
        name="Results"
        component={TestResultsScreen}
        options={{ tabBarLabel: "Results" }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ tabBarLabel: "Settings" }}
      />
    </Tab.Navigator>
  );
}

// App Navigator Component with Auth
function AppNavigator() {
  const { isAuthenticated, isLoading } = useApp();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading GradeSmart...</Text>
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={isAuthenticated ? "MainTabs" : "Welcome"}
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        cardStyleInterpolator: ({ current, layouts }) => {
          return {
            cardStyle: {
              transform: [
                {
                  translateX: current.progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [layouts.screen.width, 0],
                  }),
                },
              ],
            },
          };
        },
      }}
    >
      {isAuthenticated ? (
        // Authenticated screens
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="ScanTest" component={ScanTestScreen} />
          <Stack.Screen name="ScanMCQ" component={ScanMCQScreen} />
          <Stack.Screen name="ScanEssay" component={ScanEssayScreen} />
          <Stack.Screen name="ScanPhrase" component={ScanPhraseScreen} />
          <Stack.Screen name="TestResults" component={TestResultsScreen} />
          <Stack.Screen name="ExportScreen" component={ExportScreen} />
        </>
      ) : (
        // Unauthenticated screens
        <>
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="SignIn" component={SignInScreen} />
          <Stack.Screen name="SignUp" component={SignUpScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  loadingText: {
    fontSize: 18,
    color: "#333",
    fontWeight: "500",
  },
});

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
          <StatusBar style="dark" />
          <AppNavigator />
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}
