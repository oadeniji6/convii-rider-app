import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { theme } from "../theme";

export default function PageHeader({
  title,
  showBack = true,
  onBack,
}: {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
}) {
  const nav = useNavigation<any>();

  const defaultBack = () => {
    // If the screen was pushed normally, navigation.goBack() is correct.
    // This will take LockerSelection → Create Order as desired.
    if (nav.canGoBack()) {
      return nav.goBack();
    }

    // fallback (only when nothing is in stack)
    nav.navigate("MainTabs", {
      screen: "Home",
      params: { screen: "OrdersList" },
    });
  };

  const handleBackPress = () => {
    if (onBack) return onBack();   // 👈 custom override
    return defaultBack();          // 👈 normal behavior
  };

  return (
    <View
      style={{
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 8,
        backgroundColor: "transparent",
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      {showBack ? (
        <TouchableOpacity
          onPress={handleBackPress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={{ fontSize: 22, color: theme.colors.textDark }}>‹</Text>
        </TouchableOpacity>
      ) : (
        <View style={{ width: 14 }} />
      )}
      <Text
        style={{
          marginLeft: 8,
          fontFamily: "Manrope_800ExtraBold",
          fontSize: 20,
          color: theme.colors.textDark,
        }}
        numberOfLines={1}
      >
        {title}
      </Text>
    </View>
  );
}