import React, { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, Alert } from "react-native";
import AppShell from "../components/AppShell";
import { theme } from "../theme";
import { getMe, getMyProfile } from "../lib/api";
import PageHeaderProfile from "../components/pageHeaderProfile"

export default function PersonalInfo() {
  const [loading, setLoading] = useState(true);
  const [me, setMe] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    (async () => {
      try {
        const [u, p] = await Promise.all([getMe(), getMyProfile()]);
        setMe(u);
        setProfile(p);
      } catch (e: any) {
        Alert.alert("Error", e?.response?.data?.detail || e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <AppShell>
        <ActivityIndicator style={{ marginTop: 40 }} />
      </AppShell>
    );
  }

  const Field = ({ label, value }: { label: string; value?: string }) => (
    <View style={{ marginBottom: 10 }}>
      <Text style={{ color: "rgba(0,0,0,0.6)" }}>{label}</Text>
      <Text style={{ fontFamily: "Manrope_700Bold", fontSize: 16 }}>{value || "—"}</Text>
    </View>
  );

  return (
    <AppShell>
    <PageHeaderProfile title="Personal Information" />
      <View style={{ flex: 1, padding: 16 }}>
        <Field label="First name" value={me?.first_name} />
        <Field label="Last name" value={me?.last_name} />
        <Field label="Username" value={me?.username} />
        <Field label="Email" value={me?.email} />
        <Field label="Phone number" value={profile?.phone} />
      </View>
    </AppShell>
  );
}