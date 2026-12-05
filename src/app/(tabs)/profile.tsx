import { useMemo, useState } from "react";
import { useClerk, useUser } from "@clerk/expo";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFeed } from "../../components/home/FeedContext";

const NAVY = "#08143b";
const BLUE = "#0759f5";
const DEFAULT_NAME = "Stanley T. M. Menbah, Jr.";
const DEFAULT_BIO = "Full-Stack Developer | Graphics Designer | Tech Enthusiast | Child of God ✝️";
const DEFAULT_LINK = "stanleytmenbahjr.dev";

const highlights = [
  { name: "Tech", image: require("../../../assets/images/home/story-male.png") },
  { name: "Travel", image: require("../../../assets/images/home/story-monrovia.png") },
  { name: "Faith", image: require("../../../assets/images/home/story-woman.png") },
  { name: "Projects", image: require("../../../assets/images/home/post-city.png") },
];

const profilePosts = [
  { id: "coding", image: require("../../../assets/images/profile/profile-coding.png"), caption: "Building something new." },
  { id: "portrait", image: require("../../../assets/images/profile/profile-portrait.png"), caption: "A day with my people." },
  { id: "monrovia", image: require("../../../assets/images/profile/profile-monrovia.png"), caption: "Monrovia, Liberia 🇱🇷" },
  { id: "brand", image: require("../../../assets/images/stangram-mark.png"), caption: "Stangram — your community." },
  { id: "friends", image: require("../../../assets/images/home/gallery-friends.png"), caption: "Count her in Liberia." },
  { id: "camera", image: require("../../../assets/images/home/gallery-man.png"), caption: "Weekend moments." },
  { id: "faith", image: require("../../../assets/images/home/story-woman.png"), caption: "Grateful for today." },
  { id: "discover", image: require("../../../assets/images/home/story-discover.png"), caption: "Good vibes only." },
  { id: "travel", image: require("../../../assets/images/home/story-monrovia.png"), caption: "Explore your home." },
];

type IconName = {
  ios: "gearshape.fill" | "camera.fill" | "person.badge.plus" | "plus" | "link" | "square.grid.2x2.fill" | "play.rectangle" | "person.crop.square" | "xmark" | "bookmark.fill";
  android: "settings" | "photo_camera" | "person_add" | "add" | "link" | "grid_view" | "video_library" | "account_box" | "close" | "bookmark";
  web: "settings" | "photo_camera" | "person_add" | "add" | "link" | "grid_view" | "video_library" | "account_box" | "close" | "bookmark";
};

function Icon({ name, size = 22, color = NAVY }: { name: IconName; size?: number; color?: string }) {
  return <SymbolView name={name} size={size} tintColor={color} weight="semibold" />;
}

