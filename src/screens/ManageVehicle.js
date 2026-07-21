import React, { useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import {
  launchCamera,
  launchImageLibrary
} from "react-native-image-picker";
import { PermissionsAndroid, Platform } from "react-native";

import { createVehicleAPI, getDriverVehicleAPI } from "../api/vehicleApi";
import { ThemeContext } from "../Theme/ThemeContext";

export default function ManageVehicle({ navigation }) {

  const { theme } = useContext(ThemeContext);


  const [vehicleType, setVehicleType] = useState("");
  const [brand, setBrand] = useState("");
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [color, setColor] = useState("");
  const [numberPlateNumber, setNumberPlateNumber] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [seatCapacity, setSeatCapacity] = useState("");
  const [vehicleStatus, setVehicleStatus] = useState(null);

  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);


  const fetchVehicleStatus = async () => {
    try {
      const res = await getDriverVehicleAPI();

      console.log("DRIVER VEHICLE:", res);

      const vehicle = res?.data;

      if (vehicle) {
        setVehicleStatus(vehicle.vehicleApproved);

     
        setVehicleType(vehicle.vehicleType || "");
        setBrand(vehicle.brand || "");
        setRegistrationNumber(vehicle.registrationNumber || "");
        setColor(vehicle.color || "");
        setNumberPlateNumber(vehicle.numberPlateNumber || "");
        setModel(vehicle.model || "");
        setYear(vehicle.modelManufacturingYear?.split("T")[0] || "");
        setExpiryDate(vehicle.modelExpiryDate?.split("T")[0] || "");
        setSeatCapacity(vehicle.seatCapacity?.toString() || "");

       
        if (vehicle.images?.length > 0) {
          setImage(vehicle.images[0].url);
        }
      }

    } catch (error) {
      console.log("STATUS ERROR:", error.response?.data || error.message);
    }
  };


  useFocusEffect(
    React.useCallback(() => {
      fetchVehicleStatus();
    }, [])
  );


  const requestCameraPermission = async () => {
    if (Platform.OS === "android") {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  };

 
  const pickImage = () => {
    Alert.alert("Select Image", "Choose option", [
      { text: "Camera", onPress: openCamera },
      { text: "Gallery", onPress: openGallery },
      { text: "Cancel", style: "cancel" }
    ]);
  };

  const openCamera = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    launchCamera({ mediaType: "photo" }, (res) => {
      if (res.didCancel || res.errorCode) return;
      setImage(res.assets[0].uri);
    });
  };

  const openGallery = () => {
    launchImageLibrary({ mediaType: "photo" }, (res) => {
      if (res.didCancel || res.errorCode) return;
      setImage(res.assets[0].uri);
    });
  };


  const handleSubmit = async () => {
    if (!vehicleType || !brand || !registrationNumber) {
      Alert.alert("Please fill required fields");
      return;
    }

    if (!image) {
      Alert.alert("Please upload vehicle image");
      return;
    }

    try {
      setLoading(true);

      await createVehicleAPI({
        vehicleType,
        brand,
        registrationNumber,
        color,
        numberPlateNumber,
        model,
        year,
        expiryDate,
        seatCapacity,
        image,
      });

      navigation.navigate("UploadSuccess");

    } catch (error) {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      showsVerticalScrollIndicator={false}
    >

    
      <Text style={[styles.title, { color: theme.primary }]}>
        Manage Vehicle
      </Text>

    
      {vehicleStatus && (
        <Text style={{
          textAlign: "center",
          marginBottom: 10,
          fontWeight: "bold",
          color:
            vehicleStatus === "APPROVED"
              ? "green"
              : vehicleStatus === "REJECTED"
                ? "red"
                : "orange",
        }}>
          Status: {vehicleStatus}
        </Text>
      )}

    
      {image ? (
        <Image source={{ uri: image }} style={styles.image} />
      ) : (
        <TouchableOpacity
          style={[styles.imageBox, { borderColor: theme.primary }]}
          onPress={pickImage}
        >
          <Text style={{ color: theme.text }}>
            Upload Vehicle Image
          </Text>
        </TouchableOpacity>
      )}

      {/* INPUTS */}
      <TextInput
        placeholder="Vehicle Type (CAR)"
        placeholderTextColor={theme.text + "80"}
        style={[styles.input, { borderColor: theme.primary, color: theme.text }]}
        value={vehicleType}
        onChangeText={setVehicleType}
      />

      <TextInput
        placeholder="Brand (Honda)"
        placeholderTextColor={theme.text + "80"}
        style={[styles.input, { borderColor: theme.primary, color: theme.text }]}
        value={brand}
        onChangeText={setBrand}
      />

      <TextInput
        placeholder="Registration Number"
        placeholderTextColor={theme.text + "80"}
        style={[styles.input, { borderColor: theme.primary, color: theme.text }]}
        value={registrationNumber}
        onChangeText={setRegistrationNumber}
      />

      <TextInput
        placeholder="Color"
        placeholderTextColor={theme.text + "80"}
        style={[styles.input, { borderColor: theme.primary, color: theme.text }]}
        value={color}
        onChangeText={setColor}
      />

      <TextInput
        placeholder="Number Plate"
        placeholderTextColor={theme.text + "80"}
        style={[styles.input, { borderColor: theme.primary, color: theme.text }]}
        value={numberPlateNumber}
        onChangeText={setNumberPlateNumber}
      />

      <TextInput
        placeholder="Model"
        placeholderTextColor={theme.text + "80"}
        style={[styles.input, { borderColor: theme.primary, color: theme.text }]}
        value={model}
        onChangeText={setModel}
      />

      <TextInput
        placeholder="Manufacturing Date (YYYY-MM-DD)"
        placeholderTextColor={theme.text + "80"}
        style={[styles.input, { borderColor: theme.primary, color: theme.text }]}
        value={year}
        onChangeText={setYear}
      />

      <TextInput
        placeholder="Expiry Date (YYYY-MM-DD)"
        placeholderTextColor={theme.text + "80"}
        style={[styles.input, { borderColor: theme.primary, color: theme.text }]}
        value={expiryDate}
        onChangeText={setExpiryDate}
      />

      <TextInput
        placeholder="Seat Capacity"
        placeholderTextColor={theme.text + "80"}
        style={[styles.input, { borderColor: theme.primary, color: theme.text }]}
        value={seatCapacity}
        onChangeText={setSeatCapacity}
        keyboardType="numeric"
      />

      {/* BUTTON */}
      <TouchableOpacity
        style={[styles.btn, { backgroundColor: theme.primary }]}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={[styles.btnText, { color: theme.buttonText }]}>
              Submit Vehicle
            </Text>
        }
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },

  imageBox: {
    height: 180,
    borderWidth: 2,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },

  image: {
    width: "100%",
    height: 200,
    borderRadius: 15,
    marginBottom: 20,
  },

  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginVertical: 8,
  },

  btn: {
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
    alignItems: "center",
  },

  btnText: {
    fontWeight: "bold",
    fontSize: 16,
  },
});