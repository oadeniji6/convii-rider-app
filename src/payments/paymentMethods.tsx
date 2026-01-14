import React, { useEffect, useState, useRef } from "react";
import {
  View, Text, ActivityIndicator, FlatList, Alert,
  TouchableOpacity, Modal, Pressable
} from "react-native";
import AppShell from "../components/AppShell";
import PageHeaderProfile from "../components/pageHeaderProfile"
import PrimaryButton from "../components/ui/primaryButton";
import { WebView, WebViewNavigation } from "react-native-webview";
import {
  listPaymentMethods, initAddCard, finalizeAddCard, deleteCard, makePrimary
} from "../lib/api";
import * as Linking from "expo-linking";

export default function PaymentMethods() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  // WebView state
  const [showWeb, setShowWeb] = useState(false);
  const [payUrl, setPayUrl] = useState<string | null>(null);
  const pendingRef = useRef<{ reference: string } | null>(null);

  const load = async () => {
    setLoading(true);
    try { setRows(await listPaymentMethods()); }
    catch (e:any) { Alert.alert("Error", e?.response?.data?.detail || e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const addCard = async () => {
  try {
    setAdding(true);
    const { authorization_url /*, reference*/ } = await initAddCard();
    // We don't need to keep reference here—Paystack will send it back in the deep link.
    await Linking.openURL(authorization_url);  // opens external browser or in-app tab
    // After user completes, Paystack redirects to convii://paystack-finish?reference=...
    // App.tsx listener will finalize + navigate back to Payment Methods.
  } catch (e: any) {
    Alert.alert("Error", e?.response?.data?.detail || e.message);
  } finally {
    setAdding(false);
  }
  };

  // When the Paystack flow finishes, it will redirect multiple times.
  // We look for a URL that carries the transaction reference OR the "close" url.
  const handleNavChange = async (navState: any) => {
    const url: string = navState?.url || "";
    // Heuristics: finalize when Paystack indicates completion
    const ref = pendingRef.current?.reference;
    const finished =
      /paystack\.com\/close/.test(url) || // some flows end with this
      (ref && url.includes(ref)) ||       // sometimes the reference is echoed
      /transaction\/verify/.test(url);    // defensive

    if (finished && ref) {
      setShowWeb(false);
      try {
        await finalizeAddCard(ref);       // ✅ verify + save authorization_code (encrypted)
        await load();
        Alert.alert("Saved", "Card added successfully.");
      } catch (e:any) {
        Alert.alert("Verification failed", e?.response?.data?.detail || e.message);
      } finally {
        pendingRef.current = null;
        setPayUrl(null);
      }
    }
  };

  const remove = async (id:number) => {
    try { await deleteCard(id); await load(); }
    catch(e:any){ Alert.alert("Error", e?.response?.data?.detail || e.message); }
  };

  const setPrimary = async (id:number) => {
    try { await makePrimary(id); await load(); }
    catch(e:any){ Alert.alert("Error", e?.response?.data?.detail || e.message); }
  };

  return (
    <AppShell>
      <PageHeaderProfile title="Payment Method" />
      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} />
      ) : (
        <View style={{ flex: 1, padding: 16 }}>
          <FlatList
            data={rows}
            keyExtractor={(x) => String(x.id)}
            renderItem={({ item }) => (
              <View style={{
                backgroundColor: "white", borderRadius: 12, borderWidth: 1,
                borderColor: "rgba(0,0,0,0.08)", padding: 12, marginBottom: 10
              }}>
                <Text style={{ fontWeight: "700" }}>
                  {(item.brand || "Card").toUpperCase()} •••• {item.last4}
                </Text>
                <Text style={{ color: "rgba(0,0,0,0.6)" }}>
                  Exp {item.exp_month}/{item.exp_year}
                </Text>
                <View style={{ flexDirection: "row", gap: 12, marginTop: 8 }}>
                  {!item.is_primary && (
                    <TouchableOpacity onPress={() => setPrimary(item.id)}>
                      <Text style={{ color: "#1193d4", fontWeight: "700" }}>Make primary</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity onPress={() => remove(item.id)}>
                    <Text style={{ color: "#b00020", fontWeight: "700" }}>Delete</Text>
                  </TouchableOpacity>
                </View>
                {item.is_primary && (
                  <Text style={{ marginTop: 6, color: "#16a34a" }}>Primary</Text>
                )}
              </View>
            )}
            ListEmptyComponent={<Text>No card yet.</Text>}
          />
          <PrimaryButton
            title={adding ? "Opening…" : "Add payment method"}
            onPress={addCard}
            disabled={adding || rows.length >= 3}
          />

          {/* ✅ In-app Paystack form (modal WebView) */}
          <Modal visible={showWeb} animationType="slide" onRequestClose={() => setShowWeb(false)}>
            <View style={{ flex: 1, paddingTop: 36, backgroundColor: "white" }}>
              <View style={{ paddingHorizontal: 16, paddingBottom: 8, flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={{ fontWeight: "800", fontSize: 18 }}>Add Card</Text>
                <Pressable onPress={() => setShowWeb(false)}>
                  <Text style={{ color: "#1193d4", fontWeight: "700" }}>Close</Text>
                </Pressable>
              </View>
              {payUrl ? (
                <WebView
                  source={{ uri: payUrl }}
                  onNavigationStateChange={handleNavChange}
                  startInLoadingState
                />
              ) : (
                <ActivityIndicator style={{ marginTop: 40 }} />
              )}
            </View>
          </Modal>
        </View>
      )}
    </AppShell>
  );
}