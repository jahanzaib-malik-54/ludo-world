import { Button, SafeAreaView, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";

export default function HomeScreen() {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>LudoVerse Mobile</Text>
        <Text style={styles.body}>Cross-platform Ludo for mobile and web.</Text>
        <Button title="Go to Lobby" onPress={() => navigation.navigate("Lobby" as never)} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0c1220",
  },
  card: {
    backgroundColor: "#121b2d",
    borderRadius: 18,
    padding: 24,
    width: "90%",
  },
  title: {
    color: "#edf2ff",
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 12,
  },
  body: {
    color: "#cbd5e1",
    fontSize: 16,
    marginBottom: 18,
  },
});
