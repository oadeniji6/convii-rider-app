import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import AppShell from "../components/AppShell";
import { listOrders, displayWhen } from "../lib/api";
import { useNavigation } from "@react-navigation/native";
import PageHeaderProfile from "../components/pageHeaderProfile"

export default function RejectedOrders() {
  const nav = useNavigation<any>();
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await listOrders({ status: "REJECTED" });
        setRows(Array.isArray(data) ? data : []);
      } catch (e: any) {
        Alert.alert("Error", e?.response?.data?.detail || e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <AppShell><ActivityIndicator style={{ marginTop: 40 }} /></AppShell>;

  return (
    <AppShell>
    <PageHeaderProfile title="Rejected Orders" />
      <View style={{ flex: 1, padding: 16 }}>
        <FlatList
          data={rows}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => nav.navigate("OrderDetail", { id: item.id })}
              style={{ backgroundColor: "white", borderRadius: 12, padding: 12, marginBottom: 10, borderWidth: 1, borderColor: "rgba(0,0,0,0.08)" }}
            >
              <Text style={{ fontFamily: "Manrope_700Bold" }}>{item.status}</Text>
              <Text style={{ color: "rgba(0,0,0,0.6)" }}>Order #{item.id}</Text>
              <Text style={{ marginTop: 4, fontFamily: "Manrope_700Bold" }}>{displayWhen(item)}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text>No rejected orders.</Text>}
        />
      </View>
    </AppShell>
  );
}