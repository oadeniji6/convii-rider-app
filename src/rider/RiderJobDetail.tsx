
import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, Alert } from "react-native";
import AppShell from "../components/AppShell";
import PageHeader from "../components/pageHeader";
import PrimaryButton from "../components/ui/primaryButton";
import OrangeButton from "../components/ui/orangeButton";
import { getRiderJob, riderAction } from "../lib/api";
import { theme } from "../theme";
import { useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import type { RiderJobsStackParamList } from "../../App";

export default function RiderJobDetail() {
  const route = useRoute<RouteProp<RiderJobsStackParamList, "JobDetail">>();
  const { orderId } = route.params;

  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const data = await getRiderJob(orderId);
    setJob(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [orderId]);

  const doAction = async (action: string) => {
    try {
      await riderAction(orderId, action);
      await load();
      Alert.alert("Done", "Status updated.");
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.detail ?? e?.message ?? "Failed");
    }
  };

  return (
    <AppShell>
      <PageHeader title={`Job • Order #${orderId}`} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
        {loading ? (
          <Text>Loading...</Text>
        ) : !job ? (
          <Text>Job not found.</Text>
        ) : (
          <>
            <View style={{ padding: 16, backgroundColor: "white", borderRadius: 16, borderWidth: 1, borderColor: "rgba(0,0,0,0.08)" }}>
              <Text style={{ fontFamily: theme.fonts.bold, fontSize: 16 }}>{job.status_label ?? job.status}</Text>
              <Text style={{ marginTop: 6, color: "rgba(0,0,0,0.7)" }}>
                Location: {job.location_name ?? "-"}{"\n"}
                Facility: {job.facility_name ?? "-"}
              </Text>
              {job.pickup_code ? (
                <Text style={{ marginTop: 10, fontFamily: theme.fonts.extraBold, fontSize: 18 }}>
                  Pickup code: {job.pickup_code}
                </Text>
              ) : null}
              {job.dropoff_code ? (
                <Text style={{ marginTop: 6, fontFamily: theme.fonts.extraBold, fontSize: 18 }}>
                  Drop-off code: {job.dropoff_code}
                </Text>
              ) : null}
            </View>

            <View style={{ height: 14 }} />

            {/* Correct obvious design flaw: actions depend on status */}
            {job.next_actions?.includes("claim") ? (
              <PrimaryButton title="Claim Job" onPress={() => doAction("claim")} />
            ) : null}

            {job.next_actions?.includes("pickup_from_locker") ? (
              <PrimaryButton title="Confirm Pickup (from locker)" onPress={() => doAction("pickup_from_locker")} />
            ) : null}

            {job.next_actions?.includes("drop_at_facility") ? (
              <OrangeButton title="Confirm Drop-off (at facility)" onPress={() => doAction("drop_at_facility")} />
            ) : null}

            {job.next_actions?.includes("pickup_from_facility") ? (
              <PrimaryButton title="Pick Up Cleaned Items (from facility)" onPress={() => doAction("pickup_from_facility")} />
            ) : null}

            {job.next_actions?.includes("drop_to_locker") ? (
              <OrangeButton title="Drop Cleaned Items (to locker)" onPress={() => doAction("drop_to_locker")} />
            ) : null}

            {!job.next_actions || job.next_actions.length === 0 ? (
              <Text style={{ marginTop: 12, color: "rgba(0,0,0,0.65)" }}>
                No actions available for the current status.
              </Text>
            ) : null}
          </>
        )}
      </ScrollView>
    </AppShell>
  );
}
