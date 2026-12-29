import React, { useRef, useState, useContext } from 'react';

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';

import { ThemeContext } from '../Theme/ThemeContext';

import {
  verifyEmail,
  resendEmailVerification,
} from '../api/authApi';

const OtpScreen = ({ navigation, route }) => {
  const { email } = route.params;

  const { theme } = useContext(ThemeContext);

  const [otp, setOtp] = useState([
    '',
    '',
    '',
    '',
    '',
    '',
  ]);

  const inputs = useRef([]);

  // ================= OTP CHANGE =================

  const handleChange = (text, index) => {
    const newOtp = [...otp];

    newOtp[index] = text;

    setOtp(newOtp);

    if (text && index < 5) {
      inputs.current[index + 1]?.focus();
    }
  };

  // ================= BACKSPACE =================

  const handleBackspace = (key, index) => {
    if (
      key === 'Backspace' &&
      otp[index] === '' &&
      index > 0
    ) {
      inputs.current[index - 1]?.focus();
    }
  };

  // ================= VERIFY OTP =================

  const handleVerifyOtp = async () => {
    const enteredOtp = otp.join('');

    if (enteredOtp.length !== 6) {
      Alert.alert(
        'Invalid OTP',
        'Please enter the 6 digit OTP.',
      );
      return;
    }

    try {
      const response = await verifyEmail(
        email,
        enteredOtp,
      );

      console.log(
        'VERIFY EMAIL RESPONSE:',
        response,
      );

      if (response?.success) {
        navigation.replace('HomeScreen');
      } else {
        Alert.alert(
          'Verification Failed',
          response?.message || 'Invalid OTP',
        );
      }
    } catch (error) {
      console.log(
        'OTP VERIFICATION ERROR:',
        error?.response?.data || error,
      );

      Alert.alert(
        'Verification Failed',
        error?.response?.data?.message ||
          'Invalid or expired OTP',
      );
    }
  };

  // ================= RESEND OTP =================

  const handleResendOtp = async () => {
    try {
      await resendEmailVerification(email);

      Alert.alert(
        'OTP Sent',
        'A new OTP has been sent to your email.',
      );

      setOtp([
        '',
        '',
        '',
        '',
        '',
        '',
      ]);

      inputs.current[0]?.focus();
    } catch (error) {
      console.log(
        'RESEND OTP ERROR:',
        error?.response?.data || error,
      );

      Alert.alert(
        'Error',
        error?.response?.data?.message ||
          'Unable to resend OTP',
      );
    }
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
      {/* MAIN CARD */}

      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.card,
          },
        ]}
      >
        {/* ICON */}

        <View
          style={[
            styles.iconCircle,
            {
              backgroundColor: theme.primary,
            },
          ]}
        >
          <Text style={styles.mailIcon}>
            ✉
          </Text>
        </View>

        {/* TITLE */}

        <Text
          style={[
            styles.title,
            {
              color: theme.text,
            },
          ]}
        >
          Verify Your Email
        </Text>

        {/* SUBTITLE */}

        <Text
          style={[
            styles.subtitle,
            {
              color: theme.subText,
            },
          ]}
        >
          Enter the 6-digit OTP sent to
        </Text>

        <Text
          style={[
            styles.emailText,
            {
              color: theme.text,
            },
          ]}
        >
          {email}
        </Text>

        {/* OTP */}

        <View style={styles.otpContainer}>
          {otp.map((value, index) => (
            <TextInput
              key={index}
              ref={ref => {
                inputs.current[index] = ref;
              }}
              style={[
                styles.otpBox,
                {
                  color: theme.text,
                  backgroundColor: theme.background,
                  borderColor: value
                    ? theme.primary
                    : '#DDDDDD',
                },
              ]}
              keyboardType="number-pad"
              maxLength={1}
              value={value}
              onChangeText={text =>
                handleChange(text, index)
              }
              onKeyPress={({ nativeEvent }) =>
                handleBackspace(
                  nativeEvent.key,
                  index,
                )
              }
              textAlign="center"
              selectTextOnFocus
            />
          ))}
        </View>

        {/* VERIFY */}

        <TouchableOpacity
          style={[
            styles.verifyBtn,
            {
              backgroundColor: theme.primary,
            },
          ]}
          onPress={handleVerifyOtp}
          activeOpacity={0.8}
        >
          <Text style={styles.verifyText}>
            Verify OTP
          </Text>
        </TouchableOpacity>

        {/* RESEND */}

        <View style={styles.resendContainer}>
          <Text
            style={[
              styles.resendLabel,
              {
                color: theme.subText,
              },
            ]}
          >
            Didn't receive the code?
          </Text>

          <TouchableOpacity
            onPress={handleResendOtp}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.resendText,
                {
                  color: theme.primary,
                },
              ]}
            >
              Resend OTP
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* SECURITY TEXT */}

      <Text
        style={[
          styles.securityText,
          {
            color: theme.subText,
          },
        ]}
      >
        Your verification code is secure and
        confidential.
      </Text>
    </View>
  );
};

