
import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from "react-native";
import AppShell from "../components/AppShell";
import PageHeader from "../components/pageHeader";
import { listRiderJobs } from "../lib/api";
import { theme } from "../theme";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RiderJobsStackParamList } from "../../App";

export default function RiderJobsList() {
  const navigation = useNavigation<NativeStackNavigationProp<RiderJobsStackParamList>>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [jobs, setJobs] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      setError(null);
      const data = await listRiderJobs({ status: "ACTIVE" });
      setJobs(data.results ?? data ?? []);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load jobs");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <AppShell>
      <PageHeader title="Today's Jobs" showBack={false} />
      <View style={{ flex: 1, padding: 16 }}>
        {error ? (
          <Text style={{ color: theme.colors.danger, marginBottom: 10 }}>{error}</Text>
        ) : null}

        {!loading && jobs.length === 0 ? (
          <View style={{ padding: 24, borderRadius: 16, backgroundColor: "rgba(0,0,0,0.03)" }}>
            <Text style={{ fontFamily: theme.fonts.bold, fontSize: 16 }}>No jobs yet</Text>
            <Text style={{ marginTop: 6, color: "rgba(0,0,0,0.7)" }}>
              You'll see pickup and drop-off tasks here as they are assigned.
            </Text>
          </View>
        ) : (
          <FlatList
            data={jobs}
            keyExtractor={(item) => String(item.id)}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => navigation.navigate("JobDetail", { orderId: item.id })}
                style={{
                  padding: 14,
                  borderRadius: 16,
                  backgroundColor: "white",
                  borderWidth: 1,
                  borderColor: "rgba(0,0,0,0.08)",
                  marginBottom: 12,
                }}
              >
                <Text style={{ fontFamily: theme.fonts.bold, fontSize: 16 }}>
                  Order #{item.id} • {item.status_label ?? item.status}
                </Text>
                <Text style={{ marginTop: 6, color: "rgba(0,0,0,0.7)" }}>
                  Location: {item.location_name ?? "-"}{"\n"}
                  Facility: {item.facility_name ?? "-"}
                </Text>
              </TouchableOpacity>
            )}
          />
        )}
      </View>
    </AppShell>
  );
}
