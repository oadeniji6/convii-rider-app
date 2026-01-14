import React from "react";
import { View, Text, StatusBar } from "react-native";
import { theme } from "../theme";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * App-level chrome: a single top bar that only shows "CONVII".
 * Height ≈ 1 inch -> 160dp (RN dp ~ 1/160 inch).
 */
export default function AppShell({
  children,
  showHeader = true,
}: {
  children: React.ReactNode;
  showHeader?: boolean; // set false on SignIn/SignUp
}) {
  return (
    <View style={{ flex: 1, backgroundColor: "#f6f7f8" }}>
      <StatusBar barStyle="light-content" />
      {showHeader && (
        <View
          style={{
            height: 130, // ~1 inch
            backgroundColor: theme.colors.primary,
            justifyContent: "center",
            paddingHorizontal: 16,
          }}
        >
          <Text
            style={{
              color: "white",
              fontFamily: "Manrope_800ExtraBold",
              fontSize: 20,
            }}
            numberOfLines={1}
          >
            CONVII
          </Text>
        </View>
      )}

      {/* page content (titles/back live inside the page, below the app header) */}
      <View
      style={{
        flex: 1
      }}
    >
      {children}
    </View>
    </View>
  );
}