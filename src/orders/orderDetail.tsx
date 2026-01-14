import React, { useEffect, useState, useCallback } from "react";
import { View, Text, ActivityIndicator, Alert, RefreshControl, ScrollView } from "react-native";
import { getOrder, getOrderTimeline, type Order, completeOrder, deleteOrder } from "../lib/api";
import { useRoute, useNavigation } from "@react-navigation/native";
import AppShell from "../components/AppShell";
import PageHeader from "../components/pageHeader";
import PrimaryButton from "../components/ui/primaryButton";
import OrangeButton from "../components/ui/orangeButton";
import { theme } from "../theme";
import { format } from "date-fns";

// Timeline entries from API
export type TimelineStep = {
  key: string;
  label: string;
  at: string | null;
  pickup_code?: string | null;
  locker_door?: string | null;
};

const LABELS: Record<Order["status"], string> = {
  ORDER_CREATED: "Order created",
  RECEIVED: "Dropped-off in locker",
  IN_TRANSIT: "In transit",
  PROCESSING: "Processing",
  READY_FOR_REVIEW: "Ready for review",
  CLEANING: "Cleaning",
  READY: "Ready for pickup (by rider)",
  RETURN_IN_TRANSIT: "In transit (to customer)",
  DROPPED_FOR_PICKUP: "Dropped in locker (customer pickup)",
  COMPLETED: "Completed",
  CANCELED: "Canceled",
  REJECTED: "Rejected",
};

export default function OrderDetail() {
  const route = useRoute<any>();
  const nav = useNavigation<any>();
  const id: number | undefined = route.params?.id;

  const [order, setOrder] = useState<Order | null>(null);
  const [timeline, setTimeline] = useState<TimelineStep[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const o = await getOrder(id);
      setOrder(o);
      const t = await getOrderTimeline(id);
      setTimeline(t);
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.detail || e?.message || "Failed to load order");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  if (loading || !order) {
    return (
      <AppShell>
        <PageHeader title="Order Detail" backTo="Home" />
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 16 }}>
          <ActivityIndicator />
          <Text style={{ marginTop: 8 }}>Loading order…</Text>
        </View>
      </AppShell>
    );
  }

  // Pickup info (DROPPED_FOR_PICKUP step)
  const pickupStep = timeline?.find((t) => t.key === "DROPPED_FOR_PICKUP");

  const formatDateTime = (ts: string | null) => {
    if (!ts) return "—";
    const d = new Date(ts);
    return format(d, "MMM d, yyyy h:mm a");
  };

  const completePickup = async () => {
    try {
      await completeOrder(order.id);
      Alert.alert("Success", "Order marked as completed.");
      nav.navigate("MainTabs", {
        screen: "Home",
        params: { screen: "OrdersList" },
      });
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.detail || e.message);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteOrder(order.id);
      Alert.alert("Deleted", "Order deleted.");
      nav.navigate("MainTabs", { screen: "Home", params: { screen: "OrdersList" } });
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.detail || e.message);
    }
  };

  return (
    <AppShell>
      <PageHeader title={`Order #${order.id}`} backTo="Home" />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
          />
        }
      >
        {/* Header facts */}
        <Text style={{ marginTop: 4 }}>
          Status: <Text style={{ fontWeight: "700" }}>{LABELS[order.status]}</Text>
        </Text>
        <Text>
          Facility: {order.facility?.name || "-"} | Location: {order.location?.name || "-"}
        </Text>

        <View style={{ height: 10 }} />

        <Text>
          Quoted total: {order.currency} {order.quoted_total}
        </Text>

        {/* PICKUP CODE — visible when DROPPED_FOR_PICKUP */}
        {order.status === "DROPPED_FOR_PICKUP" && pickupStep?.pickup_code && (
          <View
            style={{
              marginTop: 20,
              padding: 16,
              backgroundColor: "rgba(17,147,212,0.08)",
              borderRadius: 12,
              borderWidth: 1,
              borderColor: "rgba(0,0,0,0.06)",
            }}
          >
            <Text style={{ fontFamily: "Manrope_700Bold", fontSize: 16 }}>Pick-up Code</Text>
            <Text
              style={{
                fontFamily: "Manrope_800ExtraBold",
                fontSize: 28,
                letterSpacing: 6,
                color: theme.colors.primary,
                marginTop: 4,
              }}
            >
              {pickupStep.pickup_code}
            </Text>
            {pickupStep.locker_door ? (
              <Text
                style={{
                  color: "rgba(0,0,0,0.7)",
                  marginTop: 6,
                  fontFamily: "Manrope_600SemiBold",
                }}
              >
                Locker Door: {pickupStep.locker_door}
              </Text>
            ) : null}
          </View>
        )}

        {/* Completed Pick-up CTA */}
        {order.status === "DROPPED_FOR_PICKUP" && (
          <View style={{ marginTop: 16 }}>
            <OrangeButton title="Completed Pick-up" onPress={completePickup} />
          </View>
        )}

        {/* Review CTA */}
        {(order.status === "READY_FOR_REVIEW" || order.status === "REJECTED") && (
          <View style={{ marginTop: 16 }}>
            <PrimaryButton
              title="Review"
              onPress={() =>
                nav.navigate("MainTabs", {
                  screen: "Home",
                  params: { screen: "OrderReview", params: { id: order.id } },
                })
              }
            />
          </View>
        )}

        {/* TIMELINE */}
        <Text style={{ marginTop: 24, fontWeight: "700" }}>Order Timeline</Text>
        {!timeline ? (
          <ActivityIndicator style={{ marginTop: 8 }} />
        ) : (
          <View style={{ marginTop: 8 }}>
            {timeline.map((step) => (
              <View
                key={step.key}
                style={{
                  paddingVertical: 8,
                  borderBottomWidth: 1,
                  borderColor: "#e5e7eb",
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ width: "58%" }}>{step.label}</Text>
                <Text
                  style={{
                    width: "40%",
                    textAlign: "right",
                    color: step.at ? "#16a34a" : "#6b7280",
                  }}
                >
                  {formatDateTime(step.at)}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* ORDER_CREATED actions shown at the very bottom, under the timeline */}
        {order.status === "ORDER_CREATED" && (
          <View style={{ marginTop: 24 }}>
            <Text style={{ fontFamily: "Manrope_700Bold", marginBottom: 8 }}>Next steps</Text>

            {/* Edit + Drop-off in first row */}
            <View style={{ flexDirection: "row", gap: 12, marginBottom: 12 }}>
            <View style={{ flex: 1 }}>
                <PrimaryButton
                title="Edit order"
                onPress={() =>
                    nav.navigate("OrderCreate", { orderId: order.id })
                }
                />
            </View>
            <View style={{ flex: 1 }}>
                <PrimaryButton
                title="Drop-off"
                onPress={() =>
                    nav.navigate("LockerSelection", { orderId: order.id })
                }
                />
            </View>
            </View>

            {/* Delete full-width below */}
            <PrimaryButton
            title="Delete"
            variant="secondary"
            onPress={handleDelete}
            />
        </View>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>
    </AppShell>
  );
}