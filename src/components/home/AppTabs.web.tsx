import { usePathname, type Href } from "expo-router";
import { TabList, TabSlot, Tabs, TabTrigger } from "expo-router/ui";
import { SymbolView } from "expo-symbols";
import { Platform, StyleSheet, Text, View } from "react-native";

const BLUE = "#0759f5";
const NAVY = "#07143d";

function TabButton({
  href,
  name,
  label,
  symbol,
  material,
  active,
  create = false,
}: {
  href: "/home" | "/explore" | "/create" | "/reels" | "/profile";
  name: string;
  label: string;
  symbol: "house" | "safari" | "plus" | "play.rectangle" | "person.crop.circle";
  material: "home" | "explore" | "add" | "video_library" | "person";
  active: boolean;
  create?: boolean;
}) {
  return (
    <TabTrigger name={name} href={href as Href} style={[styles.tabItem, create && styles.createItem]}>
      <View style={[styles.iconWrap, active && !create && styles.activeIconWrap, create && styles.createIconWrap]}>
        <SymbolView
          name={{ ios: symbol, android: material, web: material }}
          size={create ? 29 : 23}
          tintColor={create || active ? "#fff" : NAVY}
          weight="semibold"
        />
      </View>
      {!create ? <Text style={[styles.tabLabel, active && styles.activeLabel]}>{label}</Text> : null}
      {active && !create ? <View style={styles.underline} /> : null}
    </TabTrigger>
  );
}

export default function AppTabs() {
  const pathname = usePathname();
  const current = pathname.split("/").filter(Boolean).at(-1) ?? "home";
  const active = (name: string) => current === name;

  return (
    <Tabs style={styles.tabs}>
      <TabSlot style={styles.slot} />
      <TabList style={[styles.tabBar, Platform.OS === "web" && styles.webTabBar]}>
        <TabButton href="/home" name="home" label="Home" symbol="house" material="home" active={active("home")} />
        <TabButton href="/explore" name="explore" label="Explore" symbol="safari" material="explore" active={active("explore")} />
        <TabButton href="/create" name="create" label="Create" symbol="plus" material="add" active={active("create")} create />
        <TabButton href="/reels" name="reels" label="Reels" symbol="play.rectangle" material="video_library" active={active("reels")} />
        <TabButton href="/profile" name="profile" label="Profile" symbol="person.crop.circle" material="person" active={active("profile")} />
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabs: { flex: 1, backgroundColor: "#f7f9ff" },
  slot: { flex: 1 },
  tabBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-around", backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: "#e5ecfc", minHeight: 62, paddingBottom: 8, paddingTop: 3 },
  webTabBar: { position: "absolute", left: 3, right: 3, bottom: 20, height: 56, minHeight: 56, borderRadius: 31, borderWidth: 1, borderColor: "#dce7ff", paddingBottom: 0, paddingTop: 0, shadowColor: "#6e8fda", shadowOpacity: 0.2, shadowRadius: 13, shadowOffset: { width: 0, height: -2 }, elevation: 8 },
  tabItem: { width: "19%", height: 53, alignItems: "center", justifyContent: "center", position: "relative", flexDirection: "column", gap: 0 },
  iconWrap: { width: 46, height: 30, alignItems: "center", justifyContent: "center", borderRadius: 17 },
  activeIconWrap: { backgroundColor: "#e6edff" },
  tabLabel: { color: "#475984", fontSize: 10, lineHeight: 13 },
  activeLabel: { color: BLUE },
  underline: { position: "absolute", bottom: 1, left: 7, right: 7, height: 2, borderRadius: 2, backgroundColor: BLUE },
  createItem: { width: "19%", marginTop: -14 },
  createIconWrap: { width: 47, height: 47, borderRadius: 24, backgroundColor: BLUE, shadowColor: BLUE, shadowOpacity: 0.28, shadowRadius: 9, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
});
