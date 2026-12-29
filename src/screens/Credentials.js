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
import Ionicons from "@react-native-vector-icons/ionicons";

export default function Credentials({ route, navigation }) {
  const { type, existingData } = route.params || {};

  const { setDocs, docs } = useContext(DocumentContext);
  const { theme } = useContext(ThemeContext);

  const isApproved = docs?.approvalStatus === "APPROVED";

  const formatDate = (date) =>
    date ? new Date(date).toISOString().split("T")[0] : "";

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

      setForm((prev) => ({
        ...prev,
        issuedAt: formatted,
      }));
    }
  };

  const onExpiryDateChange = (event, selectedDate) => {
    setShowExpiryPicker(false);

    if (selectedDate) {
      const formatted = selectedDate.toISOString().split("T")[0];

      setForm((prev) => ({
        ...prev,
        expiryDate: formatted,
      }));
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

  const getSubtitle = () => {
    switch (type) {
      case "driverLicense":
        return "Enter your driving license details";

      case "insurance":
        return "Enter your insurance document details";

      case "vehicleRC":
        return "Enter your vehicle registration details";

      default:
        return "Enter your document details";
    }
  };

  const handleProceed = () => {
    if (
      !form.documentNumber ||
      !form.issuedAt ||
      !form.expiryDate
    ) {
      Alert.alert("Missing Information", "Please fill all fields");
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
            styles.backButton,
            {
              backgroundColor: theme.card,
              borderColor: theme.primary + "30",
            },
          ]}
          onPress={() => navigation.goBack()}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={theme.text}
          />
        </TouchableOpacity>

        <View style={styles.headerTextContainer}>
          <Text
            style={[
              styles.title,
              {
                color: theme.text,
              },
            ]}
          >
            {getTitle()}
          </Text>

          <Text
            style={[
              styles.subtitle,
              {
                color: theme.text + "80",
              },
            ]}
          >
            {getSubtitle()}
          </Text>
        </View>
      </View>

      {/* FORM CARD */}

      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.card,
            borderColor: theme.primary + "20",
          },
        ]}
      >
        {/* DOCUMENT NUMBER */}

        <View style={styles.fieldContainer}>
          <Text
            style={[
              styles.label,
              {
                color: theme.text,
              },
            ]}
          >
            Document Number
          </Text>

          <View
            style={[
              styles.inputBox,
              {
                borderColor: theme.primary + "45",
                backgroundColor: theme.background,
              },
            ]}
          >
            <Ionicons
              name="document-text-outline"
              size={21}
              color={theme.primary}
              style={styles.fieldIcon}
            />

            <TextInput
              style={[
                styles.input,
                {
                  color: theme.text,
                },
              ]}
              placeholder="Enter document number"
              placeholderTextColor={theme.text + "65"}
              value={form.documentNumber}
              editable={!isApproved}
              autoCapitalize="characters"
              onChangeText={(text) =>
                setForm((prev) => ({
                  ...prev,
                  documentNumber: text,
                }))
              }
            />
          </View>
        </View>

        {/* ISSUE DATE */}

        <View style={styles.fieldContainer}>
          <Text
            style={[
              styles.label,
              {
                color: theme.text,
              },
            ]}
          >
            Issue Date
          </Text>

          <TouchableOpacity
            disabled={isApproved}
            activeOpacity={0.75}
            style={[
              styles.inputBox,
              {
                borderColor: theme.primary + "45",
                backgroundColor: theme.background,
                opacity: isApproved ? 0.6 : 1,
              },
            ]}
            onPress={() => setShowIssuePicker(true)}
          >
            <Ionicons
              name="calendar-outline"
              size={21}
              color={theme.primary}
              style={styles.fieldIcon}
            />

            <Text
              style={[
                styles.dateText,
                {
                  color: form.issuedAt
                    ? theme.text
                    : theme.text + "65",
                },
              ]}
            >
              {form.issuedAt || "Select issue date"}
            </Text>

            <Ionicons
              name="chevron-down"
              size={18}
              color={theme.text + "70"}
            />
          </TouchableOpacity>
        </View>

        {showIssuePicker && (
          <DateTimePicker
            value={
              form.issuedAt
                ? new Date(form.issuedAt)
                : new Date()
            }
            mode="date"
            display="default"
            onChange={onIssueDateChange}
          />
        )}

        {/* EXPIRY DATE */}

        <View style={styles.fieldContainer}>
          <Text
            style={[
              styles.label,
              {
                color: theme.text,
              },
            ]}
          >
            Expiry Date
          </Text>

          <TouchableOpacity
            disabled={isApproved}
            activeOpacity={0.75}
            style={[
              styles.inputBox,
              {
                borderColor: theme.primary + "45",
                backgroundColor: theme.background,
                opacity: isApproved ? 0.6 : 1,
              },
            ]}
            onPress={() => setShowExpiryPicker(true)}
          >
            <Ionicons
              name="calendar-outline"
              size={21}
              color={theme.primary}
              style={styles.fieldIcon}
            />

            <Text
              style={[
                styles.dateText,
                {
                  color: form.expiryDate
                    ? theme.text
                    : theme.text + "65",
                },
              ]}
            >
              {form.expiryDate || "Select expiry date"}
            </Text>

            <Ionicons
              name="chevron-down"
              size={18}
              color={theme.text + "70"}
            />
          </TouchableOpacity>
        </View>

        {showExpiryPicker && (
          <DateTimePicker
            value={
              form.expiryDate
                ? new Date(form.expiryDate)
                : new Date()
            }
            mode="date"
            display="default"
            onChange={onExpiryDateChange}
          />
        )}

        {/* APPROVED STATUS */}

        {isApproved && (
          <View
            style={[
              styles.approvedBox,
              {
                backgroundColor: "#00BF63" + "15",
                borderColor: "#00BF63" + "40",
              },
            ]}
          >
            <Ionicons
              name="checkmark-circle"
              size={22}
              color="#00BF63"
            />

            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.approvedTitle,
                  {
                    color: "#00BF63",
                  },
                ]}
              >
                Document Approved
              </Text>

              <Text
                style={[
                  styles.approvedSubtitle,
                  {
                    color: theme.text + "80",
                  },
                ]}
              >
                Your credentials have been verified successfully.
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* BUTTON */}

      <TouchableOpacity
        disabled={isApproved}
        activeOpacity={0.8}
        style={[
          styles.button,
          {
            backgroundColor: isApproved
              ? "#8A8A8A"
              : theme.primary,
          },
        ]}
        onPress={handleProceed}
      >
        <Text style={styles.buttonText}>
          {isApproved ? "Approved" : "Save & Continue"}
        </Text>

        {!isApproved && (
          <Ionicons
            name="arrow-forward"
            size={21}
            color="#fff"
          />
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 18,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  headerTextContainer: {
    flex: 1,
    marginLeft: 14,
  },

  title: {
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: 0.2,
  },

  subtitle: {
    fontSize: 13,
    marginTop: 4,
  },

  card: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 20,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,

    elevation: 4,
  },

  fieldContainer: {
    marginBottom: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
  },

  inputBox: {
    minHeight: 55,
    borderWidth: 1.3,
    borderRadius: 14,

    flexDirection: "row",
    alignItems: "center",

    paddingHorizontal: 14,
  },

  fieldIcon: {
    marginRight: 11,
  },

  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
  },

  dateText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
  },

  approvedBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,

    borderWidth: 1,
    borderRadius: 14,

    padding: 14,
    marginTop: 2,
  },

  approvedTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 2,
  },

  approvedSubtitle: {
    fontSize: 12,
    lineHeight: 17,
  },

  button: {
    height: 56,
    borderRadius: 16,

    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",

    gap: 10,

    marginTop: "auto",

    shadowColor: "#00BF63",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,

    elevation: 5,
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },
});