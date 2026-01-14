import React, { useState } from "react";
import { View, Text, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import PrimaryButton from "../components/ui/primaryButton";
import RoundedInput from "../components/ui/roundedInput";
import { theme } from "../theme";
import { login, loginDebug, fetchMe } from "../lib/api";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../App"; // adjust the path if needed

export default function SignIn() {
  const nav = useNavigation<any>();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [me, setMe] = useState<any>(null);

  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const onSignIn = async () => {
    try {
      setLoading(true);
      await loginDebug(username.trim(), password);
      const profile = await fetchMe();
      setMe(profile);
      Alert.alert("Signed in", `Hello ${profile.username}`);
      navigation.replace("MainTabs"); // go to list
    } catch (e: any) {
      Alert.alert("Login failed", e?.response?.data?.detail || e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.bgLight }}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: "padding", android: undefined })}
        style={{ flex: 1 }}
      >
        <View style={{ flex: 1, padding: 16 }}>

          {/* center content */}
          <View style={{ flex: 1, justifyContent: "center", paddingBottom: 40, alignItems: "center" }}>
            {/* placeholder logo */}
            <Image
              source={{ uri: "https://dummyimage.com/120x120/ffffff/cccccc&text=Logo" }}
              style={{ width: 120, height: 120, marginBottom: 8, borderRadius: 24, display: "none" }} // hidden for now
            />
            <Text style={{ fontFamily: "Manrope_800ExtraBold", fontSize: 30, color: theme.colors.textDark90 }}>
              Welcome Back
            </Text>
            <Text style={{ marginTop: 6, fontFamily: "Manrope_400Regular", fontSize: 16, color: theme.colors.textDark60 }}>
              Log in to your account
            </Text>

            <View style={{ width: "100%", maxWidth: 480, alignSelf: "center", marginTop: 24 }}>
              <RoundedInput
                placeholder="Username"
                autoCapitalize="none"
                value={username}
                onChangeText={setUsername}
              />
              <View style={{ height: 12 }} />
              <RoundedInput
                placeholder="Password"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
              <View style={{ alignItems: "flex-end", marginTop: 8 }}>
                <TouchableOpacity onPress={() => Alert.alert("Forgot Password", "Not implemented yet")}>
                  <Text
                    style={{
                      fontFamily: "Manrope_700Bold",
                      color: theme.colors.primary,
                      opacity: 0.9,
                    }}
                  >
                    Forgot Password?
                  </Text>
                </TouchableOpacity>
              </View>

              <PrimaryButton
                title={loading ? "Signing in…" : "Log In"}
                onPress={onSignIn}
                disabled={loading}
                style={{ marginTop: 18 }}
              />

              <View style={{ alignItems: "center", marginTop: 16 }}>
                <Text
                    style={{
                    fontFamily: "Manrope_400Regular",
                    color: theme.colors.textDark60,
                    }}
                >
                    Don’t have an account?{" "}
                    <Text
                    onPress={() => nav.replace("SignUp")}
                    style={{
                        fontFamily: "Manrope_700Bold",
                        color: theme.colors.primary,
                    }}
                    >
                    Sign Up
                    </Text>
                </Text>
               </View>
            </View>
          </View>

          {/* footer text */}
          <View style={{ alignItems: "center", paddingBottom: 8 }}>
            <Text style={{ fontFamily: "Manrope_400Regular", fontSize: 12, color: theme.colors.textDark50, textAlign: "center" }}>
              By continuing, you agree to our{" "}
              <Text style={{ fontFamily: "Manrope_700Bold", color: theme.colors.primary }}>Terms of Service</Text> and{" "}
              <Text style={{ fontFamily: "Manrope_700Bold", color: theme.colors.primary }}>Privacy Policy</Text>.
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}