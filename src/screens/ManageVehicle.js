import React, { useState, useContext, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
  PermissionsAndroid,
  Platform,
  StatusBar,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Ionicons from "@react-native-vector-icons/ionicons";

import {
  launchCamera,
  launchImageLibrary,
} from "react-native-image-picker";

import {
  createVehicleAPI,
  getDriverVehicleAPI,
} from "../api/vehicleApi";

import { ThemeContext } from "../Theme/ThemeContext";

const ORANGE = "#F97316";
const DARK_ORANGE = "#EA580C";
const LIGHT_ORANGE = "#FFF7ED";
const BORDER_ORANGE = "#FED7AA";
const BACKGROUND = "#F8FAFC";
const TEXT_DARK = "#1F2937";
const TEXT_SECONDARY = "#64748B";

export default function ManageVehicle({ navigation }) {
  const { theme } = useContext(ThemeContext);

  const [vehicleCategory, setVehicleCategory] = useState("");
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
  const [fetchingVehicle, setFetchingVehicle] = useState(false);

  const fetchVehicleStatus = async () => {
    try {
      setFetchingVehicle(true);

      const res = await getDriverVehicleAPI();
      const vehicle = res?.data;

      if (vehicle) {
        setVehicleStatus(vehicle.vehicleApproved ?? null);

        setVehicleCategory(vehicle.vehicleCategory || "");
        setBrand(vehicle.brand || "");
        setRegistrationNumber(vehicle.registrationNumber || "");
        setColor(vehicle.color || "");
        setNumberPlateNumber(vehicle.numberPlateNumber || "");
        setModel(vehicle.model || "");

        setYear(
          vehicle.modelManufacturingYear
            ? String(vehicle.modelManufacturingYear).split("T")[0]
            : ""
        );

        setExpiryDate(
          vehicle.modelExpiryDate
            ? String(vehicle.modelExpiryDate).split("T")[0]
            : ""
        );

        setSeatCapacity(
          vehicle.seatCapacity != null
            ? String(vehicle.seatCapacity)
            : ""
        );

        if (vehicle.images?.length > 0) {
          const firstImage = vehicle.images[0];

          setImage(
            typeof firstImage === "string"
              ? firstImage
              : firstImage?.url || firstImage?.uri || null
          );
        }
      }
    } catch (error) {
      console.log(
        "VEHICLE FETCH ERROR:",
        error.response?.data || error.message
      );
    } finally {
      setFetchingVehicle(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchVehicleStatus();
    }, [])
  );

  const requestCameraPermission = async () => {
    if (Platform.OS !== "android") {
      return true;
    }

    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA
      );

      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (error) {
      console.log("CAMERA PERMISSION ERROR:", error.message);
      return false;
    }
  };

  const openCamera = async () => {
    const hasPermission = await requestCameraPermission();

    if (!hasPermission) {
      Alert.alert(
        "Permission Required",
        "Please allow camera access to capture your vehicle image."
      );
      return;
    }

    launchCamera({ mediaType: "photo", quality: 0.8 }, (res) => {
      if (res.didCancel) return;

      if (res.errorCode) {
        Alert.alert(
          "Camera Error",
          res.errorMessage || "Unable to open camera."
        );
        return;
      }

      const selectedAsset = res.assets?.[0];

      if (selectedAsset?.uri) {
        setImage(selectedAsset);
      }
    });
  };

  const openGallery = () => {
    launchImageLibrary(
      { mediaType: "photo", quality: 0.8 },
      (res) => {
        if (res.didCancel) return;

        if (res.errorCode) {
          Alert.alert(
            "Gallery Error",
            res.errorMessage || "Unable to open gallery."
          );
          return;
        }

        const selectedAsset = res.assets?.[0];

        if (selectedAsset?.uri) {
          setImage(selectedAsset);
        }
      }
    );
  };

  const pickImage = () => {
    Alert.alert("Vehicle Image", "Choose how you want to upload your image.", [
      {
        text: "Take Photo",
        onPress: openCamera,
      },
      {
        text: "Choose from Gallery",
        onPress: openGallery,
      },
      {
        text: "Cancel",
        style: "cancel",
      },
    ]);
  };

  const handleSubmit = async () => {
    const missingFields = [];

    if (!vehicleCategory.trim()) missingFields.push("Vehicle Category");
    if (!brand.trim()) missingFields.push("Brand");
    if (!registrationNumber.trim()) {
      missingFields.push("Registration Number");
    }
    if (!color.trim()) missingFields.push("Color");
    if (!numberPlateNumber.trim()) {
      missingFields.push("Number Plate");
    }
    if (!model.trim()) missingFields.push("Model");
    if (!year.trim()) missingFields.push("Manufacturing Date");
    if (!expiryDate.trim()) missingFields.push("Expiry Date");
    if (!seatCapacity.trim()) missingFields.push("Seat Capacity");

    const imageUri = typeof image === "string" ? image : image?.uri;

    if (!imageUri) missingFields.push("Vehicle Image");

    if (missingFields.length > 0) {
      Alert.alert(
        "Missing Information",
        `Please complete the following fields:\n\n${missingFields
          .map((field) => `• ${field}`)
          .join("\n")}`
      );
      return;
    }

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(year.trim()) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(expiryDate.trim())
    ) {
      Alert.alert(
        "Invalid Date",
        "Please enter both dates in YYYY-MM-DD format."
      );
      return;
    }

    if (
      !Number.isInteger(Number(seatCapacity)) ||
      Number(seatCapacity) < 1
    ) {
      Alert.alert(
        "Invalid Seat Capacity",
        "Please enter a valid seat capacity."
      );
      return;
    }

    try {
      setLoading(true);

      const vehicleData = {
        vehicleCategory: vehicleCategory.trim(),
        brand: brand.trim(),
        registrationNumber: registrationNumber.trim(),
        color: color.trim(),
        numberPlateNumber: numberPlateNumber.trim(),
        model: model.trim(),
        modelManufacturingYear: year.trim(),
        modelExpiryDate: expiryDate.trim(),
        seatCapacity: seatCapacity.trim(),
        image: image,
      };

      console.log("SUBMIT VEHICLE DATA:", vehicleData);

      await createVehicleAPI(vehicleData);

      navigation.navigate("UploadSuccess");
    } catch (error) {
      console.log(
        "CREATE VEHICLE ERROR:",
        error.response?.data || error.message
      );

      Alert.alert(
        "Submission Failed",
        error.response?.data?.message ||
          "Unable to submit vehicle details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = () => {
    const status = String(vehicleStatus || "").toUpperCase();

    if (status === "APPROVED") {
      return {
        backgroundColor: "#ECFDF5",
        color: "#059669",
        icon: "checkmark-circle",
      };
    }

    if (status === "REJECTED") {
      return {
        backgroundColor: "#FEF2F2",
        color: "#DC2626",
        icon: "close-circle",
      };
    }

    return {
      backgroundColor: LIGHT_ORANGE,
      color: DARK_ORANGE,
      icon: "time-outline",
    };
  };

  const statusStyle = getStatusStyle();
  const imageUri = typeof image === "string" ? image : image?.uri;

  return (
    <View
      style={[
        styles.screen,
        { backgroundColor: theme.background || BACKGROUND },
      ]}
    >
      <StatusBar
        backgroundColor={theme.background || BACKGROUND}
        barStyle="dark-content"
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="car-sport-outline" size={30} color={ORANGE} />
          </View>

          <Text style={styles.title}>Manage Vehicle</Text>

          <Text style={styles.subtitle}>
            Keep your vehicle information accurate and up to date.
          </Text>
        </View>

        {/* VEHICLE STATUS */}
        {vehicleStatus != null && vehicleStatus !== "" && (
          <View
            style={[
              styles.statusCard,
              { backgroundColor: statusStyle.backgroundColor },
            ]}
          >
            <Ionicons
              name={statusStyle.icon}
              size={23}
              color={statusStyle.color}
            />

            <View style={styles.statusContent}>
              <Text style={styles.statusHeading}>Vehicle Approval Status</Text>
              <Text
                style={[
                  styles.statusText,
                  { color: statusStyle.color },
                ]}
              >
                {String(vehicleStatus).toUpperCase()}
              </Text>
            </View>
          </View>
        )}

        {/* VEHICLE IMAGE */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <Ionicons name="image-outline" size={20} color={ORANGE} />
            </View>

            <View style={styles.sectionHeadingContainer}>
              <Text style={styles.sectionTitle}>Vehicle Image</Text>
              <Text style={styles.sectionSubtitle}>
                Upload a clear image of your vehicle.
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.imageBox}
            activeOpacity={0.85}
            onPress={pickImage}
          >
            {imageUri ? (
              <>
                <Image
                  source={{ uri: imageUri }}
                  style={styles.vehicleImage}
                  resizeMode="cover"
                />

                <View style={styles.changeImageBadge}>
                  <Ionicons
                    name="camera-outline"
                    size={16}
                    color="#FFFFFF"
                  />
                  <Text style={styles.changeImageText}>Change Image</Text>
                </View>
              </>
            ) : (
              <View style={styles.uploadPlaceholder}>
                <View style={styles.uploadIcon}>
                  <Ionicons
                    name="cloud-upload-outline"
                    size={33}
                    color={ORANGE}
                  />
                </View>

                <Text style={styles.uploadTitle}>Upload Vehicle Image</Text>

                <Text style={styles.uploadSubtitle}>
                  Take a photo or select from gallery
                </Text>

                <View style={styles.chooseImageButton}>
                  <Text style={styles.chooseImageText}>Choose Image</Text>
                </View>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* BASIC INFORMATION */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <Ionicons
                name="information-circle-outline"
                size={21}
                color={ORANGE}
              />
            </View>

            <View style={styles.sectionHeadingContainer}>
              <Text style={styles.sectionTitle}>Vehicle Information</Text>
              <Text style={styles.sectionSubtitle}>
                Enter your vehicle's basic details.
              </Text>
            </View>
          </View>

          <InputField
            label="Vehicle Category"
            placeholder="e.g. SUV"
            icon="car-outline"
            value={vehicleCategory}
            onChangeText={(text) =>
              setVehicleCategory(text.toUpperCase())
            }
            theme={theme}
          />

          <InputField
            label="Brand"
            placeholder="e.g. Honda"
            icon="business-outline"
            value={brand}
            onChangeText={setBrand}
            theme={theme}
          />

          <InputField
            label="Registration Number"
            placeholder="Enter registration number"
            icon="document-text-outline"
            value={registrationNumber}
            onChangeText={setRegistrationNumber}
            theme={theme}
            autoCapitalize="characters"
          />

          <InputField
            label="Number Plate"
            placeholder="Enter number plate"
            icon="card-outline"
            value={numberPlateNumber}
            onChangeText={setNumberPlateNumber}
            theme={theme}
            autoCapitalize="characters"
          />

          <InputField
            label="Color"
            placeholder="e.g. White"
            icon="color-palette-outline"
            value={color}
            onChangeText={setColor}
            theme={theme}
          />

          <InputField
            label="Model"
            placeholder="Enter vehicle model"
            icon="car-sport-outline"
            value={model}
            onChangeText={setModel}
            theme={theme}
          />
        </View>

        {/* ADDITIONAL DETAILS */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <Ionicons
                name="calendar-outline"
                size={20}
                color={ORANGE}
              />
            </View>

            <View style={styles.sectionHeadingContainer}>
              <Text style={styles.sectionTitle}>Additional Details</Text>
              <Text style={styles.sectionSubtitle}>
                Provide manufacturing and expiry dates.
              </Text>
            </View>
          </View>

          <InputField
            label="Manufacturing Date"
            placeholder="YYYY-MM-DD"
            icon="calendar-outline"
            value={year}
            onChangeText={setYear}
            theme={theme}
          />

          <InputField
            label="Expiry Date"
            placeholder="YYYY-MM-DD"
            icon="calendar-clear-outline"
            value={expiryDate}
            onChangeText={setExpiryDate}
            theme={theme}
          />

          <InputField
            label="Seat Capacity"
            placeholder="Enter number of seats"
            icon="people-outline"
            value={seatCapacity}
            onChangeText={setSeatCapacity}
            theme={theme}
            keyboardType="numeric"
          />
        </View>

        {/* SUBMIT BUTTON */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            loading && styles.disabledButton,
          ]}
          onPress={handleSubmit}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons
                name="checkmark-circle-outline"
                size={22}
                color="#FFFFFF"
              />
              <Text style={styles.submitButtonText}>Submit Vehicle</Text>
              <Ionicons
                name="arrow-forward"
                size={19}
                color="#FFFFFF"
              />
            </>
          )}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Ionicons
            name="shield-checkmark-outline"
            size={17}
            color={ORANGE}
          />
          <Text style={styles.footerText}>
            Your vehicle information is securely submitted for review.
          </Text>
        </View>
      </ScrollView>

      {fetchingVehicle && (
        <View style={styles.fetchingIndicator}>
          <ActivityIndicator size="small" color={ORANGE} />
        </View>
      )}
    </View>
  );
}

/* REUSABLE INPUT FIELD */
function InputField({
  label,
  placeholder,
  icon,
  value,
  onChangeText,
  theme,
  keyboardType = "default",
  autoCapitalize = "sentences",
}) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>

      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: theme.card || "#FFFFFF",
            borderColor: theme.border || "#E5E7EB",
          },
        ]}
      >
        <Ionicons
          name={icon}
          size={20}
          color={ORANGE}
          style={styles.inputIcon}
        />

        <TextInput
          style={[
            styles.input,
            { color: theme.text || TEXT_DARK },
          ]}
          placeholder={placeholder}
          placeholderTextColor={TEXT_SECONDARY}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },

  container: {
    flex: 1,
  },

  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 35,
  },

  header: {
    alignItems: "center",
    marginBottom: 25,
  },

  headerIcon: {
    width: 70,
    height: 70,
    borderRadius: 23,
    backgroundColor: LIGHT_ORANGE,
    borderWidth: 1,
    borderColor: BORDER_ORANGE,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 13,
  },

  title: {
    fontSize: 27,
    fontWeight: "800",
    color: TEXT_DARK,
    textAlign: "center",
  },

  subtitle: {
    color: TEXT_SECONDARY,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 7,
    paddingHorizontal: 12,
  },

  statusCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderRadius: 16,
    marginBottom: 22,
    gap: 12,
  },

  statusContent: {
    flex: 1,
  },

  statusHeading: {
    fontSize: 12,
    color: TEXT_SECONDARY,
    fontWeight: "600",
    marginBottom: 4,
  },

  statusText: {
    fontSize: 14,
    fontWeight: "800",
  },

  section: {
    backgroundColor: "#FFFFFF",
    borderRadius: 21,
    padding: 17,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.035,
    shadowRadius: 8,
    elevation: 2,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  sectionIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
  },

  sectionHeadingContainer: {
    flex: 1,
    marginLeft: 12,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: TEXT_DARK,
  },

  sectionSubtitle: {
    fontSize: 11,
    color: TEXT_SECONDARY,
    marginTop: 4,
    lineHeight: 16,
  },

  imageBox: {
    height: 210,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: BORDER_ORANGE,
    borderStyle: "dashed",
    overflow: "hidden",
    backgroundColor: LIGHT_ORANGE,
  },

  vehicleImage: {
    width: "100%",
    height: "100%",
  },

  uploadPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 15,
  },

  uploadIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  uploadTitle: {
    color: TEXT_DARK,
    fontSize: 14,
    fontWeight: "800",
  },

  uploadSubtitle: {
    color: TEXT_SECONDARY,
    fontSize: 11,
    marginTop: 5,
    textAlign: "center",
  },

  chooseImageButton: {
    backgroundColor: ORANGE,
    paddingHorizontal: 17,
    paddingVertical: 9,
    borderRadius: 10,
    marginTop: 13,
  },

  chooseImageText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },

  changeImageBadge: {
    position: "absolute",
    right: 10,
    bottom: 10,
    backgroundColor: DARK_ORANGE,
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  changeImageText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },

  inputGroup: {
    marginBottom: 15,
  },

  inputLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: TEXT_DARK,
    marginBottom: 8,
  },

  inputWrapper: {
    minHeight: 51,
    borderWidth: 1,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
  },

  inputIcon: {
    marginRight: 10,
  },

  input: {
    flex: 1,
    fontSize: 13,
    paddingVertical: 12,
  },

  submitButton: {
    backgroundColor: ORANGE,
    borderRadius: 15,
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginTop: 2,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: ORANGE,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },

  disabledButton: {
    opacity: 0.7,
  },

  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
    gap: 7,
  },

  footerText: {
    flex: 1,
    textAlign: "center",
    fontSize: 11,
    color: TEXT_SECONDARY,
    lineHeight: 17,
  },

  fetchingIndicator: {
    position: "absolute",
    top: 10,
    right: 15,
    backgroundColor: "#FFFFFF",
    padding: 9,
    borderRadius: 20,
    elevation: 3,
  },
});