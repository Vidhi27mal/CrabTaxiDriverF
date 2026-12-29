import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  LayoutAnimation,
  Platform,
  UIManager,
  StatusBar,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const ORANGE = "#F97316";
const DARK_ORANGE = "#EA580C";
const LIGHT_ORANGE = "#FFF7ED";
const BACKGROUND = "#F8FAFC";
const TEXT_DARK = "#1F2937";
const TEXT_SECONDARY = "#64748B";
const BORDER = "#FED7AA";

export default function FAQScreen({ navigation }) {
  const [activeIndex, setActiveIndex] = useState(null);

  const faqData = [
    {
      question: "How do I reset my password?",
      answer:
        "Go to Settings → Tap 'Forgot Password' → Follow the instructions sent to your email.",
      icon: "lock-closed-outline",
    },
    {
      question: "Why isn't my GPS working?",
      answer:
        "Make sure location permission is enabled and GPS is turned ON in your device settings.",
      icon: "location-outline",
    },
    {
      question: "How do I report a technical issue?",
      answer:
        "Go to Support → Report Issue or contact customer care directly.",
      icon: "construct-outline",
    },
    {
      question: "Where's my payment?",
      answer:
        "Payments are processed within 24–48 hours. Check your bank account or wallet section for updates.",
      icon: "wallet-outline",
    },
    {
      question: "What if a passenger cancels a ride?",
      answer:
        "You may receive a cancellation fee depending on the situation and the applicable cancellation policy.",
      icon: "car-outline",
    },
  ];

  const toggleExpand = (index) => {
    LayoutAnimation.configureNext(LayoutAnimation.easeInEaseOut);
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={BACKGROUND} barStyle="dark-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => navigation.navigate("Help")}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={23} color={TEXT_DARK} />
        </TouchableOpacity>

        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>FAQs</Text>
          <Text style={styles.headerSubtitle}>
            Frequently asked questions
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons
            name="help-circle-outline"
            size={27}
            color={ORANGE}
          />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* INTRO CARD */}
        <View style={styles.introCard}>
          <View style={styles.introIcon}>
            <Ionicons
              name="chatbubbles-outline"
              size={28}
              color={ORANGE}
            />
          </View>

          <View style={styles.introTextContainer}>
            <Text style={styles.introTitle}>How can we help?</Text>
            <Text style={styles.introDescription}>
              Find quick answers to common questions about CrabTaxi.
            </Text>
          </View>
        </View>

        {/* SECTION TITLE */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Popular Questions</Text>
          <View style={styles.questionCount}>
            <Text style={styles.questionCountText}>
              {faqData.length}
            </Text>
          </View>
        </View>

        {/* FAQ LIST */}
        {faqData.map((item, index) => {
          const isOpen = activeIndex === index;

          return (
            <TouchableOpacity
              key={index}
              activeOpacity={0.85}
              style={[
                styles.card,
                isOpen && styles.activeCard,
              ]}
              onPress={() => toggleExpand(index)}
            >
              <View style={styles.row}>
                <View style={styles.questionIcon}>
                  <Ionicons
                    name={item.icon}
                    size={21}
                    color={ORANGE}
                  />
                </View>

                <View style={styles.questionTextContainer}>
                  <Text style={styles.question}>
                    {item.question}
                  </Text>
                </View>

                <View
                  style={[
                    styles.chevronContainer,
                    isOpen && styles.activeChevron,
                  ]}
                >
                  <Ionicons
                    name={isOpen ? "chevron-up" : "chevron-down"}
                    size={17}
                    color={isOpen ? "#FFFFFF" : ORANGE}
                  />
                </View>
              </View>

              {isOpen && (
                <View style={styles.answerBox}>
                  <View style={styles.answerDivider} />

                  <Text style={styles.answer}>
                    {item.answer}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        {/* CONTACT SUPPORT CARD */}
        <View style={styles.supportCard}>
          <View style={styles.supportIcon}>
            <Ionicons
              name="headset-outline"
              size={25}
              color={ORANGE}
            />
          </View>

          <Text style={styles.supportTitle}>
            Still need help?
          </Text>

          <Text style={styles.supportDescription}>
            Our support team is here to assist you with any issues.
          </Text>

          <TouchableOpacity
            style={styles.supportButton}
            onPress={() => navigation.navigate("Help")}
            activeOpacity={0.85}
          >
            <Text style={styles.supportButtonText}>
              Contact Support
            </Text>

            <Ionicons
              name="arrow-forward"
              size={18}
              color="#FFFFFF"
            />
          </TouchableOpacity>
        </View>

        {/* FOOTER */}
        <View style={styles.footerContainer}>
          <Ionicons
            name="shield-checkmark-outline"
            size={16}
            color={TEXT_SECONDARY}
          />
          <Text style={styles.footer}>
            CrabTaxi Help & Support
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "android" ? 15 : 50,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
  },

  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  headerTextContainer: {
    flex: 1,
    marginLeft: 13,
  },

  headerTitle: {
    fontSize: 25,
    fontWeight: "800",
    color: TEXT_DARK,
    letterSpacing: 0.3,
  },

  headerSubtitle: {
    fontSize: 12,
    color: TEXT_SECONDARY,
    marginTop: 3,
  },

  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
  },

  scrollContent: {
    paddingBottom: 30,
  },

  introCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: LIGHT_ORANGE,
    borderRadius: 20,
    padding: 18,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: BORDER,
  },

  introIcon: {
    width: 54,
    height: 54,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  introTextContainer: {
    flex: 1,
    marginLeft: 14,
  },

  introTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: TEXT_DARK,
  },

  introDescription: {
    fontSize: 12,
    color: TEXT_SECONDARY,
    lineHeight: 18,
    marginTop: 5,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: TEXT_DARK,
  },

  questionCount: {
    marginLeft: 9,
    minWidth: 25,
    height: 25,
    paddingHorizontal: 7,
    borderRadius: 9,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
  },

  questionCountText: {
    color: ORANGE,
    fontSize: 12,
    fontWeight: "800",
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },

  activeCard: {
    borderColor: BORDER,
    backgroundColor: "#FFFCF8",
    elevation: 3,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
  },

  questionIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
  },

  questionTextContainer: {
    flex: 1,
    marginHorizontal: 12,
  },

  question: {
    color: TEXT_DARK,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 21,
  },

  chevronContainer: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
  },

  activeChevron: {
    backgroundColor: ORANGE,
  },

  answerBox: {
    marginTop: 14,
  },

  answerDivider: {
    height: 1,
    backgroundColor: BORDER,
    marginBottom: 13,
  },

  answer: {
    color: TEXT_SECONDARY,
    fontSize: 13,
    lineHeight: 21,
    paddingHorizontal: 2,
  },

  supportCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 22,
    alignItems: "center",
    marginTop: 15,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  supportIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },

  supportTitle: {
    color: TEXT_DARK,
    fontSize: 18,
    fontWeight: "800",
  },

  supportDescription: {
    color: TEXT_SECONDARY,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 18,
  },

  supportButton: {
    backgroundColor: ORANGE,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  supportButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },

  footerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 25,
    gap: 7,
  },

  footer: {
    color: TEXT_SECONDARY,
    fontSize: 12,
    fontWeight: "600",
  },
});