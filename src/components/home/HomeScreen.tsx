import { useMemo, useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  Platform,
  Share,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type ImageSourcePropType,
  View,
} from "react-native";
import { SymbolView } from "expo-symbols";
import { StatusBar } from "expo-status-bar";
import * as ImagePicker from "expo-image-picker";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFeed } from "./FeedContext";

const NAVY = "#07143d";
const BLUE = "#0759f5";
const MUTED = "#516490";

type SymbolName = {
  ios: "magnifyingglass" | "bell" | "message.fill" | "photo" | "video.fill" | "globe" | "ellipsis" | "hand.thumbsup.fill" | "bubble.left" | "square.and.arrow.up" | "bookmark" | "bookmark.fill" | "house.fill" | "safari" | "play.rectangle" | "person.crop.circle" | "checkmark.seal.fill" | "plus" | "location.fill";
  android: "search" | "notifications" | "chat" | "image" | "videocam" | "public" | "more_horiz" | "thumb_up" | "chat_bubble_outline" | "share" | "bookmark_border" | "home" | "explore" | "video_library" | "person" | "verified" | "add" | "location_on";
  web: "search" | "notifications" | "chat" | "image" | "videocam" | "public" | "more_horiz" | "thumb_up" | "chat_bubble_outline" | "share" | "bookmark_border" | "home" | "explore" | "video_library" | "person" | "verified" | "add" | "location_on";
};

function Icon({
  name,
  size = 23,
  color = NAVY,
}: {
  name: SymbolName;
  size?: number;
  color?: string;
}) {
  return <SymbolView name={name} size={size} tintColor={color} weight="semibold" />;
}

