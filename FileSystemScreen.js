import {
  Alert,
  Button,
  Platform,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  Image,
} from "react-native";
import React, { useState } from "react";
import * as FileSystem from "expo-file-system";
import * as MediaLibrary from "expo-media-library";

export default function FileSystemScreen() {
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [localImageUri, setLocalImageUri] = useState(null);
  const [savingToGallery, setSavingToGallery] = useState(false);

  const imageUrl = "https://picsum.photos/500"; // Example image URL

  // Try to use download directory if available (development build), otherwise use document directory
  const localImagePath = FileSystem.downloadDirectory
    ? FileSystem.downloadDirectory + "sample-image.jpg"
    : FileSystem.documentDirectory + "sample-image.jpg";

  const downloadImage = async () => {
    try {
      // Check already save image or not
      const fileInfo = await FileSystem.getInfoAsync(localImagePath);
      if (fileInfo.exists) {
        Alert.alert("Image already downloaded", "Opening local copy...");
        setLocalImageUri(localImagePath);
        return;
      }

      // save image in local
      const downloadResumable = FileSystem.createDownloadResumable(
        imageUrl,
        localImagePath,
        {},
        (downloadProgress) => {
          const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
          setDownloadProgress(progress);
        }
      );

      const { uri } = await downloadResumable.downloadAsync();
      setLocalImageUri(uri);

      Alert.alert("Image Download complete", "Image saved successfully!");
    } catch (error) {
      Alert.alert(
        "Image Download Failed",
        "Error downloading image: " + error.message
      );
    }
  };

  // Save image to gallery
  const saveToGallery = async () => {
    if (!localImageUri) {
      Alert.alert("No Image", "Please download an image first");
      return;
    }

    try {
      setSavingToGallery(true);

      // Request permission to access media library
      const { status } = await MediaLibrary.requestPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Permission to access media library is required to save images"
        );
        return;
      }

      // Save the image to gallery
      const asset = await MediaLibrary.createAssetAsync(localImageUri);

      // Create an album and add the asset to it (optional)
      const album = await MediaLibrary.getAlbumAsync("Downloaded Images");
      if (album === null) {
        await MediaLibrary.createAlbumAsync("Downloaded Images", asset, false);
      } else {
        await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
      }

      Alert.alert("Success", "Image saved to gallery successfully!");
    } catch (error) {
      Alert.alert("Error", "Failed to save image to gallery: " + error.message);
    } finally {
      setSavingToGallery(false);
    }
  };

  // Progress callback
  const downloadCallback = (downloadProgress) => {
    const progress =
      downloadProgress.totalBytesWritten /
      downloadProgress.totalBytesExpectedToWrite;

    setDownloadProgress(progress);
  };

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
      }}
    >
      <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>
        Image Download and Display
      </Text>

      {downloadProgress > 0 && downloadProgress < 1 && (
        <Text>Downloading: {(downloadProgress * 100).toFixed(0)}%</Text>
      )}

      {/* Image Download Section */}
      <View style={{ alignItems: "center" }}>
        <Text style={{ fontSize: 16, fontWeight: "bold", marginBottom: 10 }}>
          Image Download
        </Text>
        {localImageUri ? (
          <>
            <Text style={{ marginVertical: 5 }}>Image saved at:</Text>
            <Text numberOfLines={1} style={{ width: 250, marginBottom: 10 }}>
              {localImageUri}
            </Text>
            <Image
              source={{ uri: localImageUri }}
              style={{ width: 200, height: 200, marginBottom: 10 }}
              resizeMode="cover"
            />
            <View style={{ flexDirection: "row", gap: 10, marginBottom: 10 }}>
              <Button
                title="Check Image Info"
                onPress={async () => {
                  try {
                    const fileInfo = await FileSystem.getInfoAsync(
                      localImagePath
                    );
                    Alert.alert(
                      "Image Info",
                      `Exists: ${fileInfo.exists}\nSize: ${fileInfo.size} bytes\nURI: ${fileInfo.uri}`
                    );
                  } catch (error) {
                    Alert.alert("Error", "Could not check image info");
                  }
                }}
              />
              <Button
                title={savingToGallery ? "Saving..." : "Save to Gallery"}
                onPress={saveToGallery}
                disabled={savingToGallery}
              />
            </View>
          </>
        ) : (
          <Button title="Download Image" onPress={downloadImage} />
        )}
      </View>

      {(downloadProgress > 0 && downloadProgress < 1) || savingToGallery ? (
        <ActivityIndicator
          size="large"
          color="blue"
          style={{ marginTop: 10 }}
        />
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({});
