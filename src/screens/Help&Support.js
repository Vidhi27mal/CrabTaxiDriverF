import React, { useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { ThemeContext } from "../Theme/ThemeContext";

const ORANGE = "#F97316";
const DARK_ORANGE = "#EA580C";
const LIGHT_ORANGE = "#FFF7ED";
const BORDER = "#FED7AA";
const TEXT_DARK = "#1F2937";
const TEXT_SECONDARY = "#64748B";

export default function ContactSupport({ navigation }) {
  const { theme } = useContext(ThemeContext);

  const supportOptions = [
    {
      title: "Chat Support With Us",
      subtitle: "Get assistance through chat",
      icon: "chatbubble-ellipses-outline",
      route: "ChatSupport",
    },
    {
      title: "Call With Us",
      subtitle: "Speak directly with our team",
      icon: "call-outline",
      route: "CallSupport",
    },
    {
      title: "Email Support",
      subtitle: "Send us your questions",
      icon: "mail-outline",
      route: "EmailSupport",
    },
    {
      title: "FAQs",
      subtitle: "Find answers to common questions",
      icon: "help-circle-outline",
      route: "FAQ",
    },
  ];

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background || "#F8FAFC" },
      ]}
    >
      <StatusBar
        backgroundColor={theme.background || "#F8FAFC"}
        barStyle="dark-content"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons
              name="headset-outline"
              size={30}
              color={ORANGE}
            />
          </View>

          <Text style={[styles.title, { color: TEXT_DARK }]}>
            Help & Support
          </Text>

          <Text style={styles.subtitle}>
            We're here to help you with your rides and account.
          </Text>
        </View>

        {/* SUPPORT OPTIONS */}
        <Text style={styles.sectionTitle}>How can we help you?</Text>

        {supportOptions.map((item, index) => (
          <TouchableOpacity
            key={index}
            activeOpacity={0.8}
            style={[
              styles.option,
              {
                backgroundColor: theme.card || "#FFFFFF",
                borderColor: theme.border || "#E5E7EB",
              },
            ]}
            onPress={() => navigation.navigate(item.route)}
          >
            <View style={styles.optionIcon}>
              <Ionicons
                name={item.icon}
                size={23}
                color={ORANGE}
              />
            </View>

            <View style={styles.optionContent}>
              <Text
                style={[
                  styles.optionText,
                  { color: theme.text || TEXT_DARK },
                ]}
              >
                {item.title}
              </Text>

              <Text style={styles.optionSubtitle}>
                {item.subtitle}
              </Text>
            </View>

            <View style={styles.arrowContainer}>
              <Ionicons
                name="chevron-forward"
                size={19}
                color={ORANGE}
              />
            </View>
          </TouchableOpacity>
        ))}

        {/* EMERGENCY */}
        <View style={styles.emergencySection}>
          <View style={styles.emergencyHeader}>
            <Ionicons
              name="alert-circle-outline"
              size={24}
              color="#DC2626"
            />

            <Text style={styles.emergencyTitle}>
              Need urgent assistance?
            </Text>
          </View>

          <Text style={styles.emergencyDescription}>
            If you're in immediate danger, contact the appropriate local
            emergency services.
          </Text>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.emergencyButton}
            onPress={() => {
              // Connect this button to your verified emergency
              // calling or emergency-support flow.
            }}
          >
            <Ionicons
              name="shield-checkmark-outline"
              size={21}
              color="#FFFFFF"
            />

            <Text style={styles.emergencyButtonText}>
              Emergency Assistance
            </Text>
          </TouchableOpacity>
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Ionicons
            name="checkmark-circle-outline"
            size={17}
            color={ORANGE}
          />

          <Text style={styles.footerText}>
            CrabTaxi Support Team
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },

  scrollContent: {
    paddingTop: 25,
    paddingBottom: 35,
  },

  header: {
    alignItems: "center",
    marginTop: 15,
    marginBottom: 32,
  },

  headerIcon: {
    width: 76,
    height: 76,
    borderRadius: 25,
    backgroundColor: LIGHT_ORANGE,
    borderWidth: 1,
    borderColor: BORDER,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 17,
  },

  title: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: 0.3,
    textAlign: "center",
  },

  subtitle: {
    fontSize: 13,
    color: TEXT_SECONDARY,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 9,
    paddingHorizontal: 12,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: TEXT_DARK,
    marginBottom: 15,
  },

  option: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 13,
    minHeight: 83,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 7,
    elevation: 2,
  },

  optionIcon: {
    width: 49,
    height: 49,
    borderRadius: 15,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
  },

  optionContent: {
    flex: 1,
    marginLeft: 14,
    marginRight: 8,
  },

  optionText: {
    fontSize: 15,
    fontWeight: "700",
  },

  optionSubtitle: {
    fontSize: 11,
    color: TEXT_SECONDARY,
    marginTop: 5,
    lineHeight: 16,
  },

  arrowContainer: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
  },

  emergencySection: {
    backgroundColor: "#FEF2F2",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#FECACA",
    padding: 18,
    marginTop: 15,
  },

  emergencyHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  emergencyTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "800",
    color: "#991B1B",
  },

  emergencyDescription: {
    color: "#7F1D1D",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 10,
    marginBottom: 17,
  },

  emergencyButton: {
    backgroundColor: "#DC2626",
    borderRadius: 14,
    minHeight: 49,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    paddingHorizontal: 12,
  },

  emergencyButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },

  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 27,
    gap: 7,
  },

  footerText: {
    color: TEXT_SECONDARY,
    fontSize: 12,
    fontWeight: "600",
  },
});