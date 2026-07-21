import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { ThemeContext } from '../Theme/ThemeContext';

export default function ContactSupport({ navigation }) {

  const { theme } = useContext(ThemeContext);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>

      <Text style={[styles.title, { color: theme.primary }]}>
        Settings
      </Text>

      <TouchableOpacity
        style={[
          styles.option,
          {
            backgroundColor: theme.card,
            borderColor: theme.primary
          }
        ]}
        onPress={() => navigation.navigate('ManageVehicle')}
      >
       
        <Text style={[styles.optionText, { color: theme.text }]}>
          Manage Vehicles
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.option,
          {
            backgroundColor: theme.card,
            borderColor: theme.primary
          }
        ]}
        onPress={() => navigation.navigate('Payment Details')}
      >
       
        <Text style={[styles.optionText, { color: theme.text }]}>
        Payment Details
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.option,
          {
            backgroundColor: theme.card,
            borderColor: theme.primary
          }
        ]}
        onPress={() => navigation.navigate('Modify Address')}
      >
        <Text style={[styles.optionText, { color: theme.text }]}>
         Modify Adress
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.option,
          {
            backgroundColor: theme.card,
            borderColor: theme.primary
          }
        ]}
        onPress={() => navigation.navigate('IssueTyped')}
      >
      
        <Text style={[styles.optionText, { color: theme.text }]}>
          Privacy
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.option,
          {
            backgroundColor: theme.card,
            borderColor: theme.primary
           
          }
        ]}
        onPress={() => navigation.navigate('Security')}
      >
       
        <Text style={[styles.optionText, { color: theme.text }]}>
         Security
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.option,
          {
            backgroundColor: theme.card,
            borderColor: theme.primary
           
          }
        ]}
        onPress={() => navigation.navigate('Security')}
      >
       
        <Text style={[styles.optionText, { color: theme.text }]}>
        Choose Map
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 25
  },

  title: {
    fontSize: 33,
    fontWeight: 'bold',
    marginBottom: 25,
    textAlign:'center',
    marginTop: 30
  },

  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 10,
    borderWidth: 2,
    marginBottom: 12,
    marginTop: 15
  },

  optionText: {
    fontSize: 17,
    marginLeft: 15
  }
});