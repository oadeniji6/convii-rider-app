import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { listOrders, getMyProfile, type Order } from "../lib/api";
import { useNavigation } from "@react-navigation/native";
import { theme } from "../theme";
import AppShell from "../components/AppShell";
import { format } from "date-fns";

export default function OrdersList() {
  const nav = useNavigation<any>();
  const [data, setData] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [locationName, setLocationName] = useState<string | null>(null);

  /** Human-friendly status labels */
  const LABELS: Record<Order["status"], string> = {
    ORDER_CREATED: "Order created",
    RECEIVED: "Received",
    IN_TRANSIT: "In transit",
    PROCESSING: "Processing (cleaning)",
    READY_FOR_REVIEW: "Ready for review",
    CLEANING: "Cleaning",
    READY: "Ready for pickup",
    DROPPED_FOR_PICKUP: "Dropped-off (clean clothes)",
    COMPLETED: "Completed",
    CANCELED: "Canceled",
    REJECTED: "Rejected",
  };

  /** Format timestamp into separate date + time (no seconds) */
  function formatDateTime(dt?: string) {
    if (!dt) return { date: "", time: "" };
    const d = new Date(dt);
    return {
      date: format(d, "MMM d yyyy"), // e.g. "Oct 30 2025"
      time: format(d, "h:mm a"), // e.g. "4:05 PM"
    };
  }

  const loadOrders = async () => {
    try {
      const list = await listOrders();
      // Filter out rejected orders from dashboard
      setData((Array.isArray(list) ? list : []).filter((o) => (o.status !== "REJECTED" && o.status !== "COMPLETED")));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadProfile = async () => {
    try {
      const prof = await getMyProfile();
      setLocationName(prof?.location?.name || null);
    } catch (e) {
      console.log("Failed to fetch profile:", e);
    }
  };

  useEffect(() => {
    loadOrders();
    loadProfile();
  }, []);

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  return (
    <AppShell>
      <View style={{ flex: 1, backgroundColor: theme.colors.bgLight, padding: 16 }}>
        {/* LOCATION HEADER */}
        <View style={{ alignItems: "center", marginBottom: 12 }}>
          <Text style={{ color: "rgba(0,0,0,0.6)" }}>Your Location</Text>
          <Text
            style={{
              fontFamily: "Manrope_700Bold",
              color: theme.colors.primary,
              fontSize: 16,
            }}
          >
            {locationName || "Not set"}
          </Text>
        </View>

        {/* PRIMARY CTA */}
        <TouchableOpacity
          onPress={() => nav.navigate("OrderCreate")}
          style={{
            height: 56,
            borderRadius: 12,
            backgroundColor: theme.colors.primary,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 16,
            shadowColor: theme.colors.primary,
            shadowOpacity: 0.3,
            shadowOffset: { width: 0, height: 8 },
            shadowRadius: 16,
            elevation: 10,
          }}
        >
          <Text
            style={{
              color: "white",
              fontFamily: "Manrope_700Bold",
              fontSize: 18,
            }}
          >
            Drop-off Clothes
          </Text>
        </TouchableOpacity>

        <Text
          style={{
            fontFamily: "Manrope_800ExtraBold",
            fontSize: 20,
            marginBottom: 8,
          }}
        >
          Active Orders
        </Text>

        {/* ORDER LIST */}
        <FlatList
          data={data}
          keyExtractor={(item) => String(item.id)}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadOrders();
                loadProfile();
              }}
            />
          }
          renderItem={({ item }) => {
            const ts = item.updated_at || item.created_at;
            const { date, time } = formatDateTime(ts);
            return (
              <TouchableOpacity
                onPress={() => nav.navigate("OrderDetail", { id: item.id })}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "white",
                  borderRadius: 12,
                  padding: 12,
                  marginBottom: 10,
                }}
              >
                {/* ICON */}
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

                {/* TEXT */}
                <View style={{ flex: 1, paddingHorizontal: 12 }}>
                  <Text style={{ fontFamily: "Manrope_700Bold", fontSize: 16 }}>
                    {LABELS[item.status] || item.status}
                  </Text>
                  <Text style={{ color: "rgba(0,0,0,0.6)" }}>Order #{item.id}</Text>
                </View>

                {/* DATETIME */}
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={{ fontSize: 12, color: "rgba(0,0,0,0.6)" }}>{date}</Text>
                  <Text style={{ fontSize: 12, color: "rgba(0,0,0,0.6)" }}>{time}</Text>
                </View>
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={<Text>No orders yet.</Text>}
        />
      </View>
    </AppShell>
  );
}