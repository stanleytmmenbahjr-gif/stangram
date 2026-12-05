import { useMemo, useState } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const NAVY = "#07143d";
const posts = [
  { name: "Monrovia at dusk", image: require("../../../assets/images/home/post-city.png"), tag: "Liberia" },
  { name: "Community", image: require("../../../assets/images/home/gallery-friends.png"), tag: "Friends" },
  { name: "Good vibes", image: require("../../../assets/images/home/gallery-woman.png"), tag: "People" },
  { name: "Weekend moments", image: require("../../../assets/images/home/gallery-man.png"), tag: "People" },
  { name: "Discover", image: require("../../../assets/images/home/story-discover.png"), tag: "Places" },
  { name: "Your people", image: require("../../../assets/images/home/story-friends.png"), tag: "Friends" },
];

export default function Explore() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<(typeof posts)[number] | null>(null);
  const filtered = useMemo(() => posts.filter((post) => `${post.name} ${post.tag}`.toLowerCase().includes(query.toLowerCase())), [query]);
  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Explore</Text>
        <Text style={styles.subtitle}>Find people, places, and moments from your community.</Text>
        <TextInput value={query} onChangeText={setQuery} placeholder="Search Stangram" placeholderTextColor="#8492b4" style={styles.search} />
        <View style={styles.grid}>
          {filtered.map((post) => (
            <Pressable key={post.name} style={styles.tile} onPress={() => setSelected(post)} accessibilityRole="button" accessibilityLabel={`View ${post.name}`}>
              <Image source={post.image} style={styles.image} resizeMode="cover" />
              <View style={styles.caption}><Text style={styles.postName} numberOfLines={1}>{post.name}</Text><Text style={styles.tag}>{post.tag}</Text></View>
            </Pressable>
          ))}
        </View>
        {!filtered.length ? <Text style={styles.empty}>No matches. Try another search.</Text> : null}
      </ScrollView>
      <Modal visible={Boolean(selected)} transparent animationType="fade" onRequestClose={() => setSelected(null)}>
        <Pressable style={styles.modal} onPress={() => setSelected(null)}>
          {selected ? <View style={styles.detail}>
            <Image source={selected.image} style={styles.detailImage} resizeMode="cover" />
            <Text style={styles.detailTitle}>{selected.name}</Text>
            <Text style={styles.detailMeta}>Trending in {selected.tag}</Text>
            <Pressable onPress={() => setSelected(null)} style={styles.close}><Text style={styles.closeText}>Close</Text></Pressable>
          </View> : null}
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f7f9ff" },
  content: { padding: 18, paddingTop: 25, paddingBottom: 30 },
  title: { color: NAVY, fontSize: 28, fontWeight: "800" },
  subtitle: { color: "#516490", fontSize: 14, lineHeight: 21, marginTop: 6, marginBottom: 18 },
  search: { height: 48, borderRadius: 24, backgroundColor: "white", paddingHorizontal: 16, borderColor: "#dfe8fb", borderWidth: 1, color: NAVY, marginBottom: 14 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tile: { width: "48%", borderRadius: 16, overflow: "hidden", backgroundColor: "white", borderColor: "#e2eafb", borderWidth: 1 },
  image: { width: "100%", height: 145 },
  caption: { padding: 10 },
  postName: { color: NAVY, fontWeight: "700" },
  tag: { color: "#64759c", fontSize: 12, marginTop: 3 },
  empty: { color: "#516490", textAlign: "center", padding: 28 },
  modal: { flex: 1, backgroundColor: "rgba(7,20,61,0.55)", alignItems: "center", justifyContent: "center", padding: 24 },
  detail: { width: "100%", backgroundColor: "white", borderRadius: 22, padding: 14 },
  detailImage: { width: "100%", height: 260, borderRadius: 15 },
  detailTitle: { color: NAVY, fontSize: 20, fontWeight: "800", marginTop: 14 },
  detailMeta: { color: "#64759c", marginTop: 5 },
  close: { alignSelf: "flex-end", padding: 12 },
  closeText: { color: "#0759f5", fontWeight: "700" },
});
