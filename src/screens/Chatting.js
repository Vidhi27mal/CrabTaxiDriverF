import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  SafeAreaView
} from "react-native";

export default function ChatScreen() {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
  
    setMessages([
      {
        id: "1",
        text: "Hi  Hello! How can we help you today?",
        sender: "bot"
      }
    ]);
  }, []);

  const handleUserOption = (option) => {
    let botReply = "";

    switch (option) {
      case "Ride Issue":
        botReply = "Please tell us your ride issue. Our team will assist you.";
        break;

      case "Payment Issue":
        botReply = "Payment issues are usually resolved within 24 hours.";
        break;

      case "Account Help":
        botReply = "You can manage your account from the settings section.";
        break;

      case "Talk to Agent":
        botReply = "Connecting you to a live agent... Please wait.";
        break;

      default:
        botReply = "Please select a valid option.";
    }

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        text: option,
        sender: "user"
      },
      {
        id: Date.now().toString() + "bot",
        text: botReply,
        sender: "bot"
      }
    ]);
  };

  const renderMessage = ({ item }) => (
    <View
      style={[
        styles.message,
        item.sender === "user" ? styles.userMessage : styles.botMessage
      ]}
    >
      <Text style={styles.messageText}>{item.text}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Support Chat</Text>
      </View>

      {/* CHAT LIST */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={{ padding: 10 }}
      />

      {/* QUICK OPTIONS */}
      <View style={styles.optionsContainer}>
        <TouchableOpacity
          style={styles.optionBtn}
          onPress={() => handleUserOption("Ride Issue")}
        >
          <Text style={styles.optionText}>Ride Issue</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionBtn}
          onPress={() => handleUserOption("Payment Issue")}
        >
          <Text style={styles.optionText}>Payment Issue</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionBtn}
          onPress={() => handleUserOption("Account Help")}
        >
          <Text style={styles.optionText}>Account Help</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.optionBtn}
          onPress={() => handleUserOption("Talk to Agent")}
        >
          <Text style={styles.optionText}>Talk to Agent</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5"
  },

  header: {
    backgroundColor: "#00bf63",
    padding: 15,
    alignItems: "center"
  },

  headerText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold"
  },

  message: {
    padding: 12,
    borderRadius: 10,
    marginVertical: 5,
    maxWidth: "75%"
  },

  userMessage: {
    backgroundColor: "#00bf63",
    alignSelf: "flex-end"
  },

  botMessage: {
    backgroundColor: "#e0e0e0",
    alignSelf: "flex-start"
  },

  messageText: {
    color: "#000",
    fontSize: 14
  },

  optionsContainer: {
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#ddd"
  },

  optionBtn: {
    backgroundColor: "#00bf63",
    padding: 12,
    borderRadius: 8,
    marginVertical: 5
  },

  optionText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "500"
  }
});