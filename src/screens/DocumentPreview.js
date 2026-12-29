import React from "react";
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  Text,
  StatusBar,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

export default function DocumentPreview({ route, navigation }) {
  const { imageUrl } = route.params;

  const imageSource =
    typeof imageUrl === "string"
      ? imageUrl
      : imageUrl?.uri;

  console.log("IMAGE URL:", imageUrl);
  console.log("TYPE:", typeof imageUrl);

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#07140F"
      />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
        >
          <Ionicons
            name="close"
            size={25}
            color="#fff"
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          Document Preview
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      {/* DOCUMENT */}
      <View style={styles.previewContainer}>
        {imageSource && (
          <Image
            source={{
              uri: imageSource,
            }}
            style={styles.image}
          />
        )}
      </View>

      {/* BOTTOM INFO */}
      <View style={styles.bottomContainer}>
        <View style={styles.handle} />

        <View style={styles.infoRow}>
          <Ionicons
            name="document-text-outline"
            size={22}
            color="#00BF63"
          />

          <View style={styles.infoTextContainer}>
            <Text style={styles.infoTitle}>
              Document Preview
            </Text>

            <Text style={styles.infoSubtitle}>
              Review your uploaded document
            </Text>
          </View>

          <Ionicons
            name="checkmark-circle"
            size={23}
            color="#00BF63"
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#07140F",
  },

  header: {
    height: 65,
    paddingHorizontal: 18,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",

    backgroundColor: "#07140F",

    borderBottomWidth: 1,
    borderBottomColor: "#ffffff15",
  },

  closeButton: {
    width: 42,
    height: 42,

    borderRadius: 14,

    justifyContent: "center",
    alignItems: "center",

    backgroundColor: "#ffffff12",
    borderWidth: 1,
    borderColor: "#ffffff18",
  },

  headerTitle: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.2,
  },

  headerSpacer: {
    width: 42,
  },

  previewContainer: {
    flex: 1,

    justifyContent: "center",
    alignItems: "center",

    backgroundColor: "#020605",

    paddingHorizontal: 10,
    paddingVertical: 15,
  },

  image: {
    width: "100%",
    height: "100%",

    resizeMode: "contain",
  },

  bottomContainer: {
    backgroundColor: "#0D1D17",

    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,

    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 18,

    borderTopWidth: 1,
    borderColor: "#ffffff10",
  },

  handle: {
    width: 42,
    height: 4,

    borderRadius: 10,

    backgroundColor: "#ffffff30",

    alignSelf: "center",
    marginBottom: 15,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  infoTextContainer: {
    flex: 1,
    marginLeft: 12,
  },

  infoTitle: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },

  infoSubtitle: {
    color: "#ffffff70",
    fontSize: 12,
    marginTop: 3,
  },
});