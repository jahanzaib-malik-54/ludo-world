import { Button, SafeAreaView, StyleSheet, Text, View } from "react-native";

export default function LobbyScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Lobby</Text>
        <Text style={styles.body}>Room creation and matchmaking flow will appear here.</Text>
        <Button title="Create Room" onPress={() => {}} />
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
