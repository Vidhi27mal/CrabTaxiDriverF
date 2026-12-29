import React, { useContext, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  Linking,
} from "react-native";

import Ionicons from "@react-native-vector-icons/ionicons";
import { ThemeContext } from "../Theme/ThemeContext";

export default function CallSupport({ navigation }) {
  const { theme } = useContext(ThemeContext);

  const [selectedOption, setSelectedOption] = useState("");

  const phoneNumber = "tel:+919876543210";

  const handleCall = async () => {
    if (!selectedOption) {
      Alert.alert(
        "Select Option",
        "Please select call option first!"
      );
      return;
    }

    try {
      const supported = await Linking.canOpenURL(phoneNumber);

      if (supported) {
        await Linking.openURL(phoneNumber);
      } else {
        Alert.alert(
          "Error",
          "Calling is not supported on this device"
        );
      }
    } catch (error) {
      Alert.alert(
        "Error",
        "Something went wrong!"
      );
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.background,
        },
      ]}
    >
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          style={[
            styles.closeBtn,
            {
              backgroundColor: theme.card,
              borderColor: theme.primary,
            },
          ]}
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="close"
            size={22}
            color={theme.text}
          />
        </TouchableOpacity>

        <Text
          style={[
            styles.headerTitle,
            {
              color: theme.text,
            },
          ]}
        >
          Support
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      {/* TOP LABEL */}
      <View
        style={[
          styles.emailBox,
          {
            backgroundColor: theme.card,
            borderColor: theme.primary,
          },
        ]}
      >
        <Ionicons
          name="call-outline"
          size={18}
          color={theme.primary}
        />

        <Text
          style={[
            styles.emailText,
            {
              color: theme.primary,
            },
          ]}
        >
          Call Support
        </Text>
      </View>

      {/* IMAGE */}
      <View style={styles.imageContainer}>
        <Image
          source={require("../assets/support.png")}
          style={styles.image}
          resizeMode="contain"
        />
      </View>

      {/* MAIN CARD */}
      <View
        style={[
          styles.supportCard,
          {
            backgroundColor: theme.card,
          },
        ]}
      >
        {/* ICON */}
        <View
          style={[
            styles.iconCircle,
            {
              backgroundColor: theme.primary,
            },
          ]}
        >
          <Ionicons
            name="call"
            size={28}
            color="#FFFFFF"
          />
        </View>

        {/* TITLE */}
        <Text
          style={[
            styles.title,
            {
              color: theme.text,
            },
          ]}
        >
          Need Help?
        </Text>

        <Text
          style={[
            styles.subtitle,
            {
              color: theme.subText,
            },
          ]}
        >
          Connect with our support agent directly
          for quick assistance.
        </Text>

        {/* OPTION LABEL */}
        <Text
          style={[
            styles.sectionLabel,
            {
              color: theme.text,
            },
          ]}
        >
          Choose connection method
        </Text>

        {/* CALL OPTION */}
        <TouchableOpacity
          style={[
            styles.callOption,
            {
              backgroundColor: theme.background,
              borderColor:
                selectedOption === "call"
                  ? theme.primary
                  : theme.subText + "30",
            },
            selectedOption === "call" && {
              borderWidth: 2,
            },
          ]}
          onPress={() => setSelectedOption("call")}
          activeOpacity={0.8}
        >
          <View
            style={[
              styles.optionIcon,
              {
                backgroundColor:
                  selectedOption === "call"
                    ? theme.primary
                    : theme.primary + "18",
              },
            ]}
          >
            <Ionicons
              name="call-outline"
              size={20}
              color={theme.primary}
            />
          </View>

          <View style={styles.optionContent}>
            <Text
              style={[
                styles.optionTitle,
                {
                  color: theme.text,
                },
              ]}
            >
              Call Support Agent
            </Text>

            <Text
              style={[
                styles.optionSubtitle,
                {
                  color: theme.subText,
                },
              ]}
            >
              Speak directly with our team
            </Text>
          </View>

          <Ionicons
            name={
              selectedOption === "call"
                ? "checkmark-circle"
                : "ellipse-outline"
            }
            size={23}
            color={
              selectedOption === "call"
                ? theme.primary
                : theme.subText
            }
          />
        </TouchableOpacity>

        {/* PHONE NUMBER */}
        <View style={styles.phoneContainer}>
          <Ionicons
            name="call"
            size={17}
            color={theme.primary}
          />

          <Text
            style={[
              styles.phoneText,
              {
                color: theme.text,
              },
            ]}
          >
            +91 98765 43210
          </Text>
        </View>

        {/* CALL BUTTON */}
        <TouchableOpacity
          style={[
            styles.goBtn,
            {
              backgroundColor: theme.primary,
            },
          ]}
          onPress={handleCall}
          activeOpacity={0.85}
        >
          <Ionicons
            name="call"
            size={20}
            color="#FFFFFF"
          />

          <Text style={styles.goText}>
            Call Now
          </Text>
        </TouchableOpacity>

        {/* BACK */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back"
            size={15}
            color={theme.subText}
          />

          <Text
            style={[
              styles.backText,
              {
                color: theme.subText,
              },
            ]}
          >
            Want to change mode of connect? Go Back
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },

  /* HEADER */

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 15,
    marginBottom: 15,
  },

  closeBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",

    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
  },

  headerSpacer: {
    width: 42,
  },

  /* TOP LABEL */

  emailBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    borderWidth: 1,
    borderRadius: 14,

    paddingVertical: 11,

    marginBottom: 8,
  },

  emailText: {
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 8,
  },

  /* IMAGE */

  imageContainer: {
    width: "100%",
    height: 220,
    justifyContent: "center",
    alignItems: "center",
  },

  image: {
    width: "85%",
    height: "100%",
  },

  /* MAIN CARD */

  supportCard: {
    borderRadius: 26,
    padding: 22,

    marginTop: 10,

    elevation: 6,

    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 5,
    },
  },

  iconCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,

    justifyContent: "center",
    alignItems: "center",

    alignSelf: "center",

    marginBottom: 12,
  },

  title: {
    fontSize: 23,
    fontWeight: "800",
    textAlign: "center",
  },

  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",

    marginTop: 6,
    marginBottom: 20,

    paddingHorizontal: 10,
  },

  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 9,
  },

  /* CALL OPTION */

  callOption: {
    flexDirection: "row",
    alignItems: "center",

    borderWidth: 1,

    borderRadius: 16,

    padding: 12,

    marginBottom: 12,
  },

  optionIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,

    justifyContent: "center",
    alignItems: "center",
  },

  optionContent: {
    flex: 1,
    marginLeft: 12,
  },

  optionTitle: {
    fontSize: 14,
    fontWeight: "700",
  },

  optionSubtitle: {
    fontSize: 11,
    marginTop: 3,
  },

  /* PHONE */

  phoneContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",

    marginVertical: 7,
  },

  phoneText: {
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 7,
    letterSpacing: 0.5,
  },

  /* CALL BUTTON */

  goBtn: {
    width: "100%",

    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",

    paddingVertical: 14,

    borderRadius: 16,

    marginTop: 10,

    elevation: 4,
  },

  goText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    marginLeft: 8,
  },



  backButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",

    marginTop: 15,
  },

  backText: {
    fontSize: 11,
    marginLeft: 5,
  },
});