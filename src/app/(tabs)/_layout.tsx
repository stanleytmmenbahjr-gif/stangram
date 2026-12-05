import AppTabs from "../../components/home/AppTabs";
import { FeedProvider } from "../../components/home/FeedContext";
import { useAuth } from "@clerk/expo";
import { Redirect } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";

export default function TabsLayout() {
  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return <View style={styles.loading}><ActivityIndicator color="#0759f5" /></View>;
  if (!isSignedIn) return <Redirect href="/" />;
  return <FeedProvider><AppTabs /></FeedProvider>;
}

const styles = StyleSheet.create({ loading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f7f9ff" } });
