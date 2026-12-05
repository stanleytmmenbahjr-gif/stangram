import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFeed } from "../../components/home/FeedContext";
import * as ImagePicker from "expo-image-picker";

const BLUE = "#0759f5";
const NAVY = "#07143d";

export default function Create() {
  const { addPost } = useFeed();
  const [caption, setCaption] = useState("");
  const [audience, setAudience] = useState<"Everyone" | "Friends">("Everyone");
  const [shared, setShared] = useState(false);
  const [media, setMedia] = useState<{ uri: string; kind: "image" | "video" } | null>(null);
  const [error, setError] = useState("");
  const chooseMedia = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) { setError("Allow photo library access to attach media."); return; }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images", "videos"], allowsEditing: false, quality: 0.85 });
      if (!result.canceled && result.assets[0]) {
        setMedia({ uri: result.assets[0].uri, kind: result.assets[0].type === "video" ? "video" : "image" });
        setError("");
      }
    } catch {
      setError("We couldn't open your media library. Please try again.");
    }
  };
  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Create a post</Text>
        <Text style={styles.subtitle}>Share a moment with your Stangram community.</Text>
        <Text style={styles.label}>Your caption</Text>
        <TextInput
          value={caption}
          onChangeText={(value) => { setCaption(value); setShared(false); }}
          placeholder="What's on your mind?"
          placeholderTextColor="#8492b4"
          multiline
          maxLength={500}
          textAlignVertical="top"
          style={styles.input}
        />
        <Text style={styles.count}>{caption.length}/500</Text>
        <Pressable style={styles.attachButton} onPress={() => void chooseMedia()}><Text style={styles.attachText}>{media ? "Change photo or video" : "Add photo or video"}</Text></Pressable>
        {media?.kind === "image" ? <Image source={{ uri: media.uri }} style={styles.preview} resizeMode="cover" /> : null}
        {media?.kind === "video" ? <Text style={styles.mediaTag}>Video ready to share</Text> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Text style={styles.label}>Who can see this?</Text>
        <View style={styles.audienceRow}>
          {(["Everyone", "Friends"] as const).map((item) => (
            <Pressable key={item} onPress={() => setAudience(item)} style={[styles.audience, audience === item && styles.audienceActive]}>
              <Text style={[styles.audienceText, audience === item && styles.audienceTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
        {shared ? <Text style={styles.success}>Your post has been added to the Home feed.</Text> : null}
        <Pressable style={[styles.button, !caption.trim() && styles.buttonDisabled]} onPress={() => { if (caption.trim()) { addPost({ caption: caption.trim(), audience, mediaUri: media?.uri, mediaKind: media?.kind }); setShared(true); setCaption(""); setMedia(null); } }} accessibilityRole="button">
          <Text style={styles.buttonText}>Share post</Text>
        </Pressable>
        {shared ? <Pressable onPress={() => router.replace("/home")} style={styles.homeLink}><Text style={styles.homeLinkText}>Back to Home</Text></Pressable> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f7f9ff" },
  content: { padding: 24, paddingTop: 35 },
  title: { color: NAVY, fontSize: 28, fontWeight: "800" },
  subtitle: { color: "#516490", fontSize: 15, lineHeight: 22, marginTop: 8, marginBottom: 28 },
  label: { color: NAVY, fontWeight: "700", fontSize: 15, marginBottom: 10 },
  input: { minHeight: 180, borderRadius: 18, backgroundColor: "white", borderColor: "#dfe8fb", borderWidth: 1, padding: 15, color: NAVY, fontSize: 16 },
  count: { alignSelf: "flex-end", color: "#7583a4", fontSize: 12, marginTop: 6, marginBottom: 25 },
  attachButton: { alignSelf: "flex-start", borderRadius: 20, borderWidth: 1, borderColor: "#cbd8f3", backgroundColor: "white", paddingVertical: 10, paddingHorizontal: 16, marginTop: -10, marginBottom: 22 },
  attachText: { color: BLUE, fontWeight: "700" },
  preview: { width: "100%", height: 190, borderRadius: 16, marginTop: -10, marginBottom: 20 },
  mediaTag: { color: BLUE, backgroundColor: "#e9f0ff", padding: 12, borderRadius: 12, marginTop: -8, marginBottom: 20 },
  error: { color: "#c92b40", marginTop: -10, marginBottom: 15 },
  audienceRow: { flexDirection: "row", gap: 10 },
  audience: { borderWidth: 1, borderColor: "#cbd8f3", borderRadius: 22, paddingHorizontal: 18, paddingVertical: 10, backgroundColor: "white" },
  audienceActive: { backgroundColor: "#e9f0ff", borderColor: BLUE },
  audienceText: { color: NAVY, fontWeight: "600" },
  audienceTextActive: { color: BLUE },
  button: { marginTop: 30, minHeight: 52, borderRadius: 28, backgroundColor: BLUE, alignItems: "center", justifyContent: "center" },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: "white", fontSize: 16, fontWeight: "800" },
  success: { color: "#168047", fontWeight: "700", marginTop: 20 },
  homeLink: { alignSelf: "center", padding: 15 },
  homeLinkText: { color: BLUE, fontWeight: "700" },
});
