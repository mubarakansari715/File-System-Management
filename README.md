# 📱 File System & Media Management App

A comprehensive React Native application demonstrating advanced file system operations, media downloading, and gallery integration across iOS and Android platforms.

## 🎯 Project Overview

This project showcases the implementation of:

- **File System Operations**: Download, store, and manage files locally
- **Media Management**: Download images and videos with progress tracking
- **Gallery Integration**: Save media files to device gallery with proper permissions
- **Cross-Platform Compatibility**: Handle platform-specific differences between iOS and Android
- **Video Playback**: Integrated video player with native controls
- **Progress Tracking**: Real-time download progress monitoring

## 🛠️ Technologies & Libraries Used

### **Core Framework**

- **React Native 0.79.5**: Cross-platform mobile development framework
- **React 19.0.0**: JavaScript library for building user interfaces
- **Expo SDK ~53.0.20**: Development platform and toolchain for React Native

### **File System & Storage**

- **expo-file-system ^18.1.11**: Access and manipulate files on the device
  - `FileSystem.downloadDirectory`: Platform-specific download directory
  - `FileSystem.documentDirectory`: App's private document directory
  - `FileSystem.createDownloadResumable()`: Resumable downloads with progress
  - `FileSystem.getInfoAsync()`: Get file information and metadata
  - `FileSystem.copyAsync()`: Copy files between locations

### **Media Management**

- **expo-media-library ^17.1.7**: Access and save media to device gallery
  - `MediaLibrary.requestPermissionsAsync()`: Request media access permissions
  - `MediaLibrary.createAssetAsync()`: Save media files to gallery
  - `MediaLibrary.createAlbumAsync()`: Create custom albums
  - `MediaLibrary.addAssetsToAlbumAsync()`: Add files to albums

### **Video & Audio**

- **expo-av ^15.1.7**: Audio and video playback capabilities
  - `Video` component: Native video player with controls
  - Video format validation and playback status monitoring
- **expo-video ^2.2.2**: Additional video handling utilities
- **expo-audio ^0.4.8**: Audio playback and recording features

### **UI & Navigation**

- **react-native-safe-area-context 5.4.0**: Handle safe areas on different devices
- **expo-status-bar ~2.2.3**: Status bar management
- **React Native Core Components**: View, Text, Button, Image, ScrollView, ActivityIndicator

## 📁 Project Structure

```
File-System-Management/
├── App.js                          # Main application component with navigation
├── FileSystemScreen.js             # Image download and gallery management
├── VideoDownloadScreen.js          # Video download, playback, and gallery
├── PlatformVideoHandler.js         # Platform-specific video handling logic
├── package.json                    # Dependencies and scripts
├── app.json                        # Expo configuration
├── PLATFORM_SETUP.md              # Platform-specific setup guide
└── assets/                        # App icons and splash screens
```

## 🚀 Key Features Explained

### **1. Multi-Screen Navigation**

```javascript
// App.js - State-based navigation
const [currentScreen, setCurrentScreen] = useState("menu");
```

- **Concept**: Uses React state to manage screen transitions
- **Implementation**: Conditional rendering based on current screen state
- **Benefits**: Simple navigation without external libraries

### **2. File Download with Progress Tracking**

```javascript
// FileSystemScreen.js - Download with progress
const downloadResumable = FileSystem.createDownloadResumable(
  imageUrl,
  localImagePath,
  {},
  (downloadProgress) => {
    const progress =
      downloadProgress.totalBytesWritten /
      downloadProgress.totalBytesExpectedToWrite;
    setDownloadProgress(progress);
  }
);
```

- **Concept**: Resumable downloads that can be paused/resumed
- **Progress Callback**: Real-time progress updates
- **Error Handling**: Comprehensive error management

### **3. Platform-Specific File Handling**

```javascript
// PlatformVideoHandler.js - Platform detection
static getVideoDirectory() {
  if (Platform.OS === "android") {
    return FileSystem.downloadDirectory || FileSystem.documentDirectory;
  } else {
    return FileSystem.documentDirectory;
  }
}
```

