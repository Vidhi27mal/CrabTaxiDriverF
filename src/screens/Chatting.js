import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { SafeAreaView } from "react-native-safe-area-context";

const ORANGE = "#F97316";
const DARK_ORANGE = "#EA580C";
const LIGHT_ORANGE = "#FFF7ED";
const BORDER_ORANGE = "#FED7AA";
const TEXT_DARK = "#1F2937";
const TEXT_MUTED = "#64748B";
const BACKGROUND = "#F8FAFC";

const supportOptions = [
  {
    id: "ride",
    title: "Ride Issue",
    description: "Problems with your current ride",
    icon: "car-sport-outline",
    option: "Ride Issue",
  },
  {
    id: "payment",
    title: "Payment Issue",
    description: "Payment, refund or transaction help",
    icon: "card-outline",
    option: "Payment Issue",
  },
  {
    id: "account",
    title: "Account Help",
    description: "Profile and account assistance",
    icon: "person-outline",
    option: "Account Help",
  },
  {
    id: "agent",
    title: "Talk to Agent",
    description: "Connect with our support team",
    icon: "headset-outline",
    option: "Talk to Agent",
  },
];

export default function ChatScreen() {
  const [messages, setMessages] = useState([]);
  const flatListRef = useRef(null);

  useEffect(() => {
    setMessages([
      {
        id: "welcome",
        text: "Hi 👋 Welcome to CrabTaxi Support! How can we help you today?",
        sender: "bot",
      },
    ]);
  }, []);

  const handleUserOption = (option) => {
    let botReply = "";

    switch (option) {
      case "Ride Issue":
        botReply =
          "Please tell us your ride issue. Our support team will assist you.";
        break;

      case "Payment Issue":
        botReply =
          "Payment issues may require a review. Please share your transaction details with our support team for assistance.";
        break;

      case "Account Help":
        botReply =
          "You can manage your account from the Settings section. Let us know if you need further assistance.";
        break;

      case "Talk to Agent":
        botReply =
          "You have selected live agent support. Live agent connection is not configured in this screen yet.";
        break;

      default:
        botReply = "Please select a valid option.";
    }

    const timestamp = Date.now().toString();

    setMessages((previousMessages) => [
      ...previousMessages,
      {
        id: `${timestamp}-user`,
        text: option,
        sender: "user",
      },
      {
        id: `${timestamp}-bot`,
        text: botReply,
        sender: "bot",
      },
    ]);
  };

  const renderMessage = ({ item }) => {
    const isUser = item.sender === "user";

    return (
      <View
        style={[
          styles.messageRow,
          isUser ? styles.userMessageRow : styles.botMessageRow,
        ]}
      >
        {!isUser && (
          <View style={styles.botAvatar}>
            <Ionicons
              name="headset-outline"
              size={17}
              color="#FFFFFF"
            />
          </View>
        )}

        <View
          style={[
            styles.message,
            isUser ? styles.userMessage : styles.botMessage,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              isUser
                ? styles.userMessageText
                : styles.botMessageText,
            ]}
          >
            {item.text}
          </Text>
        </View>

        {isUser && (
          <View style={styles.userAvatar}>
            <Ionicons
              name="person"
              size={15}
              color={ORANGE}
            />
          </View>
        )}
      </View>
    );
  };

  const renderSupportOption = ({ item }) => {
    const isAgent = item.option === "Talk to Agent";

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        style={[
          styles.optionCard,
          isAgent && styles.agentOptionCard,
        ]}
        onPress={() => handleUserOption(item.option)}
      >
        <View
          style={[
            styles.optionIcon,
            isAgent && styles.agentOptionIcon,
          ]}
        >
          <Ionicons
            name={item.icon}
            size={22}
            color={ORANGE}
          />
        </View>

        <View style={styles.optionContent}>
          <Text style={styles.optionTitle}>
            {item.title}
          </Text>

          <Text style={styles.optionDescription}>
            {item.description}
          </Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={19}
          color={TEXT_MUTED}
        />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        backgroundColor={ORANGE}
        barStyle="light-content"
      />

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.headerAvatar}>
              <Ionicons
                name="headset"
                size={25}
                color={ORANGE}
              />
            </View>

            <View style={styles.headerInfo}>
              <Text style={styles.headerTitle}>
                CrabTaxi Support
              </Text>

              <View style={styles.statusRow}>
                <View style={styles.onlineDot} />

                <Text style={styles.statusText}>
                  Support Chat
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.helpBadge}>
            <Ionicons
              name="help-circle-outline"
              size={15}
              color="#FFFFFF"
            />

            <Text style={styles.helpBadgeText}>
              HELP
            </Text>
          </View>
        </View>

        {/* CHAT AREA */}
        <View style={styles.chatArea}>
          <View style={styles.chatIntro}>
            <View style={styles.introIcon}>
              <Ionicons
                name="chatbubbles-outline"
                size={20}
                color={ORANGE}
              />
            </View>

            <Text style={styles.introTitle}>
              We're here to help!
            </Text>

            <Text style={styles.introSubtitle}>
              Choose a topic below to get started.
            </Text>
          </View>

          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.chatContainer}
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({
                animated: true,
              })
            }
          />
        </View>

        {/* SUPPORT OPTIONS */}
        <View style={styles.optionsSection}>
          <View style={styles.optionsHeader}>
            <View>
              <Text style={styles.optionsTitle}>
                How can we help you?
              </Text>

              <Text style={styles.optionsSubtitle}>
                Select an option to continue
              </Text>
            </View>

            <View style={styles.optionsHeaderIcon}>
              <Ionicons
                name="options-outline"
                size={21}
                color={ORANGE}
              />
            </View>
          </View>

          <FlatList
            data={supportOptions}
            keyExtractor={(item) => item.id}
            renderItem={renderSupportOption}
            scrollEnabled={false}
            ItemSeparatorComponent={() => (
              <View style={styles.optionSeparator} />
            )}
          />

          <View style={styles.footer}>
            <Ionicons
              name="shield-checkmark-outline"
              size={15}
              color={TEXT_MUTED}
            />

            <Text style={styles.footerText}>
              CrabTaxi • Support Center
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },

  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },

  // HEADER
  header: {
    backgroundColor: ORANGE,
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 5,
    shadowColor: "#000000",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  headerAvatar: {
    width: 47,
    height: 47,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  headerInfo: {
    flex: 1,
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },

  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#DCFCE7",
    marginRight: 6,
  },

  statusText: {
    color: "#FFF7ED",
    fontSize: 11,
  },

  helpBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.2)",
    gap: 4,
    marginLeft: 8,
  },

  helpBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },

  // CHAT AREA
  chatArea: {
    flex: 1,
    minHeight: 100,
  },

  chatIntro: {
    alignItems: "center",
    paddingTop: 15,
    paddingBottom: 10,
  },

  introIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: LIGHT_ORANGE,
    borderWidth: 1,
    borderColor: BORDER_ORANGE,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },

  introTitle: {
    color: TEXT_DARK,
    fontSize: 16,
    fontWeight: "800",
  },

  introSubtitle: {
    color: TEXT_MUTED,
    fontSize: 11,
    marginTop: 5,
  },

  chatContainer: {
    paddingHorizontal: 15,
    paddingTop: 12,
    paddingBottom: 18,
  },

  messageRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 14,
  },

  botMessageRow: {
    justifyContent: "flex-start",
  },

  userMessageRow: {
    justifyContent: "flex-end",
  },

  botAvatar: {
    width: 31,
    height: 31,
    borderRadius: 12,
    backgroundColor: ORANGE,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },

  userAvatar: {
    width: 29,
    height: 29,
    borderRadius: 12,
    backgroundColor: LIGHT_ORANGE,
    borderWidth: 1,
    borderColor: BORDER_ORANGE,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 7,
  },

  message: {
    maxWidth: "78%",
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 17,
  },

  userMessage: {
    backgroundColor: ORANGE,
    borderBottomRightRadius: 5,
  },

  botMessage: {
    backgroundColor: "#FFFFFF",
    borderBottomLeftRadius: 5,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    elevation: 1,
  },

  messageText: {
    fontSize: 13,
    lineHeight: 20,
  },

  userMessageText: {
    color: "#FFFFFF",
  },

  botMessageText: {
    color: TEXT_DARK,
  },

  // SUPPORT OPTIONS
  optionsSection: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingTop: 17,
    paddingBottom: 10,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: "#E5E7EB",
    elevation: 8,
  },

  optionsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  optionsTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: TEXT_DARK,
  },

  optionsSubtitle: {
    fontSize: 11,
    color: TEXT_MUTED,
    marginTop: 4,
  },

  optionsHeaderIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: LIGHT_ORANGE,
    borderWidth: 1,
    borderColor: BORDER_ORANGE,
    justifyContent: "center",
    alignItems: "center",
  },

  optionCard: {
    minHeight: 58,
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 11,
    paddingVertical: 8,
  },

  agentOptionCard: {
    backgroundColor: LIGHT_ORANGE,
    borderColor: BORDER_ORANGE,
  },

  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 11,
  },

  agentOptionIcon: {
    backgroundColor: "#FFEDD5",
  },

  optionContent: {
    flex: 1,
    marginRight: 8,
  },

  optionTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: TEXT_DARK,
  },

  optionDescription: {
    fontSize: 10,
    color: TEXT_MUTED,
    marginTop: 4,
  },

  optionSeparator: {
    height: 8,
  },

  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 13,
    gap: 6,
  },

  footerText: {
    color: TEXT_MUTED,
    fontSize: 10,
  },
});