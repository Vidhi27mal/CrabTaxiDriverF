import React, { useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ScrollView,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemeContext } from "../Theme/ThemeContext";

const ORANGE = "#F97316";
const LIGHT_ORANGE = "#FFF7ED";
const BORDER_ORANGE = "#FED7AA";
const TEXT_DARK = "#1F2937";
const TEXT_SECONDARY = "#64748B";
const BACKGROUND = "#F8FAFC";

export default function ContactSupport({ navigation }) {
  const { theme } = useContext(ThemeContext);

  const backgroundColor = theme?.background || BACKGROUND;
  const cardColor = theme?.card || "#FFFFFF";
  const textColor = theme?.text || TEXT_DARK;
  const primaryColor = theme?.primary || ORANGE;

  const settingsOptions = [
    {
      id: "vehicle",
      title: "Manage Vehicles",
      description: "Manage your vehicle information",
      icon: "car-sport-outline",
      route: "ManageVehicle",
    },
    {
      id: "payment",
      title: "Payment Details",
      description: "View and manage payment information",
      icon: "card-outline",
      route: "Payment Details",
    },
    {
      id: "address",
      title: "Modify Address",
      description: "Update your address information",
      icon: "location-outline",
      route: "Modify Address",
    },
    {
      id: "privacy",
      title: "Privacy",
      description: "Manage your privacy preferences",
      icon: "shield-outline",
      route: "IssueTyped",
    },
    {
      id: "security",
      title: "Security",
      description: "Manage your password and account security",
      icon: "lock-closed-outline",
      route: "Security",
    },
    {
      id: "map",
      title: "Choose Map",
      description: "Choose your preferred map settings",
      icon: "map-outline",
      route: "Security",
    },
  ];

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor }]}
    >
      <StatusBar
        backgroundColor={backgroundColor}
        barStyle="dark-content"
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons
              name="settings-outline"
              size={29}
              color={ORANGE}
            />
          </View>

          <Text
            style={[
              styles.title,
              { color: textColor },
            ]}
          >
            Settings
          </Text>

          <Text style={styles.subtitle}>
            Manage your account and preferences
          </Text>
        </View>

        {/* SETTINGS SECTION */}
        <View style={styles.sectionHeader}>
          <Text
            style={[
              styles.sectionTitle,
              { color: textColor },
            ]}
          >
            Account Settings
          </Text>

          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {settingsOptions.length}
            </Text>
          </View>
        </View>

        {/* SETTINGS OPTIONS */}
        {settingsOptions.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.option,
              {
                backgroundColor: cardColor,
                borderColor: theme?.border || "#E5E7EB",
              },
            ]}
            onPress={() => navigation.navigate(item.route)}
            activeOpacity={0.75}
          >
            <View style={styles.optionIcon}>
              <Ionicons
                name={item.icon}
                size={24}
                color={primaryColor}
              />
            </View>

            <View style={styles.optionContent}>
              <Text
                style={[
                  styles.optionTitle,
                  { color: textColor },
                ]}
              >
                {item.title}
              </Text>

              <Text style={styles.optionDescription}>
                {item.description}
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={21}
              color={TEXT_SECONDARY}
            />
          </TouchableOpacity>
        ))}

        {/* FOOTER CARD */}
        <View style={styles.footerCard}>
          <View style={styles.footerIcon}>
            <Ionicons
              name="help-circle-outline"
              size={25}
              color={ORANGE}
            />
          </View>

          <View style={styles.footerContent}>
            <Text style={styles.footerTitle}>
              Need Help?
            </Text>

            <Text style={styles.footerDescription}>
              Manage your settings to keep your account up to date.
            </Text>
          </View>
        </View>

        <Text style={styles.footerText}>
          CrabTaxi • Settings
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  scrollView: {
    flex: 1,
  },

  container: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 25,
  },

  header: {
    alignItems: "center",
    marginBottom: 30,
  },

  headerIcon: {
    width: 72,
    height: 72,
    borderRadius: 23,
    backgroundColor: LIGHT_ORANGE,
    borderWidth: 1,
    borderColor: BORDER_ORANGE,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },

  title: {
    fontSize: 27,
    fontWeight: "800",
  },

  subtitle: {
    fontSize: 12,
    color: TEXT_SECONDARY,
    marginTop: 7,
    textAlign: "center",
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
  },

  countBadge: {
    minWidth: 25,
    height: 25,
    paddingHorizontal: 7,
    borderRadius: 9,
    backgroundColor: LIGHT_ORANGE,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 9,
  },

  countText: {
    fontSize: 12,
    fontWeight: "800",
    color: ORANGE,
  },

  option: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 13,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.035,
    shadowRadius: 5,
    elevation: 2,
  },

  optionIcon: {
    width: 48,
    height: 48,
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

  footerCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: LIGHT_ORANGE,
    borderWidth: 1,
    borderColor: BORDER_ORANGE,
    borderRadius: 18,
    padding: 15,
    marginTop: 10,
  },

  footerIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  footerContent: {
    flex: 1,
    marginLeft: 12,
  },

  footerTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#EA580C",
  },

  footerDescription: {
    fontSize: 11,
    lineHeight: 17,
    color: TEXT_SECONDARY,
    marginTop: 4,
  },

  footerText: {
    fontSize: 10,
    color: TEXT_SECONDARY,
    textAlign: "center",
    marginTop: 20,
  },
});