- **Concept**: Different storage strategies for iOS vs Android
- **Android**: Uses external storage for better gallery access
- **iOS**: Uses app's private document directory

### **4. Permission Management**

```javascript
// Request media library permissions
const { status } = await MediaLibrary.requestPermissionsAsync();
if (status !== "granted") {
  Alert.alert("Permission Denied", "Permission required to save media");
  return;
}
```

- **Concept**: Runtime permission requests
- **Platform Differences**: iOS shows permission descriptions, Android shows system dialogs
- **User Experience**: Clear feedback when permissions are denied

### **5. Gallery Integration**

```javascript
// Save to gallery with album creation
const asset = await MediaLibrary.createAssetAsync(localVideoUri);
const album = await MediaLibrary.getAlbumAsync("Downloaded Videos");
if (album === null) {
  await MediaLibrary.createAlbumAsync("Downloaded Videos", asset, false);
} else {
  await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
}
```

- **Concept**: Save media files to device gallery
- **Album Organization**: Create custom albums for better organization
- **Platform Compatibility**: Works on both iOS Photos app and Android Gallery

### **6. Video Playback Integration**

```javascript
// Video component with native controls
<Video
  source={{ uri: localVideoUri }}
  style={styles.video}
  useNativeControls
  resizeMode="contain"
  isLooping
  onPlaybackStatusUpdate={(status) => setIsPlaying(status.isPlaying)}
/>
```

- **Concept**: Native video player integration
- **Features**: Native controls, looping, status monitoring
- **Cross-Platform**: Consistent experience across platforms

## 🔧 Technical Concepts Deep Dive

### **File System Operations**

#### **Directory Management**

- **`FileSystem.documentDirectory`**: App's private storage (persistent)
- **`FileSystem.cacheDirectory`**: Temporary storage (may be cleared)
- **`FileSystem.downloadDirectory`**: Platform-specific download location

#### **File Operations**

```javascript
// Check if file exists
const fileInfo = await FileSystem.getInfoAsync(filePath);

// Copy files
await FileSystem.copyAsync({
  from: sourcePath,
  to: destinationPath,
});

// Download with progress
const downloadResumable = FileSystem.createDownloadResumable(
  url,
  path,
  options,
  progressCallback
);
```

### **Media Library Integration**

#### **Permission Flow**

1. **Request Permission**: `MediaLibrary.requestPermissionsAsync()`
2. **Check Status**: Handle "granted", "denied", or "undetermined"
3. **User Feedback**: Clear messaging about permission requirements

#### **Asset Management**

```javascript
// Create asset in gallery
const asset = await MediaLibrary.createAssetAsync(fileUri);

// Album operations
const album = await MediaLibrary.getAlbumAsync(albumName);
await MediaLibrary.createAlbumAsync(albumName, asset, false);
await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
```

### **Platform-Specific Handling**

#### **Android Considerations**

- **External Storage**: Better gallery access using download directory
- **File Permissions**: Runtime permissions for storage access
- **Format Support**: Wide range of video formats supported
- **File Copying**: May need to copy files to accessible location

#### **iOS Considerations**

- **Photos App**: Integration with native Photos app
- **Privacy**: Strict permission requirements
- **Format Limitations**: Limited video format support
- **Sandboxing**: App sandbox restrictions

### **Error Handling Patterns**

#### **Graceful Degradation**

```javascript
try {
  // Primary operation
  const result = await primaryOperation();
} catch (error) {
  // Fallback operation
  const fallbackResult = await fallbackOperation();
} catch (finalError) {
  // User feedback
  Alert.alert("Error", finalError.message);
}
```

#### **Platform-Specific Error Messages**

```javascript
static getErrorMessage(error) {
  const errorMessage = error.message || error.toString();

  if (errorMessage.includes("Could not create asset")) {
    return Platform.OS === "android"
      ? "Video format not supported on Android. Try MP4 format."
      : "Video format not supported on iOS. Try MP4 or MOV format.";
  }
  // ... more specific error handling
}
```

