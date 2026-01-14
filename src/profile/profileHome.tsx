import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import AppShell from "../components/AppShell";
import { theme } from "../theme";
import { useNavigation } from "@react-navigation/native";
import * as SecureStore from "expo-secure-store";

export default function ProfileHome() {
  const nav = useNavigation<any>();

  const RowButton = ({ title, onPress }: { title: string; onPress: () => void }) => (
    <TouchableOpacity
      onPress={onPress}
      style={{
        backgroundColor: "white",
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "rgba(0,0,0,0.08)",
      }}
    >
      <Text style={{ fontFamily: "Manrope_700Bold", fontSize: 16 }}>{title}</Text>
    </TouchableOpacity>
  );

  const logout = async () => {
    await SecureStore.deleteItemAsync("convii_token");
    nav.reset({ index: 0, routes: [{ name: "SignIn" }] });
  };

  return (
    <AppShell>
      <View style={{ flex: 1, padding: 16 }}>
        <Text style={{ fontFamily: "Manrope_800ExtraBold", fontSize: 22, marginBottom: 16 }}>
          Profile
        </Text>

        <RowButton title="Personal information" onPress={() => nav.navigate("PersonalInfo")} />
        <RowButton title="Location" onPress={() => nav.navigate("SelectLocation")} />
        <RowButton title="Order History" onPress={() => nav.navigate("OrderHistory")} />
        <RowButton title="Rejected Orders" onPress={() => nav.navigate("RejectedOrders")} />
        <RowButton title="Payment Methods" onPress={() => nav.navigate("MainTabs", { screen: "Profile", params: { screen: "PaymentMethods" } })} />

        <View style={{ marginTop: "auto", alignItems: "center" }}>
          <TouchableOpacity onPress={logout}>
            <Text style={{ color: theme.colors.red, fontFamily: "Manrope_700Bold" }}>
              Log out
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </AppShell>
  );
}