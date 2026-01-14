import React from "react";
import { TextInput, TextInputProps } from "react-native";
import { theme } from "../../theme";

export default function RoundedInput(props: TextInputProps) {
  return (
    <TextInput
      {...props}
      placeholderTextColor="rgba(0,0,0,0.40)"
      style={[
        {
          height: 56,
          borderRadius: theme.radius.xl,
          borderWidth: 2,
          borderColor: theme.colors.inputBorder,
          backgroundColor: "white",
          paddingHorizontal: 16,
          fontSize: 18,
          fontFamily: "Manrope_700Bold", // Stitch used medium/bold feel
          color: theme.colors.textDark80,
        },
        props.style,
      ]}
    />
  );
}