## 📱 Platform Compatibility

### **Supported Video Formats**

| Format | Android | iOS | Notes              |
| ------ | ------- | --- | ------------------ |
| MP4    | ✅      | ✅  | Best compatibility |
| MOV    | ✅      | ✅  | Good for iOS       |
| AVI    | ✅      | ❌  | Android only       |
| MKV    | ✅      | ❌  | Android only       |
| WMV    | ✅      | ❌  | Android only       |
| FLV    | ✅      | ❌  | Android only       |
| WEBM   | ✅      | ❌  | Android only       |
| 3GP    | ✅      | ❌  | Android only       |
| M4V    | ✅      | ✅  | iOS optimized      |

### **Storage Locations**

| Platform | Primary Location   | Fallback Location  | Gallery Access |
| -------- | ------------------ | ------------------ | -------------- |
| Android  | Download Directory | Document Directory | ✅ Direct      |
| iOS      | Document Directory | Document Directory | ✅ Via Photos  |

## 🚀 Getting Started

### **Prerequisites**

- Node.js (v16 or higher)
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator (for iOS development)
- Android Studio (for Android development)

### **Installation**

```bash
# Clone the repository
git clone <repository-url>
cd File-System-Management

# Install dependencies
npm install

# Start the development server
npm start
```

### **Running on Devices**

```bash
# For Android
npm run android

# For iOS
npm run ios

# For web (limited functionality)
npm run web
```

## 🧪 Testing Features

### **Image Download Testing**

1. Navigate to "Image Download & Gallery"
2. Tap "Download Image"
3. Monitor download progress
4. Verify image displays correctly
5. Test "Save to Gallery" functionality

### **Video Download Testing**

1. Navigate to "Video Download & Playback"
2. Select a video to download
3. Monitor download progress
4. Test video playback with controls
5. Verify "Save to Gallery" works
6. Check video appears in gallery

### **Platform-Specific Testing**

- **Android**: Test on physical device for full gallery access
- **iOS**: Test on simulator and physical device
- **Permissions**: Test permission denial scenarios
- **Formats**: Test different video formats

## 🔍 Debugging & Troubleshooting

### **Common Issues**

#### **Permission Denied**

```bash
# Android: Check permissions
adb shell dumpsys package <package-name> | grep permission

# iOS: Check in Settings > Privacy & Security > Photos
```

#### **File Not Found**

- Verify download completed successfully
- Check file path construction
- Ensure sufficient storage space
- Clear app cache if needed

#### **Gallery Save Failed**

- Verify media library permissions
- Check video format compatibility
- Ensure file exists and is accessible
- Try different file locations

### **Debug Logging**

```javascript
// Enable detailed logging
console.log("File info:", fileInfo);
console.log("Video URI:", videoUri);
console.log("Platform:", Platform.OS);
```

## 📚 Learning Resources

### **React Native Fundamentals**

- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [Expo Documentation](https://docs.expo.dev/)
- [React Hooks Guide](https://react.dev/reference/react)

### **File System & Media**

- [Expo File System](https://docs.expo.dev/versions/latest/sdk/filesystem/)
- [Expo Media Library](https://docs.expo.dev/versions/latest/sdk/media-library/)
- [Expo AV (Audio/Video)](https://docs.expo.dev/versions/latest/sdk/av/)

### **Platform-Specific Development**

- [Android Development](https://developer.android.com/)
- [iOS Development](https://developer.apple.com/ios/)
- [React Native Platform API](https://reactnative.dev/docs/platform-specific-code)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Expo team for the excellent development platform
- React Native community for continuous improvements
- Contributors who helped with platform-specific implementations

---

**Note**: This project serves as a comprehensive learning resource for React Native file system operations, media management, and cross-platform development. Each feature is implemented with detailed error handling and platform-specific considerations to provide a robust user experience.
