# Platform Setup Guide for File System & Media Management App

## 📱 Android Setup

### **1. Permissions (Already configured in app.json)**

```json
"android": {
  "permissions": [
    "WRITE_EXTERNAL_STORAGE",
    "READ_EXTERNAL_STORAGE",
    "MEDIA_LIBRARY",
    "android.permission.READ_EXTERNAL_STORAGE",
    "android.permission.WRITE_EXTERNAL_STORAGE",
    "android.permission.ACCESS_MEDIA_LOCATION"
  ]
}
```

### **2. Android-Specific Features**

- ✅ **External Storage Access**: Uses download directory for better gallery access
- ✅ **Multiple Format Support**: MP4, MOV, AVI, MKV, WMV, FLV, WEBM, 3GP
- ✅ **File Copying**: Automatically copies files to accessible location
- ✅ **Album Creation**: Creates "Downloaded Videos" album in gallery

### **3. Android Testing Steps**

1. **Install on Android device/emulator**
2. **Grant permissions** when prompted
3. **Download a video** (MP4 recommended)
4. **Check video info** to verify format support
5. **Save to gallery** - should work with proper permissions

### **4. Android Troubleshooting**

- **Permission Denied**: Go to Settings > Apps > Your App > Permissions
- **File Not Found**: Ensure video download completed successfully
- **Format Not Supported**: Try MP4 format for best compatibility

---

## 🍎 iOS Setup

### **1. Permissions (Already configured in app.json)**

```json
"ios": {
  "infoPlist": {
    "NSPhotoLibraryUsageDescription": "This app needs access to save files to your photo library.",
    "NSPhotoLibraryAddUsageDescription": "This app needs access to save files to your photo library."
  }
}
```

### **2. iOS-Specific Features**

- ✅ **Photos App Integration**: Saves directly to Photos app
- ✅ **Restricted Format Support**: MP4, MOV, M4V (most compatible)
- ✅ **Album Organization**: Creates "Downloaded Videos" album
- ✅ **Privacy Compliance**: Follows iOS privacy guidelines

### **3. iOS Testing Steps**

1. **Install on iOS device/simulator**
2. **Grant photo library access** when prompted
3. **Download a video** (MP4 or MOV recommended)
4. **Check video info** to verify iOS compatibility
5. **Save to Photos** - should appear in Photos app

### **4. iOS Troubleshooting**

- **Permission Denied**: Go to Settings > Privacy & Security > Photos
- **Format Not Supported**: Use MP4 or MOV format only
- **Photos Not Appearing**: Check Photos app > Albums > "Downloaded Videos"

---

## 🔧 Platform Differences

### **Video Format Support**

| Format | Android | iOS |
| ------ | ------- | --- |
| MP4    | ✅      | ✅  |
| MOV    | ✅      | ✅  |
| AVI    | ✅      | ❌  |
| MKV    | ✅      | ❌  |
| WMV    | ✅      | ❌  |
| FLV    | ✅      | ❌  |
| WEBM   | ✅      | ❌  |
| 3GP    | ✅      | ❌  |
| M4V    | ✅      | ✅  |

### **Storage Locations**

| Platform | Primary Location   | Fallback Location  |
| -------- | ------------------ | ------------------ |
| Android  | Download Directory | Document Directory |
| iOS      | Document Directory | Document Directory |

### **Permission Handling**

| Platform | Permission Type      | User Experience         |
| -------- | -------------------- | ----------------------- |
| Android  | Runtime + Manifest   | Prompt at runtime       |
| iOS      | Info.plist + Runtime | Prompt with description |

---

## 🚀 Testing Checklist

### **Before Testing**

- [ ] App installed on target platform
- [ ] Permissions granted
- [ ] Internet connection available
- [ ] Sufficient storage space

### **Android Testing**

- [ ] Download video completes successfully
- [ ] Video plays in app
- [ ] Video info shows correct format
- [ ] Save to gallery works
- [ ] Video appears in gallery/Photos app
- [ ] Video appears in "Downloaded Videos" album

### **iOS Testing**

- [ ] Download video completes successfully
- [ ] Video plays in app
- [ ] Video info shows iOS compatibility
- [ ] Save to Photos works
- [ ] Video appears in Photos app
- [ ] Video appears in "Downloaded Videos" album

---

## 🐛 Common Issues & Solutions

### **"Could not create asset" Error**

**Android:**

- Check storage permissions in Settings
- Ensure video format is supported
- Try downloading MP4 format
- Check if file exists and is accessible

**iOS:**

- Check Photos permission in Settings
- Use MP4 or MOV format only
- Ensure video file is not corrupted
- Check Photos app privacy settings

### **Permission Issues**

**Android:**

```bash
# Check permissions in terminal
adb shell dumpsys package com.mubarakbacancy.FileSystemAndMediaManagementApp | grep permission
```

**iOS:**

- Go to Settings > Privacy & Security > Photos
- Ensure app has "Add Photos Only" or "Full Access"

### **File Not Found Errors**

**Both Platforms:**

- Re-download the video
- Check internet connection
- Verify sufficient storage space
- Clear app cache if needed

---

## 📋 Development Commands

### **Build for Android**

```bash
# Development build
expo run:android

# Production build
eas build --platform android
```

### **Build for iOS**

```bash
# Development build
expo run:ios

# Production build
eas build --platform ios
```

### **Test on Both Platforms**

```bash
# Start development server
expo start

# Scan QR code with Expo Go app
# Or press 'a' for Android, 'i' for iOS
```

---

## ✅ Success Indicators

### **Android Success**

- Video downloads without errors
- Video plays smoothly in app
- Video saves to gallery successfully
- Video appears in "Downloaded Videos" album
- No permission errors in logs

### **iOS Success**

- Video downloads without errors
- Video plays smoothly in app
- Video saves to Photos successfully
- Video appears in "Downloaded Videos" album
- No permission errors in logs

---

## 🔄 Updates & Maintenance

### **Regular Testing**

- Test on latest Android version
- Test on latest iOS version
- Test with different video formats
- Test with various file sizes
- Test permission scenarios

### **Platform Updates**

- Monitor Expo SDK updates
- Update expo-media-library when needed
- Test with new Android/iOS versions
- Update permission handling if required
