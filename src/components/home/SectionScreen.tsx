import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { SafeAreaView } from "react-native-safe-area-context";

const NAVY = "#07143d";
const BLUE = "#0759f5";

export default function SectionScreen({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <View style={styles.content}>
        <View style={styles.brand}>
          <Image
            source={require("../../../assets/images/stangram-mark.png")}
            style={styles.mark}
            contentFit="contain"
          />
          <Text style={styles.brandName}>Stangram</Text>
        </View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f7f9ff" },
  content: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 28 },
  brand: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 30 },
  mark: { width: 46, height: 40 },
  brandName: { color: "#092b84", fontSize: 23, fontWeight: "800", letterSpacing: -0.7 },
  title: { color: NAVY, fontSize: 27, fontWeight: "800", textAlign: "center" },
  description: { color: BLUE, fontSize: 16, lineHeight: 23, textAlign: "center", marginTop: 10 },
});
