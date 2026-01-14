import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { listLocations, setMyLocation } from "../lib/api";
import PrimaryButton from "../components/ui/primaryButton";
import { theme } from "../theme";
import { useNavigation } from "@react-navigation/native";

export default function SelectLocation() {
  const nav = useNavigation<any>();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await listLocations();
        setRows(data);
      } catch (e: any) {
        Alert.alert("Failed", e?.response?.data?.detail || e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const save = async () => {
    if (!selected) return Alert.alert("Select a location first");
    try {
      setSaving(true);
      await setMyLocation(selected);
      nav.replace("MainTabs");
    } catch (e: any) {
      Alert.alert("Failed", e?.response?.data?.detail || e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.bgLight }}>
      <View style={{ padding: 16 }}>
        <Text style={{ textAlign: "center", fontFamily: "Manrope_700Bold", fontSize: 18, marginBottom: 12 }}>
          Select a location
        </Text>

        <Text style={{ fontFamily: "Manrope_800ExtraBold", fontSize: 22, marginVertical: 12 }}>Available locations</Text>

        <FlatList
          data={rows}
          keyExtractor={(i) => String(i.id)}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          renderItem={({ item }) => {
            const active = selected === item.id;
            return (
              <TouchableOpacity
                onPress={() => setSelected(item.id)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  padding: 12,
                  borderRadius: 12,
                  backgroundColor: "white",
                  borderWidth: active ? 2 : 1,
                  borderColor: active ? theme.colors.primary : "rgba(0,0,0,0.1)",
                }}
              >
                <View style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: "#e6f3fb", alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ color: theme.colors.primary, fontSize: 22 }}>🧺</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: "Manrope_700Bold" }}>{item.name}</Text>
                  <Text style={{ color: "rgba(0,0,0,0.6)" }}>{item.address}</Text>
                </View>
                <View
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    borderWidth: 2,
                    borderColor: active ? theme.colors.primary : "rgba(0,0,0,0.3)",
                    backgroundColor: active ? theme.colors.primary : "transparent",
                  }}
                />
              </TouchableOpacity>
            );
          }}
        />

        <PrimaryButton title={saving ? "Saving…" : "Select location"} onPress={save} disabled={saving} style={{ marginTop: 16 }} />
      </View>
    </SafeAreaView>
  );
}