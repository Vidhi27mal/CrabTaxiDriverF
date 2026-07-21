import React, { useContext, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  Linking
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { ThemeContext } from "../Theme/ThemeContext";

export default function CallSupport({ navigation }) {

  const { theme } = useContext(ThemeContext);
  const [selectedOption, setSelectedOption] = useState("");

  const phoneNumber = "tel:+919876543210";

  const handleCall = async () => {
    if (!selectedOption) {
      Alert.alert("Select Option", "Please select call option first!");
      return;
    }

    try {
      const supported = await Linking.canOpenURL(phoneNumber);

      if (supported) {
        await Linking.openURL(phoneNumber);
      } else {
        Alert.alert("Error", "Calling not supported on this device");
      }
    } catch (error) {
      Alert.alert("Error", "Something went wrong!");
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

      {/* TITLE */}
      <View style={[
        styles.emailBox,
        { borderColor: theme.primary, backgroundColor: theme.card }
      ]}>
        <Text style={[styles.emailText, { color: theme.primary }]}>
          Call
        </Text>
      </View>

      {/* IMAGE */}
      <Image
        source={require("../assets/support.jpeg")}
        style={styles.image}
        resizeMode="contain"
      />

      {/* MAIN BOX */}
      <View style={[styles.greenBox, { backgroundColor: theme.primary }]}>

        <Text style={[styles.title, { color: theme.buttonText || "#fff" }]}>
          Call Support
        </Text>

        <Text style={[styles.subtitle, { color: theme.buttonText + "cc" || "#eafff2" }]}>
          Tap below to connect instantly
        </Text>

        {/* CALL OPTION */}
        <TouchableOpacity
          style={[
            styles.emailOption,
            {
              backgroundColor: theme.card
            },
            selectedOption === "call" && {
              borderWidth: 2,
              borderColor: theme.buttonText || "#fff"
            }
          ]}
          onPress={() => setSelectedOption("call")}
        >
          <Ionicons
            name="call-outline"
            size={18}
            color={theme.text}
          />
          <Text style={[styles.optionText, { color: theme.text }]}>
            Call Support Agent
          </Text>
        </TouchableOpacity>

        {/* NUMBER */}
        <Text style={[styles.phoneText, { color: theme.buttonText || "#fff" }]}>
          +91 98765 43210
        </Text>

        {/* BUTTON */}
        <TouchableOpacity
          style={[styles.goBtn, { backgroundColor: theme.card }]}
          onPress={handleCall}
        >
          <Text style={[styles.goText, { color: theme.primary }]}>
            Call Now
          </Text>
        </TouchableOpacity>

        {/* BACK */}
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backText, { color: theme.buttonText + "cc" || "#eafff2" }]}>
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
    marginTop: 10,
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

  optionText: {
    marginLeft: 10
  },

  phoneText: {
    fontSize: 16,
    marginVertical: 10,
    fontWeight: "600"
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