import React, { useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemeContext } from "../Theme/ThemeContext";

const ORANGE = "#F97316";
const LIGHT_ORANGE = "#FFF7ED";
const BORDER_ORANGE = "#FED7AA";
const TEXT_DARK = "#1F2937";
const TEXT_SECONDARY = "#64748B";

export default function Security({ navigation }) {
  const { theme } = useContext(ThemeContext);

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: theme?.background || "#F8FAFC" },
      ]}
    >
      <StatusBar
        backgroundColor={theme?.background || "#F8FAFC"}
        barStyle="dark-content"
      />

      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={[
              styles.closeButton,
              {
                backgroundColor: theme?.card || "#FFFFFF",
                borderColor: theme?.border || "#E5E7EB",
              },
            ]}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Ionicons
              name="close"
              size={25}
              color={theme?.text || TEXT_DARK}
            />
          </TouchableOpacity>

          <Text
            style={[
              styles.headerTitle,
              { color: theme?.text || TEXT_DARK },
            ]}
          >
            Security
          </Text>

          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.banner}>
          <View style={styles.bannerIcon}>
            <Ionicons
              name="shield-checkmark-outline"
              size={38}
              color={ORANGE}
            />
          </View>

          <Text style={styles.bannerTitle}>
            Keep Your Account Secure
          </Text>

          <Text style={styles.bannerDescription}>
            Manage your password and protect your CrabTaxi account.
          </Text>
        </View>

        <Text
          style={[
            styles.sectionTitle,
            { color: theme?.text || TEXT_DARK },
          ]}
        >
          Password & Access
        </Text>

        <TouchableOpacity
          style={[
            styles.option,
            {
              backgroundColor: theme?.card || "#FFFFFF",
              borderColor: theme?.border || "#E5E7EB",
            },
          ]}
          onPress={() => navigation.navigate("ChangePassword")}
          activeOpacity={0.8}
        >
          <View style={styles.optionIcon}>
            <Ionicons
              name="lock-closed-outline"
              size={25}
              color={ORANGE}
            />
          </View>

          <View style={styles.optionContent}>
            <Text
              style={[
                styles.optionTitle,
                { color: theme?.text || TEXT_DARK },
              ]}
            >
              Change Password
            </Text>

            <Text style={styles.optionDescription}>
              Update your current password securely.
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={21}
            color={TEXT_SECONDARY}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.option,
            {
              backgroundColor: theme?.card || "#FFFFFF",
              borderColor: theme?.border || "#E5E7EB",
            },
          ]}
          onPress={() => navigation.navigate("Payment Details")}
          activeOpacity={0.8}
        >
          <View style={styles.optionIcon}>
            <Ionicons
              name="key-outline"
              size={25}
              color={ORANGE}
            />
          </View>

          <View style={styles.optionContent}>
            <Text
              style={[
                styles.optionTitle,
                { color: theme?.text || TEXT_DARK },
              ]}
            >
              Forgot Password
            </Text>

            <Text style={styles.optionDescription}>
              Recover access if you've forgotten your password.
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={21}
            color={TEXT_SECONDARY}
          />
        </TouchableOpacity>

        <View style={styles.securityNote}>
          <Ionicons
            name="information-circle-outline"
            size={22}
            color={ORANGE}
          />

          <Text style={styles.securityNoteText}>
            Use a strong, unique password and never share it with anyone.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 15,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 25,
  },

  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    fontSize: 21,
    fontWeight: "800",
  },

  headerSpacer: {
    width: 44,
  },

  banner: {
    alignItems: "center",
    backgroundColor: LIGHT_ORANGE,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: BORDER_ORANGE,
    paddingVertical: 27,
    paddingHorizontal: 20,
    marginBottom: 30,
  },

  bannerIcon: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 17,
  },

  bannerTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#EA580C",
    textAlign: "center",
  },

  bannerDescription: {
    fontSize: 12,
    lineHeight: 19,
    color: TEXT_SECONDARY,
    textAlign: "center",
    marginTop: 9,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 15,
  },

  option: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 14,
  },

  optionIcon: {
    width: 49,
    height: 49,
    borderRadius: 15,
    backgroundColor: LIGHT_ORANGE,
    alignItems: "center",
    justifyContent: "center",
  },

  optionContent: {
    flex: 1,
    marginLeft: 13,
    marginRight: 8,
  },

  optionTitle: {
    fontSize: 14,
    fontWeight: "800",
  },

  optionDescription: {
    fontSize: 11,
    lineHeight: 17,
    color: TEXT_SECONDARY,
    marginTop: 5,
  },

  securityNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: LIGHT_ORANGE,
    borderRadius: 15,
    padding: 14,
    marginTop: 10,
    gap: 10,
  },

  securityNoteText: {
    flex: 1,
    fontSize: 12,
    color: TEXT_SECONDARY,
    lineHeight: 19,
  },
});