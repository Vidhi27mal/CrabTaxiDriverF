import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from "@react-native-vector-icons/ionicons";
import { ThemeContext } from '../Theme/ThemeContext';

export default function Security({ navigation }) {

  const { theme } = useContext(ThemeContext);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>

      <Icon name="close" size={24} color={"red"} style={styles.closeIcon} onPress={() => {navigation.navigate('Settings')}}></Icon>

      <Text style={[styles.title, { color: theme.primary }]}>
        Security
      </Text>

      <TouchableOpacity
        style={[
          styles.option,
          {
            backgroundColor: theme.card,
            borderColor: theme.primary
          }
        ]}
        onPress={() => navigation.navigate('Password')}
      >
       
        <Text style={[styles.optionText, { color: theme.text }]}>
          Password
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
        Device Management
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
         Account Verification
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
          Security Alerts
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
         Help & Support
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 25,
  },

  title: {
    fontSize: 33,
    fontWeight: 'bold',
    marginBottom: 25,
    textAlign:'center',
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
  },
  closeIcon : {
    borderWidth: 3,
    borderColor:'#00bf63',
    fontSize:30,
    marginRight:275
  }
});