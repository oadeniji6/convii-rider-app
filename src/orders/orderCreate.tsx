// app/screens/orderCreate.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import AppShell from "../components/AppShell";
import PageHeader from "../components/pageHeader";
import PrimaryButton from "../components/ui/primaryButton";
import { theme } from "../theme";
import { useNavigation, useRoute } from "@react-navigation/native";
import {
  getCategoryPrices,
  createOrderWithItems,
  updateOrderItems,
  getMyProfile,
  getOrder,
  type CategoryPrice,
  type CreateOrderItemInput,
} from "../lib/api";

const Card = ({ children }: { children: React.ReactNode }) => (
  <View
    style={{
      backgroundColor: "#fff",
      borderRadius: 12,
      padding: 12,
      borderWidth: 1,
      borderColor: "#e5e7eb",
      marginVertical: 10,
    }}
  >
    {children}
  </View>
);

function SimpleDropdown({
  options,
  value,
  onChange,
  placeholder = "Select category",
}: {
  options: { label: string; value: number }[];
  value?: number;
  onChange: (v: number) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <View style={{ position: "relative" }}>
      <TouchableOpacity
        onPress={() => setOpen((s) => !s)}
        style={{
          borderWidth: 1,
          borderColor: "#e5e7eb",
          borderRadius: 10,
          padding: 10,
          minWidth: 180,
        }}
      >
        <Text>{selected ? selected.label : placeholder}</Text>
      </TouchableOpacity>
      {open && (
        <View
          style={{
            position: "absolute",
            top: 46,
            left: 0,
            right: 0,
            backgroundColor: "#fff",
            borderWidth: 1,
            borderColor: "#e5e7eb",
            borderRadius: 10,
            zIndex: 9999,
            elevation: 6,
          }}
        >
          {options.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              onPress={() => {
                onChange(opt.value);
                setOpen(false);
              }}
              style={{ padding: 10 }}
            >
              <Text>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

type Draft = { category_id?: number; quantity: number };

export default function OrderCreate() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const initialOrderId: number | null = route.params?.orderId ?? null;

  const [profile, setProfile] = useState<any>(null);
  const [catalog, setCatalog] = useState<CategoryPrice[]>([]);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [saved, setSaved] = useState<CreateOrderItemInput[]>([]);
  const [orderId, setOrderId] = useState<number | null>(initialOrderId);
  const [loading, setLoading] = useState(true);
  const [hydrating, setHydrating] = useState(false);
  const [creating, setCreating] = useState(false);

  // Load profile + pricing
  useEffect(() => {
    (async () => {
      try {
        const me = await getMyProfile();
        setProfile(me);
        const prices = await getCategoryPrices();
        setCatalog(prices || []);
      } catch (e: any) {
        Alert.alert("Error", e?.response?.data?.detail || e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // If we came here with orderId (Edit order), hydrate existing items
  useEffect(() => {
    if (!orderId) return;
    (async () => {
      try {
        setHydrating(true);
        const order = await getOrder(orderId);
        const items = order.items || order.order_items || [];

        const mapped: CreateOrderItemInput[] = (items || [])
          .map((it: any) => {
            const catId =
              it.category_id ??
              it.category?.id ??
              it.category ??
              null;
            const qty = it.quantity ?? 0;
            if (!catId || qty <= 0) return null;
            return { category_id: Number(catId), quantity: Number(qty) };
          })
          .filter(Boolean) as CreateOrderItemInput[];

        setSaved(mapped);
      } catch (e: any) {
        Alert.alert(
          "Error",
          e?.response?.data?.detail ||
            e.message ||
            "Could not load existing order items"
        );
      } finally {
        setHydrating(false);
      }
    })();
  }, [orderId]);

  const options = useMemo(
    () =>
      catalog.map((c) => ({
        label: `${c.category_name} • ₦${Number(c.unit_price).toLocaleString()}`,
        value: c.category_id,
      })),
    [catalog]
  );

  const addDraft = () => setDrafts((d) => [...d, { quantity: 1 }]);

  const updateDraft = (idx: number, patch: Partial<Draft>) =>
    setDrafts((rows) => rows.map((r, i) => (i === idx ? { ...r, ...patch } : r)));

  const rmSaved = (category_id: number) =>
    setSaved((prev) => prev.filter((s) => s.category_id !== category_id));

  const editSaved = (category_id: number) => {
    setSaved((prev) => {
      const item = prev.find((s) => s.category_id === category_id);
      if (!item) return prev;

      setDrafts((draftPrev) => [
        ...draftPrev,
        {
          category_id: item.category_id,
          quantity: item.quantity,
        },
      ]);

      return prev.filter((s) => s.category_id !== category_id);
    });
  };

  const saveDraft = (idx: number) => {
    const row = drafts[idx];
    if (!row.category_id) return Alert.alert("Select a category");
    if (!row.quantity || row.quantity <= 0)
      return Alert.alert("Quantity must be at least 1");
    if (
      saved.some(
        (s) => s.category_id === row.category_id && row.category_id !== undefined
      )
    )
      return Alert.alert("You already added this category.");

    setSaved((prev) => [
      ...prev,
      { category_id: row.category_id!, quantity: row.quantity },
    ]);
    setDrafts((rows) => rows.filter((_, i) => i !== idx));
  };

  const inc = (idx: number) =>
    updateDraft(idx, { quantity: (drafts[idx].quantity || 0) + 1 });

  const dec = (idx: number) =>
    updateDraft(idx, { quantity: Math.max(0, (drafts[idx].quantity || 0) - 1) });

  const confirm = async () => {
    if (saved.length === 0) return Alert.alert("Your laundry basket is empty");

    try {
      setCreating(true);

      if (orderId == null) {
        // First time: create the order with items
        const res = await createOrderWithItems(saved);
        setOrderId(res.id);
        nav.navigate("LockerSelection", { orderId: res.id });
      } else {
        // Edit mode: override items on existing ORDER_CREATED order
        await updateOrderItems(orderId, saved);
        nav.navigate("LockerSelection", { orderId });
      }
    } catch (e: any) {
      Alert.alert(
        "Couldn’t save order",
        e?.response?.data?.detail || e.message
      );
    } finally {
      setCreating(false);
    }
  };

  const unitPrice = (category_id?: number) =>
    category_id
      ? Number(catalog.find((c) => c.category_id === category_id)?.unit_price || 0)
      : 0;

  const categoryName = (category_id: number) =>
    catalog.find((c) => c.category_id === category_id)?.category_name || "";

  const isBusy = loading || hydrating;

  return (
    <AppShell>
      <PageHeader
        title="Create Order"
        showBack
        onBack={() =>
          nav.navigate("MainTabs", {
            screen: "Home",
            params: { screen: "OrdersList" },
          })
        }
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        {isBusy ? (
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ActivityIndicator />
            <Text style={{ marginTop: 8 }}>Loading order…</Text>
          </View>
        ) : (
          <>
            <View style={{ flex: 1, padding: 16 }}>
              {saved.length === 0 && drafts.length === 0 ? (
                <View
                  style={{
                    flex: 1,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ color: "#64748b", marginBottom: 8 }}>
                    Your laundry basket is empty
                  </Text>
                  <PrimaryButton
                    title="Add Item"
                    onPress={addDraft}
                    style={{ minHeight: 56, alignSelf: "stretch" }}
                  />
                </View>
              ) : (
                <>
                  {/* Saved rows */}
                  <FlatList
                    data={saved}
                    keyExtractor={(it) => String(it.category_id)}
                    renderItem={({ item }) => (
                      <Card>
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                          }}
                        >
                          <View style={{ flex: 1 }}>
                            <Text
                              style={{
                                fontFamily: "Manrope_700Bold",
                                fontSize: 16,
                              }}
                            >
                              {categoryName(item.category_id)}
                            </Text>
                            <Text style={{ color: "#64748b", marginTop: 2 }}>
                              Qty: {item.quantity} • Unit ₦
                              {unitPrice(item.category_id).toLocaleString()}
                            </Text>
                          </View>

                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              columnGap: 12,
                            }}
                          >
                            <TouchableOpacity
                              onPress={() => editSaved(item.category_id)}
                            >
                              <Text
                                style={{
                                  color: "#0f172a",
                                  fontFamily: "Manrope_700Bold",
                                }}
                              >
                                Edit
                              </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              onPress={() => rmSaved(item.category_id)}
                            >
                              <Text
                                style={{
                                  color: "#ef4444",
                                  fontFamily: "Manrope_700Bold",
                                }}
                              >
                                Remove
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </Card>
                    )}
                    ListFooterComponent={<View style={{ height: 8 }} />}
                    style={{ flexGrow: 0 }}
                  />

                  {/* Draft rows */}
                  {drafts.map((row, idx) => (
                    <Card key={`draft-${idx}`}>
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          columnGap: 8,
                        }}
                      >
                        <SimpleDropdown
                          options={options.filter(
                            (o) =>
                              !saved.some((s) => s.category_id === o.value) ||
                              o.value === row.category_id
                          )}
                          value={row.category_id}
                          onChange={(v) => updateDraft(idx, { category_id: v })}
                        />
                        <TouchableOpacity
                          onPress={() => dec(idx)}
                          style={{
                            paddingHorizontal: 10,
                            paddingVertical: 6,
                            borderWidth: 1,
                            borderColor: "#e5e7eb",
                            borderRadius: 8,
                          }}
                        >
                          <Text style={{ fontSize: 18 }}>−</Text>
                        </TouchableOpacity>
                        <TextInput
                          keyboardType="numeric"
                          value={String(row.quantity ?? 0)}
                          onChangeText={(t) => {
                            const n = parseInt(
                              t.replace(/[^0-9]/g, ""),
                              10
                            );
                            updateDraft(idx, {
                              quantity: Number.isFinite(n) ? n : 0,
                            });
                          }}
                          style={{
                            width: 64,
                            textAlign: "center",
                            borderWidth: 1,
                            borderColor: "#e5e7eb",
                            borderRadius: 8,
                            paddingVertical: 8,
                          }}
                        />
                        <TouchableOpacity
                          onPress={() => inc(idx)}
                          style={{
                            paddingHorizontal: 10,
                            paddingVertical: 6,
                            borderWidth: 1,
                            borderColor: "#e5e7eb",
                            borderRadius: 8,
                          }}
                        >
                          <Text style={{ fontSize: 18 }}>＋</Text>
                        </TouchableOpacity>
                      </View>
                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "flex-end",
                          marginTop: 10,
                        }}
                      >
                        <TouchableOpacity onPress={() => saveDraft(idx)}>
                          <Text style={{ fontFamily: "Manrope_700Bold" }}>
                            Save
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </Card>
                  ))}

                  <PrimaryButton
                    title="Add Item"
                    onPress={addDraft}
                    variant="secondary"
                    style={{ minHeight: 52 }}
                  />
                </>
              )}
            </View>

            <View style={{ padding: 16 }}>
              <PrimaryButton
                title="Confirm Order"
                onPress={confirm}
                disabled={creating || saved.length === 0}
              />
            </View>
          </>
        )}
      </KeyboardAvoidingView>
    </AppShell>
  );
}