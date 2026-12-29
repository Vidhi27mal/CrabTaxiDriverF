import React, { useContext } from "react";
import {
  View,
  Image,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
  StatusBar,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { DocumentContext } from "../component/DocumentContext";

const ORANGE = "#F97316";
const DARK_ORANGE = "#EA580C";
const LIGHT_ORANGE = "#FFF7ED";
const TEXT_DARK = "#1F2937";
const TEXT_SECONDARY = "#64748B";

export default function LicensePreview({ route, navigation }) {
  const { file, type } = route.params || {};
  const { setDocs } = useContext(DocumentContext);

  // Safety check
  if (!file || !file.uri) {
    return (
      <View style={styles.emptyContainer}>
        <StatusBar
          backgroundColor="#F8FAFC"
          barStyle="dark-content"
        />

        <View style={styles.emptyIcon}>
          <Ionicons
            name="image-outline"
            size={42}
            color={ORANGE}
          />
        </View>

        <Text style={styles.emptyTitle}>No Image Found</Text>

        <Text style={styles.emptyDescription}>
          Please select a document image to preview it.
        </Text>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.85}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const saveDocument = () => {
    setDocs((prev) => ({
      ...prev,
      [type]: file,
    }));

    Alert.alert(
      "Document Saved",
      "Your document has been saved successfully.",
      [
        {
          text: "OK",
          onPress: () => navigation.navigate("Documents"),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="#F8FAFC"
        barStyle="dark-content"
      />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backIcon}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Ionicons
            name="arrow-back"
            size={23}
            color={TEXT_DARK}
          />
        </TouchableOpacity>

        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>Document Preview</Text>
          <Text style={styles.headerSubtitle}>
            Review your document before saving
          </Text>
        </View>
      </View>

      {/* PREVIEW INFORMATION */}
      <View style={styles.infoCard}>
        <View style={styles.infoIcon}>
          <Ionicons
            name="document-text-outline"
            size={24}
            color={ORANGE}
          />
        </View>

        <View style={styles.infoTextContainer}>
          <Text style={styles.infoTitle}>Review Document</Text>
          <Text style={styles.infoDescription}>
            Make sure the image is clear and all details are visible.
          </Text>
        </View>
      </View>

      {/* IMAGE PREVIEW */}
      <View style={styles.previewCard}>
        <View style={styles.previewHeader}>
          <View style={styles.previewLabelContainer}>
            <Ionicons
              name="image-outline"
              size={19}
              color={ORANGE}
            />
            <Text style={styles.previewLabel}>Selected Image</Text>
          </View>

          <View style={styles.selectedBadge}>
            <Ionicons
              name="checkmark-circle"
              size={15}
              color={ORANGE}
            />
            <Text style={styles.selectedText}>Selected</Text>
          </View>
        </View>

        <View style={styles.imageContainer}>
          <Image
            source={{ uri: file.uri }}
            style={styles.image}
            resizeMode="contain"
          />
        </View>
      </View>

      {/* SECURITY NOTE */}
      <View style={styles.securityNote}>
        <Ionicons
          name="shield-checkmark-outline"
          size={20}
          color={ORANGE}
        />

        <Text style={styles.securityText}>
          Please ensure your document details are readable before confirming.
        </Text>
      </View>

      {/* CONFIRM BUTTON */}
      <TouchableOpacity
        style={styles.button}
        onPress={saveDocument}
        activeOpacity={0.85}
      >
        <Ionicons
          name="checkmark-circle-outline"
          size={22}
          color="#FFFFFF"
        />

        <Text style={styles.buttonText}>Confirm & Save</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={() => navigation.goBack()}
        activeOpacity={0.7}
      >
        <Text style={styles.cancelButtonText}>Choose Another Image</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 25,
    backgroundColor: "#F8FAFC",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
  },

  backIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
  },

  headerTextContainer: {
    flex: 1,
    marginLeft: 13,
  },

  headerTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: TEXT_DARK,
  },

  headerSubtitle: {
    fontSize: 11,
    color: TEXT_SECONDARY,
    marginTop: 5,
  },

  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: LIGHT_ORANGE,
    borderWidth: 1,
    borderColor: "#FED7AA",
    borderRadius: 18,
    padding: 15,
    marginBottom: 20,
  },

  infoIcon: {
    width: 47,
    height: 47,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  infoTextContainer: {
    flex: 1,
    marginLeft: 13,
  },

  infoTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: TEXT_DARK,
  },

  infoDescription: {
    fontSize: 12,
    lineHeight: 18,
    color: TEXT_SECONDARY,
    marginTop: 4,
  },

  previewCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 15,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },

  previewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },

  previewLabelContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  previewLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: TEXT_DARK,
  },

  selectedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: LIGHT_ORANGE,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
  },

  selectedText: {
    color: DARK_ORANGE,
    fontSize: 11,
    fontWeight: "700",
  },

  imageContainer: {
    flex: 1,
    minHeight: 180,
    borderRadius: 14,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },

  image: {
    width: "100%",
    height: "100%",
  },

  securityNote: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: LIGHT_ORANGE,
    borderRadius: 13,
    padding: 12,
    marginTop: 17,
    marginBottom: 18,
    gap: 9,
  },

  securityText: {
    flex: 1,
    color: TEXT_SECONDARY,
    fontSize: 12,
    lineHeight: 18,
  },

  button: {
    backgroundColor: ORANGE,
    paddingVertical: 16,
    paddingHorizontal: 15,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 9,
    borderRadius: 15,
    shadowColor: ORANGE,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  cancelButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    marginTop: 5,
  },

  cancelButtonText: {
    color: DARK_ORANGE,
    fontSize: 13,
    fontWeight: "700",
  },

  emptyContainer: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
  },

  emptyIcon: {
    width: 85,
    height: 85,
    borderRadius: 27,
    backgroundColor: LIGHT_ORANGE,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },

  emptyTitle: {
    color: TEXT_DARK,
    fontSize: 21,
    fontWeight: "800",
  },

  emptyDescription: {
    color: TEXT_SECONDARY,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 9,
    marginBottom: 23,
  },

  backButton: {
    backgroundColor: ORANGE,
    paddingVertical: 13,
    paddingHorizontal: 35,
    borderRadius: 13,
  },

  backButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
});