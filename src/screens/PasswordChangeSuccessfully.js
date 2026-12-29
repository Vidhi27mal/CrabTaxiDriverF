import React, { useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
} from 'react-native';
import Icon from '@react-native-vector-icons/ionicons';
import { ThemeContext } from '../Theme/ThemeContext';

export default function RideCancelConfirmed({ navigation }) {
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

      <View style={styles.content}>
        <View style={styles.iconOuter}>
          <View style={styles.iconWrapper}>
            <Icon name="checkmark" size={65} color="#FFFFFF" />
          </View>
        </View>

        <Text
          style={[
            styles.title,
            { color: theme?.text || '#1F2937' },
          ]}
        >
          Ride Cancelled
        </Text>

        <Text style={styles.subtitle}>
          Successfully
        </Text>

        <Text style={styles.description}>
          Your ride has been cancelled successfully.
          You can book another ride whenever you are ready.
        </Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.footerIcon}>
          <Icon
            name="checkmark-circle"
            size={20}
            color={orange}
          />
        </View>

        <Text style={styles.footerText}>
          Thank you for using CrabTaxi!
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 25,
  },

  content: {
    alignItems: 'center',
    width: '100%',
  },

  iconOuter: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#FFF0E5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },

  iconWrapper: {
    width: 115,
    height: 115,
    borderRadius: 58,
    backgroundColor: '#F97316',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#F97316',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },

  title: {
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 5,
  },

  subtitle: {
    fontSize: 25,
    fontWeight: '700',
    color: '#F97316',
    textAlign: 'center',
  },

  description: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 24,
    marginTop: 18,
    paddingHorizontal: 10,
  },

  footer: {
    position: 'absolute',
    bottom: 45,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  footerIcon: {
    marginRight: 8,
  },

  footerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
});