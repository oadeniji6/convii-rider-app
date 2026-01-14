import React, { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, Alert } from "react-native";
import AppShell from "../components/AppShell";
import PageHeader from "../components/pageHeader";
import PrimaryButton from "../components/ui/primaryButton";
import { listPaymentMethods, payOrder, getOrder } from "../lib/api";
import { sum, formatNaira, vat } from "../lib/money";
import { useNavigation, useRoute } from "@react-navigation/native";

export default function PaymentConfirm() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const id: number = route.params?.id;

  const [pm, setPm] = useState<any>(null);
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const methods = await listPaymentMethods();
        const primary = methods.find((m:any)=>m.is_primary);
        setPm(primary || null);
        const o = await getOrder(id); setOrder(o);
      } catch(e:any) { Alert.alert("Error", e?.response?.data?.detail || e.message); }
      finally { setLoading(false); }
    })();
  }, [id]);

  if (loading || !order) {
    return <AppShell><PageHeader title="Payment" backTo="Home"/><ActivityIndicator style={{marginTop:40}}/></AppShell>;
  }

  const items = order.items || [];
  const subtotal = sum(items);
  const v = vat(subtotal, 0.075);
  const total = subtotal + v;

  const confirm = async () => {
    if (!pm) {
      Alert.alert("No payment method", "Please add a card first.");
      nav.navigate("MainTabs", { screen: "Profile", params: { screen: "PaymentMethods" } });
      return;
    }
    try {
      setBusy(true);
      await payOrder(order.id); // charges primary card & moves status to CLEANING
      Alert.alert("Success", "Payment received. We’re on it!", [
        { text: "OK", onPress: () => nav.reset({ index: 0, routes: [{ name: "MainTabs", params: { screen: "Home" } }] }) }
      ]);
    } catch(e:any) {
      Alert.alert("Payment failed", e?.response?.data?.detail || e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell>
      <PageHeader title="Payment" backTo="Home" />
      <View style={{ flex:1, padding:16 }}>
        <Text style={{ fontWeight:"800", fontSize:18, marginBottom:8 }}>Payment Method</Text>
        {pm ? (
          <View style={{ backgroundColor:"white", borderWidth:1, borderColor:"rgba(0,0,0,0.08)", borderRadius:12, padding:12, marginBottom:16 }}>
            <Text style={{ fontWeight:"700" }}>{(pm.brand || "Card").toUpperCase()} •••• {pm.last4}</Text>
            <Text style={{ color:"rgba(0,0,0,0.6)" }}>Exp {pm.exp_month}/{pm.exp_year} — Primary</Text>
          </View>
        ) : (
          <Text style={{ color:"#b00020", marginBottom:16 }}>No card saved. Add a card from Profile.</Text>
        )}

        <Text style={{ fontWeight:"800", fontSize:18, marginBottom:8 }}>Order Summary</Text>
        <View style={{ backgroundColor:"white", borderWidth:1, borderColor:"rgba(0,0,0,0.08)", borderRadius:12, padding:12, marginBottom:16 }}>
          <Row label="Subtotal" value={formatNaira(subtotal)} />
          <Row label="VAT (7.5%)" value={formatNaira(v)} />
          <Row label="Total" value={formatNaira(total)} bold />
        </View>

        <PrimaryButton title={busy ? "Processing…" : "Confirm Payment"} onPress={confirm} disabled={busy}/>
      </View>
    </AppShell>
  );
}
function Row({label, value, bold=false}:{label:string; value:string; bold?:boolean}) {
  return (
    <View style={{ flexDirection:"row", justifyContent:"space-between", marginVertical:6 }}>
      <Text style={{ color:"rgba(0,0,0,0.65)" }}>{label}</Text>
      <Text style={{ fontWeight: bold ? "800" : "700" }}>{value}</Text>
    </View>
  );
}