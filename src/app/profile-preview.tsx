import { FeedProvider } from "../components/home/FeedContext";
import Profile from "./(tabs)/profile";
import { SymbolView } from "expo-symbols";
import { StyleSheet, Text, View } from "react-native";

const previewTabs = [
  { ios: "house.fill", android: "home", web: "home", label: "Home" },
  { ios: "safari", android: "explore", web: "explore", label: "Explore" },
  { ios: "play.rectangle", android: "video_library", web: "video_library", label: "Reels" },
  { ios: "bubble.left.and.bubble.right.fill", android: "chat", web: "chat", label: "Messages" },
  { ios: "person.crop.circle.fill", android: "person", web: "person", label: "Profile" },
] as const;

export default function ProfilePreview() {
  return <FeedProvider><View style={styles.root}><Profile /><View style={styles.tabs}>{previewTabs.map((item) => <View key={item.label} style={styles.tab}><SymbolView name={{ ios: item.ios, android: item.android, web: item.web }} size={21} tintColor={item.label === "Profile" ? "#0759f5" : "#07143d"} />{item.label === "Messages" ? <View style={styles.badge}><Text style={styles.badgeText}>5</Text></View> : null}<Text style={[styles.label, item.label === "Profile" && styles.active]}>{item.label}</Text></View>)}</View></View></FeedProvider>;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  tabs: { position: "absolute", left: 3, right: 3, bottom: 20, height: 56, borderRadius: 31, borderWidth: 1, borderColor: "#dce7ff", backgroundColor: "white", flexDirection: "row", alignItems: "center", justifyContent: "space-around" },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", gap: 1 },
  label: { color: "#475984", fontSize: 10, lineHeight: 13 },
  active: { color: "#0759f5" },
  badge: { position: "absolute", top: 1, right: 19, minWidth: 15, height: 15, borderRadius: 8, backgroundColor: "#f2253d", alignItems: "center", justifyContent: "center" },
  badgeText: { color: "white", fontSize: 9, fontWeight: "800" },
});
