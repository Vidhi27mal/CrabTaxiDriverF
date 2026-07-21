import React, { useContext, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
  Alert
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { ThemeContext } from "../Theme/ThemeContext";

export default function EmailSupport({ navigation }) {

  const { theme } = useContext(ThemeContext);
  const [selectedEmail, setSelectedEmail] = useState("");

  const handleGo = async () => {
    if (!selectedEmail) {
      Alert.alert("Select Email", "Please choose an email first!");
      return;
    }

    const subject =
      selectedEmail === "support@crabtaxi.com"
        ? "Support Request"
        : "General Inquiry";

    const body = "Hello, I need help with...";

    const url = `mailto:${selectedEmail}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    try {
      const supported = await Linking.canOpenURL(url);

      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert("Error", "No email app found on this device");
      }
    } catch (error) {
      console.log("Error opening mail:", error);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>

      {/* CLOSE BUTTON */}
      <TouchableOpacity
        style={styles.closeBtn}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="close" size={26} color={theme.text} />
      </TouchableOpacity>

      {/* EMAIL TITLE BOX */}
      <View style={[
        styles.emailBox,
        { borderColor: theme.primary, backgroundColor: theme.card }
      ]}>
        <Text style={[styles.emailText, { color: theme.primary }]}>
          Email
        </Text>
      </View>

      {/* IMAGE */}
      <Image
        source={require("../assets/support.jpeg")}
        style={styles.image}
        resizeMode="contain"
      />

      {/* MAIN BOX */}
      <View style={[
        styles.greenBox,
        { backgroundColor: theme.primary }
      ]}>

        <Text style={[styles.title, { color: theme.buttonText }]}>
          Say Hello!
        </Text>

        <Text style={[styles.subtitle, { color: theme.buttonText }]}>
          Tell Us, How We Can Help You?
        </Text>

        {/* EMAIL OPTIONS */}
        <TouchableOpacity
          style={[
            styles.emailOption,
            { backgroundColor: theme.card },
            selectedEmail === "support@crabtaxi.com" && styles.selected
          ]}
          onPress={() => setSelectedEmail("support@crabtaxi.com")}
        >
          <Ionicons name="mail-outline" size={18} color={theme.primary} />
          <Text style={[styles.optionText, { color: theme.text }]}>
            support@crabtaxi.com
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.emailOption,
            { backgroundColor: theme.card },
            selectedEmail === "info@crabtaxi.com" && styles.selected
          ]}
          onPress={() => setSelectedEmail("info@crabtaxi.com")}
        >
          <Ionicons name="mail-outline" size={18} color={theme.primary} />
          <Text style={[styles.optionText, { color: theme.text }]}>
            info@crabtaxi.com
          </Text>
        </TouchableOpacity>

        <Text style={[styles.chooseText, { color: theme.buttonText }]}>
          Choose Email
        </Text>

        {/* GO BUTTON */}
        <TouchableOpacity
          style={[styles.goBtn, { backgroundColor: theme.card }]}
          onPress={handleGo}
        >
          <Text style={[styles.goText, { color: theme.primary }]}>
            Go
          </Text>
        </TouchableOpacity>

        {/* BACK */}
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backText, { color: theme.buttonText }]}>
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
    padding: 20
  },

  closeBtn: {
    alignSelf: "flex-start"
  },

  emailBox: {
    borderWidth: 2,
    padding: 12,
    borderRadius: 8,
    marginTop: 20,
    alignItems: "center"
  },

  emailText: {
    fontSize: 18,
    fontWeight: "600"
  },

  image: {
    width: "100%",
    height: 280,
    marginVertical: 20
  },

  greenBox: {
    borderRadius: 25,
    padding: 20,
    alignItems: "center",
    marginTop: 80,
  },

  title: {
    fontSize: 22,
    fontWeight: "700"
  },

  subtitle: {
    fontSize: 13,
    marginBottom: 15
  },

  emailOption: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10
  },

  selected: {
    borderWidth: 2,
    borderColor: "#fff"
  },

  optionText: {
    marginLeft: 10
  },

  chooseText: {
    fontSize: 12,
    marginVertical: 10
  },

  goBtn: {
    width: "100%",
    padding: 12,
    borderRadius: 25,
    alignItems: "center",
    marginBottom: 10
  },

  goText: {
    fontSize: 16,
    fontWeight: "600"
  },

  backText: {
    fontSize: 11,
    textAlign: "center"
  }
});