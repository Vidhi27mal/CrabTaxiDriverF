import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  StatusBar,
  ScrollView,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  launchCamera,
  launchImageLibrary,
} from "react-native-image-picker";

const ORANGE = "#F97316";
const DARK_ORANGE = "#EA580C";
const LIGHT_ORANGE = "#FFF7ED";
const BORDER_ORANGE = "#FED7AA";
const TEXT_DARK = "#1F2937";
const TEXT_SECONDARY = "#64748B";
const BACKGROUND = "#F8FAFC";

export default function UploadVehicleImage({ navigation }) {
  const [image, setImage] = useState(null);

  // OPEN CAMERA
  const openCamera = async () => {
    try {
      const response = await launchCamera({
        mediaType: "photo",
        quality: 0.8,
        saveToPhotos: true,
      });

      if (response.didCancel) {
        return;
      }

      if (response.errorCode) {
        Alert.alert(
          "Camera Error",
          response.errorMessage || "Unable to open the camera."
        );
        return;
      }

      if (response.assets && response.assets.length > 0) {
        setImage(response.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Something went wrong while opening the camera.");
    }
  };

  // OPEN GALLERY
  const openGallery = async () => {
    try {
      const response = await launchImageLibrary({
        mediaType: "photo",
        quality: 0.8,
        selectionLimit: 1,
      });

      if (response.didCancel) {
        return;
      }

      if (response.errorCode) {
        Alert.alert(
          "Gallery Error",
          response.errorMessage || "Unable to open the gallery."
        );
        return;
      }

      if (response.assets && response.assets.length > 0) {
        setImage(response.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Something went wrong while opening the gallery.");
    }
  };

  // UPLOAD VEHICLE IMAGE
  const handleUpload = () => {
    if (!image) {
      Alert.alert(
        "No Image Selected",
        "Please take a photo or choose an image of your vehicle."
      );
      return;
    }

    Alert.alert(
      "Image Selected",
      "Your vehicle image is ready. Connect the upload API to submit it for verification.",
      [
        {
          text: "OK",
          onPress: () => navigation.navigate("UploadSuccess"),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        backgroundColor={BACKGROUND}
        barStyle="dark-content"
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons
              name="arrow-back"
              size={23}
              color={TEXT_DARK}
            />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            Vehicle Image
          </Text>

          <View style={styles.headerSpacer} />
        </View>

        {/* INTRODUCTION */}
        <View style={styles.introSection}>
          <View style={styles.mainIcon}>
            <Ionicons
              name="car-sport-outline"
              size={38}
              color={ORANGE}
            />
          </View>

          <Text style={styles.title}>
            Upload Vehicle Image
          </Text>

          <Text style={styles.subtitle}>
            Add a clear photo of your vehicle for verification.
          </Text>
        </View>

        {/* IMAGE PREVIEW */}
        <View style={styles.previewCard}>
          <View style={styles.previewHeader}>
            <Text style={styles.previewTitle}>
              Vehicle Photo
            </Text>

            {image ? (
              <View style={styles.selectedBadge}>
                <Ionicons
                  name="checkmark-circle"
                  size={14}
                  color="#16A34A"
                />

                <Text style={styles.selectedText}>
                  Selected
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.imageBox}>
            {image ? (
              <>
                <Image
                  source={{ uri: image }}
                  style={styles.image}
                  resizeMode="cover"
                />

                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => setImage(null)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="trash-outline"
                    size={18}
                    color="#FFFFFF"
                  />
                </TouchableOpacity>
              </>
            ) : (
              <View style={styles.emptyPreview}>
                <View style={styles.emptyIcon}>
                  <Ionicons
                    name="image-outline"
                    size={39}
                    color={ORANGE}
                  />
                </View>

                <Text style={styles.emptyTitle}>
                  No Image Selected
                </Text>

                <Text style={styles.emptySubtitle}>
                  Your vehicle photo will appear here.
                </Text>
              </View>
            )}
          </View>

          <View style={styles.tipContainer}>
            <Ionicons
              name="information-circle-outline"
              size={19}
              color={ORANGE}
            />

            <Text style={styles.tipText}>
              Make sure your vehicle is clearly visible in the photo.
            </Text>
          </View>
        </View>

        {/* IMAGE SELECTION BUTTONS */}
        <Text style={styles.sectionTitle}>
          Choose Your Photo
        </Text>

        <TouchableOpacity
          style={styles.cameraButton}
          onPress={openCamera}
          activeOpacity={0.8}
        >
          <View style={styles.buttonIcon}>
            <Ionicons
              name="camera-outline"
              size={24}
              color={ORANGE}
            />
          </View>

          <View style={styles.buttonContent}>
            <Text style={styles.buttonTitle}>
              Open Camera
            </Text>

            <Text style={styles.buttonSubtitle}>
              Take a new vehicle photo
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={21}
            color={TEXT_SECONDARY}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cameraButton}
          onPress={openGallery}
          activeOpacity={0.8}
        >
          <View style={styles.buttonIcon}>
            <Ionicons
              name="images-outline"
              size={24}
              color={ORANGE}
            />
          </View>

          <View style={styles.buttonContent}>
            <Text style={styles.buttonTitle}>
              Choose from Gallery
            </Text>

            <Text style={styles.buttonSubtitle}>
              Select an existing photo
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={21}
            color={TEXT_SECONDARY}
          />
        </TouchableOpacity>

        {/* UPLOAD BUTTON */}
        <TouchableOpacity
          style={[
            styles.uploadButton,
            !image && styles.uploadButtonDisabled,
          ]}
          onPress={handleUpload}
          activeOpacity={0.85}
        >
          <Ionicons
            name="cloud-upload-outline"
            size={22}
            color="#FFFFFF"
          />

          <Text style={styles.uploadText}>
            Continue
          </Text>

          <Ionicons
            name="arrow-forward"
            size={19}
            color="#FFFFFF"
          />
        </TouchableOpacity>

        <Text style={styles.footerText}>
          CrabTaxi • Vehicle Verification
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 25,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 25,
  },

  backButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: TEXT_DARK,
  },

  headerSpacer: {
    width: 43,
  },

  introSection: {
    alignItems: "center",
    marginBottom: 28,
  },

  mainIcon: {
    width: 78,
    height: 78,
    borderRadius: 25,
    backgroundColor: LIGHT_ORANGE,
    borderWidth: 1,
    borderColor: BORDER_ORANGE,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  title: {
    fontSize: 24,
    fontWeight: "800",
    color: TEXT_DARK,
    textAlign: "center",
  },

  subtitle: {
    fontSize: 12,
    color: TEXT_SECONDARY,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 8,
    paddingHorizontal: 12,
  },

  previewCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 21,
    padding: 15,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 26,
  },

  previewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },

  previewTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: TEXT_DARK,
  },

  selectedBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
    gap: 4,
  },

  selectedText: {
    fontSize: 10,
    color: "#16A34A",
    fontWeight: "700",
  },

  imageBox: {
    height: 220,
    borderWidth: 1.5,
    borderColor: BORDER_ORANGE,
    borderStyle: "dashed",
    borderRadius: 17,
    overflow: "hidden",
    backgroundColor: LIGHT_ORANGE,
    alignItems: "center",
    justifyContent: "center",
  },

  image: {
    width: "100%",
    height: "100%",
  },

  emptyPreview: {
    alignItems: "center",
    paddingHorizontal: 15,
  },

  emptyIcon: {
    width: 70,
    height: 70,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },

  emptyTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: TEXT_DARK,
  },

  emptySubtitle: {
    fontSize: 11,
    color: TEXT_SECONDARY,
    textAlign: "center",
    marginTop: 7,
  },

  removeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#DC2626",
    alignItems: "center",
    justifyContent: "center",
  },

  tipContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 13,
    gap: 8,
  },

  tipText: {
    flex: 1,
    fontSize: 11,
    color: TEXT_SECONDARY,
    lineHeight: 17,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: TEXT_DARK,
    marginBottom: 13,
  },

  cameraButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 17,
    padding: 13,
    marginBottom: 12,
  },

  buttonIcon: {
    width: 47,
    height: 47,
    borderRadius: 14,
    backgroundColor: LIGHT_ORANGE,
    alignItems: "center",
    justifyContent: "center",
  },

  buttonContent: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },

  buttonTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: TEXT_DARK,
  },

  buttonSubtitle: {
    fontSize: 11,
    color: TEXT_SECONDARY,
    marginTop: 5,
  },

  uploadButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: ORANGE,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 15,
    gap: 10,
  },

  uploadButtonDisabled: {
    backgroundColor: "#FDBA74",
  },

  uploadText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
    flex: 1,
    textAlign: "center",
  },

  footerText: {
    textAlign: "center",
    fontSize: 10,
    color: TEXT_SECONDARY,
    marginTop: 20,
  },
});