
import React, { useEffect, useState } from "react";
import { View, Text, FlatList } from "react-native";
import AppShell from "../components/AppShell";
import PageHeader from "../components/pageHeader";
import { listRiderJobs } from "../lib/api";

export default function RiderHistory() {
  const [jobs, setJobs] = useState<any[]>([]);
  useEffect(() => {
    (async () => {
      const data = await listRiderJobs({ status: "HISTORY" });
      setJobs(data.results ?? data ?? []);
    })();
  }, []);
  return (
    <AppShell>
      <PageHeader title="History" showBack={false} />
      <View style={{ flex: 1, padding: 16 }}>
        <FlatList
          data={jobs}
          keyExtractor={(i) => String(i.id)}
          renderItem={({ item }) => (
            <View style={{ padding: 12, borderRadius: 14, backgroundColor: "white", marginBottom: 10 }}>
              <Text style={{ fontWeight: "700" }}>Order #{item.id}</Text>
              <Text>{item.status_label ?? item.status}</Text>
            </View>
          )}
        />
      </View>
    </AppShell>
  );
}
