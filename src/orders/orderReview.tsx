import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Image, ActivityIndicator, Alert, TouchableOpacity } from "react-native";
import AppShell from "../components/AppShell";
import PageHeader from "../components/pageHeader";
import PrimaryButton from "../components/ui/primaryButton";
import { theme } from "../theme";
import { getOrder, approveReview, rejectReview } from "../lib/api";
import { sum, vat, formatNaira } from "../lib/money";
import { useRoute, useNavigation } from "@react-navigation/native";
import placeholderImg from "../../assets/images/laundry-placeholder.png";

export default function OrderReview() {
  const route = useRoute<any>();
  const nav = useNavigation<any>();
  const id: number = route.params?.id;

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const o = await getOrder(id);
      setOrder(o);
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.detail || e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  if (loading || !order) {
    return <AppShell><ActivityIndicator style={{ marginTop: 40 }} /></AppShell>;
  }

  const items = order.items || [];
  const subtotal = sum(items);
  const v = vat(subtotal, 0.075);
  const total = +(subtotal + v).toFixed(2);

  const onApprove = async () => {
    try {
      setBusy(true);
    //   await approveReview(id);
    //   Alert.alert("Approved", "Thanks! Your order will proceed.");
    //   nav.replace("OrderDetail", { id });
    nav.navigate("MainTabs", { screen: "Home", params: { screen: "PaymentConfirm", params: { id: order.id } } })
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.detail || e.message);
    } finally {
      setBusy(false);
    }
  };

  const onReject = async () => {
    try {
      setBusy(true);
      await rejectReview(id, "Customer requested changes");
      // Redirect to Home immediately
      nav.reset({ index: 0, routes: [{ name: "MainTabs", params: { screen: "Home" } }] });
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.detail || e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell>
    <PageHeader title="Review Items" showBack backTo="Home" />
      <View style={{ flex: 1, padding: 16, paddingBottom: 24 }}>
        <FlatList
          data={items}
          keyExtractor={(it) => String(it.id)}
          contentContainerStyle={{ paddingBottom: 140 }}
          renderItem={({ item }) => (
            <View
              style={{
                flexDirection: "row",
                gap: 12,
                padding: 12,
                backgroundColor: "white",
                borderRadius: 12,
                borderWidth: 1,
                borderColor: "rgba(0,0,0,0.08)",
                marginBottom: 12,
              }}
            >
              <Image
                source={ item.image_url
                            ? { uri: item.image_url }
                            : placeholderImg
                        }
                style={{ width: 72, height: 72, borderRadius: 10 }}
              />
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Text style={{ fontFamily: "Manrope_700Bold", fontSize: 16 }}>{item.name}</Text>
                  <Text style={{ fontFamily: "Manrope_700Bold" }}>
                    {formatNaira(Number(item.line_total || 0))}
                  </Text>
                </View>
                {!!item.damage_notes && (
                  <Text style={{ color: "rgba(0,0,0,0.6)", marginTop: 4 }}>Note: {item.damage_notes}</Text>
                )}
              </View>
            </View>
          )}
          ListEmptyComponent={<Text>No items.</Text>}
        />

        {/* summary box (sticks above the buttons visually) */}
        <View
          style={{
            position: "absolute", left: 16, right: 16, bottom: 84,
            backgroundColor: "white", borderRadius: 12, padding: 12,
            borderWidth: 1, borderColor: "rgba(0,0,0,0.08)",
          }}
        >
          <Row label="Subtotal" value={formatNaira(subtotal)} />
          <Row label="VAT (7.5%)" value={formatNaira(v)} />
          <Row label="Total" value={formatNaira(total)} bold />
        </View>

        {/* footer buttons */}
        <View style={{ position: "absolute", left: 16, right: 16, bottom: 16, flexDirection: "row", gap: 12 }}>
          <TouchableOpacity
            onPress={onReject}
            disabled={busy}
            style={{
              flex: 1, height: 56, borderRadius: 10,
              backgroundColor: "rgba(17,147,212,0.15)", alignItems: "center", justifyContent: "center",
            }}
          >
            <Text style={{ color: theme.colors.primary, fontFamily: "Manrope_700Bold"}}>
              Reject
            </Text>
          </TouchableOpacity>
          <PrimaryButton title="Approve & Pay" disabled={busy} onPress={onApprove} style={{ flex: 2 }} />
        </View>
      </View>
    </AppShell>
  );

function Row({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", marginVertical: 4 }}>
      <Text style={{ color: "rgba(0,0,0,0.65)" }}>{label}</Text>
      <Text style={{ fontFamily: bold ? "Manrope_800ExtraBold" : "Manrope_700Bold" }}>{value}</Text>
    </View>
  );
}
}