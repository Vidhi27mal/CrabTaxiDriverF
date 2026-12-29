import React, {
  useContext,
  useState,
  useCallback,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StatusBar,
} from "react-native";

import Icon from "@react-native-vector-icons/ionicons";

import {
  useNavigation,
  useFocusEffect,
} from "@react-navigation/native";

import { DocumentContext } from "../component/DocumentContext";
import { AuthContext } from "../component/AuthContext";

import {
  uploadDocumentsAPI,
  getDriverDocumentsAPI,
} from "../api/documentApi";

import { ThemeContext } from "../Theme/ThemeContext";

const ORANGE = "#F97316";
const DARK_ORANGE = "#EA580C";
const LIGHT_ORANGE = "#FFF7ED";
const BORDER_ORANGE = "#FED7AA";

const documents = [
  {
    id: "1",
    name: "Driver License",
    subtitle: "Upload your driving license",
    type: "driverLicense",
    icon: "card-outline",
  },
  {
    id: "2",
    name: "Insurance",
    subtitle: "Upload your insurance document",
    type: "insurance",
    icon: "shield-checkmark-outline",
  },
  {
    id: "3",
    name: "Vehicle RC",
    subtitle: "Upload your vehicle registration",
    type: "vehicleRC",
    icon: "car-outline",
  },
  {
    id: "4",
    name: "Driver License Credentials",
    subtitle: "Enter license details",
    type: "driverLicenseCredentials",
    icon: "document-text-outline",
  },
  {
    id: "5",
    name: "Insurance Credentials",
    subtitle: "Enter insurance details",
    type: "insuranceCredentials",
    icon: "reader-outline",
  },
  {
    id: "6",
    name: "Vehicle RC Credentials",
    subtitle: "Enter vehicle registration details",
    type: "vehicleRCCredentials",
    icon: "clipboard-outline",
  },
];

const getStatusIcon = (status) => {
  switch (status) {
    case "verified":
      return {
        icon: "checkmark-circle",
        color: ORANGE,
        backgroundColor: LIGHT_ORANGE,
        label: "Verified",
      };

    case "rejected":
      return {
        icon: "close-circle",
        color: "#DC2626",
        backgroundColor: "#FEF2F2",
        label: "Rejected",
      };

    case "pending":
      return {
        icon: "time",
        color: "#D97706",
        backgroundColor: "#FFFBEB",
        label: "Pending",
      };

    default:
      return {
        icon: "ellipse-outline",
        color: "#A8A29E",
        backgroundColor: "#F5F5F4",
        label: "Not added",
      };
  }
};

