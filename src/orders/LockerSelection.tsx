import React, { useEffect, useState } from "react";
import { View, Text, Image, TouchableOpacity, FlatList, Alert, ActivityIndicator } from "react-native";
import AppShell from "../components/AppShell";
import PageHeader from "../components/pageHeader";
import PrimaryButton from "../components/ui/primaryButton";
import { theme } from "../theme";
import { getMyProfile, listLockerDoors, createOrderWithDoor, updateOrderIntakeDoor } from "../lib/api";
import { useNavigation, useRoute } from "@react-navigation/native";

// Types aligned with your existing API
type Door = { id: number; number: number; is_available: boolean; locker: { id: number; name: string } };

function gen4(): string {
  let s = "";
  for (let i = 0; i < 4; i++) s += Math.floor(Math.random() * 10);
  return s;
}

export default function LockerSelection() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const orderId: number | undefined = route.params?.orderId;

  const [profile, setProfile] = useState<any>(null);
  const [doors, setDoors] = useState<Door[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<number | null>(null);
  const [clientCode, setClientCode] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  // Load profile first; if a location exists, then load doors (scoped by backend)
  useEffect(() => {
    (async () => {
      try {
        const me = await getMyProfile();
        setProfile(me);
        if (me?.location?.id) {
          const rows = await listLockerDoors(); // returns user's location doors
          setDoors(rows || []);
        }
      } catch (e: any) {
        Alert.alert("Error", e?.response?.data?.detail || e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const choose = (doorId: number) => {
    const d = doors.find((x) => x.id === doorId);
    if (!d || !d.is_available) {
      return Alert.alert("Door not available", "Please select another available door.");
    }
    setSelected(doorId);
    setClientCode(gen4());
  };

  const confirm = async () => {
    if (!selected || !clientCode) {
      return Alert.alert("Choose a locker door", "Please select an available door.");
    }
    const picked = doors.find((d) => d.id === selected);
    if (!picked || !picked.is_available) {
      return Alert.alert("Door not available", "Please select another available door.");
    }

    try {
      setCreating(true);
      if (orderId) {
        // Attach door & code to the existing ORDER_CREATED order
        await updateOrderIntakeDoor(orderId, selected, clientCode);
        nav.replace("OrderDetail", { id: orderId });
      } else {
        // Backward‑compat: create a brand‑new order with this door
        const created = await createOrderWithDoor(selected, clientCode);
        nav.replace("OrderDetail", { id: created.id });
      }
    } catch (e: any) {
      Alert.alert("Couldn’t confirm drop‑off", e?.response?.data?.detail || e.message);
    } finally {
      setCreating(false);
    }
  };

  const onSelectDoor = (doorId: number, isAvailable: boolean) => {
    if (!isAvailable) return;
    setSelected(doorId);
    setClientCode(gen4());
  };

  const renderCard = ({ item }: { item: Door }) => {
    const occupied = !item.is_available;
    const picked = selected === item.id;

    const Body = (
        <>
        <Image
            source={require("../../assets/images/locker.jpg")}
            style={{ width: "100%", height: "100%" }}
        />
        <View style={{ position: "absolute", left: 8, bottom: 8 }}>
            <Text
            style={{
                color: "white",
                fontFamily: "Manrope_800ExtraBold",
                fontSize: 16,
            }}
            >
            {item.locker?.name || "Locker"} • {item.number}
            </Text>

            {/* ✅ Green / grey pill like the old design */}
            <View
            style={{
                alignSelf: "flex-start",
                backgroundColor: occupied
                ? "rgba(100,116,139,0.85)" // grey for occupied
                : "rgba(16,185,129,0.85)", // green for available
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 999,
                marginTop: 4,
            }}
            >
            <Text style={{ color: "white" }}>
                {occupied ? "Occupied" : "Available"}
            </Text>
            </View>
        </View>

        {/* ✅ Overlay + white checkmark like old design */}
        {(picked || occupied) && (
            <View
            style={{
                position: "absolute",
                inset: 0,
                backgroundColor: picked
                ? "rgba(17,147,212,0.25)" // blue overlay when selected
                : "rgba(0,0,0,0.35)", // dark overlay when occupied
                alignItems: "center",
                justifyContent: "center",
            }}
            >
            {picked && creating && <ActivityIndicator size="large" color="#fff" />}
            {picked && !creating && (
                <Text style={{ color: "#fff", fontSize: 42 }}>✓</Text>
            )}
            </View>
        )}
        </>
    );

    return (
        <TouchableOpacity
        onPress={() => onSelectDoor(item.id, item.is_available)}
        disabled={occupied || creating}
        style={{
            flex: 1,
            aspectRatio: 1,
            margin: 6,
            borderRadius: 12,
            overflow: "hidden",
            borderWidth: 2,
            borderColor: picked ? theme.colors.primary : "transparent",
            opacity: occupied ? 0.4 : 1,
        }}
        >
        {Body}
        </TouchableOpacity>
    );
};

  // ---------- RENDER ----------
  if (loading) {
    return (
      <AppShell>
        <PageHeader title="Drop-off" showBack />
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 16 }}>
          <ActivityIndicator />
        </View>
      </AppShell>
    );
  }

  // Gate: no location selected -> show message + button
  if (!profile?.location?.id) {
    return (
      <AppShell>
        <PageHeader title="Drop-off" showBack />
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
          <Text style={{ textAlign: "center", marginBottom: 16, fontSize: 16 }}>
            You need to select a location before starting a drop-off.
          </Text>
          <PrimaryButton
            title="Select Location"
            onPress={() =>
              nav.navigate("MainTabs", {
                screen: "Home",
                params: { screen: "SelectLocation", params: orderId ? { forOrderId: orderId } : undefined },
              })
            }
            style={{ alignSelf: "stretch", width: "100%", minHeight: 56 }}
          />
        </View>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHeader title="Drop-off" showBack />
      <View style={{ flex: 1, padding: 16 }}>
        <Text style={{ fontFamily: "Manrope_800ExtraBold", fontSize: 22 }}>Choose a locker door</Text>
        <Text style={{ color: "rgba(0,0,0,0.6)", marginBottom: 12 }}>Select any available door at your location.</Text>

        <FlatList
          data={doors}
          renderItem={renderCard}
          keyExtractor={(it) => String(it.id)}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: "space-between" }}
          contentContainerStyle={{ paddingVertical: 8 }}
        />

        {clientCode ? (
          <View style={{ marginTop: 12, padding: 12, borderRadius: 12, backgroundColor: "#F8FAFF", borderWidth: 1, borderColor: "#E5E7EB" }}>
            <Text style={{ fontFamily: "Manrope_700Bold" }}>Your 4-digit code is:</Text>
            <Text
              style={{
                fontFamily: "Manrope_800ExtraBold",
                fontSize: 34,
                letterSpacing: 6,
                color: theme.colors.primary,
                marginTop: 6,
              }}
            >
              {clientCode}
            </Text>
            <Text style={{ color: "rgba(0,0,0,0.6)", marginTop: 8 }}>
              Enter this code on the locker screen to set it.
            </Text>
          </View>
        ) : null}

        <PrimaryButton
          title={orderId ? "Confirm Drop-off" : "Create & Drop-off"}
          onPress={confirm}
          disabled={creating || !selected || !clientCode}
          style={{ marginTop: 16 }}
        />
      </View>
    </AppShell>
  );
}