function ActionCircle({
  name,
  badge,
  onPress,
  label,
}: {
  name: SymbolName;
  badge?: string;
  onPress: () => void;
  label: string;
}) {
  return (
    <Pressable style={styles.actionCircle} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      <Icon name={name} size={23} />
      {badge ? (
        <View style={styles.notificationBadge}>
          <Text style={styles.notificationText}>{badge}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const storyData: { name: string; image: number; ring: string; add?: boolean }[] = [
  { name: "Add Story", image: require("../../../assets/images/home/story-male.png"), ring: "#1683ff", add: true },
  { name: "Your Story", image: require("../../../assets/images/home/story-woman.png"), ring: "#d31070" },
  { name: "Friends", image: require("../../../assets/images/home/story-friends.png"), ring: "#164ff2" },
  { name: "Discover", image: require("../../../assets/images/home/story-discover.png"), ring: "#e01970" },
  { name: "Monrovia", image: require("../../../assets/images/home/story-monrovia.png"), ring: "#1654ec" },
];

function Stories({ onSelect, userStoryImage }: { onSelect: (name: string, image: ImageSourcePropType) => void; userStoryImage: string | null }) {
  return (
    <ScrollView
      horizontal
      style={styles.storyScroll}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.stories}
    >
      {storyData.map((story) => (
        <Pressable key={story.name} style={styles.story} onPress={() => onSelect(story.name, story.image)} accessibilityRole="button" accessibilityLabel={`${story.name} story`}>
          <View style={[styles.storyRing, { borderColor: story.ring }]}>
            <Image source={story.name === "Your Story" && userStoryImage ? { uri: userStoryImage } : story.image} style={styles.storyImage} resizeMode="cover" />
          </View>
          {story.add ? (
            <View style={styles.addStory}>
              <Icon name={{ ios: "plus", android: "add", web: "add" }} size={25} color="#fff" />
            </View>
          ) : null}
          <Text style={styles.storyName} numberOfLines={1}>{story.name}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

function Composer({ onCompose, onPickMedia }: { onCompose: () => void; onPickMedia: (type: "images" | "videos") => void }) {
  return (
    <View style={styles.composer}>
      <Image source={require("../../../assets/images/home/composer-avatar.png")} style={styles.composerAvatar} resizeMode="cover" />
      <View style={styles.composerRule} />
      <Pressable style={styles.composerPrompt} onPress={() => onCompose()} accessibilityRole="button">
        <Text style={styles.composerText}>What’s on your mind?</Text>
      </Pressable>
      <Pressable style={styles.composerIcon} onPress={() => onPickMedia("images")} accessibilityRole="button" accessibilityLabel="Choose a photo">
        <Icon name={{ ios: "photo", android: "image", web: "image" }} size={22} color={BLUE} />
      </Pressable>
      <View style={styles.composerSeparator} />
      <Pressable style={styles.composerIcon} onPress={() => onPickMedia("videos")} accessibilityRole="button" accessibilityLabel="Choose a video">
        <Icon name={{ ios: "video.fill", android: "videocam", web: "videocam" }} size={23} color={BLUE} />
      </Pressable>
    </View>
  );
}

function Verified() {
  return (
    <View style={styles.verified}>
      <Icon name={{ ios: "checkmark.seal.fill", android: "verified", web: "verified" }} size={15} color="#fff" />
    </View>
  );
}

function PostHeader({
  avatar,
  name,
  time,
  onMore,
}: {
  avatar: number;
  name: string;
  time: string;
  onMore: () => void;
}) {
  return (
    <View style={styles.postHeader}>
      <Image source={avatar} style={styles.postAvatar} resizeMode="cover" />
      <View style={styles.postIdentity}>
        <View style={styles.nameLine}>
          <Text style={styles.author}>{name}</Text>
          <Verified />
        </View>
        <View style={styles.metaLine}>
          <Text style={styles.postTime}>{time}</Text>
          <Text style={styles.metaDot}>·</Text>
          <Icon name={{ ios: "globe", android: "public", web: "public" }} size={14} color={MUTED} />
        </View>
      </View>
      <Pressable style={styles.moreButton} onPress={onMore} accessibilityRole="button" accessibilityLabel="More post options">
        <Icon name={{ ios: "ellipsis", android: "more_horiz", web: "more_horiz" }} size={23} />
      </Pressable>
    </View>
  );
}

function FeedPost({ onComment, onMore }: { onComment: () => void; onMore: () => void }) {
  const [liked, setLiked] = useState(false);
  const { saved, toggleSaved } = useFeed();
  return (
    <View style={styles.postCard}>
      <PostHeader
        avatar={require("../../../assets/images/home/logo-avatar.png")}
        name="Stangram"
        time="2h ago"
        onMore={onMore}
      />
      <Text style={styles.postCaption}>
        Your Space. Your People. Your Stories. <Text style={styles.heart}>💙</Text>{"\n"}
        Stay connected with Stangram!
      </Text>
      <Text style={styles.hashtags}>#Stangram  #Community  #Connect</Text>
      <Image source={require("../../../assets/images/home/post-city.png")} style={styles.cityPhoto} resizeMode="cover" />
      <View style={styles.reactionSummary}>
        <View style={styles.reactionEmojis}>
          <View style={[styles.reactionCircle, styles.likeReaction]}><Icon name={{ ios: "hand.thumbsup.fill", android: "thumb_up", web: "thumb_up" }} size={13} color="#fff" /></View>
          <View style={[styles.reactionCircle, styles.loveReaction]}><Text style={styles.loveEmoji}>♥</Text></View>
        </View>
        <Text style={styles.reactionCount}>{liked ? "12.6K" : "12.5K"}</Text>
        <View style={styles.reactionSpacer} />
        <Pressable onPress={onComment} accessibilityRole="button"><Text style={styles.engagement}>234 comments</Text></Pressable>
        <Pressable onPress={() => Share.share({ message: "Your Space. Your People. Your Stories! — Stangram" })} accessibilityRole="button"><Text style={styles.engagement}>780 shares</Text></Pressable>
      </View>
      <View style={styles.postActions}>
        <Pressable style={styles.postAction} onPress={() => setLiked(!liked)} accessibilityRole="button">
          <Icon name={{ ios: "hand.thumbsup.fill", android: "thumb_up", web: "thumb_up" }} size={20} color={liked ? BLUE : NAVY} />
          <Text style={[styles.postActionLabel, liked && styles.activeAction]}>Like</Text>
        </Pressable>
        <Pressable style={styles.postAction} onPress={onComment} accessibilityRole="button">
          <Icon name={{ ios: "bubble.left", android: "chat_bubble_outline", web: "chat_bubble_outline" }} size={20} />
          <Text style={styles.postActionLabel}>Comment</Text>
        </Pressable>
        <Pressable style={styles.postAction} onPress={() => Share.share({ message: "Your Space. Your People. Your Stories! — Stangram" })} accessibilityRole="button">
          <Icon name={{ ios: "square.and.arrow.up", android: "share", web: "share" }} size={20} />
          <Text style={styles.postActionLabel}>Share</Text>
        </Pressable>
        <Pressable style={styles.bookmarkAction} onPress={() => toggleSaved("stangram-intro")} accessibilityRole="button" accessibilityLabel={saved.includes("stangram-intro") ? "Remove bookmark" : "Bookmark post"}>
          <Icon name={{ ios: saved.includes("stangram-intro") ? "bookmark.fill" : "bookmark", android: "bookmark_border", web: "bookmark_border" }} size={21} color={saved.includes("stangram-intro") ? BLUE : NAVY} />
        </Pressable>
      </View>
    </View>
  );
}

function GalleryPost({ onComment, onMore }: { onComment: () => void; onMore: () => void }) {
  const [liked, setLiked] = useState(false);
  const { saved, toggleSaved } = useFeed();
  return (
    <View style={styles.galleryCard}>
      <PostHeader
        avatar={require("../../../assets/images/home/story-woman.png")}
        name="QueenBella"
        time="4h ago"
        onMore={onMore}
      />
      <Text style={styles.galleryCaption}>
        Good vibes only! <Text>☀️</Text>{"\n"}
        Grateful for this amazing community. <Text>❤️</Text>
      </Text>
      <View style={styles.galleryImages}>
        <View style={styles.gallerySlot}>
          <Image source={require("../../../assets/images/home/gallery-woman.png")} style={styles.galleryImage} resizeMode="cover" />
        </View>
        <View style={styles.gallerySlot}>
          <Image source={require("../../../assets/images/home/gallery-friends.png")} style={styles.galleryImage} resizeMode="cover" />
        </View>
        <View style={styles.gallerySlot}>
          <Image source={require("../../../assets/images/home/gallery-man.png")} style={styles.galleryImage} resizeMode="cover" />
          <View style={styles.galleryOverlay}><Text style={styles.galleryMore}>+2</Text></View>
        </View>
      </View>
      <View style={styles.postActions}>
        <Pressable style={styles.postAction} onPress={() => setLiked((value) => !value)} accessibilityRole="button">
          <Icon name={{ ios: "hand.thumbsup.fill", android: "thumb_up", web: "thumb_up" }} size={20} color={liked ? BLUE : NAVY} />
          <Text style={[styles.postActionLabel, liked && styles.activeAction]}>{liked ? "Liked" : "Like"}</Text>
        </Pressable>
        <Pressable style={styles.postAction} onPress={onComment} accessibilityRole="button">
          <Icon name={{ ios: "bubble.left", android: "chat_bubble_outline", web: "chat_bubble_outline" }} size={20} />
          <Text style={styles.postActionLabel}>Comment</Text>
        </Pressable>
        <Pressable style={styles.postAction} onPress={() => Share.share({ message: "Good vibes only! — Stangram" })} accessibilityRole="button">
          <Icon name={{ ios: "square.and.arrow.up", android: "share", web: "share" }} size={20} />
          <Text style={styles.postActionLabel}>Share</Text>
        </Pressable>
        <Pressable style={styles.bookmarkAction} onPress={() => toggleSaved("queen-bella")} accessibilityRole="button" accessibilityLabel={saved.includes("queen-bella") ? "Remove bookmark" : "Bookmark post"}>
          <Icon name={{ ios: saved.includes("queen-bella") ? "bookmark.fill" : "bookmark", android: "bookmark_border", web: "bookmark_border" }} size={21} color={saved.includes("queen-bella") ? BLUE : NAVY} />
        </Pressable>
      </View>
    </View>
  );
}

function CreatedPostCard({ post, onComment }: { post: { id: string; caption: string; audience: "Everyone" | "Friends"; mediaUri?: string; mediaKind?: "image" | "video" }; onComment: () => void }) {
  const [liked, setLiked] = useState(false);
  const { saved, toggleSaved } = useFeed();
  return (
    <View style={styles.newPost}>
      <Text style={styles.author}>You · just now · {post.audience}</Text>
      <Text style={styles.newPostText}>{post.caption}</Text>
      {post.mediaUri && post.mediaKind === "image" ? <Image source={{ uri: post.mediaUri }} style={styles.newPostImage} resizeMode="cover" /> : null}
      {post.mediaKind === "video" ? <Text style={styles.mediaTag}>Video attached</Text> : null}
      <View style={styles.postActions}>
        <Pressable style={styles.postAction} onPress={() => setLiked((value) => !value)} accessibilityRole="button"><Icon name={{ ios: "hand.thumbsup.fill", android: "thumb_up", web: "thumb_up" }} size={20} color={liked ? BLUE : NAVY} /><Text style={[styles.postActionLabel, liked && styles.activeAction]}>{liked ? "Liked" : "Like"}</Text></Pressable>
        <Pressable style={styles.postAction} onPress={onComment} accessibilityRole="button"><Icon name={{ ios: "bubble.left", android: "chat_bubble_outline", web: "chat_bubble_outline" }} size={20} /><Text style={styles.postActionLabel}>Comment</Text></Pressable>
        <Pressable style={styles.postAction} onPress={() => Share.share({ message: `${post.caption} — Stangram` })} accessibilityRole="button"><Icon name={{ ios: "square.and.arrow.up", android: "share", web: "share" }} size={20} /><Text style={styles.postActionLabel}>Share</Text></Pressable>
        <Pressable style={styles.bookmarkAction} onPress={() => toggleSaved(post.id)} accessibilityRole="button" accessibilityLabel={saved.includes(post.id) ? "Remove bookmark" : "Bookmark post"}><Icon name={{ ios: saved.includes(post.id) ? "bookmark.fill" : "bookmark", android: "bookmark_border", web: "bookmark_border" }} size={21} color={saved.includes(post.id) ? BLUE : NAVY} /></Pressable>
      </View>
    </View>
  );
}

function ActionSheet({ visible, title, onClose, children }: { visible: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={styles.modalBackdrop} onPress={onClose} accessibilityLabel="Close" />
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{title}</Text>
            <Pressable onPress={onClose} accessibilityRole="button"><Text style={styles.sheetClose}>Done</Text></Pressable>
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
}

export default function HomeScreen() {
  const { posts, addPost } = useFeed();
  const [panel, setPanel] = useState<"search" | "notifications" | "messages" | "compose" | "comments" | "options" | "story" | null>(null);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [media, setMedia] = useState("");
  const [mediaUri, setMediaUri] = useState<string | null>(null);
  const [mediaKind, setMediaKind] = useState<"image" | "video" | null>(null);
  const [commentDraft, setCommentDraft] = useState("");
  const [comments, setComments] = useState(["Welcome to the community! 💙", "Beautiful view."]);
  const [messageDraft, setMessageDraft] = useState("");
  const [messages, setMessages] = useState(["Hi! Welcome to Stangram."]);
  const [selectedStory, setSelectedStory] = useState<{ name: string; image: ImageSourcePropType } | null>(null);
  const [userStoryImage, setUserStoryImage] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [selectedPostId, setSelectedPostId] = useState("stangram-intro");
  const { saved, toggleSaved } = useFeed();
  const [unread, setUnread] = useState(true);
  const searchResults = useMemo(() => ["Stangram", "QueenBella", "Friends", "Monrovia", "Community"].filter((item) => item.toLowerCase().includes(search.toLowerCase())), [search]);
  const openComposer = () => { setMedia(""); setMediaUri(null); setMediaKind(null); setDraft(""); setPanel("compose"); };
  const pickMedia = async (type: "images" | "videos") => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) { setNotice("Allow photo library access to attach media."); return; }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: [type], allowsEditing: false, quality: 0.85 });
      if (result.canceled || !result.assets[0]) return;
      const asset = result.assets[0];
      setMediaUri(asset.uri);
      setMediaKind(asset.type === "video" ? "video" : "image");
      setMedia(asset.type === "video" ? "Video attached" : "Photo attached");
      setPanel("compose");
    } catch {
      setNotice("We couldn't open your media library. Please try again.");
    }
  };
  const addStory = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) { setNotice("Allow photo library access to add a story."); return; }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [9, 16], quality: 0.85 });
      if (!result.canceled && result.assets[0]) {
        const image = result.assets[0].uri;
        setUserStoryImage(image);
        setSelectedStory({ name: "Your Story", image: { uri: image } });
        setPanel("story");
      }
    } catch {
      setNotice("We couldn't open your media library. Please try again.");
    }
  };
  const publish = () => {
    if (!draft.trim()) { setNotice("Write something before sharing your post."); return; }
    addPost({ caption: draft.trim(), audience: "Everyone", mediaUri: mediaUri ?? undefined, mediaKind: mediaKind ?? undefined });
    setDraft("");
    setMedia("");
    setPanel(null);
    setNotice("Your post has been shared with the community.");
  };
  return (
    <SafeAreaView
      collapsable={false}
      style={[styles.safe, Platform.OS === "web" && styles.webSafe]}
      edges={["top", "left", "right"]}
    >
      <ScrollView
        style={styles.feedScroll}
        contentContainerStyle={[styles.feedContent, Platform.OS === "web" && styles.webFeedContent]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.brand}>
            <Image source={require("../../../assets/images/stangram-mark.png")} style={styles.brandMark} resizeMode="contain" />
            <Text style={styles.brandName}>Stangram</Text>
          </View>
          <View style={styles.headerActions}>
            <ActionCircle name={{ ios: "magnifyingglass", android: "search", web: "search" }} onPress={() => { setSearch(""); setPanel("search"); }} label="Search" />
            <ActionCircle name={{ ios: "bell", android: "notifications", web: "notifications" }} badge={unread ? "3" : undefined} onPress={() => { setUnread(false); setPanel("notifications"); }} label="Notifications" />
            <ActionCircle name={{ ios: "message.fill", android: "chat", web: "chat" }} onPress={() => setPanel("messages")} label="Messages" />
          </View>
        </View>
        <Stories userStoryImage={userStoryImage} onSelect={(name, image) => { if (name === "Add Story") { void addStory(); return; } setSelectedStory({ name, image }); setPanel("story"); }} />
        <Composer onCompose={openComposer} onPickMedia={pickMedia} />
        {posts.map((post) => <CreatedPostCard key={post.id} post={post} onComment={() => setPanel("comments")} />)}
        <FeedPost onComment={() => setPanel("comments")} onMore={() => { setSelectedPostId("stangram-intro"); setPanel("options"); }} />
        <GalleryPost onComment={() => setPanel("comments")} onMore={() => { setSelectedPostId("queen-bella"); setPanel("options"); }} />
        {notice ? <Pressable style={styles.toast} onPress={() => setNotice("")}><Text style={styles.toastText}>{notice}</Text></Pressable> : null}
      </ScrollView>
      <View pointerEvents="none" style={styles.topGlow} />
      <StatusBar style="dark" />
      <ActionSheet visible={panel === "search"} title="Search Stangram" onClose={() => setPanel(null)}>
        <TextInput value={search} onChangeText={setSearch} placeholder="Search people and places" placeholderTextColor="#7785ad" style={styles.sheetInput} />
        {searchResults.map((item) => <Pressable key={item} style={styles.listRow} onPress={() => { setSearch(item); setNotice(`Showing results for ${item}`); }}><Text style={styles.listTitle}>{item}</Text><Text style={styles.listMeta}>People, posts and places</Text></Pressable>)}
        {!searchResults.length ? <Text style={styles.emptyText}>No results found.</Text> : null}
      </ActionSheet>
      <ActionSheet visible={panel === "notifications"} title="Notifications" onClose={() => setPanel(null)}>
        {["QueenBella liked your post.", "Friends posted a new story.", "Your post is reaching more people."].map((item, index) => <View key={item} style={styles.listRow}><View style={[styles.unreadDot, !unread && styles.readDot]} /><View><Text style={styles.listTitle}>{item}</Text><Text style={styles.listMeta}>{index + 1}h ago</Text></View></View>)}
      </ActionSheet>
      <ActionSheet visible={panel === "messages"} title="Messages" onClose={() => setPanel(null)}>
        {messages.map((item, index) => <View key={`${item}-${index}`} style={[styles.messageBubble, index > 0 && styles.ownMessage]}><Text style={styles.messageText}>{item}</Text></View>)}
        <View style={styles.inputRow}><TextInput value={messageDraft} onChangeText={setMessageDraft} placeholder="Write a message" style={styles.inlineInput} /><Pressable style={styles.smallButton} onPress={() => { if (messageDraft.trim()) { setMessages((items) => [...items, messageDraft.trim()]); setMessageDraft(""); } }}><Text style={styles.smallButtonText}>Send</Text></Pressable></View>
      </ActionSheet>
      <ActionSheet visible={panel === "compose"} title="Create a post" onClose={() => setPanel(null)}>
        <TextInput value={draft} onChangeText={setDraft} placeholder="What's on your mind?" multiline style={styles.composerInput} textAlignVertical="top" />
        {mediaUri && mediaKind === "image" ? <Image source={{ uri: mediaUri }} style={styles.composePreview} resizeMode="cover" /> : null}
        {media ? <Text style={styles.mediaTag}>{media} · ready to share</Text> : null}
        <Pressable style={styles.primaryButton} onPress={publish}><Text style={styles.primaryButtonText}>Share post</Text></Pressable>
      </ActionSheet>
      <ActionSheet visible={panel === "comments"} title="Comments" onClose={() => setPanel(null)}>
        {comments.map((item, index) => <View key={`${item}-${index}`} style={styles.listRow}><Text style={styles.listTitle}>{index === 0 ? "QueenBella" : "Stangram member"}</Text><Text style={styles.listMeta}>{item}</Text></View>)}
        <View style={styles.inputRow}><TextInput value={commentDraft} onChangeText={setCommentDraft} placeholder="Add a comment" style={styles.inlineInput} /><Pressable style={styles.smallButton} onPress={() => { if (commentDraft.trim()) { setComments((items) => [...items, commentDraft.trim()]); setCommentDraft(""); } }}><Text style={styles.smallButtonText}>Post</Text></Pressable></View>
      </ActionSheet>
      <ActionSheet visible={panel === "options"} title="Post options" onClose={() => setPanel(null)}>
        <Pressable style={styles.listRow} onPress={() => { toggleSaved(selectedPostId); setPanel(null); setNotice(saved.includes(selectedPostId) ? "Post removed from saved items." : "Post saved to your bookmarks."); }}><Text style={styles.listTitle}>{saved.includes(selectedPostId) ? "Remove from saved" : "Save post"}</Text></Pressable>
        <Pressable style={styles.listRow} onPress={() => { setPanel(null); setNotice("Thanks. This post was reported for review."); }}><Text style={styles.listTitle}>Report post</Text></Pressable>
      </ActionSheet>
      <ActionSheet visible={panel === "story"} title={selectedStory?.name ?? "Story"} onClose={() => { setPanel(null); setSelectedStory(null); }}>
        {selectedStory ? <View style={styles.storyPreview}><Image source={selectedStory.image} style={styles.storyPreviewImage} resizeMode="cover" /><Text style={styles.storyPreviewName}>{selectedStory.name}</Text></View> : null}
        <Pressable style={styles.primaryButton} onPress={() => { setPanel(null); setSelectedStory(null); }}><Text style={styles.primaryButtonText}>Continue</Text></Pressable>
      </ActionSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, width: "100%", backgroundColor: "#f7f9ff", overflow: "hidden" },
  webSafe: { paddingTop: 30 },
  webFeedContent: { paddingBottom: 110 },
  topGlow: { position: "absolute", top: -92, right: -36, width: 283, height: 130, borderBottomLeftRadius: 110, borderBottomRightRadius: 100, backgroundColor: "#1261fa", transform: [{ rotate: "10deg" }], zIndex: -1 },
  feedScroll: { flex: 1, width: "100%" },
  feedContent: { width: "100%", alignItems: "stretch", paddingBottom: 20 },
  header: { width: "100%", height: 58, paddingLeft: 22, paddingRight: 9, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brand: { minWidth: 0, flexShrink: 1, flexDirection: "row", alignItems: "center", gap: 5 },
  brandMark: { width: 48, height: 42 },
  brandName: { color: "#092b84", fontSize: 23, lineHeight: 29, fontWeight: "800", letterSpacing: -0.7 },
  headerActions: { flexShrink: 0, flexDirection: "row", alignItems: "center", gap: 6 },
  actionCircle: { position: "relative", width: 40, height: 40, borderRadius: 24, backgroundColor: "rgba(255,255,255,0.94)", alignItems: "center", justifyContent: "center", shadowColor: "#8ba7e9", shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  notificationBadge: { position: "absolute", top: -3, right: -2, width: 18, height: 18, borderRadius: 10, backgroundColor: "#f2253d", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "white" },
  notificationText: { color: "white", fontSize: 11, fontWeight: "700", lineHeight: 14 },
  storyScroll: { width: "100%", flexGrow: 0 },
  stories: { width: "100%", paddingHorizontal: 14, paddingTop: 4, paddingBottom: 8, gap: 6, justifyContent: "space-between" },
  story: { width: 66, alignItems: "center", position: "relative" },
  storyRing: { width: 66, height: 66, borderRadius: 34, borderWidth: 2.5, padding: 2, backgroundColor: "white" },
  storyImage: { width: "100%", height: "100%", borderRadius: 32 },
  addStory: { position: "absolute", top: 43, right: -1, width: 27, height: 27, borderRadius: 15, backgroundColor: BLUE, borderColor: "white", borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  storyName: { color: NAVY, fontSize: 11, fontWeight: "600", marginTop: 5, maxWidth: 70 },
  composer: { marginHorizontal: 10, marginTop: 15, height: 51, borderRadius: 28, backgroundColor: "rgba(255,255,255,0.96)", borderColor: "#e0e9ff", borderWidth: 1, flexDirection: "row", alignItems: "center", paddingHorizontal: 11, shadowColor: "#88a4e5", shadowOpacity: 0.12, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  composerAvatar: { height: 43, width: 43, borderRadius: 23 },
  composerRule: { height: 28, width: 1, backgroundColor: "#c9d5f2", marginLeft: 5, marginRight: 12 },
  composerPrompt: { flex: 1, justifyContent: "center" },
  composerText: { color: "#7785ad", fontSize: 14 },
  composerIcon: { width: 34, height: 42, alignItems: "center", justifyContent: "center" },
  composerSeparator: { width: 1, height: 25, backgroundColor: "#a9bce9", marginHorizontal: 4 },
  postCard: { marginHorizontal: 10, marginTop: 12, paddingTop: 6, paddingHorizontal: 10, paddingBottom: 3, borderRadius: 19, backgroundColor: "rgba(255,255,255,0.98)", borderColor: "#e1eaff", borderWidth: 1, shadowColor: "#9ab1eb", shadowOpacity: 0.12, shadowRadius: 11, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  postHeader: { minHeight: 39, flexDirection: "row", alignItems: "center" },
  postAvatar: { width: 42, height: 42, borderRadius: 23, backgroundColor: "#e8efff" },
  postIdentity: { flex: 1, marginLeft: 9 },
  nameLine: { flexDirection: "row", alignItems: "center", gap: 5 },
  author: { color: NAVY, fontSize: 15, lineHeight: 19, fontWeight: "800", letterSpacing: -0.45 },
  verified: { width: 14, height: 14, borderRadius: 8, backgroundColor: BLUE, alignItems: "center", justifyContent: "center" },
  metaLine: { marginTop: 1, flexDirection: "row", alignItems: "center", gap: 5 },
  postTime: { color: MUTED, fontSize: 12, lineHeight: 15 },
  metaDot: { color: MUTED, fontSize: 14, lineHeight: 15 },
  moreButton: { width: 34, height: 36, alignItems: "center", justifyContent: "center" },
  postCaption: { color: "#0a143c", fontSize: 14, lineHeight: 18, marginTop: 1, letterSpacing: -0.35 },
  heart: { fontSize: 18 },
  hashtags: { color: BLUE, fontSize: 13, lineHeight: 17, marginTop: 2, fontWeight: "500" },
  cityPhoto: { width: "104%", height: 130, borderRadius: 8, marginTop: 4, marginHorizontal: -7 },
  reactionSummary: { minHeight: 28, flexDirection: "row", alignItems: "center", paddingHorizontal: 3 },
  reactionEmojis: { flexDirection: "row", alignItems: "center", marginRight: 6 },
  reactionCircle: { width: 21, height: 21, borderRadius: 12, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: "white" },
  likeReaction: { backgroundColor: "#188cff", zIndex: 1 },
  loveReaction: { backgroundColor: "#f53250", marginLeft: -6 },
  loveEmoji: { color: "white", fontSize: 14, lineHeight: 17, fontWeight: "800" },
  reactionCount: { color: NAVY, fontSize: 12 },
  reactionSpacer: { flex: 1 },
  engagement: { color: "#22396d", fontSize: 11, marginLeft: 7 },
  postActions: { height: 32, borderTopWidth: 1, borderTopColor: "#e7edfa", flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 3 },
  postAction: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  postActionLabel: { color: NAVY, fontSize: 12, fontWeight: "500" },
  activeAction: { color: BLUE },
  bookmarkAction: { width: 28, alignItems: "center" },
  galleryCard: { marginHorizontal: 10, marginTop: 13, paddingTop: 8, paddingHorizontal: 10, paddingBottom: 16, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.98)", borderColor: "#e1eaff", borderWidth: 1, shadowColor: "#9ab1eb", shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  galleryCaption: { color: "#0a143c", fontSize: 14, lineHeight: 19, marginTop: 5, letterSpacing: -0.35 },
  galleryImages: { flexDirection: "row", gap: 4, marginTop: 6 },
  gallerySlot: { flex: 1, minWidth: 0, position: "relative" },
  galleryImage: { width: "100%", height: 148, borderRadius: 8 },
  galleryOverlay: { ...StyleSheet.absoluteFill, borderRadius: 8, backgroundColor: "rgba(4,10,28,0.4)", alignItems: "center", justifyContent: "center" },
  galleryMore: { color: "white", fontSize: 28, fontWeight: "700" },
  modalRoot: { flex: 1, justifyContent: "flex-end" },
  modalBackdrop: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(7,20,61,0.42)" },
  sheet: { maxHeight: "82%", minHeight: 220, backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 18, paddingBottom: 30 },
  sheetHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  sheetTitle: { color: NAVY, fontSize: 20, fontWeight: "800" },
  sheetClose: { color: BLUE, fontSize: 15, fontWeight: "700" },
  sheetInput: { height: 48, backgroundColor: "#f3f6ff", borderRadius: 14, paddingHorizontal: 14, color: NAVY, marginBottom: 8 },
  composerInput: { minHeight: 150, backgroundColor: "#f7f9ff", borderRadius: 16, padding: 14, fontSize: 16, color: NAVY },
  listRow: { flexDirection: "row", alignItems: "center", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: "#edf1fb", gap: 10 },
  listTitle: { color: NAVY, fontSize: 15, fontWeight: "700" },
  listMeta: { color: MUTED, fontSize: 13, marginTop: 3 },
  unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: BLUE },
  readDot: { backgroundColor: "#d7deed" },
  emptyText: { padding: 16, color: MUTED, textAlign: "center" },
  inputRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 15 },
  inlineInput: { flex: 1, height: 44, borderRadius: 22, backgroundColor: "#f3f6ff", paddingHorizontal: 14, color: NAVY },
  smallButton: { backgroundColor: BLUE, borderRadius: 18, paddingVertical: 10, paddingHorizontal: 15 },
  smallButtonText: { color: "#fff", fontWeight: "700" },
  messageBubble: { alignSelf: "flex-start", backgroundColor: "#edf2ff", borderRadius: 16, padding: 12, marginBottom: 8, maxWidth: "85%" },
  ownMessage: { alignSelf: "flex-end", backgroundColor: "#dce8ff" },
  messageText: { color: NAVY },
  primaryButton: { backgroundColor: BLUE, borderRadius: 24, minHeight: 48, alignItems: "center", justifyContent: "center", marginTop: 14 },
  primaryButtonText: { color: "white", fontWeight: "800", fontSize: 16 },
  storyPreview: { alignItems: "center", paddingVertical: 10 },
  storyPreviewImage: { width: 160, height: 200, borderRadius: 20 },
  storyPreviewName: { color: NAVY, fontSize: 17, fontWeight: "700", marginTop: 10 },
  newPost: { backgroundColor: "white", borderColor: "#e1eaff", borderWidth: 1, marginHorizontal: 10, marginTop: 12, borderRadius: 18, padding: 15 },
  newPostText: { color: NAVY, fontSize: 16, marginTop: 8 },
  newPostImage: { width: "100%", height: 200, borderRadius: 12, marginTop: 10 },
  composePreview: { width: "100%", height: 200, borderRadius: 12, marginTop: 10 },
  mediaTag: { color: BLUE, backgroundColor: "#eef3ff", padding: 10, borderRadius: 10, marginTop: 10 },
  toast: { position: "absolute", top: 10, left: 24, right: 24, backgroundColor: NAVY, borderRadius: 12, padding: 12 },
  toastText: { color: "white", textAlign: "center", fontWeight: "600" },
});
