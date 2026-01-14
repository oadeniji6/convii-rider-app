import React from "react";
import { Pressable, Text, ViewStyle, TextStyle } from "react-native";
import { theme } from "../../theme";

type Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
};

export default function PrimaryButton({ title, onPress, disabled, style, textStyle }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        {
          height: 56,
          borderRadius: theme.radius.xl,
          backgroundColor: theme.colors.primary,
          alignItems: "center",
          justifyContent: "center",
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        theme.shadowPrimary,
        style,
        disabled && { opacity: 0.6 },
      ]}
    >
      <Text
        style={[
          {
            color: "white",
            fontSize: 18,
            fontFamily: "Manrope_700Bold",
          },
          textStyle,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}