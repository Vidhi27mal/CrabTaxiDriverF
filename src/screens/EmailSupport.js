import React, { useContext, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
  Alert,
  StatusBar,
  ScrollView,
} from "react-native";

import Ionicons from "@react-native-vector-icons/ionicons";

import { ThemeContext } from "../Theme/ThemeContext";

const ORANGE = "#F97316";
const DARK_ORANGE = "#EA580C";
const LIGHT_ORANGE = "#FFF7ED";
const BORDER_ORANGE = "#FED7AA";
const MUTED = "#78716C";

export default function EmailSupport({ navigation }) {
  const { theme } = useContext(ThemeContext);

  const [selectedEmail, setSelectedEmail] = useState("");
  const [openingEmail, setOpeningEmail] = useState(false);

  const emailOptions = [
    {
      email: "support@crabtaxi.com",
      title: "Customer Support",
      subtitle: "Help with rides, payments, and issues",
      icon: "headset-outline",
      subject: "Support Request",
    },
    {
      email: "info@crabtaxi.com",
      title: "General Enquiries",
      subtitle: "Questions and general information",
      icon: "mail-outline",
      subject: "General Inquiry",
    },
  ];

  const handleGo = async () => {
    if (!selectedEmail) {
      Alert.alert(
        "Select an Email",
        "Please choose an email address to continue."
      );
      return;
    }

    if (openingEmail) return;

    const selectedOption = emailOptions.find(
      (item) => item.email === selectedEmail
    );

    const subject =
      selectedOption?.subject || "General Inquiry";

    const body = "Hello, I need help with...\n\n";

    const url =
      `mailto:${selectedEmail}` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;

    try {
      setOpeningEmail(true);

      await Linking.openURL(url);
    } catch (error) {
      console.log(
        "ERROR OPENING EMAIL:",
        error.message
      );

      Alert.alert(
        "Unable to Open Email",
        "No compatible email application could be opened on this device."
      );
    } finally {
      setOpeningEmail(false);
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background },
      ]}
    >
      <StatusBar
        backgroundColor={theme.background}
        barStyle="dark-content"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.closeBtn,
              {
                backgroundColor: theme.card,
                borderColor: theme.border || "#E7E5E4",
              },
            ]}
            onPress={() => navigation.goBack()}
          >
            <Ionicons
              name="close"
              size={23}
              color={theme.text}
            />
          </TouchableOpacity>

          <View style={styles.headerTitleContainer}>
            <Text
              style={[
                styles.headerTitle,
                { color: theme.text },
              ]}
            >
              Email Support
            </Text>

            <Text style={styles.headerSubtitle}>
              We're here to help you
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Ionicons
              name="mail"
              size={23}
              color={ORANGE}
            />
          </View>
        </View>

        {/* SUPPORT IMAGE */}
        <View style={styles.imageContainer}>
          <View style={styles.imageBackground} />

          <Image
            source={require("../assets/support.png")}
            style={styles.image}
            resizeMode="contain"
          />
        </View>

        {/* INTRODUCTION */}
        <View style={styles.introContainer}>
          <View style={styles.titleBadge}>
            <Ionicons
              name="chatbubble-ellipses"
              size={15}
              color={ORANGE}
            />

            <Text style={styles.badgeText}>
              EMAIL ASSISTANCE
            </Text>
          </View>

          <Text
            style={[
              styles.title,
              { color: theme.text },
            ]}
          >
            Say Hello! 👋
          </Text>

          <Text style={styles.subtitle}>
            Have a question or need assistance? Choose
            the right email address and we'll help you
            get started.
          </Text>
        </View>

        {/* EMAIL OPTIONS */}
        <View style={styles.optionsHeader}>
          <Text
            style={[
              styles.sectionTitle,
              { color: theme.text },
            ]}
          >
            Choose your contact
          </Text>

          <Text style={styles.optionalText}>
            Select one option
          </Text>
        </View>

        {emailOptions.map((item) => {
          const isSelected =
            selectedEmail === item.email;

          return (
            <TouchableOpacity
              key={item.email}
              activeOpacity={0.8}
              onPress={() =>
                setSelectedEmail(item.email)
              }
              style={[
                styles.emailOption,
                {
                  backgroundColor: theme.card,
                  borderColor: isSelected
                    ? ORANGE
                    : theme.border || "#E7E5E4",
                },
                isSelected && styles.selectedOption,
              ]}
            >
              <View
                style={[
                  styles.optionIconContainer,
                  {
                    backgroundColor: LIGHT_ORANGE,
                  },
                ]}
              >
                <Ionicons
                  name={item.icon}
                  size={23}
                  color={ORANGE}
                />
              </View>

              <View style={styles.optionContent}>
                <Text
                  style={[
                    styles.optionTitle,
                    { color: theme.text },
                  ]}
                >
                  {item.title}
                </Text>

                <Text style={styles.optionSubtitle}>
                  {item.subtitle}
                </Text>

                <Text style={styles.emailAddress}>
                  {item.email}
                </Text>
              </View>

              <View
                style={[
                  styles.radio,
                  isSelected && styles.radioSelected,
                ]}
              >
                {isSelected && (
                  <View style={styles.radioDot} />
                )}
              </View>
            </TouchableOpacity>
          );
        })}

        {/* RESPONSE INFORMATION */}
        <View style={styles.infoBox}>
          <View style={styles.infoIcon}>
            <Ionicons
              name="information-circle-outline"
              size={21}
              color={ORANGE}
            />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>
              How it works
            </Text>

            <Text style={styles.infoText}>
              Your email application will open with the
              selected address and a suggested subject.
              You can edit your message before sending it.
            </Text>
          </View>
        </View>

        {/* OPEN EMAIL BUTTON */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleGo}
          disabled={openingEmail}
          style={[
            styles.goBtn,
            openingEmail && styles.disabledButton,
          ]}
        >
          <Ionicons
            name="mail-open-outline"
            size={21}
            color="#FFFFFF"
          />

          <Text style={styles.goText}>
            {openingEmail
              ? "Opening Email..."
              : "Continue to Email"}
          </Text>

          {!openingEmail && (
            <Ionicons
              name="arrow-forward"
              size={20}
              color="#FFFFFF"
            />
          )}
        </TouchableOpacity>

        {/* BACK BUTTON */}
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back-outline"
            size={16}
            color={ORANGE}
          />

          <Text style={styles.backText}>
            Want to change your support mode?
          </Text>
        </TouchableOpacity>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },

  closeBtn: {
    width: 43,
    height: 43,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitleContainer: {
    flex: 1,
    marginLeft: 13,
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.4,
  },

  headerSubtitle: {
    fontSize: 11,
    color: MUTED,
    marginTop: 4,
  },

  headerIcon: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: LIGHT_ORANGE,
    alignItems: "center",
    justifyContent: "center",
  },

  imageContainer: {
    height: 195,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 3,
    marginBottom: 12,
    position: "relative",
  },

  imageBackground: {
    position: "absolute",
    width: 155,
    height: 155,
    borderRadius: 78,
    backgroundColor: LIGHT_ORANGE,
  },

  image: {
    width: "90%",
    height: 190,
  },

  introContainer: {
    alignItems: "center",
    marginBottom: 25,
  },

  titleBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: LIGHT_ORANGE,
    borderColor: BORDER_ORANGE,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginBottom: 12,
  },

  badgeText: {
    fontSize: 10,
    color: DARK_ORANGE,
    fontWeight: "800",
    letterSpacing: 0.8,
    marginLeft: 6,
  },

  title: {
    fontSize: 25,
    fontWeight: "900",
    textAlign: "center",
  },

  subtitle: {
    color: MUTED,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 9,
    paddingHorizontal: 7,
  },

  optionsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
  },

  optionalText: {
    color: MUTED,
    fontSize: 10,
  },

  emailOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 18,
    borderWidth: 1.2,
    marginBottom: 12,
  },

  selectedOption: {
    borderWidth: 1.8,
    backgroundColor: LIGHT_ORANGE,
  },

  optionIconContainer: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },

  optionContent: {
    flex: 1,
    marginLeft: 12,
    marginRight: 7,
  },

  optionTitle: {
    fontSize: 13,
    fontWeight: "800",
  },

  optionSubtitle: {
    fontSize: 10,
    color: MUTED,
    marginTop: 4,
    lineHeight: 15,
  },

  emailAddress: {
    color: DARK_ORANGE,
    fontSize: 11,
    fontWeight: "700",
    marginTop: 6,
  },

  radio: {
    width: 21,
    height: 21,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: "#D6D3D1",
    alignItems: "center",
    justifyContent: "center",
  },

  radioSelected: {
    borderColor: ORANGE,
  },

  radioDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: ORANGE,
  },

  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: LIGHT_ORANGE,
    borderRadius: 16,
    padding: 14,
    marginTop: 5,
    marginBottom: 20,
  },

  infoIcon: {
    marginTop: 1,
  },

  infoContent: {
    flex: 1,
    marginLeft: 10,
  },

  infoTitle: {
    color: DARK_ORANGE,
    fontSize: 12,
    fontWeight: "800",
  },

  infoText: {
    color: "#78716C",
    fontSize: 10,
    lineHeight: 16,
    marginTop: 5,
  },

  goBtn: {
    minHeight: 55,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: DARK_ORANGE,
    borderRadius: 17,
    paddingHorizontal: 18,
    gap: 11,
  },

  disabledButton: {
    opacity: 0.7,
  },

  goText: {
    flex: 1,
    textAlign: "center",
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    paddingVertical: 8,
  },

  backText: {
    color: ORANGE,
    fontSize: 11,
    fontWeight: "700",
    marginLeft: 7,
  },

  bottomSpace: {
    height: 12,
  },
});