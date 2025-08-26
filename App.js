import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View, Button } from "react-native";
import React, { useState } from "react";
import FileSystemScreen from "./FileSystemScreen";
import VideoDownloadScreen from "./VideoDownloadScreen";
import { SafeAreaView } from "react-native-safe-area-context";

export default function App() {
  const [currentScreen, setCurrentScreen] = useState("menu"); // "menu", "image", "video"

  const renderScreen = () => {
    switch (currentScreen) {
      case "image":
        return <FileSystemScreen />;
      case "video":
        return <VideoDownloadScreen />;
      default:
        return (
          <View style={styles.menuContainer}>
            <Text style={styles.menuTitle}>File System & Media Management</Text>
            <View style={styles.buttonContainer}>
              <Button
                title="Image Download & Gallery"
                onPress={() => setCurrentScreen("image")}
              />
              <Button
                title="Video Download & Playback"
                onPress={() => setCurrentScreen("video")}
              />
            </View>
          </View>
        );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />

      {/* Navigation Header */}
      {currentScreen !== "menu" && (
        <View style={styles.header}>
          <Button
            title="← Back to Menu"
            onPress={() => setCurrentScreen("menu")}
          />
        </View>
      )}

      {renderScreen()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    padding: 20,
    backgroundColor: "#f8f9fa",
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
  },
  menuContainer: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  menuTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 40,
    textAlign: "center",
    color: "#333",
  },
  buttonContainer: {
    width: "100%",
    gap: 20,
  },
});
