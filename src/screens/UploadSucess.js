import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

export default function UploadSuccess({ navigation }) {
  return (
    <View style={styles.container}>

      <Text style={styles.icon}>✅</Text>

      <Text style={styles.title}>Uploaded Successfully</Text>

      <Text style={styles.subtitle}>
        Your vehicle photo has been uploaded in proper way possible
      </Text>

      <TouchableOpacity
        style={styles.btn}
        onPress={() => navigation.navigate("ManageVehicle")}
      >
        <Text style={styles.btnText}>Back to Vehicles</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 20,
  },

  icon: {
    fontSize: 60,
    marginBottom: 20,
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#00bf63",
  },

  subtitle: {
    fontSize: 16,
    marginTop: 10,
    textAlign: "center",
  },

  btn: {
    marginTop: 30,
    backgroundColor: "#00bf63",
    padding: 15,
    borderRadius: 12,
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },

});