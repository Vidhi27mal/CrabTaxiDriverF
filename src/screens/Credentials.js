import React, { useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from "react-native";
import { TextInput } from "react-native-gesture-handler";
import { DocumentContext } from "../component/DocumentContext";
import DateTimePicker from "@react-native-community/datetimepicker";
import { ThemeContext } from "../Theme/ThemeContext";

export default function Credentials({ route, navigation }) {
  const { type, existingData } = route.params || {};

  const { setDocs, docs } = useContext(DocumentContext);
  const { theme } = useContext(ThemeContext);

  const isApproved = docs?.approvalStatus === "APPROVED";

  // ✅ Format backend ISO date
  const formatDate = (date) =>
    date ? new Date(date).toISOString().split("T")[0] : "";

  // ✅ Single state (IMPORTANT)
  const [form, setForm] = useState({
    documentNumber: existingData?.documentNumber || "",
    issuedAt: formatDate(existingData?.issuedAt),
    expiryDate: formatDate(existingData?.expiryDate),
  });

  const [showIssuePicker, setShowIssuePicker] = useState(false);
  const [showExpiryPicker, setShowExpiryPicker] = useState(false);

  const onIssueDateChange = (event, selectedDate) => {
    setShowIssuePicker(false);
    if (selectedDate) {
      const formatted = selectedDate.toISOString().split("T")[0];
      setForm((prev) => ({ ...prev, issuedAt: formatted }));
    }
  };

  const onExpiryDateChange = (event, selectedDate) => {
    setShowExpiryPicker(false);
    if (selectedDate) {
      const formatted = selectedDate.toISOString().split("T")[0];
      setForm((prev) => ({ ...prev, expiryDate: formatted }));
    }
  };

  const getTitle = () => {
    switch (type) {
      case "driverLicense":
        return "License Credentials";
      case "insurance":
        return "Insurance Credentials";
      case "vehicleRC":
        return "RC Credentials";
      default:
        return "Credentials";
    }
  };

  // ✅ Save credentials
  const handleProceed = () => {
    if (
      !form.documentNumber ||
      !form.issuedAt ||
      !form.expiryDate
    ) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    const credentialsData = {
      documentNumber: form.documentNumber,
      issuedAt: form.issuedAt,
      expiryDate: form.expiryDate,
    };

    setDocs((prev) => ({
      ...prev,
      [`${type}Credentials`]: credentialsData,
    }));

    Alert.alert("Success", "Credentials saved");
    navigation.goBack();
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <View>
        <Text style={[styles.title, { color: theme.primary }]}>
          {getTitle()}
        </Text>

        <View style={styles.card}>
          {/* Document Number */}
          <View
            style={[
              styles.inputBox,
              {
                borderColor: theme.primary,
                backgroundColor: theme.card,
              },
            ]}
          >
            <TextInput
              style={[styles.value, { color: theme.text }]}
              placeholder="Enter Document Number"
              placeholderTextColor={
                theme.text === "#ffffff" ? "#aaa" : "#666"
              }
              value={form.documentNumber}
              editable={!isApproved}
              onChangeText={(text) =>
                setForm((prev) => ({
                  ...prev,
                  documentNumber: text,
                }))
              }
            />
          </View>

          {/* Issue Date */}
          <TouchableOpacity
            disabled={isApproved}
            style={[
              styles.inputBox,
              styles.date,
              {
                borderColor: theme.primary,
                backgroundColor: theme.card,
              },
            ]}
            onPress={() => setShowIssuePicker(true)}
          >
            <Text
              style={[
                styles.value,
                {
                  color:
                    form.issuedAt
                      ? theme.text
                      : theme.text === "#ffffff"
                      ? "#aaa"
                      : "#666",
                },
              ]}
            >
              {form.issuedAt || "Select Issue Date"}
            </Text>
          </TouchableOpacity>

          {showIssuePicker && (
            <DateTimePicker
              value={
                form.issuedAt ? new Date(form.issuedAt) : new Date()
              }
              mode="date"
              display="default"
              onChange={onIssueDateChange}
            />
          )}

          {/* Expiry Date */}
          <TouchableOpacity
            disabled={isApproved}
            style={[
              styles.inputBox,
              styles.date,
              {
                borderColor: theme.primary,
                backgroundColor: theme.card,
              },
            ]}
            onPress={() => setShowExpiryPicker(true)}
          >
            <Text
              style={[
                styles.value,
                {
                  color:
                    form.expiryDate
                      ? theme.text
                      : theme.text === "#ffffff"
                      ? "#aaa"
                      : "#666",
                },
              ]}
            >
              {form.expiryDate || "Select Expiry Date"}
            </Text>
          </TouchableOpacity>

          {showExpiryPicker && (
            <DateTimePicker
              value={
                form.expiryDate ? new Date(form.expiryDate) : new Date()
              }
              mode="date"
              display="default"
              onChange={onExpiryDateChange}
            />
          )}
        </View>
      </View>

      {/* Submit Button */}
      <TouchableOpacity
        disabled={isApproved}
        style={[
          styles.button,
          {
            backgroundColor: isApproved ? "gray" : theme.primary,
          },
        ]}
        onPress={handleProceed}
      >
        <Text style={styles.buttonText}>
          {isApproved ? "Approved" : "Proceed"}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: "space-between",
  },
  title: {
    textAlign: "center",
    fontSize: 25,
    fontWeight: "700",
    marginTop: 25,
  },
  card: {
    marginTop: 40,
    gap: 15,
  },
  inputBox: {
    borderWidth: 1.5,
    borderRadius: 10,
    padding: 15,
    paddingVertical: 10,
  },
  date: {
    paddingVertical: 20,
  },
  value: {
    fontSize: 16,
    fontWeight: "500",
  },
  button: {
    paddingVertical: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  buttonText: {
    textAlign: "center",
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});