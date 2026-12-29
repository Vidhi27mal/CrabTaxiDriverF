import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { SafeAreaView } from "react-native-safe-area-context";

const ORANGE = "#F97316";
const LIGHT_ORANGE = "#FFF7ED";
const TEXT_DARK = "#1F2937";
const TEXT_SECONDARY = "#64748B";
const BACKGROUND = "#F8FAFC";

export default function UploadSuccess({ navigation }) {
  const handleRedirect = () => {
    navigation.navigate("DocumentsStack", {
      screen: "Documents",
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        backgroundColor={BACKGROUND}
        barStyle="dark-content"
      />

      <View style={styles.container}>
        {/* SUCCESS ICON */}
        <View style={styles.iconContainer}>
          <View style={styles.outerCircle}>
            <View style={styles.innerCircle}>
              <Ionicons
                name="checkmark-circle"
                size={105}
                color={ORANGE}
              />
            </View>
          </View>

          <View style={styles.sparkleTop}>
            <Ionicons
              name="sparkles"
              size={25}
              color={ORANGE}
            />
          </View>

          <View style={styles.sparkleBottom}>
            <Ionicons
              name="checkmark-circle"
              size={25}
              color="#FDBA74"
            />
          </View>
        </View>

        {/* SUCCESS MESSAGE */}
        <View style={styles.messageContainer}>
          <View style={styles.badge}>
            <Ionicons
              name="checkmark-circle"
              size={15}
              color={ORANGE}
            />

            <Text style={styles.badgeText}>
              SUCCESS
            </Text>
          </View>

          <Text style={styles.title}>
            Document Uploaded!
          </Text>

          <Text style={styles.successText}>
            Successfully!
          </Text>

          <Text style={styles.description}>
            Your document is ready for review. You can
            return to your documents section to check
            your submission details.
          </Text>
        </View>

        {/* INFORMATION CARD */}
        <View style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <Ionicons
              name="document-text-outline"
              size={25}
              color={ORANGE}
            />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>
              What's next?
            </Text>

            <Text style={styles.infoDescription}>
              Visit your Documents section to view your
              documents and their verification status.
            </Text>
          </View>
        </View>

        {/* REDIRECT BUTTON */}
        <View style={styles.bottomContainer}>
          <TouchableOpacity
            style={styles.button}
            onPress={handleRedirect}
            activeOpacity={0.85}
          >
            <Text style={styles.buttonText}>
              Go to Documents
            </Text>

            <Ionicons
              name="arrow-forward"
              size={20}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          <Text style={styles.footerText}>
            CrabTaxi • Driver Partner
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },

  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 15,
  },

  iconContainer: {
    width: 190,
    height: 190,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    marginBottom: 28,
  },

  outerCircle: {
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: "#FFEDD5",
    alignItems: "center",
    justifyContent: "center",
  },

  innerCircle: {
    width: 135,
    height: 135,
    borderRadius: 68,
    backgroundColor: LIGHT_ORANGE,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FED7AA",
  },

  sparkleTop: {
    position: "absolute",
    top: 4,
    right: 10,
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },

  sparkleBottom: {
    position: "absolute",
    bottom: 9,
    left: 5,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },

  messageContainer: {
    alignItems: "center",
    width: "100%",
  },

  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: LIGHT_ORANGE,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 6,
    marginBottom: 17,
  },

  badgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: ORANGE,
    letterSpacing: 1,
  },

  title: {
    fontSize: 25,
    fontWeight: "800",
    color: TEXT_DARK,
    textAlign: "center",
  },

  successText: {
    fontSize: 19,
    fontWeight: "700",
    color: ORANGE,
    marginTop: 7,
  },

  description: {
    fontSize: 13,
    lineHeight: 21,
    color: TEXT_SECONDARY,
    textAlign: "center",
    marginTop: 15,
    paddingHorizontal: 5,
  },

  infoCard: {
    width: "100%",
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 18,
    padding: 16,
    marginTop: 30,
  },

  infoIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: LIGHT_ORANGE,
    alignItems: "center",
    justifyContent: "center",
  },

  infoContent: {
    flex: 1,
    marginLeft: 13,
  },

  infoTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: TEXT_DARK,
    marginBottom: 6,
  },

  infoDescription: {
    fontSize: 12,
    lineHeight: 19,
    color: TEXT_SECONDARY,
  },

  bottomContainer: {
    width: "100%",
    marginTop: 35,
  },

  button: {
    width: "100%",
    backgroundColor: ORANGE,
    paddingVertical: 17,
    paddingHorizontal: 20,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    elevation: 3,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  footerText: {
    textAlign: "center",
    fontSize: 10,
    color: TEXT_SECONDARY,
    marginTop: 17,
  },
});