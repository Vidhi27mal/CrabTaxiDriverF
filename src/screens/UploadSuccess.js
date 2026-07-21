import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from '@react-native-vector-icons/ionicons';

export default function UploadSuccess({ navigation }) {

  const handleRedirect = () => {
    navigation.navigate("DocumentsStack", {
  screen: "Documents",
});
  };

  return (
    <View style={styles.container}>

      <Text style={styles.topText}>Document Uploaded</Text>

      <View style={styles.iconContainer}>
        <Icon name="checkmark-circle" size={120} color="#00bf63" />
      </View>

      <Text style={styles.successText}>Succesfully!</Text>

      <TouchableOpacity style={styles.button} onPress={handleRedirect}>
        <Text style={styles.buttonText}>Redirecting</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  topText: {
    fontSize: 18,
    color: '#000',
    marginBottom: 20,
  },
  iconContainer: {
    marginVertical: 20,
  },
  successText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 40,
  },
  button: {
    position: 'absolute',
    bottom: 30,
    width: '90%',
    backgroundColor: '#00bf63',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});