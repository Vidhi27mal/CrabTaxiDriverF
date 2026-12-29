import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';

import Ionicons from '@react-native-vector-icons/ionicons';

import { ThemeContext } from '../Theme/ThemeContext';
import { changePassword } from '../api/authApi';

export default function Settings({ navigation }) {
  const { theme } = useContext(ThemeContext);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Missing Information', 'Please fill all password fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Password Error', 'Passwords do not match');
      return;
    }

    try {
      const data = {
        oldPassword: currentPassword,
        newPassword,
      };

      const res = await changePassword(data);

      console.log('CHANGE PASSWORD RESPONSE:', res);

      navigation.navigate('PasswordChangeSuccessfully');
    } catch (error) {
      console.log(
        'CHANGE PASSWORD ERROR:',
        error.response?.data || error.message,
      );

      Alert.alert(
        'Error',
        error.response?.data?.message || 'Failed to change password',
      );
    }
  };

  const renderPasswordField = ({
    label,
    value,
    onChangeText,
    placeholder,
    visible,
    setVisible,
  }) => {
    return (
      <View style={styles.fieldContainer}>
        <Text style={[styles.label, { color: theme.text }]}>
          {label}
        </Text>

        <View
          style={[
            styles.inputBox,
            {
              backgroundColor: theme.card,
              borderColor: theme.primary + '35',
            },
          ]}
        >
          <Ionicons
            name="lock-closed-outline"
            size={20}
            color={theme.primary}
            style={styles.lockIcon}
          />

          <TextInput
            style={[
              styles.input,
              {
                color: theme.text,
              },
            ]}
            placeholder={placeholder}
            placeholderTextColor={theme.text + '65'}
            secureTextEntry={!visible}
            value={value}
            onChangeText={onChangeText}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TouchableOpacity
            style={styles.eyeButton}
            onPress={() => setVisible(!visible)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={visible ? 'eye-off-outline' : 'eye-outline'}
              size={21}
              color={theme.text + '80'}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.background,
        },
      ]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            style={[
              styles.backButton,
              {
                backgroundColor: theme.card,
                borderColor: theme.primary + '25',
              },
            ]}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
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
                styles.headerTitle,
                { color: theme.text },
              ]}
            >
              Security
            </Text>

            <Text
              style={[
                styles.headerSubtitle,
                { color: theme.text + '75' },
              ]}
            >
              Manage your account password
            </Text>
          </View>
        </View>

        {/* SECURITY ICON */}
        <View style={styles.securityIconContainer}>
          <View
            style={[
              styles.securityIconCircle,
              {
                backgroundColor: theme.primary + '15',
              },
            ]}
          >
            <Ionicons
              name="shield-checkmark-outline"
              size={38}
              color={theme.primary}
            />
          </View>
        </View>

        {/* MAIN TITLE */}
        <Text
          style={[
            styles.title,
            { color: theme.text },
          ]}
        >
          Change Password
        </Text>

        <Text
          style={[
            styles.description,
            { color: theme.text + '75' },
          ]}
        >
          Keep your account secure by using a strong password
          that you don't use elsewhere.
        </Text>

        {/* FORM CARD */}
        <View
          style={[
            styles.formCard,
            {
              backgroundColor: theme.card,
              borderColor: theme.primary + '18',
            },
          ]}
        >
          {renderPasswordField({
            label: 'Current Password',
            value: currentPassword,
            onChangeText: setCurrentPassword,
            placeholder: 'Enter current password',
            visible: showCurrentPassword,
            setVisible: setShowCurrentPassword,
          })}

          {renderPasswordField({
            label: 'New Password',
            value: newPassword,
            onChangeText: setNewPassword,
            placeholder: 'Enter new password',
            visible: showNewPassword,
            setVisible: setShowNewPassword,
          })}

          {renderPasswordField({
            label: 'Confirm New Password',
            value: confirmPassword,
            onChangeText: setConfirmPassword,
            placeholder: 'Re-enter new password',
            visible: showConfirmPassword,
            setVisible: setShowConfirmPassword,
          })}

          {/* PASSWORD HINT */}
          <View
            style={[
              styles.hintBox,
              {
                backgroundColor: theme.primary + '10',
              },
            ]}
          >
            <Ionicons
              name="information-circle-outline"
              size={19}
              color={theme.primary}
            />

            <Text
              style={[
                styles.hintText,
                { color: theme.text + '80' },
              ]}
            >
              Use at least 6 characters and avoid using easily
              guessed passwords.
            </Text>
          </View>

          {/* UPDATE BUTTON */}
          <TouchableOpacity
            style={[
              styles.button,
              {
                backgroundColor: theme.primary,
              },
            ]}
            onPress={handleChangePassword}
            activeOpacity={0.85}
          >
            <Text style={styles.btnText}>
              Update Password
            </Text>

            <Ionicons
              name="arrow-forward"
              size={21}
              color="#fff"
            />
          </TouchableOpacity>
        </View>

        {/* BOTTOM SECURITY MESSAGE */}
        <View style={styles.secureMessage}>
          <Ionicons
            name="shield-checkmark-outline"
            size={17}
            color={theme.primary}
          />

          <Text
            style={[
              styles.secureText,
              { color: theme.text + '65' },
            ]}
          >
            Your password helps keep your driver account protected.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 40,
  },

  /* HEADER */

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerTextContainer: {
    marginLeft: 14,
  },

  headerTitle: {
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: 0.2,
  },

  headerSubtitle: {
    fontSize: 13,
    marginTop: 3,
  },

  /* SECURITY ICON */

  securityIconContainer: {
    alignItems: 'center',
    marginBottom: 18,
  },

  securityIconCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* TITLE */

  title: {
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.4,
  },

  description: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 8,
    marginHorizontal: 15,
    marginBottom: 25,
  },

  /* FORM CARD */

  formCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
  },

  fieldContainer: {
    marginBottom: 18,
  },

  label: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: 0.1,
  },

  inputBox: {
    height: 56,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },

  lockIcon: {
    marginRight: 10,
  },

  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
  },

  eyeButton: {
    padding: 5,
    marginLeft: 5,
  },

  /* HINT */

  hintBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 12,
    padding: 12,
    marginTop: 2,
    marginBottom: 20,
  },

  hintText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    marginLeft: 8,
  },

  /* BUTTON */

  button: {
    height: 54,
    borderRadius: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.18,
    shadowRadius: 5,
  },

  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    marginRight: 10,
  },

  /* BOTTOM MESSAGE */

  secureMessage: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
    paddingHorizontal: 10,
  },

  secureText: {
    fontSize: 11,
    marginLeft: 7,
    textAlign: 'center',
  },
});