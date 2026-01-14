
import React from "react";
import { View, Text } from "react-native";
import AppShell from "../components/AppShell";
import PageHeader from "../components/pageHeader";

export default function RiderScan() {
  return (
    <AppShell>
      <PageHeader title="Scan / Code" showBack={false} />
      <View style={{ flex: 1, padding: 16 }}>
        <Text>
          This screen is intentionally simple: it provides quick access for barcode/QR scanning or manual code entry.
          The consumer app already uses drop-off/pickup codes; riders can use those here.
        </Text>
      </View>
    </AppShell>
  );
}
