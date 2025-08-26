import * as FileSystem from "expo-file-system";
import * as MediaLibrary from "expo-media-library";
import { Platform, Alert } from "react-native";

export class PlatformVideoHandler {
  // Get the appropriate directory for video storage
  static getVideoDirectory() {
    if (Platform.OS === "android") {
      // Use external storage on Android for better gallery access
      return FileSystem.downloadDirectory || FileSystem.documentDirectory;
    } else {
      // Use document directory on iOS
      return FileSystem.documentDirectory;
    }
  }

  // Get video path with proper extension
  static getVideoPath(fileName) {
    const directory = this.getVideoDirectory();
    return directory + fileName + ".mp4";
  }

  // Save video to gallery with platform-specific handling
  static async saveVideoToGallery(videoUri, fileName) {
    try {
      // Verify file exists
      const fileInfo = await FileSystem.getInfoAsync(videoUri);
      if (!fileInfo.exists) {
        throw new Error("Video file not found");
      }

      console.log("File info:", fileInfo);
      console.log("Video URI:", videoUri);
      console.log("Platform:", Platform.OS);

      // Request permissions
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        throw new Error("Permission denied");
      }

      let finalVideoUri = videoUri;

      // Platform-specific file handling
      if (Platform.OS === "android") {
        // For Android, ensure file is in accessible location
        finalVideoUri = await this.prepareVideoForAndroid(videoUri, fileName);
        console.log("Android final URI:", finalVideoUri);
      } else {
        // For iOS, use the original path
        finalVideoUri = videoUri;
      }

      // Validate video file before saving
      const validation = await this.validateVideoFile(videoUri);
      console.log("Video validation result:", validation);

      // Create asset in gallery
      console.log("Attempting to create asset with URI:", finalVideoUri);

      let asset;
      try {
        asset = await MediaLibrary.createAssetAsync(finalVideoUri);
        console.log("Asset created successfully:", asset);
      } catch (assetError) {
        console.log("Failed to create asset with final URI:", assetError);

        // Try with original URI as fallback
        if (finalVideoUri !== videoUri) {
          console.log("Trying with original URI as fallback:", videoUri);
          try {
            asset = await MediaLibrary.createAssetAsync(videoUri);
            console.log("Asset created successfully with original URI:", asset);
          } catch (originalError) {
            console.log("Failed with original URI too:", originalError);

            // Try one more approach - copy to a completely clean filename
            try {
              const timestamp = Date.now();
              const cleanPath =
                FileSystem.documentDirectory + `video_${timestamp}.mp4`;
              console.log("Trying with clean path:", cleanPath);

              await FileSystem.copyAsync({
                from: videoUri,
                to: cleanPath,
              });

              asset = await MediaLibrary.createAssetAsync(cleanPath);
              console.log("Asset created successfully with clean path:", asset);
            } catch (cleanError) {
              console.log("All attempts failed:", cleanError);
              throw assetError; // Throw the original error
            }
          }
        } else {
          throw assetError;
        }
      }

      // Create or add to album
      const albumName = "Downloaded Videos";
      const album = await MediaLibrary.getAlbumAsync(albumName);

      if (album === null) {
        await MediaLibrary.createAlbumAsync(albumName, asset, false);
      } else {
        await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
      }

      return { success: true, asset };
    } catch (error) {
      console.log("Platform video save error:", error);
      throw error;
    }
  }

  // Prepare video for Android gallery
  static async prepareVideoForAndroid(videoUri, fileName) {
    try {
      // Clean the filename to ensure no spaces or special characters
      const cleanFileName = fileName
        .replace(/\s+/g, "_")
        .replace(/[^a-zA-Z0-9_-]/g, "");

      // Try multiple locations for better Android compatibility
      const locations = [
        FileSystem.documentDirectory + cleanFileName + ".mp4",
        FileSystem.cacheDirectory + cleanFileName + ".mp4",
        FileSystem.downloadDirectory + cleanFileName + ".mp4",
      ];

      for (const location of locations) {
        try {
          console.log("Trying to copy to:", location);
          await FileSystem.copyAsync({
            from: videoUri,
            to: location,
          });
          console.log("Successfully copied to:", location);
          return location;
        } catch (copyError) {
          console.log("Failed to copy to:", location, copyError.message);
          continue;
        }
      }

      console.log("All copy attempts failed, using original URI");
      return videoUri;
    } catch (error) {
      console.log("Android video preparation failed, using original:", error);
      return videoUri;
    }
  }

  // Get platform-specific error messages
  static getErrorMessage(error) {
    const errorMessage = error.message || error.toString();

    if (errorMessage.includes("Could not create asset")) {
      return Platform.OS === "android"
        ? "Video format not supported on Android. Try MP4 format."
        : "Video format not supported on iOS. Try MP4 or MOV format.";
    }

    if (errorMessage.includes("permission")) {
      return "Permission denied. Please grant media access in device settings.";
    }

    if (errorMessage.includes("not found")) {
      return "Video file not found. Please download again.";
    }

    if (errorMessage.includes("storage")) {
      return "Storage access denied. Check device storage permissions.";
    }

    return "Failed to save video to gallery. Please try again.";
  }

  // Check if video format is supported on current platform
  static isVideoFormatSupported(fileExtension) {
    const extension = fileExtension?.toLowerCase();

    if (!extension) {
      console.log("No file extension found");
      return false;
    }

    if (Platform.OS === "android") {
      // Android supports more formats
      const androidFormats = [
        "mp4",
        "mov",
        "avi",
        "mkv",
        "wmv",
        "flv",
        "webm",
        "3gp",
      ];
      const isSupported = androidFormats.includes(extension);
      console.log(
        `Android format check: ${extension} - ${
          isSupported ? "Supported" : "Not supported"
        }`
      );
      return isSupported;
    } else {
      // iOS has more restrictive format support
      const iosFormats = ["mp4", "mov", "m4v"];
      const isSupported = iosFormats.includes(extension);
      console.log(
        `iOS format check: ${extension} - ${
          isSupported ? "Supported" : "Not supported"
        }`
      );
      return isSupported;
    }
  }

  // Get platform-specific video info
  static async getVideoInfo(videoUri) {
    try {
      const fileInfo = await FileSystem.getInfoAsync(videoUri);
      const fileName = videoUri.split("/").pop();
      const fileExtension = fileName.split(".").pop()?.toLowerCase();
      const sizeInMB = (fileInfo.size / (1024 * 1024)).toFixed(2);

      return {
        exists: fileInfo.exists,
        size: sizeInMB + " MB",
        fileName: fileName,
        format: fileExtension?.toUpperCase() || "Unknown",
        platformSupport: this.isVideoFormatSupported(fileExtension),
        uri: fileInfo.uri,
        fileSize: fileInfo.size,
        extension: fileExtension,
      };
    } catch (error) {
      throw new Error("Could not get video info: " + error.message);
    }
  }

  // Validate video file before saving
  static async validateVideoFile(videoUri) {
    try {
      const fileInfo = await FileSystem.getInfoAsync(videoUri);

      if (!fileInfo.exists) {
        throw new Error("Video file does not exist");
      }

      if (fileInfo.size === 0) {
        throw new Error("Video file is empty");
      }

      const fileName = videoUri.split("/").pop();
      const fileExtension = fileName.split(".").pop()?.toLowerCase();

      if (!fileExtension) {
        throw new Error("No file extension found");
      }

      if (!this.isVideoFormatSupported(fileExtension)) {
        throw new Error(
          `Video format .${fileExtension} is not supported on ${Platform.OS}`
        );
      }

      return {
        valid: true,
        extension: fileExtension,
        size: fileInfo.size,
        fileName: fileName,
      };
    } catch (error) {
      console.log("Video validation error:", error);
      throw error;
    }
  }
}
