import {
  Alert,
  Button,
  Platform,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import React, { useState } from "react";
import * as FileSystem from "expo-file-system";
import * as MediaLibrary from "expo-media-library";
import { Video } from "expo-av";
import { PlatformVideoHandler } from "./PlatformVideoHandler";

export default function VideoDownloadScreen() {
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [localVideoUri, setLocalVideoUri] = useState(null);
  const [savingToGallery, setSavingToGallery] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Sample video URLs (you can replace with your own)
  const videoUrls = [
    {
      name: "Sample_Video_1",
      url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      size: "~10MB",
    },
    {
      name: "Sample_Video_2",
      url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
      size: "~15MB",
    },
    {
      name: "Sample_Video_3",
      url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
      size: "~5MB",
    },
  ];

  // Use platform-specific video path
  const getVideoPath = (fileName) => {
    return PlatformVideoHandler.getVideoPath(fileName);
  };

  const downloadVideo = async (videoUrl, videoName) => {
    try {
      // Clean the filename to remove spaces and special characters
      const cleanFileName = videoName
        .replace(/\s+/g, "_")
        .replace(/[^a-zA-Z0-9_-]/g, "");
      const localVideoPath = getVideoPath(cleanFileName);

      // Check if video already exists
      const fileInfo = await FileSystem.getInfoAsync(localVideoPath);
      if (fileInfo.exists) {
        Alert.alert("Video already downloaded", "Opening local copy...");
        setLocalVideoUri(localVideoPath);
        return;
      }

      // Download video with progress tracking
      const downloadResumable = FileSystem.createDownloadResumable(
        videoUrl,
        localVideoPath,
        {},
        (downloadProgress) => {
          const progress =
            downloadProgress.totalBytesWritten /
            downloadProgress.totalBytesExpectedToWrite;
          setDownloadProgress(progress);
        }
      );

      const { uri } = await downloadResumable.downloadAsync();
      setLocalVideoUri(uri);
      setDownloadProgress(0);

      Alert.alert("Video Download Complete", "Video saved successfully!");
    } catch (error) {
      setDownloadProgress(0);
      Alert.alert(
        "Video Download Failed",
        "Error downloading video: " + error.message
      );
    }
  };

  // Save video to gallery using platform handler
  const saveToGallery = async () => {
    if (!localVideoUri) {
      Alert.alert("No Video", "Please download a video first");
      return;
    }

    try {
      setSavingToGallery(true);

      // Extract and clean the filename from the URI
      const fileName = localVideoUri.split("/").pop().replace(".mp4", "");
      const cleanFileName = fileName
        .replace(/\s+/g, "_")
        .replace(/[^a-zA-Z0-9_-]/g, "");
      const result = await PlatformVideoHandler.saveVideoToGallery(
        localVideoUri,
        cleanFileName
      );

      Alert.alert("Success", "Video saved to gallery successfully!");
    } catch (error) {
      const errorMessage = PlatformVideoHandler.getErrorMessage(error);
      Alert.alert("Error", errorMessage);
    } finally {
      setSavingToGallery(false);
    }
  };

  // Check video file info using platform handler
  const checkVideoInfo = async () => {
    if (!localVideoUri) {
      Alert.alert("No Video", "Please download a video first");
      return;
    }

    try {
      const videoInfo = await PlatformVideoHandler.getVideoInfo(localVideoUri);

      let infoText = `Platform: ${Platform.OS.toUpperCase()}\nExists: ${
        videoInfo.exists
      }\nSize: ${videoInfo.size}\nFile: ${videoInfo.fileName}\nFormat: ${
        videoInfo.format
      }`;

      if (videoInfo.platformSupport) {
        infoText += "\nGallery Support: ✅ Supported on this platform";
      } else {
        infoText +=
          "\nGallery Support: ⚠️ May not be supported on this platform";
      }

      infoText += `\nURI: ${videoInfo.uri}`;

      Alert.alert("Video Info", infoText);
    } catch (error) {
      Alert.alert("Error", "Could not check video info: " + error.message);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Video Download and Playback</Text>

      {/* Download Progress */}
      {downloadProgress > 0 && downloadProgress < 1 && (
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>
            Downloading: {(downloadProgress * 100).toFixed(0)}%
          </Text>
          <ActivityIndicator size="large" color="blue" />
        </View>
      )}

      {/* Video Download Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Download Videos</Text>
        {videoUrls.map((video, index) => (
          <View key={index} style={styles.videoItem}>
            <Text style={styles.videoName}>{video.name}</Text>
            <Text style={styles.videoSize}>Size: {video.size}</Text>
            <Button
              title="Download Video"
              onPress={() => downloadVideo(video.url, video.name)}
              disabled={downloadProgress > 0}
            />
          </View>
        ))}
      </View>

      {/* Video Playback Section */}
      {localVideoUri && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Video Playback</Text>
          <Text style={styles.videoPath} numberOfLines={2}>
            {localVideoUri}
          </Text>

          <Video
            source={{ uri: localVideoUri }}
            style={styles.video}
            useNativeControls
            resizeMode="contain"
            isLooping
            onPlaybackStatusUpdate={(status) => setIsPlaying(status.isPlaying)}
          />

          <View style={styles.buttonContainer}>
            <Button title="Check Video Info" onPress={checkVideoInfo} />
            <Button
              title={savingToGallery ? "Saving..." : "Save to Gallery"}
              onPress={saveToGallery}
              disabled={savingToGallery}
            />
          </View>

          <View style={styles.buttonContainer}>
            <Button
              title="Validate Video File"
              onPress={async () => {
                try {
                  const validation =
                    await PlatformVideoHandler.validateVideoFile(localVideoUri);
                  Alert.alert(
                    "Video Validation",
                    `✅ Video is valid!\nFormat: ${validation.extension.toUpperCase()}\nSize: ${(
                      validation.size /
                      (1024 * 1024)
                    ).toFixed(2)} MB\nFile: ${validation.fileName}`
                  );
                } catch (error) {
                  Alert.alert("Validation Failed", error.message);
                }
              }}
            />
            <Button
              title="Test Gallery Compatibility"
              onPress={async () => {
                try {
                  const { status } =
                    await MediaLibrary.requestPermissionsAsync();
                  if (status === "granted") {
                    Alert.alert(
                      "Success",
                      "Gallery access granted and ready for saving videos!"
                    );
                  } else {
                    Alert.alert(
                      "Permission Required",
                      "Please grant media library access to save videos."
                    );
                  }
                } catch (error) {
                  Alert.alert(
                    "Error",
                    "Could not check gallery compatibility: " + error.message
                  );
                }
              }}
            />
          </View>
        </View>
      )}

      {/* Loading Indicator */}
      {savingToGallery && (
        <ActivityIndicator size="large" color="blue" style={styles.loader} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#333",
  },
  section: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#333",
  },
  videoItem: {
    marginBottom: 15,
    padding: 10,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
  },
  videoName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 5,
  },
  videoSize: {
    fontSize: 14,
    color: "#666",
    marginBottom: 10,
  },
  videoPath: {
    fontSize: 12,
    color: "#666",
    marginBottom: 10,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
  },
  video: {
    width: "100%",
    height: 200,
    marginBottom: 15,
    borderRadius: 8,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    gap: 10,
  },
  progressContainer: {
    alignItems: "center",
    marginBottom: 15,
  },
  progressText: {
    fontSize: 16,
    marginBottom: 10,
    color: "#007AFF",
  },
  loader: {
    marginTop: 20,
  },
});
