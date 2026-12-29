import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemeContext } from '../Theme/ThemeContext';
import { registerDriver } from '../api/authApi';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from '@react-native-vector-icons/ionicons';

const Register = ({ navigation }) => {
  const { theme } = useContext(ThemeContext);

  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errors, setErrors] = useState({});

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const validateEmail = email =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // =====================================================
  // REGISTER
  // =====================================================

  const handleRegister = async () => {
    let newErrors = {};

    if (!phoneNumber) {
      newErrors.phoneNumber = 'Phone number is required';
    }

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password =
        'Minimum 6 characters required';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword =
        'Please confirm your password';
    } else if (confirmPassword !== password) {
      newErrors.confirmPassword =
        'Passwords do not match';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    try {
      const response = await registerDriver({
        phoneNumber,
        email,
        password,
        role: 'DRIVER',
      });

      console.log(
        'REGISTER RESPONSE:',
        response,
      );

      if (response?.success) {
        const userData = {
          phoneNumber,
          email,
        };

        await AsyncStorage.setItem(
          'user',
          JSON.stringify(userData),
        );

        Alert.alert(
          'Registration Successful',
          'OTP has been sent to your email.',
        );

        navigation.navigate('OtpScreen', {
          email,
        });
      } else {
        Alert.alert(
          'Registration Failed',
          response?.message ||
            'Registration failed',
        );
      }
    } catch (error) {
      console.log(
        'REGISTER ERROR:',
        error?.response?.data || error,
      );

      Alert.alert(
        'Registration Failed',
        error?.response?.data?.message ||
          'Registration Failed',
      );
    }
  };

  // =====================================================
  // INPUT COMPONENT
  // =====================================================

  const renderInput = ({
    label,
    value,
    onChangeText,
    placeholder,
    keyboardType = 'default',
    error,
    autoCapitalize = 'none',
  }) => {
    return (
      <View style={styles.fieldContainer}>
        <Text
          style={[
            styles.label,
            {
              color: theme.text,
            },
          ]}
        >
          {label}
        </Text>

        <View
          style={[
            styles.inputContainer,
            {
              backgroundColor: theme.card,
              borderColor: error
                ? '#E74C3C'
                : '#E5E5E5',
            },
          ]}
        >
          <TextInput
            style={[
              styles.input,
              {
                color: theme.text,
              },
            ]}
            placeholder={placeholder}
            placeholderTextColor="#999"
            keyboardType={keyboardType}
            value={value}
            onChangeText={text => {
              onChangeText(text);

              if (errors[label]) {
                setErrors(prev => ({
                  ...prev,
                  [label]: '',
                }));
              }
            }}
            autoCapitalize={autoCapitalize}
          />
        </View>

        {error ? (
          <Text style={styles.error}>
            {error}
          </Text>
        ) : null}
      </View>
    );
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
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {/* ================= HEADER ================= */}

          <View style={styles.header}>
            <TouchableOpacity
              style={[
                styles.backButton,
                {
                  backgroundColor: theme.card,
                },
              ]}
              onPress={() =>
                navigation.goBack()
              }
            >
              <Icon
                name="arrow-back"
                size={22}
                color={theme.text}
              />
            </TouchableOpacity>

            <Text
              style={[
                styles.headerTitle,
                {
                  color: theme.text,
                },
              ]}
            >
              Create Account
            </Text>
          </View>

          {/* ================= LOGO ================= */}

          <View style={styles.logoContainer}>
            <Image
              source={require('../assets/Cams.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          {/* ================= INTRO ================= */}

          <Text
            style={[
              styles.title,
              {
                color: theme.text,
              },
            ]}
          >
            Become a Driver
          </Text>

          <Text
            style={[
              styles.subtitle,
              {
                color: theme.subText,
              },
            ]}
          >
            Create your driver account to
            get started.
          </Text>

          {/* ================= FORM CARD ================= */}

          <View
            style={[
              styles.formCard,
              {
                backgroundColor: theme.card,
              },
            ]}
          >
            {/* PHONE */}

            {renderInput({
              label: 'Phone Number',
              value: phoneNumber,
              onChangeText: setPhoneNumber,
              placeholder:
                'Enter your phone number',
              keyboardType: 'phone-pad',
              error: errors.phoneNumber,
            })}

            {/* EMAIL */}

            {renderInput({
              label: 'Email Address',
              value: email,
              onChangeText: setEmail,
              placeholder:
                'Enter your email address',
              keyboardType: 'email-address',
              error: errors.email,
            })}

            {/* PASSWORD */}

            <View style={styles.fieldContainer}>
              <Text
                style={[
                  styles.label,
                  {
                    color: theme.text,
                  },
                ]}
              >
                Password
              </Text>

              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor:
                      theme.card,
                    borderColor: errors.password
                      ? '#E74C3C'
                      : '#E5E5E5',
                  },
                ]}
              >
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: theme.text,
                    },
                  ]}
                  placeholder="Create a password"
                  placeholderTextColor="#999"
                  secureTextEntry={
                    !showPassword
                  }
                  value={password}
                  onChangeText={setPassword}
                  autoCapitalize="none"
                />

                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() =>
                    setShowPassword(
                      !showPassword,
                    )
                  }
                >
                  <Icon
                    name={
                      showPassword
                        ? 'eye-off-outline'
                        : 'eye-outline'
                    }
                    size={22}
                    color={theme.primary}
                  />
                </TouchableOpacity>
              </View>

              {errors.password ? (
                <Text style={styles.error}>
                  {errors.password}
                </Text>
              ) : null}
            </View>

            {/* CONFIRM PASSWORD */}

            <View style={styles.fieldContainer}>
              <Text
                style={[
                  styles.label,
                  {
                    color: theme.text,
                  },
                ]}
              >
                Confirm Password
              </Text>

              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor:
                      theme.card,
                    borderColor:
                      errors.confirmPassword
                        ? '#E74C3C'
                        : '#E5E5E5',
                  },
                ]}
              >
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: theme.text,
                    },
                  ]}
                  placeholder="Re-enter your password"
                  placeholderTextColor="#999"
                  secureTextEntry={
                    !showConfirmPassword
                  }
                  value={confirmPassword}
                  onChangeText={
                    setConfirmPassword
                  }
                  autoCapitalize="none"
                />

                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() =>
                    setShowConfirmPassword(
                      !showConfirmPassword,
                    )
                  }
                >
                  <Icon
                    name={
                      showConfirmPassword
                        ? 'eye-off-outline'
                        : 'eye-outline'
                    }
                    size={22}
                    color={theme.primary}
                  />
                </TouchableOpacity>
              </View>

              {errors.confirmPassword ? (
                <Text style={styles.error}>
                  {errors.confirmPassword}
                </Text>
              ) : null}
            </View>

            {/* ================= SIGN UP ================= */}

            <TouchableOpacity
              style={[
                styles.button,
                {
                  backgroundColor:
                    theme.primary,
                },
              ]}
              onPress={handleRegister}
              activeOpacity={0.85}
            >
              <Text style={styles.buttonText}>
                CREATE ACCOUNT
              </Text>

              <Icon
                name="arrow-forward"
                size={20}
                color="#FFFFFF"
              />
            </TouchableOpacity>
          </View>

          {/* ================= LOGIN ================= */}

          <View style={styles.loginContainer}>
            <Text
              style={[
                styles.loginText,
                {
                  color: theme.subText,
                },
              ]}
            >
              Already have an account?
            </Text>

            <TouchableOpacity
              onPress={() =>
                navigation.navigate('Login')
              }
            >
              <Text
                style={[
                  styles.loginLink,
                  {
                    color: theme.primary,
                  },
                ]}
              >
                Log in
              </Text>
            </TouchableOpacity>
          </View>

          {/* ================= SECURITY ================= */}

          <View style={styles.securityContainer}>
            <Icon
              name="shield-checkmark-outline"
              size={16}
              color={theme.primary}
            />

            <Text
              style={[
                styles.securityText,
                {
                  color: theme.subText,
                },
              ]}
            >
              Your information is secure and
              protected.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Register;


