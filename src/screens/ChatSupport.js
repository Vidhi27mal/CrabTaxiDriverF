import React, { useContext, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { ThemeContext } from "../Theme/ThemeContext";

export default function CallSupport({ navigation }) {

  const { theme } = useContext(ThemeContext);
  const [selectedOption, setSelectedOption] = useState("");

  const handleGo = () => {
    if (!selectedOption) {
      Alert.alert("Select Option", "Please select chat option first!");
      return;
    }

    navigation.navigate("Chatting");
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
          Chat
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
          Say Hello!
        </Text>

        <Text style={[styles.subtitle, { color: (theme.buttonText || "#fff") + "cc" }]}>
          Tell Us, How We Can Help You?
        </Text>

        {/* OPTION */}
        <TouchableOpacity
          style={[
            styles.emailOption,
            { backgroundColor: theme.card },
            selectedOption === "chat" && {
              borderWidth: 2,
              borderColor: theme.buttonText || "#fff"
            }
          ]}
          onPress={() => setSelectedOption("chat")}
        >
          <Ionicons
            name="chatbubble-ellipses-outline"
            size={18}
            color={theme.text}
          />
          <Text style={[styles.optionText, { color: theme.text }]}>
            Chat With Live Agent
          </Text>
        </TouchableOpacity>

        {/* LABEL */}
        <Text style={[styles.chooseText, { color: (theme.buttonText || "#fff") + "cc" }]}>
          Response time less than 12 sec
        </Text>

        {/* BUTTON */}
        <TouchableOpacity
          style={[styles.goBtn, { backgroundColor: theme.card }]}
          onPress={handleGo}
        >
          <Text style={[styles.goText, { color: theme.primary }]}>
            Initiate Chat
          </Text>
        </TouchableOpacity>

        {/* BACK */}
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backText, { color: (theme.buttonText || "#fff") + "cc" }]}>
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