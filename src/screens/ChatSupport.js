import React, { useContext, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  StatusBar,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { ThemeContext } from "../Theme/ThemeContext";

export default function CallSupport({ navigation }) {
  const { theme } = useContext(ThemeContext);
  const [selectedOption, setSelectedOption] = useState("");

  const ORANGE = "#F97316";
  const DARK_ORANGE = "#EA580C";
  const LIGHT_ORANGE = "#FFF7ED";
  const TEXT_DARK = "#1C1917";
  const TEXT_MUTED = "#78716C";

  const handleGo = () => {
    if (!selectedOption) {
      Alert.alert(
        "Select Option",
        "Please select chat option first!"
      );
      return;
    }

    navigation.navigate("Chatting");
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background },
      ]}
    >
      <StatusBar
        barStyle="dark-content"
        backgroundColor={theme.background}
      />

      {/* CLOSE BUTTON */}
      <TouchableOpacity
        style={[
          styles.closeBtn,
          {
            backgroundColor: theme.card,
            borderColor: ORANGE + "30",
          },
        ]}
        onPress={() => navigation.goBack()}
        activeOpacity={0.8}
      >
        <Ionicons
          name="close"
          size={22}
          color={TEXT_DARK}
        />
      </TouchableOpacity>

      {/* TOP TITLE */}
      <View style={styles.topSection}>
        <View
          style={[
            styles.titleBadge,
            {
              backgroundColor: LIGHT_ORANGE,
              borderColor: ORANGE + "35",
            },
          ]}
        >
          <Ionicons
            name="chatbubble-ellipses"
            size={17}
            color={ORANGE}
          />

          <Text
            style={[
              styles.emailText,
              { color: ORANGE },
            ]}
          >
            Chat Support
          </Text>
        </View>
      </View>

      {/* IMAGE */}
      <View style={styles.imageWrapper}>
        <View
          style={[
            styles.imageGlow,
            { backgroundColor: ORANGE + "12" },
          ]}
        />

        <Image
          source={require("../assets/support.png")}
          style={styles.image}
          resizeMode="contain"
        />
      </View>

      {/* MAIN CARD */}
      <View
        style={[
          styles.greenBox,
          {
            backgroundColor: ORANGE,
          },
        ]}
      >
        {/* SMALL ICON */}
        <View style={styles.iconCircle}>
          <Ionicons
            name="chatbubbles"
            size={24}
            color={ORANGE}
          />
        </View>

        <Text style={styles.title}>
          Say Hello! 👋
        </Text>

        <Text style={styles.subtitle}>
          Tell us how we can help you
        </Text>

        {/* CHAT OPTION */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={[
            styles.emailOption,
            selectedOption === "chat" && styles.selectedOption,
          ]}
          onPress={() => setSelectedOption("chat")}
        >
          <View style={styles.optionIcon}>
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={22}
              color={ORANGE}
            />
          </View>

          <View style={styles.optionContent}>
            <Text style={styles.optionText}>
              Chat With Live Agent
            </Text>

            <Text style={styles.optionSubText}>
              Get instant assistance from our team
            </Text>
          </View>

          <View
            style={[
              styles.radio,
              selectedOption === "chat" &&
                styles.radioSelected,
            ]}
          >
            {selectedOption === "chat" && (
              <View style={styles.radioDot} />
            )}
          </View>
        </TouchableOpacity>

        {/* RESPONSE TIME */}
        <View style={styles.responseRow}>
          <Ionicons
            name="flash"
            size={15}
            color="#FFF7ED"
          />

          <Text style={styles.chooseText}>
            Average response time: less than 12 sec
          </Text>
        </View>

        {/* INITIATE CHAT */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.goBtn}
          onPress={handleGo}
        >
          <Text style={styles.goText}>
            Initiate Chat
          </Text>

          <Ionicons
            name="arrow-forward"
            size={20}
            color={ORANGE}
          />
        </TouchableOpacity>

        {/* BACK */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Ionicons
            name="swap-horizontal-outline"
            size={15}
            color="#FFEDD5"
          />

          <Text style={styles.backText}>
            Want to change your mode of connection?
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
    paddingTop: 12,
  },

  closeBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,

    justifyContent: "center",
    alignItems: "center",

    borderWidth: 1,

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },

    elevation: 3,
  },

  topSection: {
    alignItems: "center",
    marginTop: 12,
  },

  titleBadge: {
    flexDirection: "row",
    alignItems: "center",

    paddingHorizontal: 16,
    paddingVertical: 9,

    borderRadius: 25,
    borderWidth: 1,
  },

  emailText: {
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 7,
  },

  imageWrapper: {
    height: 250,
    width: "100%",

    justifyContent: "center",
    alignItems: "center",

    marginTop: 8,
    marginBottom: -20,
  },

  imageGlow: {
    position: "absolute",

    width: 210,
    height: 210,

    borderRadius: 105,
  },

  image: {
    width: "100%",
    height: 250,
  },

  greenBox: {
    borderRadius: 28,

    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 20,

    alignItems: "center",

    shadowColor: "#EA580C",
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: {
      width: 0,
      height: 8,
    },

    elevation: 10,
  },

  iconCircle: {
    width: 48,
    height: 48,

    borderRadius: 24,

    backgroundColor: "#FFFFFF",

    justifyContent: "center",
    alignItems: "center",

    marginBottom: 10,
  },

  title: {
    color: "#FFFFFF",

    fontSize: 24,
    fontWeight: "800",

    letterSpacing: 0.2,
  },

  subtitle: {
    color: "#FFF7ED",

    fontSize: 13,
    marginTop: 4,
    marginBottom: 18,
  },

  emailOption: {
    width: "100%",

    flexDirection: "row",
    alignItems: "center",

    backgroundColor: "#FFFFFF",

    padding: 12,

    borderRadius: 16,

    borderWidth: 2,
    borderColor: "transparent",

    marginBottom: 12,
  },

  selectedOption: {
    borderColor: "#FED7AA",
    backgroundColor: "#FFF7ED",
  },

  optionIcon: {
    width: 42,
    height: 42,

    borderRadius: 13,

    backgroundColor: "#FFF7ED",

    justifyContent: "center",
    alignItems: "center",
  },

  optionContent: {
    flex: 1,
    marginLeft: 11,
  },

  optionText: {
    color: "#1C1917",

    fontSize: 15,
    fontWeight: "700",
  },

  optionSubText: {
    color: "#78716C",

    fontSize: 11,

    marginTop: 3,
  },

  radio: {
    width: 22,
    height: 22,

    borderRadius: 11,

    borderWidth: 2,
    borderColor: "#D6D3D1",

    justifyContent: "center",
    alignItems: "center",
  },

  radioSelected: {
    borderColor: "#F97316",
  },

  radioDot: {
    width: 10,
    height: 10,

    borderRadius: 5,

    backgroundColor: "#F97316",
  },

  responseRow: {
    flexDirection: "row",
    alignItems: "center",

    marginBottom: 14,
  },

  chooseText: {
    color: "#FFF7ED",

    fontSize: 11,

    marginLeft: 5,
  },

  goBtn: {
    width: "100%",

    flexDirection: "row",

    justifyContent: "center",
    alignItems: "center",

    backgroundColor: "#FFFFFF",

    paddingVertical: 14,

    borderRadius: 25,

    marginBottom: 13,

    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },

    elevation: 4,
  },

  goText: {
    color: "#EA580C",

    fontSize: 16,
    fontWeight: "800",

    marginRight: 8,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
  },

  backText: {
    color: "#FFEDD5",

    fontSize: 10,

    marginLeft: 5,
  },
});