import React from "react";
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { theme } from "../theme";

export default function Header() {
  return (
    <SafeAreaView edges={["top"]} style={{ backgroundColor: theme.colors.primary }}>
      <View
        style={{
          height: 48, // ~half-inch look on most devices
          paddingHorizontal: 16,
          alignItems: "center",
          flexDirection: "row",
        }}
      >
        <Text
          style={{
            color: "white",
            fontFamily: "Manrope_800ExtraBold",
            fontSize: 18,
            letterSpacing: 1.5,
          }}
        >
          CONVII
        </Text>
      </View>
    </SafeAreaView>
  );
}