import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert
} from "react-native";

import {
  launchCamera,
  launchImageLibrary
} from "react-native-image-picker";

export default function UploadVehicleImage({ navigation }) {

  const [image, setImage] = useState(null);

  // 📸 CAMERA
  const openCamera = () => {
    launchCamera({ mediaType: "photo", quality: 0.7 }, (response) => {
      if (response.didCancel) return;
      if (response.errorCode) {
        Alert.alert("Error", "Camera not working");
        return;
      }
      setImage(response.assets[0].uri);
    });
  };

 
  const openGallery = () => {
    launchImageLibrary({ mediaType: "photo", quality: 0.7 }, (response) => {
      if (response.didCancel) return;
      if (response.errorCode) {
        Alert.alert("Error", "Gallery not working");
        return;
      }
      setImage(response.assets[0].uri);
    });
  };

  const handleUpload = () => {
    if (!image) {
      Alert.alert("Please select an image first");
      return;
    }

   

    navigation.navigate("UploadSuccess");
  };

  return (
    <View style={styles.container}>

      <Text style={styles.title}>Upload Vehicle Image</Text>

      {/* IMAGE PREVIEW */}
      <View style={styles.imageBox}>
        {image ? (
          <Image source={{ uri: image }} style={styles.image} />
        ) : (
          <Text>No Image Selected</Text>
        )}
      </View>

     
      <TouchableOpacity style={styles.btn} onPress={openCamera}>
        <Text style={styles.btnText}>Open Camera</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.btn} onPress={openGallery}>
        <Text style={styles.btnText}>Choose from Gallery</Text>
      </TouchableOpacity>

 
      <TouchableOpacity style={styles.uploadBtn} onPress={handleUpload}>
        <Text style={styles.uploadText}>Upload</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    backgroundColor: "#fff",
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    color: "#00bf63",
    marginBottom: 30,
  },

  imageBox: {
    height: 200,
    borderWidth: 2,
    borderColor: "#00bf63",
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
  },

  image: {
    width: "100%",
    height: "100%",
    borderRadius: 15,
  },

  btn: {
    backgroundColor: "#00bf63",
    padding: 15,
    borderRadius: 12,
    marginVertical: 10,
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  uploadBtn: {
    marginTop: 20,
    backgroundColor: "black",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },

  uploadText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },

});