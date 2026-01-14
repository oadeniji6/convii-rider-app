import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useNavigation, CommonActions } from "@react-navigation/native";
import { theme } from "../theme";

export default function PageHeaderProfile({
  title,
  showBack = true,
}: {
  title: string;
  showBack?: boolean;
}) {
  const nav = useNavigation<any>();

  const goBackToProfile = () => {
  nav.dispatch(
      CommonActions.navigate({
      name: "MainTabs",
      params: {
          screen: "Profile",
          // 👇 Replace "ProfileHome" with the actual name of your root screen in the Profile stack
          params: { screen: "ProfileHome" },
      },
      })
  );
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
          onPress={goBackToProfile}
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