export default function Documents() {
  const { theme } = useContext(ThemeContext);
  const { user } = useContext(AuthContext);

  const { docs = {}, setDocs } = useContext(DocumentContext);

  const navigation = useNavigation();

  const [showStatus, setShowStatus] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch documents whenever the screen comes into focus.
  const fetchDriverDocuments = useCallback(
    async (userId) => {
      if (!userId) return;

      try {
        setRefreshing(true);

        const response = await getDriverDocumentsAPI(userId);
        const apiData = response?.data;

        if (!apiData) {
          return;
        }

        setDocs({
          driverLicense: apiData.driverLicense?.urls?.[0] || null,
          insurance: apiData.insurance?.urls?.[0] || null,
          vehicleRC: apiData.vehicleRC?.urls?.[0] || null,

          driverLicenseCredentials:
            apiData.driverLicense?.credentials || {},

          insuranceCredentials:
            apiData.insurance?.credentials || {},

          vehicleRCCredentials:
            apiData.vehicleRC?.credentials || {},

          approvalStatus:
            apiData.documentsApprovalStatus || null,
        });
      } catch (error) {
        console.log(
          "GET DOCUMENTS ERROR:",
          error.response?.data || error.message
        );

        if (
          error.response?.status === 404 ||
          error.response?.data?.message ===
            "Documents not found for this user"
        ) {
          return;
        }

        Alert.alert(
          "Unable to Load Documents",
          error.response?.data?.message ||
            "Something went wrong while fetching your documents."
        );
      } finally {
        setRefreshing(false);
      }
    },
    [setDocs]
  );

  useFocusEffect(
    useCallback(() => {
      if (user?._id) {
        fetchDriverDocuments(user._id);
      }
    }, [user?._id, fetchDriverDocuments])
  );

  // Determine document approval status.
  const getStatus = (type) => {
    const value = docs[type];

    const isCredentials =
      type === "driverLicenseCredentials" ||
      type === "insuranceCredentials" ||
      type === "vehicleRCCredentials";

    const hasDocument = isCredentials
      ? Boolean(value?.documentNumber)
      : Boolean(value);

    if (!hasDocument) {
      return "missing";
    }

    if (docs.approvalStatus === "APPROVED") {
      return "verified";
    }

    if (docs.approvalStatus === "REJECTED") {
      return "rejected";
    }

    return "pending";
  };

  const statusCounts = documents.reduce(
    (acc, item) => {
      const status = getStatus(item.type);

      if (status === "verified") {
        acc.verified++;
      } else if (status === "pending") {
        acc.pending++;
      } else if (status === "rejected") {
        acc.rejected++;
      }

      return acc;
    },
    {
      verified: 0,
      pending: 0,
      rejected: 0,
    }
  );

  // Open a document preview, upload screen, or credentials form.
  const handleDocumentPress = (item) => {
    const isFile =
      item.type === "driverLicense" ||
      item.type === "insurance" ||
      item.type === "vehicleRC";

    if (isFile) {
      if (docs[item.type]) {
        navigation.navigate("DocumentPreview", {
          imageUrl: docs[item.type],
          type: item.type,
        });
      } else {
        navigation.navigate("DriverLicense", {
          type: item.type,
        });
      }

      return;
    }

    const baseType = item.type.replace("Credentials", "");
    const credentials = docs[item.type];

    navigation.navigate("Credentials", {
      type: baseType,
      existingData: credentials,
    });
  };

  const renderItem = ({ item }) => {
    const status = getStatus(item.type);
    const statusStyle = getStatusIcon(status);

    return (
      <TouchableOpacity
        activeOpacity={0.82}
        onPress={() => handleDocumentPress(item)}
        style={[
          styles.documentCard,
          {
            backgroundColor: theme.card,
            borderColor:
              status === "verified"
                ? BORDER_ORANGE
                : theme.border,
          },
        ]}
      >
        <View
          style={[
            styles.documentIconBox,
            {
              backgroundColor: LIGHT_ORANGE,
            },
          ]}
        >
          <Icon
            name={item.icon}
            size={24}
            color={ORANGE}
          />
        </View>

        <View style={styles.documentContent}>
          <Text
            style={[
              styles.documentTitle,
              { color: theme.text },
            ]}
          >
            {item.name}
          </Text>

          <Text
            style={[
              styles.documentSubtitle,
              { color: theme.textSecondary || "#78716C" },
            ]}
          >
            {item.subtitle}
          </Text>

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusStyle.backgroundColor },
            ]}
          >
            <Icon
              name={statusStyle.icon}
              size={14}
              color={statusStyle.color}
            />

            <Text
              style={[
                styles.statusBadgeText,
                { color: statusStyle.color },
              ]}
            >
              {statusStyle.label}
            </Text>
          </View>
        </View>

        <Icon
          name="chevron-forward"
          size={21}
          color={theme.textSecondary || "#A8A29E"}
        />
      </TouchableOpacity>
    );
  };

  const uploadAllDocuments = async () => {
    if (uploading) return;

    if (
      !docs?.driverLicense ||
      !docs?.insurance ||
      !docs?.vehicleRC
    ) {
      Alert.alert(
        "Documents Required",
        "Please upload your Driver License, Insurance, and Vehicle RC before submitting."
      );
      return;
    }

    if (
      !docs?.driverLicenseCredentials?.documentNumber ||
      !docs?.insuranceCredentials?.documentNumber ||
      !docs?.vehicleRCCredentials?.documentNumber
    ) {
      Alert.alert(
        "Missing Information",
        "Please complete all document credential forms before submitting."
      );
      return;
    }

    if (!user?._id) {
      Alert.alert(
        "Session Error",
        "Your user information could not be found. Please log in again."
      );
      return;
    }

    try {
      setUploading(true);

      await uploadDocumentsAPI(docs);

      await fetchDriverDocuments(user._id);

      Alert.alert(
        "Success",
        "Your documents have been submitted successfully.",
        [
          {
            text: "Continue",
            onPress: () => navigation.navigate("UploadSuccess"),
          },
        ]
      );
    } catch (error) {
      console.log(
        "UPLOAD DOCUMENTS ERROR:",
        error.response?.data || error.message
      );

      if (error.response?.status === 409) {
        Alert.alert(
          "Already Submitted",
          "Your documents have already been submitted.",
          [
            {
              text: "OK",
              onPress: () =>
                navigation.navigate("DrawerNavigator", {
                  screen: "Home",
                }),
            },
          ]
        );

        return;
      }

      Alert.alert(
        "Upload Failed",
        error.response?.data?.message ||
          "Unable to submit your documents. Please try again."
      );
    } finally {
      setUploading(false);
    }
  };

  const isApproved = docs.approvalStatus === "APPROVED";

  return (
    <View
      style={[
        styles.screen,
        { backgroundColor: theme.background },
      ]}
    >
      <StatusBar
        backgroundColor={theme.background}
        barStyle="dark-content"
      />

      {/* Header */}
      <View
        style={[
          styles.header,
          { backgroundColor: theme.background },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          style={[
            styles.backButton,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}
          onPress={() =>
            navigation.navigate("DrawerNavigator", {
              screen: "Home",
            })
          }
        >
          <Icon
            name="close"
            size={22}
            color={theme.text}
          />
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <Text
            style={[
              styles.headerTitle,
              { color: theme.text },
            ]}
          >
            My Documents
          </Text>

          <Text
            style={[
              styles.headerSubtitle,
              { color: theme.textSecondary || "#78716C" },
            ]}
          >
            Manage and verify your documents
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Icon
            name="shield-checkmark"
            size={23}
            color={ORANGE}
          />
        </View>
      </View>

      <FlatList
        data={documents}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshing={refreshing}
        onRefresh={() => fetchDriverDocuments(user?._id)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            {/* Approval overview */}
            <View
              style={[
                styles.overviewCard,
                { backgroundColor: ORANGE },
              ]}
            >
              <View style={styles.overviewTopRow}>
                <View style={styles.overviewTextContainer}>
                  <Text style={styles.overviewLabel}>
                    DOCUMENT VERIFICATION
                  </Text>

                  <Text style={styles.overviewTitle}>
                    {isApproved
                      ? "You're all set!"
                      : "Complete your documents"}
                  </Text>

                  <Text style={styles.overviewDescription}>
                    {isApproved
                      ? "Your documents have been approved."
                      : "Upload the required documents to continue."}
                  </Text>
                </View>

                <View style={styles.overviewIconCircle}>
                  <Icon
                    name={
                      isApproved
                        ? "checkmark-done"
                        : "document-text-outline"
                    }
                    size={29}
                    color={ORANGE}
                  />
                </View>
              </View>

              <View style={styles.overviewDivider} />

              <View style={styles.overviewBottomRow}>
                <Icon
                  name="information-circle-outline"
                  size={17}
                  color="#FFF7ED"
                />

                <Text style={styles.overviewBottomText}>
                  {isApproved
                    ? "Verification completed successfully"
                    : "Keep your documents and details up to date"}
                </Text>
              </View>
            </View>

            {/* Status summary */}
            <View style={styles.sectionHeader}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: theme.text },
                ]}
              >
                Document Status
              </Text>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setShowStatus(!showStatus)}
              >
                <Text style={styles.viewStatusText}>
                  {showStatus ? "Hide" : "View all"}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.summaryRow}>
              <View
                style={[
                  styles.summaryCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: BORDER_ORANGE,
                  },
                ]}
              >
                <View
                  style={[
                    styles.summaryIcon,
                    { backgroundColor: LIGHT_ORANGE },
                  ]}
                >
                  <Icon
                    name="checkmark-circle"
                    size={20}
                    color={ORANGE}
                  />
                </View>

                <Text
                  style={[
                    styles.summaryCount,
                    { color: theme.text },
                  ]}
                >
                  {statusCounts.verified}
                </Text>

                <Text style={styles.summaryLabel}>
                  Verified
                </Text>
              </View>

              <View
                style={[
                  styles.summaryCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: "#FDE68A",
                  },
                ]}
              >
                <View
                  style={[
                    styles.summaryIcon,
                    { backgroundColor: "#FFFBEB" },
                  ]}
                >
                  <Icon
                    name="time"
                    size={20}
                    color="#D97706"
                  />
                </View>

                <Text
                  style={[
                    styles.summaryCount,
                    { color: theme.text },
                  ]}
                >
                  {statusCounts.pending}
                </Text>

                <Text style={styles.summaryLabel}>
                  Pending
                </Text>
              </View>

              <View
                style={[
                  styles.summaryCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: "#FECACA",
                  },
                ]}
              >
                <View
                  style={[
                    styles.summaryIcon,
                    { backgroundColor: "#FEF2F2" },
                  ]}
                >
                  <Icon
                    name="close-circle"
                    size={20}
                    color="#DC2626"
                  />
                </View>

                <Text
                  style={[
                    styles.summaryCount,
                    { color: theme.text },
                  ]}
                >
                  {statusCounts.rejected}
                </Text>

                <Text style={styles.summaryLabel}>
                  Rejected
                </Text>
              </View>
            </View>

            {showStatus && (
              <View
                style={[
                  styles.statusDetailsCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusDetailsTitle,
                    { color: theme.text },
                  ]}
                >
                  Verification Overview
                </Text>

                <Text style={styles.statusDetailsText}>
                  Verified: {statusCounts.verified} documents
                </Text>

                <Text style={styles.statusDetailsText}>
                  Pending: {statusCounts.pending} documents
                </Text>

                <Text style={styles.statusDetailsText}>
                  Rejected: {statusCounts.rejected} documents
                </Text>
              </View>
            )}

            <View style={styles.sectionHeader}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: theme.text },
                ]}
              >
                Required Documents
              </Text>

              <Text style={styles.sectionCount}>
                {documents.length} items
              </Text>
            </View>
          </View>
        }
        ListFooterComponent={
          <View style={styles.footer}>
            {isApproved && (
              <View style={styles.approvedNotice}>
                <Icon
                  name="checkmark-circle"
                  size={20}
                  color={ORANGE}
                />

                <Text style={styles.approvedNoticeText}>
                  All documents have been approved.
                </Text>
              </View>
            )}

            <TouchableOpacity
              activeOpacity={0.85}
              disabled={isApproved || uploading}
              style={[
                styles.uploadButton,
                {
                  backgroundColor: isApproved
                    ? "#A8A29E"
                    : DARK_ORANGE,
                },
              ]}
              onPress={uploadAllDocuments}
            >
              {uploading ? (
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />
              ) : (
                <Icon
                  name={
                    isApproved
                      ? "checkmark-circle-outline"
                      : "cloud-upload-outline"
                  }
                  size={21}
                  color="#FFFFFF"
                />
              )}

              <Text style={styles.uploadButtonText}>
                {uploading
                  ? "Submitting Documents..."
                  : isApproved
                  ? "Documents Approved"
                  : "Submit All Documents"}
              </Text>

              {!uploading && !isApproved && (
                <Icon
                  name="arrow-forward"
                  size={20}
                  color="#FFFFFF"
                />
              )}
            </TouchableOpacity>

            <Text style={styles.footerNote}>
              Your information will be reviewed for verification.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 20,
  },

  backButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitleContainer: {
    flex: 1,
    marginLeft: 13,
  },

  headerTitle: {
    fontSize: 23,
    fontWeight: "800",
    letterSpacing: -0.5,
  },

  headerSubtitle: {
    fontSize: 12,
    marginTop: 4,
  },

  headerIcon: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: LIGHT_ORANGE,
    alignItems: "center",
    justifyContent: "center",
  },

  listContent: {
    paddingHorizontal: 18,
    paddingBottom: 35,
  },

  overviewCard: {
    padding: 20,
    borderRadius: 24,
    marginBottom: 25,
    overflow: "hidden",
  },

  overviewTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  overviewTextContainer: {
    flex: 1,
    paddingRight: 10,
  },

  overviewLabel: {
    color: "#FFEDD5",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.3,
  },

  overviewTitle: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "800",
    marginTop: 9,
  },

  overviewDescription: {
    color: "#FFF7ED",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 6,
  },

  overviewIconCircle: {
    width: 57,
    height: 57,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  overviewDivider: {
    height: 1,
    backgroundColor: "#FFFFFF35",
    marginVertical: 17,
  },

  overviewBottomRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  overviewBottomText: {
    color: "#FFF7ED",
    fontSize: 11,
    marginLeft: 8,
    flex: 1,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
    marginTop: 3,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
  },

  viewStatusText: {
    fontSize: 12,
    color: ORANGE,
    fontWeight: "700",
  },

  sectionCount: {
    color: "#A8A29E",
    fontSize: 11,
    fontWeight: "600",
  },

  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 25,
  },

  summaryCard: {
    width: "31.5%",
    borderWidth: 1,
    borderRadius: 18,
    paddingVertical: 13,
    paddingHorizontal: 7,
    alignItems: "center",
  },

  summaryIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  summaryCount: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 9,
  },

  summaryLabel: {
    fontSize: 11,
    color: "#78716C",
    fontWeight: "600",
    marginTop: 3,
  },

  statusDetailsCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 22,
    marginTop: -12,
  },

  statusDetailsTitle: {
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 9,
  },

  statusDetailsText: {
    color: "#78716C",
    fontSize: 12,
    marginTop: 5,
  },

  documentCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderWidth: 1,
    borderRadius: 19,
    marginBottom: 11,
  },

  documentIconBox: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },

  documentContent: {
    flex: 1,
    marginLeft: 13,
    marginRight: 8,
  },

  documentTitle: {
    fontSize: 13,
    fontWeight: "800",
  },

  documentSubtitle: {
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },

  statusBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    marginTop: 9,
  },

  statusBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    marginLeft: 5,
  },

  footer: {
    marginTop: 12,
  },

  approvedNotice: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: LIGHT_ORANGE,
    borderRadius: 13,
    padding: 13,
    marginBottom: 13,
  },

  approvedNoticeText: {
    color: DARK_ORANGE,
    fontSize: 12,
    fontWeight: "700",
    marginLeft: 9,
    flex: 1,
  },

  uploadButton: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 17,
    paddingHorizontal: 18,
    gap: 10,
  },

  uploadButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    flex: 1,
    textAlign: "center",
  },

  footerNote: {
    color: "#A8A29E",
    fontSize: 10,
    lineHeight: 16,
    textAlign: "center",
    marginTop: 12,
  },
});