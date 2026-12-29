import React from "react";
import {
  View,
  TouchableOpacity,
  Alert,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  Text
} from "react-native";
import { launchCamera, launchImageLibrary } from "react-native-image-picker";
import Icon from "@react-native-vector-icons/ionicons";


export default function DriverLicense({ navigation, route }) {

  const documentConfig = {
  driverLicense: {
    title: "Add Your Driver's License",
    subtitle: "Take a photo of your Driver's License",
    note: "Make sure your Driver's License is not expired...",
    apiKey: "driverLicense"
  },
  insurance: {
    title: "Add Insurance Document",
    subtitle: "Take a photo of your Insurance",
    note: "Make sure your Insurance is valid and visible...",
    apiKey: "insurance"
  },
  vehicleRC: {
    title: "Add Vehicle RC",
    subtitle: "Take a photo of your RC",
    note: "Make sure your RC details are clearly visible...",
    apiKey: "vehicleRC"
  }
};
// const route = useRoute();
  const { type } = route.params;

  const currentDoc = documentConfig[type];

  // 🔐 CAMERA PERMISSION
  const requestCameraPermission = async () => {
    try {
      if (Platform.OS === "android") {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: "Camera Permission",
            message: "App needs access to your camera",
            buttonPositive: "OK",
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      }
      return true;
    } catch (err) {
      console.log("Permission Error:", err);
      return false;
    }
  };

  // 📸 OPEN CAMERA
  const openCamera = async () => {
    const hasPermission = await requestCameraPermission();

    if (!hasPermission) {
      Alert.alert("Permission Denied", "Camera permission is required");
      return;
    }

    try {
      const result = await launchCamera({
        mediaType: "photo",
        quality: 0.5,
        maxWidth: 800,
        maxHeight: 800,
        saveToPhotos: false,
      });

      if (result.didCancel) return;

      if (result.errorCode) {
        Alert.alert("Error", result.errorMessage || "Camera error");
        return;
      }

      const file = result.assets?.[0];
      if (!file || !file.uri) {
        Alert.alert("Error", "No image captured");
        return;
      }

    navigation.navigate("LicensePreview", {
  file: file,   // ✅ send full object
  type,
});

    } catch (error) {
      console.log("Camera Crash:", error);
      Alert.alert("Error", "Something went wrong with camera");
    }
  };

  const showOptions = () => {
  Alert.alert(
    "Upload Document",
    "Choose an option",
    [
      {
        text: "Camera",
        onPress: openCamera,
      },
      {
        text: "Gallery",
        onPress: openGallery,
      },
      {
        text: "Cancel",
        style: "cancel",
      },
    ],
    { cancelable: true }
  );
};
  // 🖼️ OPEN GALLERY
  const openGallery = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: "photo",
        quality: 0.5,
        selectionLimit: 1,
      });

       console.log("Camera Result:", result);

      if (result.didCancel) return;

      if (result.errorCode) {
        Alert.alert("Error", result.errorMessage || "Gallery error");
        return;
      }

      const file = result.assets?.[0];
      if (!file || !file.uri) {
        Alert.alert("Error", "No image selected");
        return;
      }

     navigation.navigate("LicensePreview", {
  file: file,   // ✅ send full object
  type,
});

    } catch (error) {
      console.log("Gallery Crash:", error);
      Alert.alert("Error", "Something went wrong with gallery");
    }
  };

 return (
  <View style={styles.container}>

    {/* Top Header */}
    <View style={styles.topBar}>
      <Text style={styles.topBarText}>{currentDoc.title}</Text>
    </View>

    {/* Content */}
    <View style={styles.content}>
      <Text style={styles.subTitle}>
        {currentDoc.subtitle}
      </Text>

      {/* Icon Box */}
     <View style={styles.iconBox}>
  <Icon name="card-outline" size={150} color="#00bf63" />
</View>

      <Text style={styles.note}>
        {currentDoc.note}
      </Text>
    </View>

    {/* Bottom Button */}
   <TouchableOpacity style={styles.btn} onPress={showOptions}>
  <Text style={styles.btnText}>Take Photo</Text>
</TouchableOpacity>

  </View>
);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#eaeaea",
  },

  topBar: {
    backgroundColor: "#00bf63",
    paddingVertical: 15,
    alignItems: "center",
  },

  topBarText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

  content: {
    flex: 1,
    padding: 20,
  },

  subTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 30,
    color: "#000",
  },

  iconBox: {
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
   
  },

  icon: {
    fontSize: 60,
  },

  note: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
  },

  btn: {
    backgroundColor: "#00bf63",
    padding: 15,
    margin: 20,
    borderRadius: 8,
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
 