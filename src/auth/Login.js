import React, { useState, useContext } from 'react';
import Icon from '@react-native-vector-icons/ionicons';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { loginDriver, forgotPassword } from '../api/authApi';
import { AuthContext } from '../component/AuthContext';

const ORANGE = '#F97316';

const Login = ({ navigation }) => {
  const { login } = useContext(AuthContext);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // ================= LOGIN =================

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Email and Password required');
      return;
    }

    try {
      setLoading(true);

      const response = await loginDriver({
        email,
        password,
      });

      console.log('LOGIN RESPONSE:', response);

      const token = response?.data?.accessToken;
      const user = response?.data?.user;

      if (!token) {
        Alert.alert('Login Failed', 'Token not received');
        return;
      }

      // Driver-only application
      if (user?.role !== 'DRIVER') {
        Alert.alert(
          'Access Denied',
          'This app is only for drivers',
        );
        return;
      }

      await login(user, token);

      Alert.alert('Success', 'Login successful');
    } catch (error) {
      console.log(
        'LOGIN ERROR:',
        error?.response?.data || error,
      );

      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Login Failed',
      );
    } finally {
      setLoading(false);
    }
  };

  // ================= FORGOT PASSWORD =================

  const handleForgotPassword = async () => {
    if (!email) {
      Alert.alert('Error', 'Enter email first');
      return;
    }

    try {
      const res = await forgotPassword(email);

      Alert.alert(
        'Success',
        res?.data?.message ||
          'Password reset link sent',
      );
    } catch (error) {
      Alert.alert(
        'Error',
        error?.response?.data?.message ||
          'Something went wrong',
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>

          {/* LOGO */}
          <View style={styles.logoContainer}>
            <Image
              source={require('../assets/Cams.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          {/* HEADING */}
          <Text style={styles.title}>
            Welcome Back
          </Text>

          <Text style={styles.subtitle}>
            Login to continue to your driver account
          </Text>

          {/* LOGIN CARD */}
          <View style={styles.card}>

            {/* EMAIL */}
            <View style={styles.fieldContainer}>
              <Text style={styles.label}>
                Email Address
              </Text>

              <View style={styles.inputContainer}>
                <Icon
                  name="mail-outline"
                  size={21}
                  color={ORANGE}
                  style={styles.leftIcon}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor="#999"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoCorrect={false}
                />
              </View>
            </View>

            {/* PASSWORD */}
            <View style={styles.fieldContainer}>
              <Text style={styles.label}>
                Password
              </Text>

              <View style={styles.inputContainer}>
                <Icon
                  name="lock-closed-outline"
                  size={21}
                  color={ORANGE}
                  style={styles.leftIcon}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor="#999"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                />

                <TouchableOpacity
                  onPress={() =>
                    setShowPassword(!showPassword)
                  }
                  style={styles.eyeButton}
                >
                  <Icon
                    name={
                      showPassword
                        ? 'eye-off-outline'
                        : 'eye-outline'
                    }
                    size={22}
                    color="#777"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* FORGOT PASSWORD */}
            <TouchableOpacity
              onPress={handleForgotPassword}
              style={styles.forgotContainer}
            >
              <Text style={styles.forgotText}>
                Forgot Password?
              </Text>
            </TouchableOpacity>

            {/* LOGIN BUTTON */}
            <TouchableOpacity
              style={[
                styles.loginButton,
                loading && styles.disabledButton,
              ]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={styles.loginButtonText}>
                    Log In
                  </Text>

                  <Icon
                    name="arrow-forward"
                    size={21}
                    color="#fff"
                  />
                </>
              )}
            </TouchableOpacity>

          </View>

          {/* DIVIDER */}
          <View style={styles.dividerContainer}>
            <View style={styles.divider} />

            <Text style={styles.orText}>
              OR
            </Text>

            <View style={styles.divider} />
          </View>

          {/* REGISTER */}
          <TouchableOpacity
            style={styles.registerButton}
            onPress={() =>
              navigation.navigate('Register')
            }
          >
            <Text style={styles.registerText}>
              New Driver?
            </Text>

            <Text style={styles.registerLink}>
              {' '}
              Register Here
            </Text>
          </TouchableOpacity>

          {/* FOOTER */}
          <Text style={styles.footerText}>
            Secure driver login
          </Text>

        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Login;


// ======================================================
// STYLES
// ======================================================

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 30,
  },

  content: {
    width: '100%',
    alignItems: 'center',
  },

  // ================= LOGO =================

  logoContainer: {
    marginBottom: 15,
    alignItems: 'center',
  },

  logo: {
    width: 530,
    height: 305,
    marginTop: -40,
  },

  // ================= HEADINGS =================

  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#171717',
    marginTop: -40,
    marginBottom: 6,
  },

  subtitle: {
    fontSize: 14,
    color: '#777',
    textAlign: 'center',
    marginBottom: 25,
  },

  // ================= CARD =================

  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,

    elevation: 4,
  },

  // ================= FIELD =================

  fieldContainer: {
    width: '100%',
    marginBottom: 18,
  },

  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },

  inputContainer: {
    width: '100%',
    height: 54,

    flexDirection: 'row',
    alignItems: 'center',

    backgroundColor: '#FAFAFA',

    borderWidth: 1,
    borderColor: '#E5E5E5',

    borderRadius: 12,

    paddingHorizontal: 13,
  },

  leftIcon: {
    marginRight: 10,
  },

  input: {
    flex: 1,

    height: '100%',

    color: '#222',

    fontSize: 15,
    fontWeight: '500',
  },

  eyeButton: {
    padding: 5,
  },

  // ================= FORGOT =================

  forgotContainer: {
    alignSelf: 'flex-end',
    marginTop: -4,
    marginBottom: 20,
  },

  forgotText: {
    color: ORANGE,
    fontSize: 14,
    fontWeight: '700',
  },

  // ================= LOGIN =================

  loginButton: {
    height: 55,

    backgroundColor: ORANGE,

    borderRadius: 13,

    flexDirection: 'row',

    justifyContent: 'center',
    alignItems: 'center',

    gap: 10,

    shadowColor: ORANGE,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 7,

    elevation: 4,
  },

  disabledButton: {
    opacity: 0.65,
  },

  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },

  // ================= DIVIDER =================

  dividerContainer: {
    width: '100%',

    flexDirection: 'row',

    alignItems: 'center',

    marginVertical: 25,
  },

  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E5E5',
  },

  orText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#999',

    marginHorizontal: 12,
  },

  // ================= REGISTER =================

  registerButton: {
    flexDirection: 'row',

    justifyContent: 'center',
    alignItems: 'center',

    paddingVertical: 14,
  },

  registerText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },

  registerLink: {
    fontSize: 14,
    color: ORANGE,
    fontWeight: '800',
  },

  // ================= FOOTER =================

  footerText: {
    marginTop: 15,

    fontSize: 12,

    color: '#AAA',

    fontWeight: '500',
  },
});