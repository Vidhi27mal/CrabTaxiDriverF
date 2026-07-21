import React, { useContext } from "react";
import {
  View,
  Image,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
} from "react-native";
import { DocumentContext } from "../component/DocumentContext";

export default function LicensePreview({ route, navigation }) {

  const { file, type } = route.params || {};
  const { setDocs } = useContext(DocumentContext);

  // ✅ Safety check (prevents crash)
  if (!file || !file.uri) {
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: "center", fontSize: 16 }}>
          No Image Found
        </Text>
      </View>
    );
  }

  const saveDocument = () => {

    setDocs(prev => ({
      ...prev,
      [type]: file
    }));

    Alert.alert("Saved", "Document saved successfully");

    navigation.navigate('Documents');
  };

  return (
    <View style={styles.container}>

      {/* ✅ Safe Image Rendering */}
      <Image
        source={{ uri: file.uri }}
        style={styles.image}
        resizeMode="contain"
      />

      <TouchableOpacity style={styles.button} onPress={saveDocument}>
        <Text style={{ color: "#fff", fontWeight: "bold" }}>
          Confirm
        </Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#fff'
  },

  image: {
    width: "100%",
    height: 400, // slightly reduced for better fit
  },

  button: {
    marginTop: 20,
    backgroundColor: "#00bf63",
    padding: 15,
    alignItems: "center",
    borderRadius: 10,
  },
});