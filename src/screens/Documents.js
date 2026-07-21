
import React, { useContext, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from "react-native";
import Icon from "@react-native-vector-icons/ionicons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { DocumentContext } from "../component/DocumentContext";
import { AuthContext } from "../component/AuthContext";
import {
  uploadDocumentsAPI,
  getDriverDocumentsAPI,
} from "../api/documentApi";
import { ThemeContext } from "../Theme/ThemeContext";

const documents = [
  { id: "1", name: "Driver License", type: "driverLicense" },
  { id: "2", name: "Insurance", type: "insurance" },
  { id: "3", name: "Vehicle RC", type: "vehicleRC" },
  { id: "4", name: "Driver License Credentials", type: "driverLicenseCredentials" },
  { id: "5", name: "Insurance Credentials", type: "insuranceCredentials" },
  { id: "6", name: "Vehicle RC Credentials", type: "vehicleRCCredentials" },
];

const getStatusIcon = (status) => {
  switch (status) {
    case "verified":
      return <Icon name="checkmark-circle" size={22} color="#00bf63" />;
    case "rejected":
      return <Icon name="close-circle" size={22} color="red" />;
    case "pending":
      return <Icon name="hourglass" size={22} color="orange" />;
    default:
      return null;
  }
};

export default function Documents() {
  const { theme } = useContext(ThemeContext);
  const { user } = useContext(AuthContext);
  const { docs = {}, setDocs } = useContext(DocumentContext);
  const navigation = useNavigation();
  const [showStatus, setShowStatus] = useState(false);

  // 🔄 Fetch on screen focus (auto refresh after admin approval)
  useFocusEffect(
    useCallback(() => {
      if (user?._id) {
        fetchDriverDocuments(user._id);
      }
    }, [user])
  );

  const fetchDriverDocuments = async (userId) => {
    try {
      const data = await getDriverDocumentsAPI(userId);
      const apiData = data.data;

      setDocs({
        driverLicense: apiData.driverLicense?.urls?.[0] || null,
        insurance: apiData.insurance?.urls?.[0] || null,
        vehicleRC: apiData.vehicleRC?.urls?.[0] || null,

        driverLicenseCredentials: apiData.driverLicense?.credentials || {},
        insuranceCredentials: apiData.insurance?.credentials || {},
        vehicleRCCredentials: apiData.vehicleRC?.credentials || {},

        approvalStatus: apiData.documentsApprovalStatus,
      });
    } catch (error) {
      console.log("GET ERROR:", error.response?.data || error.message);
    
      if (
        error.response?.status === 404 ||
        error.response?.data?.message === "Documents not found for this user"
      ) {
       
        return;
      }
    
      Alert.alert(
        "Error",
        error.response?.data?.message || "Failed to fetch documents"
      );
    }
  };

  // status logic
  const getStatus = (type) => {
    const value = docs[type];
  
    if (!value) return "rejected";
  
    if (
      type === "driverLicenseCredentials" ||
      type === "insuranceCredentials" ||
      type === "vehicleRCCredentials"
    ) {
      if (!value.documentNumber) {
        return "rejected";
      }
    }
  
    return docs.approvalStatus === "APPROVED"
      ? "verified"
      : docs.approvalStatus === "REJECTED"
      ? "rejected"
      : "pending";
  };
  // ✅ Correct counts
  const statusCounts = documents.reduce(
    (acc, item) => {
      const status = getStatus(item.type);

      if (status === "verified") acc.verified++;
      else if (status === "pending") acc.pending++;
      else acc.rejected++;

      return acc;
    },
    { verified: 0, pending: 0, rejected: 0 }
  );

  const renderItem = ({ item }) => {
    const status = getStatus(item.type);

    return (
      <TouchableOpacity
        style={[
          styles.card,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}
        onPress={() => {
          console.log(

            "CLICKED DOC:",
        
            item.type,
        
            docs[item.type]
        
          );
  const isFile =
    item.type === "driverLicense" ||
    item.type === "insurance" ||
    item.type === "vehicleRC";

  if (isFile) {
    // 📸 If file already exists → show preview
    if (docs[item.type]) {
      navigation.navigate("DocumentPreview", {
        imageUrl: docs[item.type],
        type: item.type,
      });
    } else {
      // 📷 else open capture/upload screen
      navigation.navigate("DriverLicense", { type: item.type });
    }
  } else {
    const baseType = item.type.replace("Credentials", "");
    const credentials = docs[item.type];

    // 📝 Open form with pre-filled data
    navigation.navigate("Credentials", {
      type: baseType,
      existingData: credentials,
    });
  }
}}
      >
        <Text style={[styles.text, { color: theme.text }]}>
          {item.name}
        </Text>
        {getStatusIcon(status)}
      </TouchableOpacity>
    );
  };

  const uploadAllDocuments = async () => {
    if (
      !docs?.driverLicense ||
      !docs?.insurance ||
      !docs?.vehicleRC
    ) {
      Alert.alert("Error", "Upload all documents first");
      return;
    }

    if (
      !docs?.driverLicenseCredentials?.documentNumber ||
      !docs?.insuranceCredentials?.documentNumber ||
      !docs?.vehicleRCCredentials?.documentNumber
    ) {
      Alert.alert("Error", "Please fill all credentials");
      return;
    }

    try {
      await uploadDocumentsAPI(docs);

// Refresh documents
await fetchDriverDocuments(user._id);

Alert.alert("Success", "Documents uploaded successfully", [
        {
          text: "OK",
          onPress: () => navigation.navigate("UploadSuccess"),
        },
      ]);
    } catch (error) {
      if (error.response?.status === 409) {
        Alert.alert("Info", "Documents already uploaded", [
          {
            text: "OK",
            onPress: () =>
              navigation.navigate("DrawerNavigator", {
                screen: "Home",
              }),
          },
        ]);
        return;
      }

      Alert.alert(
        "Error",
        error.response?.data?.message || "Upload failed"
      );
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={[styles.iconBox, { backgroundColor: theme.background }]}>
        <Icon
          name="close"
          size={24}
          color="red"
          style={[styles.closeIcon, { borderColor: theme.primary }]}
          onPress={() =>
            navigation.navigate("DrawerNavigator", { screen: "Home" })
          }
        />
        <Text style={[styles.headerText, { color: theme.primary }]}>
          Documents
        </Text>
      </View>

      <FlatList
        data={documents}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.container,
          { backgroundColor: theme.background },
        ]}
        ListFooterComponent={
          <View>
            <TouchableOpacity
              disabled={docs.approvalStatus === "APPROVED"}
              style={[
                styles.uploadBtn,
                {
                  backgroundColor:
                    docs.approvalStatus === "APPROVED"
                      ? "gray"
                      : theme.primary,
                },
              ]}
              onPress={uploadAllDocuments}
            >
              <Text style={styles.uploadText}>
                Submit All Documents
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.statusButton,
                { borderColor: theme.primary },
              ]}
              onPress={() => setShowStatus(!showStatus)}
            >
              <Text style={[styles.statusText, { color: theme.primary }]}>
                Status
              </Text>
            </TouchableOpacity>

            {showStatus && (
              <View style={styles.statusContainer}>
                <View style={[styles.statusBox, { borderColor: "#00bf63" }]}>
                  <Text style={{ color: "#00bf63" }}>Verified</Text>
                  <Text>{statusCounts.verified}</Text>
                </View>

                <View style={[styles.statusBox, { borderColor: "orange" }]}>
                  <Text style={{ color: "orange" }}>Pending</Text>
                  <Text>{statusCounts.pending}</Text>
                </View>

                <View style={[styles.statusBox, { borderColor: "red" }]}>
                  <Text style={{ color: "red" }}>Rejected</Text>
                  <Text>{statusCounts.rejected}</Text>
                </View>
              </View>
            )}
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  iconBox: {
    padding: 20,
    flexDirection: "row",
  },
  closeIcon: {
    borderWidth: 3,
    fontSize: 28,
  },
  headerText: {
    fontSize: 25,
    fontWeight: "700",
    marginLeft: 60,
  },
  container: {
    padding: 16,
  },
  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 14,
    borderWidth: 1,
    borderRadius: 10,
    marginVertical: 6,
    alignItems: "center",
  },
  text: {
    fontSize: 14,
  },
  uploadBtn: {
    marginTop: 20,
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
  },
  uploadText: {
    color: "#fff",
    fontWeight: "bold",
  },
  statusButton: {
    marginTop: 15,
    borderWidth: 2,
    borderRadius: 10,
    padding: 16,
    alignItems: "center",
  },
  statusText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  statusContainer: {
    marginTop: 10,
  },
  statusBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 14,
    borderWidth: 2,
    borderRadius: 10,
    marginVertical: 5,
  },
});