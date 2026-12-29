import React, { useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import Icon from '@react-native-vector-icons/ionicons';
import { ThemeContext } from '../Theme/ThemeContext';

export default function Security({ navigation }) {
  const { theme } = useContext(ThemeContext);

  const orange = '#F97316';

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme?.background || '#FFFFFF' },
      ]}
    >
      <StatusBar
        backgroundColor={theme?.background || '#FFFFFF'}
        barStyle="dark-content"
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={[
            styles.backButton,
            { backgroundColor: theme?.card || '#FFFFFF' },
          ]}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Icon
            name="arrow-back"
            size={23}
            color={theme?.text || '#1F2937'}
          />
        </TouchableOpacity>

        <Text
          style={[
            styles.headerTitle,
            { color: theme?.text || '#1F2937' },
          ]}
        >
          Security
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      {/* Intro */}
      <View style={styles.intro}>
        <View style={styles.iconContainer}>
          <Icon name="shield-checkmark" size={38} color={orange} />
        </View>

        <Text
          style={[
            styles.title,
            { color: theme?.text || '#1F2937' },
          ]}
        >
          Password & Security
        </Text>

        <Text style={styles.subtitle}>
          Keep your CrabTaxi account safe and secure.
        </Text>
      </View>

      {/* Options */}
      <Text
        style={[
          styles.sectionTitle,
          { color: theme?.text || '#1F2937' },
        ]}
      >
        Manage Password
      </Text>

      <TouchableOpacity
        style={[
          styles.option,
          {
            backgroundColor: theme?.card || '#FFFFFF',
            borderColor: '#FED7AA',
          },
        ]}
        onPress={() => navigation.navigate('ChangePassword')}
        activeOpacity={0.8}
      >
        <View style={styles.optionIcon}>
          <Icon name="lock-closed-outline" size={24} color={orange} />
        </View>

        <View style={styles.optionContent}>
          <Text
            style={[
              styles.optionTitle,
              { color: theme?.text || '#1F2937' },
            ]}
          >
            Change Password
          </Text>

          <Text style={styles.optionDescription}>
            Update your current password
          </Text>
        </View>

        <Icon name="chevron-forward" size={22} color="#94A3B8" />
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.option,
          {
            backgroundColor: theme?.card || '#FFFFFF',
            borderColor: '#FED7AA',
          },
        ]}
        onPress={() => navigation.navigate('Payment Details')}
        activeOpacity={0.8}
      >
        <View style={styles.optionIcon}>
          <Icon name="key-outline" size={24} color={orange} />
        </View>

        <View style={styles.optionContent}>
          <Text
            style={[
              styles.optionTitle,
              { color: theme?.text || '#1F2937' },
            ]}
          >
            Forgot Password
          </Text>

          <Text style={styles.optionDescription}>
            Recover access to your account
          </Text>
        </View>

        <Icon name="chevron-forward" size={22} color="#94A3B8" />
      </TouchableOpacity>

      {/* Security Note */}
      <View style={styles.securityNote}>
        <Icon name="information-circle-outline" size={21} color={orange} />

        <Text style={styles.securityNoteText}>
          Never share your password or verification codes with anyone.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 15,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 30,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },

  headerTitle: {
    fontSize: 21,
    fontWeight: '800',
  },

  headerSpacer: {
    width: 44,
  },

  intro: {
    alignItems: 'center',
    marginBottom: 35,
  },

  iconContainer: {
    width: 90,
    height: 90,
    borderRadius: 28,
    backgroundColor: '#FFF0E5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  title: {
    fontSize: 25,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 21,
    paddingHorizontal: 10,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 14,
  },

  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 14,
  },

  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#FFF0E5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  optionContent: {
    flex: 1,
  },

  optionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 5,
  },

  optionDescription: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 18,
  },

  securityNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFF7ED',
    padding: 15,
    borderRadius: 14,
    marginTop: 15,
  },

  securityNoteText: {
    flex: 1,
    fontSize: 12,
    color: '#7C4A21',
    lineHeight: 19,
    marginLeft: 10,
  },
});