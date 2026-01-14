import React, { useState } from "react";
import { View, Text, TextInput, Button, Alert } from "react-native";
import { login, fetchMe } from "../lib/api";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../App"; // adjust the path if needed

export default function Index() {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("Admin123!");
  const [me, setMe] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const onSignIn = async () => {
    try {
      setLoading(true);
      await login(username.trim(), password);
      const profile = await fetchMe();
      setMe(profile);
      Alert.alert("Signed in", `Hello ${profile.username}`);
      navigation.replace("OrdersList"); // go to list
    } catch (e: any) {
      Alert.alert("Login failed", e?.response?.data?.detail || e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ padding: 24, gap: 12 }}>
      <Text style={{ fontSize: 24, fontWeight: "700" }}>Convii Sign In</Text>
      <Text>Username</Text>
      <TextInput
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        autoCorrect={false}
        style={{ borderWidth: 1, padding: 10, borderRadius: 8 }}
      />
      <Text>Password</Text>
      <TextInput
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={{ borderWidth: 1, padding: 10, borderRadius: 8 }}
      />
      <Button title={loading ? "Signing in..." : "Sign In"} onPress={onSignIn} disabled={loading} />
      {me && (
        <View style={{ marginTop: 16 }}>
          <Text>Signed in as: {me.username}</Text>
          <Text>Email: {me.email || "-"}</Text>
          <Text>Name: {[me.first_name, me.last_name].filter(Boolean).join(" ") || "-"}</Text>
        </View>
      )}
    </View>
  );
}