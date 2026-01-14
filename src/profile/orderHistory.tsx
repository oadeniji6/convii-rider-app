import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import AppShell from "../components/AppShell";
import { theme } from "../theme";
import { listOrders, displayWhen } from "../lib/api";
import { useNavigation } from "@react-navigation/native";
import PageHeaderProfile from "../components/pageHeaderProfile"

type Order = {
  id: number;
  status: string;
  latest_event_at?: string;
  created_at?: string;
};

export default function OrderHistory() {
  const nav = useNavigation<any>();
  const [rows, setRows] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        // server-side filter if you added it, else fetch all and filter client-side
        const data = await listOrders({ status: "COMPLETED" });
        setRows(Array.isArray(data) ? data : []);
      } catch (e: any) {
        // fallback: client-side filter if server doesn't support ?status=
        try {
          const all = await listOrders();
          setRows((all || []).filter((o: any) => o.status === "COMPLETED"));
        } catch (err: any) {
          Alert.alert("Error", err?.response?.data?.detail || err.message);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <AppShell>
        <ActivityIndicator style={{ marginTop: 40 }} />
      </AppShell>
    );
  }

  return (
    <AppShell>
    <PageHeaderProfile title="Order History" />
      <View style={{ flex: 1, padding: 16 }}>
        <FlatList
          data={rows}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => nav.navigate("OrderDetail", { id: item.id })}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                backgroundColor: "white",
                borderRadius: 12,
                padding: 12,
                marginBottom: 10,
                borderWidth: 1,
                borderColor: "rgba(0,0,0,0.08)",
              }}
            >
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  backgroundColor: "#e6f3fb",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ color: theme.colors.primary, fontSize: 22 }}>🧺</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: "Manrope_700Bold" }}>{item.status}</Text>
                <Text style={{ color: "rgba(0,0,0,0.6)" }}>Order #{item.id}</Text>
              </View>
              <Text style={{ fontFamily: "Manrope_700Bold" }}>{displayWhen(item)}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text>No completed orders yet.</Text>}
        />
      </View>
    </AppShell>
  );
}