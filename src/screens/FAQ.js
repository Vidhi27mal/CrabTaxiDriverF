import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  LayoutAnimation,
  Platform,
  UIManager
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";


if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function FAQScreen({ navigation }) {
  const [activeIndex, setActiveIndex] = useState(null);

  const faqData = [
    {
      question: "How do I reset my password?",
      answer:
        "Go to Settings → Tap 'Forgot Password' → Follow instructions sent to your email."
    },
    {
      question: "Why isn't my GPS working?",
      answer:
        "Make sure location permission is enabled and GPS is turned ON in device settings."
    },
    {
      question: "How do I report a technical issue?",
      answer:
        "Go to Support → Report Issue or contact customer care directly."
    },
    {
      question: "Where’s my payment?",
      answer:
        "Payments are processed within 24–48 hours. Check your bank or wallet section."
    },
    {
      question: "What if a passenger cancels a ride?",
      answer:
        "You may receive a cancellation fee depending on the situation."
    }
  ];

  const toggleExpand = (index) => {

   
    if (Platform.OS === "ios") {
      LayoutAnimation.configureNext(LayoutAnimation.easeInEaseOut);
    }

    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <View style={styles.container}>
      
      {/* HEADER */}
      <View style={styles.header}>
      <TouchableOpacity
  style={styles.closeBtn}
  onPress={() => navigation.navigate("Help")}
>
  <Ionicons name="close" size={22} color="red" />
</TouchableOpacity>

        <Text style={styles.headerTitle}>FAQ’s</Text>

        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        
        {faqData.map((item, index) => {
          const isOpen = activeIndex === index;

          return (
            <TouchableOpacity
              key={index}
              activeOpacity={0.9}
              style={styles.card}
              onPress={() => toggleExpand(index)}
            >
              <View style={styles.row}>
                <Text style={styles.question}>{item.question}</Text>

                <Ionicons
                  name={isOpen ? "chevron-up" : "chevron-down"}
                  size={20}
                  color="#fff"
                />
              </View>

              {isOpen && (
                <View style={styles.answerBox}>
                  <Text style={styles.answer}>{item.answer}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        <Text style={styles.footer}>CrabTaxi Help</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fb",
    paddingHorizontal: 20,
    paddingTop: 50
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25
  },

  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#00bf63",
    letterSpacing: 1
  },

  card: {
    backgroundColor: "#00bf63",
    borderRadius: 20,
    padding: 16,
    marginBottom: 15,

    shadowColor: "#00bf63",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },

  question: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
    width: "90%"
  },

  answerBox: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.3)",
    paddingTop: 10
  },

  answer: {
    color: "#eafff2",
    fontSize: 15,
    lineHeight: 18
  },

  footer: {
    textAlign: "center",
    marginTop: 20,
    color: "#00bf63",
    fontWeight: "600"
  }
});