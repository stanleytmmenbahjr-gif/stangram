import { useState } from "react";
import { useEvent } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import * as ImagePicker from "expo-image-picker";
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const clips = [
  { creator: "QueenBella", caption: "Good vibes only ☀️", image: require("../../../assets/images/home/gallery-woman.png") },
  { creator: "Stangram", caption: "A little view of Monrovia 💙", image: require("../../../assets/images/home/post-city.png") },
  { creator: "Friends", caption: "Your people, your stories.", image: require("../../../assets/images/home/gallery-friends.png") },
];

export default function Reels() {
  const [likes, setLikes] = useState<number[]>([]);
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [error, setError] = useState("");
  const chooseVideo = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) { setError("Allow photo library access to choose a video."); return; }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["videos"], allowsEditing: false });
      if (!result.canceled && result.assets[0]) { setVideoUri(result.assets[0].uri); setError(""); }
    } catch {
      setError("We couldn't open your media library. Please try again.");
    }
  };
  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Reels</Text>
        <Text style={styles.subtitle}>Short moments from your community.</Text>
        <Pressable style={styles.addReel} onPress={() => void chooseVideo()} accessibilityRole="button"><Text style={styles.addReelText}>{videoUri ? "Choose a different video" : "Add a video from your library"}</Text></Pressable>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {videoUri ? <LocalVideo uri={videoUri} /> : null}
        {clips.map((clip, index) => (
          <ImageBackground key={clip.caption} source={clip.image} style={styles.clip} imageStyle={styles.clipImage}>
            <View style={styles.scrim} />
            <View style={styles.clipInfo}>
              <Text style={styles.creator}>{clip.creator}</Text>
              <Text style={styles.caption}>{clip.caption}</Text>
              <Text style={styles.playState}>Community moment</Text>
            </View>
            <Pressable style={styles.like} onPress={() => setLikes((items) => items.includes(index) ? items.filter((item) => item !== index) : [...items, index])} accessibilityRole="button">
              <Text style={styles.likeIcon}>{likes.includes(index) ? "♥" : "♡"}</Text>
              <Text style={styles.likeLabel}>{likes.includes(index) ? "Liked" : "Like"}</Text>
            </Pressable>
          </ImageBackground>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function LocalVideo({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (videoPlayer) => { videoPlayer.loop = true; });
  const { isPlaying } = useEvent(player, "playingChange", { isPlaying: player.playing });
  return (
    <View style={styles.videoClip}>
      <VideoView player={player} style={styles.video} contentFit="cover" nativeControls={false} />
      <Pressable style={styles.videoToggle} onPress={() => isPlaying ? player.pause() : player.play()} accessibilityRole="button" accessibilityLabel={isPlaying ? "Pause reel" : "Play reel"}>
        <Text style={styles.playIcon}>{isPlaying ? "Ⅱ" : "▶"}</Text>
      </Pressable>
      <Text style={styles.videoCaption}>Your video</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f7f9ff" },
  content: { padding: 16, paddingTop: 24, paddingBottom: 30 },
  title: { color: "#07143d", fontSize: 28, fontWeight: "800" },
  subtitle: { color: "#516490", marginTop: 5, marginBottom: 16 },
  addReel: { alignSelf: "flex-start", paddingHorizontal: 16, paddingVertical: 11, borderRadius: 22, backgroundColor: "#e9f0ff", marginBottom: 15 },
  addReelText: { color: "#0759f5", fontWeight: "700" },
  error: { color: "#c92b40", marginBottom: 12 },
  clip: { height: 350, borderRadius: 20, overflow: "hidden", marginBottom: 14, justifyContent: "center", backgroundColor: "#263858" },
  clipImage: { borderRadius: 20 },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(0,0,0,0.25)" },
  clipInfo: { position: "absolute", left: 16, bottom: 17, right: 65 },
  creator: { color: "white", fontWeight: "800", fontSize: 16 },
  caption: { color: "white", fontSize: 14, marginTop: 5 },
  playState: { color: "rgba(255,255,255,0.82)", fontSize: 12, marginTop: 5 },
  videoClip: { height: 350, borderRadius: 20, overflow: "hidden", marginBottom: 14, justifyContent: "center", backgroundColor: "#10182b" },
  video: { width: "100%", height: "100%" },
  videoToggle: { position: "absolute", alignSelf: "center", width: 62, height: 62, borderRadius: 31, backgroundColor: "rgba(255,255,255,0.92)", alignItems: "center", justifyContent: "center" },
  videoCaption: { position: "absolute", left: 16, bottom: 16, color: "white", fontWeight: "800", fontSize: 16 },
  playIcon: { color: "#0759f5", fontSize: 24, fontWeight: "800" },
  like: { position: "absolute", right: 13, bottom: 20, alignItems: "center" },
  likeIcon: { color: "white", fontSize: 28 },
  likeLabel: { color: "white", fontSize: 11, fontWeight: "700" },
});