// =====================================================
// STYLES
// =====================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  keyboardView: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 35,
  },

  // ================= HEADER =================

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 13,

    justifyContent: 'center',
    alignItems: 'center',

    elevation: 2,

    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 12,
  },

  // ================= LOGO =================

  logoContainer: {
    alignItems: 'center',
    marginTop: 5,
    marginBottom: 5,
  },

  logo: {
    width: 490,
    height: 305,
    marginTop : -90,
  },

  // ================= TITLE =================

  title: {
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: -70,
  },

  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 7,
    marginBottom: 22,
    lineHeight: 21,
  },

  // ================= FORM =================

  formCard: {
    borderRadius: 22,
    padding: 20,

    elevation: 4,

    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 5,
    },
  },

  fieldContainer: {
    marginBottom: 16,
  },

  label: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },

  inputContainer: {
    height: 54,

    borderWidth: 1,

    borderRadius: 13,

    flexDirection: 'row',

    alignItems: 'center',

    paddingHorizontal: 14,
  },

  input: {
    flex: 1,

    height: '100%',

    fontSize: 15,
  },

  eyeButton: {
    padding: 5,
  },

  // ================= ERROR =================

  error: {
    color: '#E74C3C',

    fontSize: 12,

    fontWeight: '500',

    marginTop: 5,

    marginLeft: 3,
  },

  // ================= BUTTON =================

  button: {
    height: 55,

    borderRadius: 14,

    flexDirection: 'row',

    justifyContent: 'center',

    alignItems: 'center',

    marginTop: 5,

    elevation: 4,

    shadowColor: '#F97316',

    shadowOpacity: 0.25,

    shadowRadius: 7,

    shadowOffset: {
      width: 0,
      height: 4,
    },
  },

  buttonText: {
    color: '#FFFFFF',

    fontSize: 15,

    fontWeight: '800',

    letterSpacing: 0.5,

    marginRight: 8,
  },

  // ================= LOGIN =================

  loginContainer: {
    flexDirection: 'row',

    justifyContent: 'center',

    alignItems: 'center',

    marginTop: 22,
  },

  loginText: {
    fontSize: 14,
  },

  loginLink: {
    fontSize: 14,

    fontWeight: '800',

    marginLeft: 5,
  },

  // ================= SECURITY =================

  securityContainer: {
    flexDirection: 'row',

    justifyContent: 'center',

    alignItems: 'center',

    marginTop: 18,

    paddingHorizontal: 15,
  },

  securityText: {
    fontSize: 11,

    marginLeft: 5,

    textAlign: 'center',
  },
});