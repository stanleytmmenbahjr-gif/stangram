import { NativeTabs } from "expo-router/native-tabs";

const BLUE = "#0759f5";
const NAVY = "#07143d";

export default function AppTabs() {
  return (
    <NativeTabs
      backgroundColor="#fbfcff"
      tintColor={BLUE}
      iconColor={{ default: NAVY, selected: BLUE }}
      indicatorColor="#e6edff"
      labelStyle={{ default: { color: "#475984" }, selected: { color: BLUE } }}
      labelVisibilityMode="labeled"
      disableTransparentOnScrollEdge
    >
      <NativeTabs.Trigger name="home" disableTransparentOnScrollEdge>
        <NativeTabs.Trigger.Icon sf={{ default: "house", selected: "house.fill" }} md={{ default: "home", selected: "home_filled" }} />
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="explore" disableTransparentOnScrollEdge>
        <NativeTabs.Trigger.Icon sf="safari" md="explore" />
        <NativeTabs.Trigger.Label>Explore</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="create" prominent disableTransparentOnScrollEdge>
        <NativeTabs.Trigger.Icon sf="plus" md="add" />
        <NativeTabs.Trigger.Label hidden>Create</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="reels" disableTransparentOnScrollEdge>
        <NativeTabs.Trigger.Icon sf="play.rectangle" md="video_library" />
        <NativeTabs.Trigger.Label>Reels</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile" disableTransparentOnScrollEdge>
        <NativeTabs.Trigger.Icon sf="person.crop.circle" md="person" />
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
