import React from "react";
import { View, Image, StyleSheet } from "react-native";

export default function DocumentPreview({ route }) {
  const { imageUrl } = route.params;

  console.log("IMAGE URL:", imageUrl);
  console.log("TYPE:", typeof imageUrl);

  return (
    <View style={styles.container}>
      <Image
  source={{
    uri:
      typeof imageUrl === "string"
        ? imageUrl
        : imageUrl?.uri,
  }}
  style={styles.image}
/>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
});