export default OtpScreen;


// =====================================================
// STYLES
// =====================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,

    justifyContent: 'center',

    alignItems: 'center',

    paddingHorizontal: 20,
  },

  // ================= CARD =================

  card: {
    width: '100%',

    borderRadius: 24,

    paddingHorizontal: 22,

    paddingVertical: 30,

    alignItems: 'center',

    shadowColor: '#000',

    shadowOffset: {
      width: 0,
      height: 6,
    },

    shadowOpacity: 0.08,

    shadowRadius: 15,

    elevation: 5,
  },

  // ================= ICON =================

  iconCircle: {
    width: 70,

    height: 70,

    borderRadius: 35,

    justifyContent: 'center',

    alignItems: 'center',

    marginBottom: 20,
  },

  mailIcon: {
    color: '#FFFFFF',

    fontSize: 30,

    fontWeight: '700',
  },

  // ================= TITLE =================

  title: {
    fontSize: 27,

    fontWeight: '800',

    marginBottom: 8,

    textAlign: 'center',
  },

  subtitle: {
    fontSize: 14,

    textAlign: 'center',

    marginTop: 2,
  },

  emailText: {
    fontSize: 15,

    fontWeight: '700',

    marginTop: 5,

    marginBottom: 25,

    maxWidth: '90%',

    textAlign: 'center',
  },

  // ================= OTP =================

  otpContainer: {
    width: '100%',

    flexDirection: 'row',

    justifyContent: 'space-between',

    marginBottom: 28,
  },

  otpBox: {
    width: 45,

    height: 54,

    borderWidth: 1.5,

    borderRadius: 12,

    fontSize: 20,

    fontWeight: '700',

    textAlign: 'center',
  },

  // ================= VERIFY =================

  verifyBtn: {
    width: '100%',

    height: 54,

    borderRadius: 13,

    justifyContent: 'center',

    alignItems: 'center',

    shadowColor: '#F97316',

    shadowOffset: {
      width: 0,

      height: 4,
    },

    shadowOpacity: 0.22,

    shadowRadius: 7,

    elevation: 4,
  },

  verifyText: {
    color: '#FFFFFF',

    fontSize: 16,

    fontWeight: '800',
  },

  // ================= RESEND =================

  resendContainer: {
    flexDirection: 'row',

    justifyContent: 'center',

    alignItems: 'center',

    marginTop: 22,
  },

  resendLabel: {
    fontSize: 14,

    fontWeight: '500',
  },

  resendText: {
    fontSize: 14,

    fontWeight: '800',

    marginLeft: 5,
  },

  // ================= FOOTER =================

  securityText: {
    fontSize: 12,

    textAlign: 'center',

    marginTop: 20,

    lineHeight: 18,

    paddingHorizontal: 20,
  },
});