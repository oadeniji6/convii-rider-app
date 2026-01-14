import React, { useState } from "react";
import { View, Text, Alert, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import Checkbox from "expo-checkbox";
import { SafeAreaView } from "react-native-safe-area-context";
import RoundedInput from "../components/ui/roundedInput";
import PrimaryButton from "../components/ui/primaryButton";
import { theme } from "../theme";
import { register } from "../lib/api";
import { useNavigation } from "@react-navigation/native";

export default function SignUp() {
  const nav = useNavigation<any>();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName]   = useState("");
  const [username, setUsername]   = useState("");
  const [email, setEmail]         = useState("");
  const [phone, setPhone]         = useState("");
  const [password, setPassword]   = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accept, setAccept]       = useState(false);
  const [loading, setLoading]     = useState(false);

  const looksLikeEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  const digitsOnly = (s: string) => s.replace(/\D/g, "");

  const onSubmit = async () => {
    // basic UI validation
    const phoneDigits = digitsOnly(phone);
    if (firstName.trim() === "" || lastName.trim() === "" || username.trim() === "" || password.length < 6) {
      return Alert.alert("Oops", "Fill all fields and use a password of 6+ characters.");
    }
    if (!looksLikeEmail(email.trim())) {
      return Alert.alert("Invalid email", "Please enter a valid email address.");
    }
    if (phoneDigits.length !== 10) {
      return Alert.alert("Invalid phone", "Phone number must be exactly 10 digits.");
    }
    if (password !== confirmPassword) {
      return Alert.alert("Passwords don’t match", "Please retype your password.");
    }
    if (!accept) {
      return Alert.alert("Terms", "Please agree to the Terms & Conditions.");
    }

    try {
      setLoading(true);
      await register({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        username: username.trim(),
        email: email.trim(),
        phone: phoneDigits,
        password,
        accept_terms: true,
      });
      // go to select location
      nav.reset({
        index: 0,
        routes: [
            { name: "MainTabs", params: { screen: "Home", params: { screen: "SelectLocation" } } },
        ],
        });
    } catch (e: any) {
      const msg = e?.response?.data?.detail || JSON.stringify(e?.response?.data) || e.message;
      Alert.alert("Sign up failed", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.bgLight }}>
      <KeyboardAvoidingView behavior={Platform.select({ ios: "padding", android: undefined })} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <View style={{ alignItems: "center", marginBottom: 24 }}>
            <Text style={{ fontFamily: "Manrope_800ExtraBold", fontSize: 22 }}>Sign Up</Text>
          </View>

          {/* 2-column first/last per Stitch */}
          <View style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ marginBottom: 6, color: "rgba(0,0,0,0.6)" }}>First Name</Text>
              <RoundedInput placeholder="John" value={firstName} onChangeText={setFirstName} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ marginBottom: 6, color: "rgba(0,0,0,0.6)" }}>Last Name</Text>
              <RoundedInput placeholder="Doe" value={lastName} onChangeText={setLastName} />
            </View>
          </View>

          <View style={{ marginTop: 12 }}>
            <Text style={{ marginBottom: 6, color: "rgba(0,0,0,0.6)" }}>Username</Text>
            <RoundedInput placeholder="username" autoCapitalize="none" value={username} onChangeText={setUsername} />
          </View>

          <View style={{ marginTop: 12 }}>
            <Text style={{ marginBottom: 6, color: "rgba(0,0,0,0.6)" }}>Email</Text>
            <RoundedInput placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
          </View>

          <View style={{ marginTop: 12 }}>
            <Text style={{ marginBottom: 6, color: "rgba(0,0,0,0.6)" }}>Phone Number</Text>
            <RoundedInput
              placeholder="(555) 000-0000"
              keyboardType="number-pad"
              value={phone}
              onChangeText={(t) => setPhone(t.replace(/[^\d()-\s]/g, ""))}
            />
          </View>

          <View style={{ marginTop: 12 }}>
            <Text style={{ marginBottom: 6, color: "rgba(0,0,0,0.6)" }}>Password</Text>
            <RoundedInput placeholder="••••••••" secureTextEntry value={password} onChangeText={setPassword} />
          </View>

          <View style={{ marginTop: 12 }}>
            <Text style={{ marginBottom: 6, color: "rgba(0,0,0,0.6)" }}>
              Confirm Password
            </Text>
            <RoundedInput
              placeholder="••••••••"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginTop: 16 }}>
            <Checkbox value={accept} onValueChange={setAccept} color={accept ? theme.colors.primary : undefined} />
            <Text>
              I agree to the{" "}
              <Text style={{ color: theme.colors.primary, fontFamily: "Manrope_700Bold" }}>Terms & Conditions</Text>
            </Text>
          </View>

          <PrimaryButton title={loading ? "Signing up…" : "Sign Up"} onPress={onSubmit} disabled={loading} style={{ marginTop: 24 }} />

          <View style={{ alignItems: "center", marginTop: 16 }}>
            <Text>
              Already have an account?{" "}
              <Text onPress={() => nav.replace("SignIn")} style={{ color: theme.colors.primary, fontFamily: "Manrope_700Bold" }}>
                Sign In
              </Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}