export default function Profile() {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const { posts, saved } = useFeed();
  const [displayName, setDisplayName] = useState(DEFAULT_NAME);
  const [bioDraft, setBioDraft] = useState(DEFAULT_BIO);
  const [linkDraft, setLinkDraft] = useState(DEFAULT_LINK);
  const [editingName, setEditingName] = useState(DEFAULT_NAME);
  const [editingBio, setEditingBio] = useState(DEFAULT_BIO);
  const [editingLink, setEditingLink] = useState(DEFAULT_LINK);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [extraHighlight, setExtraHighlight] = useState<string | null>(null);
  const [selectedHighlight, setSelectedHighlight] = useState<{ name: string; image: number | { uri: string } } | null>(null);
  const [selectedPost, setSelectedPost] = useState<(typeof profilePosts)[number] | null>(null);
  const [contentTab, setContentTab] = useState<"posts" | "reels" | "tagged">("posts");
  const [showSaved, setShowSaved] = useState(false);
  const [modal, setModal] = useState<"edit" | "settings" | "highlight" | "post" | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const profileName = user?.fullName || (isLoaded && user?.firstName ? user.firstName : displayName);
  const profileBio = typeof user?.unsafeMetadata?.bio === "string" ? user.unsafeMetadata.bio : bioDraft;
  const profileLink = typeof user?.unsafeMetadata?.website === "string" ? user.unsafeMetadata.website : linkDraft;
  const imageSource = avatarUri ? { uri: avatarUri } : user?.imageUrl ? { uri: user.imageUrl } : require("../../../assets/images/profile/profile-portrait.png");

  const visiblePosts = useMemo(() => {
    if (showSaved) {
      const savedStatic = saved.map((id) => profilePosts.find((post) => post.id === id) ?? profilePosts[0]);
      const savedCreated = posts.filter((post) => saved.includes(post.id)).map((post) => ({ id: post.id, caption: post.caption, image: post.mediaUri ? { uri: post.mediaUri } : profilePosts[0].image }));
      return [...savedCreated, ...savedStatic];
    }
    if (contentTab === "tagged") return [profilePosts[4], profilePosts[7], profilePosts[2]];
    if (contentTab === "reels") return [profilePosts[2], profilePosts[5], profilePosts[8]];
    const created = posts.map((post) => ({ id: post.id, caption: post.caption, image: post.mediaUri ? { uri: post.mediaUri } : profilePosts[0].image }));
    return [...created, ...profilePosts];
  }, [contentTab, posts, saved, showSaved]);

  const chooseImage = async (purpose: "avatar" | "highlight") => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) { setError("Allow photo library access to choose an image."); return; }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: purpose === "avatar" ? [1, 1] : [1, 1], quality: 0.9 });
      if (result.canceled || !result.assets[0]) return;
      if (purpose === "avatar") setAvatarUri(result.assets[0].uri);
      else {
        const uri = result.assets[0].uri;
        setExtraHighlight(uri);
        setSelectedHighlight({ name: "New", image: { uri } });
        setModal("highlight");
      }
      setError("");
    } catch {
      setError("We couldn't open your photo library. Try again.");
    }
  };

  const saveProfile = async () => {
    setError("");
    const names = editingName.trim().split(/\s+/);
    if (!names[0]) { setError("Please enter your name."); return; }
    try {
      if (user) {
        await user.update({ firstName: names[0], lastName: names.slice(1).join(" ") });
        await user.updateMetadata({ unsafeMetadata: { bio: editingBio.trim(), website: editingLink.trim() } });
      }
      setDisplayName(editingName.trim());
      setBioDraft(editingBio.trim());
      setLinkDraft(editingLink.trim());
      setModal(null);
      setNotice("Profile updated.");
    } catch {
      setError("Profile changes couldn't be saved. Check your Clerk profile settings and try again.");
    }
  };

  const editProfile = () => {
    setEditingName(profileName);
    setEditingBio(profileBio);
    setEditingLink(profileLink);
    setError("");
    setModal("edit");
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <StatusBar style="dark" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <LinearGradient colors={["#064cf0", "#1879ff", "#0755ee"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.heroGradient} />
          <View style={styles.waveOne} />
          <View style={styles.waveTwo} />
          <View style={styles.whiteWave} />
          <Pressable style={styles.settingsButton} onPress={() => { setError(""); setModal("settings"); }} accessibilityRole="button" accessibilityLabel="Profile settings">
            <Icon name={{ ios: "gearshape.fill", android: "settings", web: "settings" }} size={22} color={BLUE} />
          </Pressable>
          <View style={styles.avatarWrap}>
            <Image source={imageSource} style={styles.avatar} resizeMode="cover" />
            <Pressable style={styles.avatarCamera} onPress={() => void chooseImage("avatar")} accessibilityRole="button" accessibilityLabel="Change profile photo">
              <Icon name={{ ios: "camera.fill", android: "photo_camera", web: "photo_camera" }} size={17} color="#fff" />
            </Pressable>
          </View>
          <View style={styles.stats}>
            <Stat value={String(125 + posts.length)} label="Posts" />
            <Stat value="12.5K" label="Followers" />
            <Stat value="860" label="Following" />
          </View>
        </View>

        <View style={styles.profileBody}>
        <View style={styles.profileInfo}>
          <View style={styles.nameLine}>
            <Text style={styles.name} numberOfLines={1}>{profileName}</Text>
            <View style={styles.verified}><Text style={styles.verifiedMark}>✓</Text></View>
          </View>
          <Text style={styles.bio}>{profileBio}</Text>
          <Pressable style={styles.website} onPress={() => setNotice(`Website: ${profileLink}`)} accessibilityRole="button">
            <Icon name={{ ios: "link", android: "link", web: "link" }} size={18} color={BLUE} />
            <Text style={styles.websiteText}>{profileLink}</Text>
          </Pressable>
          <View style={styles.profileActions}>
            <Pressable style={styles.editButton} onPress={editProfile} accessibilityRole="button"><Text style={styles.editButtonText}>Edit Profile</Text></Pressable>
            <Pressable style={styles.inviteButton} onPress={() => Share.share({ message: `Connect with ${profileName} on Stangram.` })} accessibilityRole="button" accessibilityLabel="Invite a friend">
              <Icon name={{ ios: "person.badge.plus", android: "person_add", web: "person_add" }} size={21} color={BLUE} />
            </Pressable>
          </View>
          {error && !modal ? <Text style={styles.inlineError}>{error}</Text> : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.highlights}>
          <Pressable style={styles.highlight} onPress={() => void chooseImage("highlight")} accessibilityRole="button" accessibilityLabel="Add highlight">
            <View style={styles.newHighlight}><Icon name={{ ios: "plus", android: "add", web: "add" }} size={28} color={BLUE} /></View>
            <Text style={styles.highlightLabel}>New</Text>
          </Pressable>
          {highlights.map((item) => (
            <Pressable key={item.name} style={styles.highlight} onPress={() => { setSelectedHighlight(item); setModal("highlight"); }} accessibilityRole="button" accessibilityLabel={`${item.name} highlight`}>
              <View style={styles.highlightRing}><Image source={item.image} style={styles.highlightImage} resizeMode="cover" /></View>
              <Text style={styles.highlightLabel}>{item.name}</Text>
            </Pressable>
          ))}
          {extraHighlight ? <Pressable style={styles.highlight} onPress={() => { setSelectedHighlight({ name: "New", image: { uri: extraHighlight } }); setModal("highlight"); }}><View style={styles.highlightRing}><Image source={{ uri: extraHighlight }} style={styles.highlightImage} resizeMode="cover" /></View><Text style={styles.highlightLabel}>New</Text></Pressable> : null}
        </ScrollView>

        <View style={styles.contentTabs}>
          <ContentTab selected={!showSaved && contentTab === "posts"} onPress={() => { setShowSaved(false); setContentTab("posts"); }} name={{ ios: "square.grid.2x2.fill", android: "grid_view", web: "grid_view" }} label="Posts" />
          <ContentTab selected={!showSaved && contentTab === "reels"} onPress={() => { setShowSaved(false); setContentTab("reels"); }} name={{ ios: "play.rectangle", android: "video_library", web: "video_library" }} label="Reels" />
          <ContentTab selected={!showSaved && contentTab === "tagged"} onPress={() => { setShowSaved(false); setContentTab("tagged"); }} name={{ ios: "person.crop.square", android: "account_box", web: "account_box" }} label="Tagged" />
          {showSaved ? <Pressable style={styles.savedHeading} onPress={() => setShowSaved(false)}><Icon name={{ ios: "bookmark.fill", android: "bookmark", web: "bookmark" }} size={18} color={BLUE} /><Text style={styles.savedHeadingText}>Saved</Text></Pressable> : null}
        </View>

        {visiblePosts.length ? (
          <View style={styles.grid}>
            {visiblePosts.map((post) => (
              <Pressable key={post.id} style={[styles.gridTile, post.id === "brand" && styles.brandTile]} onPress={() => { setSelectedPost(post as (typeof profilePosts)[number]); setModal("post"); }} accessibilityRole="button" accessibilityLabel={`Open post: ${post.caption}`}>
                <Image source={post.image} style={[styles.gridImage, post.id === "brand" && styles.brandMark]} resizeMode={post.id === "brand" ? "contain" : "cover"} />
                {post.id === "brand" ? <Text style={styles.brandLabel}>Stangram</Text> : null}
                {contentTab === "reels" && !showSaved ? <View style={styles.reelBadge}><Text style={styles.reelBadgeText}>▶</Text></View> : null}
              </Pressable>
            ))}
          </View>
        ) : <View style={styles.empty}><Text style={styles.emptyTitle}>No saved posts yet</Text><Text style={styles.emptyText}>Bookmark a post and it will appear here.</Text></View>}
        </View>
      </ScrollView>

      {Platform.OS === "web" ? <View pointerEvents="none" style={styles.webStatusBar}><Text style={styles.webStatusTime}>9:41</Text><View style={styles.webStatusIcons}><Text style={styles.signal}>▂▅▇</Text><Text style={styles.wifi}>◔</Text><View style={styles.battery}><View style={styles.batteryLevel} /></View></View></View> : null}

      {notice ? <Pressable style={styles.toast} onPress={() => setNotice("")}><Text style={styles.toastText}>{notice}</Text></Pressable> : null}

      <Modal visible={modal === "edit"} transparent animationType="slide" onRequestClose={() => setModal(null)}>
        <Sheet title="Edit Profile" onClose={() => setModal(null)}>
          <Text style={styles.inputLabel}>Name</Text>
          <TextInput value={editingName} onChangeText={setEditingName} style={styles.input} placeholder="Your name" />
          <Text style={styles.inputLabel}>Bio</Text>
          <TextInput value={editingBio} onChangeText={setEditingBio} style={[styles.input, styles.bioInput]} multiline maxLength={160} />
          <Text style={styles.inputLabel}>Website</Text>
          <TextInput value={editingLink} onChangeText={setEditingLink} style={styles.input} autoCapitalize="none" keyboardType="url" />
          {error ? <Text style={styles.inlineError}>{error}</Text> : null}
          <Pressable style={styles.primaryButton} onPress={() => void saveProfile()}><Text style={styles.primaryButtonText}>Save changes</Text></Pressable>
        </Sheet>
      </Modal>

      <Modal visible={modal === "settings"} transparent animationType="slide" onRequestClose={() => setModal(null)}>
        <Sheet title="Profile settings" onClose={() => setModal(null)}>
          <Pressable style={styles.menuRow} onPress={() => { setModal(null); editProfile(); }}><Text style={styles.menuText}>Edit profile details</Text></Pressable>
          <Pressable style={styles.menuRow} onPress={() => { setShowSaved(true); setModal(null); }}><Text style={styles.menuText}>Saved posts ({saved.length})</Text></Pressable>
          <Pressable style={styles.menuRow} onPress={async () => { try { await signOut(); router.replace("/"); } catch { setError("We couldn't sign you out. Please try again."); setModal(null); } }}><Text style={styles.signOutText}>Sign out</Text></Pressable>
        </Sheet>
      </Modal>

      <Modal visible={modal === "highlight"} transparent animationType="fade" onRequestClose={() => setModal(null)}>
        <Pressable style={styles.centerOverlay} onPress={() => setModal(null)}>
          {selectedHighlight ? <View style={styles.highlightPreview}><Image source={selectedHighlight.image} style={styles.highlightPreviewImage} resizeMode="cover" /><Text style={styles.previewTitle}>{selectedHighlight.name}</Text><Text style={styles.previewHint}>Tap anywhere to close</Text></View> : null}
        </Pressable>
      </Modal>

      <Modal visible={modal === "post"} transparent animationType="fade" onRequestClose={() => setModal(null)}>
        <Pressable style={styles.centerOverlay} onPress={() => setModal(null)}>
          {selectedPost ? <View style={styles.postPreview}><Image source={selectedPost.image} style={styles.postPreviewImage} resizeMode="cover" /><Text style={styles.previewTitle}>{selectedPost.caption}</Text><Text style={styles.previewHint}>Tap anywhere to close</Text></View> : null}
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return <View style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

function ContentTab({ selected, onPress, name, label }: { selected: boolean; onPress: () => void; name: IconName; label: string }) {
  return <Pressable style={styles.contentTab} onPress={onPress} accessibilityRole="button" accessibilityLabel={`${label} tab`}><Icon name={name} size={22} color={selected ? BLUE : "#8292b5"} />{selected ? <View style={styles.tabUnderline} /> : null}</Pressable>;
}

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return <View style={styles.sheetRoot}><Pressable style={styles.sheetBackdrop} onPress={onClose} /><View style={styles.sheet}><View style={styles.sheetHeader}><Text style={styles.sheetTitle}>{title}</Text><Pressable onPress={onClose} accessibilityRole="button"><Icon name={{ ios: "xmark", android: "close", web: "close" }} size={20} color={NAVY} /></Pressable></View>{children}</View></View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0759f5" },
  scroll: { backgroundColor: BLUE },
  content: { paddingTop: Platform.OS === "web" ? 50 : 0, paddingBottom: 14 },
  profileBody: { backgroundColor: "#fbfcff" },
  hero: { height: 171, position: "relative", overflow: "hidden" },
  heroGradient: { position: "absolute", top: -65, left: 0, right: 0, height: 250 },
  waveOne: { position: "absolute", top: -34, left: -85, width: "78%", height: 142, borderRadius: 100, backgroundColor: "rgba(88,157,255,0.25)", transform: [{ rotate: "-8deg" }] },
  waveTwo: { position: "absolute", top: -58, right: -42, width: "60%", height: 164, borderRadius: 110, backgroundColor: "rgba(4,65,225,0.30)", transform: [{ rotate: "-13deg" }] },
  whiteWave: { position: "absolute", top: 87, left: -50, right: -36, height: 115, borderTopLeftRadius: 96, borderTopRightRadius: 80, backgroundColor: "#fbfcff", transform: [{ rotate: "-1.2deg" }] },
  settingsButton: { position: "absolute", top: 13, right: 22, width: 38, height: 38, borderRadius: 22, backgroundColor: "rgba(255,255,255,0.95)", alignItems: "center", justifyContent: "center", shadowColor: "#0644ce", shadowOpacity: 0.16, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
  avatarWrap: { position: "absolute", top: 48, left: 23, width: 114, height: 114, borderRadius: 60, borderWidth: 3, borderColor: "#fff", backgroundColor: "#e7f1ff", padding: 2, shadowColor: "#173770", shadowOpacity: 0.16, shadowRadius: 7, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  avatar: { width: "100%", height: "100%", borderRadius: 58 },
  avatarCamera: { position: "absolute", right: -3, bottom: -1, width: 34, height: 34, borderRadius: 18, borderWidth: 2, borderColor: "#fff", backgroundColor: BLUE, alignItems: "center", justifyContent: "center" },
  stats: { position: "absolute", left: 151, right: 15, top: 107, flexDirection: "row", justifyContent: "space-around", alignItems: "center" },
  stat: { alignItems: "center", minWidth: 58 },
  statValue: { color: "#0a1024", fontSize: 17, fontWeight: "800", lineHeight: 21 },
  statLabel: { color: NAVY, fontSize: 13, fontWeight: "500", marginTop: 2 },
  profileInfo: { paddingLeft: 26, paddingRight: 16, marginTop: 1 },
  nameLine: { flexDirection: "row", alignItems: "center", gap: 6 },
  name: { flexShrink: 1, color: "#060a17", fontSize: 21, lineHeight: 28, fontWeight: "800", letterSpacing: -0.65 },
  verified: { width: 17, height: 17, borderRadius: 9, backgroundColor: BLUE, alignItems: "center", justifyContent: "center" },
  verifiedMark: { color: "#fff", fontSize: 12, fontWeight: "900", lineHeight: 15 },
  bio: { color: "#10172b", fontSize: 16.8, lineHeight: 22, fontWeight: "500", marginTop: 11, letterSpacing: -0.15 },
  website: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 4 },
  websiteText: { color: BLUE, fontSize: 15.5, lineHeight: 21, fontWeight: "700" },
  profileActions: { flexDirection: "row", gap: 8, marginTop: 16, marginRight: 22 },
  editButton: { flex: 1, height: 40, borderRadius: 13, backgroundColor: "#e9effb", alignItems: "center", justifyContent: "center" },
  editButtonText: { color: "#0b1022", fontSize: 15, fontWeight: "800" },
  inviteButton: { width: 38, height: 40, borderRadius: 13, backgroundColor: "#f2f5fc", alignItems: "center", justifyContent: "center" },
  inlineError: { color: "#c92b40", fontSize: 13, marginTop: 10 },
  highlights: { paddingLeft: 26, paddingRight: 14, gap: 8, paddingTop: 17, paddingBottom: 15 },
  highlight: { width: 62, alignItems: "center" },
  newHighlight: { width: 56, height: 56, borderRadius: 30, borderWidth: 2, borderColor: "#dce6fa", backgroundColor: "#fff", alignItems: "center", justifyContent: "center" },
  highlightRing: { width: 56, height: 56, borderRadius: 30, borderWidth: 2, borderColor: "#d7e4fb", padding: 3, backgroundColor: "white" },
  highlightImage: { width: "100%", height: "100%", borderRadius: 29 },
  highlightLabel: { color: NAVY, fontSize: 12.5, fontWeight: "500", marginTop: 5 },
  contentTabs: { height: 45, borderTopWidth: 1, borderBottomWidth: 1, borderColor: "#e8eef9", flexDirection: "row", alignItems: "stretch", justifyContent: "space-around" },
  contentTab: { flex: 1, alignItems: "center", justifyContent: "center", position: "relative" },
  tabUnderline: { position: "absolute", left: 27, right: 27, bottom: 0, height: 2.5, borderRadius: 3, backgroundColor: BLUE },
  savedHeading: { position: "absolute", right: 12, top: 0, bottom: 0, flexDirection: "row", alignItems: "center", gap: 4 },
  savedHeadingText: { color: BLUE, fontSize: 12, fontWeight: "700" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 2, marginHorizontal: 8, paddingTop: 2 },
  gridTile: { width: "32.9%", aspectRatio: 1, backgroundColor: "#e6edfa", position: "relative" },
  gridImage: { width: "100%", height: "100%" },
  brandTile: { backgroundColor: "#094cd2", alignItems: "center", justifyContent: "center" },
  brandMark: { width: "54%", height: "54%", tintColor: "white" },
  brandLabel: { position: "absolute", bottom: 8, color: "white", fontSize: 15, fontWeight: "800" },
  reelBadge: { position: "absolute", right: 8, top: 7, width: 21, height: 21, borderRadius: 11, backgroundColor: "rgba(5,17,48,0.55)", alignItems: "center", justifyContent: "center" },
  reelBadgeText: { color: "white", fontSize: 10, marginLeft: 1 },
  empty: { alignItems: "center", padding: 32 },
  emptyTitle: { color: NAVY, fontSize: 17, fontWeight: "700" },
  emptyText: { color: "#617198", textAlign: "center", marginTop: 6 },
  toast: { position: "absolute", top: 14, left: 22, right: 22, backgroundColor: NAVY, padding: 12, borderRadius: 14 },
  toastText: { color: "white", textAlign: "center", fontWeight: "600" },
  webStatusBar: { position: "absolute", top: 15, left: 39, right: 38, height: 25, zIndex: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  webStatusTime: { color: "#050505", fontSize: 15, fontWeight: "800", letterSpacing: 0.1 },
  webStatusIcons: { flexDirection: "row", alignItems: "center", gap: 6 },
  signal: { color: "#070707", fontSize: 12, fontWeight: "900", letterSpacing: -2 },
  wifi: { color: "#070707", fontSize: 17, fontWeight: "900", lineHeight: 19 },
  battery: { width: 25, height: 12, borderWidth: 1.5, borderColor: "#181818", borderRadius: 4, padding: 1, justifyContent: "center" },
  batteryLevel: { width: "82%", height: "100%", borderRadius: 2, backgroundColor: "#151515" },
  sheetRoot: { flex: 1, justifyContent: "flex-end" },
  sheetBackdrop: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(8,20,59,0.42)" },
  sheet: { maxHeight: "88%", backgroundColor: "white", borderTopLeftRadius: 25, borderTopRightRadius: 25, paddingHorizontal: 20, paddingTop: 18, paddingBottom: 34 },
  sheetHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18 },
  sheetTitle: { color: NAVY, fontSize: 20, fontWeight: "800" },
  inputLabel: { color: NAVY, fontSize: 14, fontWeight: "700", marginBottom: 6, marginTop: 9 },
  input: { height: 46, backgroundColor: "#f5f7fc", borderWidth: 1, borderColor: "#e2e9f7", borderRadius: 12, paddingHorizontal: 12, color: NAVY, fontSize: 15 },
  bioInput: { height: 86, paddingTop: 12, textAlignVertical: "top" },
  primaryButton: { height: 48, borderRadius: 24, backgroundColor: BLUE, alignItems: "center", justifyContent: "center", marginTop: 16 },
  primaryButtonText: { color: "white", fontWeight: "800", fontSize: 15 },
  menuRow: { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: "#edf1f9" },
  menuText: { color: NAVY, fontSize: 16, fontWeight: "600" },
  signOutText: { color: "#d62f49", fontSize: 16, fontWeight: "700" },
  centerOverlay: { flex: 1, backgroundColor: "rgba(5,13,37,0.70)", alignItems: "center", justifyContent: "center", padding: 24 },
  highlightPreview: { alignItems: "center" },
  highlightPreviewImage: { width: 270, height: 430, borderRadius: 22, borderWidth: 3, borderColor: "white" },
  postPreview: { width: "100%", backgroundColor: "white", padding: 12, borderRadius: 20 },
  postPreviewImage: { width: "100%", height: 330, borderRadius: 14 },
  previewTitle: { color: "white", fontSize: 18, fontWeight: "800", marginTop: 12, textAlign: "center" },
  previewHint: { color: "rgba(255,255,255,0.82)", fontSize: 13, marginTop: 6, textAlign: "center" },
});
