import React from "react";
import { NavigationContainer, NavigatorScreenParams } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { View, ActivityIndicator } from "react-native";
import {
  useFonts,
  Manrope_400Regular,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from "@expo-google-fonts/manrope";
import { theme } from "./src/theme";

import SignIn from "./src/auth/signIn";
import SignUp from "./src/auth/signUp";
import ProfileHome from "./src/profile/profileHome";
import PersonalInfo from "./src/profile/personalInfo";

import RiderJobsList from "./src/rider/RiderJobsList";
import RiderJobDetail from "./src/rider/RiderJobDetail";
import RiderScan from "./src/rider/RiderScan";
import RiderHistory from "./src/rider/RiderHistory";

export type RiderJobsStackParamList = {
  JobsList: undefined;
  JobDetail: { orderId: number };
};

type AccountStackParamList = {
  ProfileHome: undefined;
  PersonalInfo: undefined;
};

export type TabsParamList = {
  Jobs: NavigatorScreenParams<RiderJobsStackParamList>;
  Scan: undefined;
  History: undefined;
  Account: NavigatorScreenParams<AccountStackParamList>;
};

export type RootStackParamList = {
  SignIn: undefined;
  SignUp: undefined;
  MainTabs: undefined;
};

const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<TabsParamList>();
const RiderJobsStack = createNativeStackNavigator<RiderJobsStackParamList>();
const AccountStack = createNativeStackNavigator<AccountStackParamList>();

function RiderJobsStackScreen() {
  return (
    <RiderJobsStack.Navigator screenOptions={{ headerShown: false }}>
      <RiderJobsStack.Screen name="JobsList" component={RiderJobsList} />
      <RiderJobsStack.Screen name="JobDetail" component={RiderJobDetail} />
    </RiderJobsStack.Navigator>
  );
}

function AccountStackScreen() {
  return (
    <AccountStack.Navigator screenOptions={{ headerShown: false }}>
      <AccountStack.Screen name="ProfileHome" component={ProfileHome} />
      <AccountStack.Screen name="PersonalInfo" component={PersonalInfo} />
    </AccountStack.Navigator>
  );
}

function MainTabs() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: "rgba(0,0,0,0.6)",
        tabBarStyle: {
          borderTopColor: "rgba(0,0,0,0.08)",
          paddingBottom: Math.max(insets.bottom, 10),
          paddingTop: 8,
          height: 60 + Math.max(insets.bottom, 10),
        },
        tabBarLabelStyle: { fontFamily: theme.fonts.bold },
      }}
    >
      <Tabs.Screen name="Jobs" component={RiderJobsStackScreen} options={{ title: "Jobs" }} />
      <Tabs.Screen name="Scan" component={RiderScan} options={{ title: "Scan" }} />
      <Tabs.Screen name="History" component={RiderHistory} options={{ title: "History" }} />
      <Tabs.Screen name="Account" component={AccountStackScreen} options={{ title: "Account" }} />
    </Tabs.Navigator>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Manrope_400Regular,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <RootStack.Navigator screenOptions={{ headerShown: false }}>
          <RootStack.Screen name="SignIn" component={SignIn} />
          <RootStack.Screen name="SignUp" component={SignUp} />
          <RootStack.Screen name="MainTabs" component={MainTabs} />
        </RootStack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
