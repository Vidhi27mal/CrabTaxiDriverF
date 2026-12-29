import React, { useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { ThemeContext } from '../Theme/ThemeContext';

export default function Complains({ navigation }) {
  const { theme } = useContext(ThemeContext);

  const complaints = [
    {
      title: 'Rude Driver Behavior',
      description: 'Report inappropriate or disrespectful behavior',
      icon: 'person-remove-outline',
    },
    {
      title: 'Overcharged Fare',
      description: 'Report an incorrect or higher-than-expected fare',
      icon: 'cash-outline',
    },
    {
      title: 'Slow Driving',
      description: 'Report unusually slow or unsafe driving',
      icon: 'speedometer-outline',
    },
  ];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.background,
        },
      ]}
    >
      {/* CLOSE BUTTON */}
      <TouchableOpacity
        style={[
          styles.closeBtn,
          {
            backgroundColor: theme.card,
            borderColor: theme.primary,
          },
        ]}
        onPress={() => navigation.goBack()}
        activeOpacity={0.7}
      >
        <Ionicons
          name="close"
          size={23}
          color={theme.text}
        />
      </TouchableOpacity>

      {/* HEADER */}
      <View style={styles.header}>
        <Text
          style={[
            styles.title,
            {
              color: theme.text,
            },
          ]}
        >
          Complaints
        </Text>

        <Text
          style={[
            styles.subtitle,
            {
              color: theme.text + '80',
            },
          ]}
        >
          Tell us what went wrong
        </Text>
      </View>

      {/* COMPLAINT CARDS */}
      <View style={styles.cardsContainer}>
        {complaints.map((item, index) => (
          <TouchableOpacity
            key={item.title}
            activeOpacity={0.8}
            style={[
              styles.complaintCard,
              {
                backgroundColor: theme.card,
                borderColor: theme.primary + '35',
              },
            ]}
          >
            {/* ICON */}
            <View
              style={[
                styles.iconContainer,
                {
                  backgroundColor: theme.primary + '15',
                },
              ]}
            >
              <Ionicons
                name={item.icon}
                size={25}
                color={theme.primary}
              />
            </View>

            {/* TEXT */}
            <View style={styles.textContainer}>
              <Text
                style={[
                  styles.complaintTitle,
                  {
                    color: theme.text,
                  },
                ]}
              >
                {item.title}
              </Text>

              <Text
                style={[
                  styles.description,
                  {
                    color: theme.text + '75',
                  },
                ]}
              >
                {item.description}
              </Text>
            </View>

            {/* ARROW */}
            <View
              style={[
                styles.arrowContainer,
                {
                  backgroundColor: theme.primary + '12',
                },
              ]}
            >
              <Ionicons
                name="chevron-forward"
                size={18}
                color={theme.primary}
              />
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* BOTTOM INFO */}
      <View
        style={[
          styles.infoBox,
          {
            backgroundColor: theme.primary + '10',
            borderColor: theme.primary + '25',
          },
        ]}
      >
        <Ionicons
          name="shield-checkmark-outline"
          size={22}
          color={theme.primary}
        />

        <Text
          style={[
            styles.infoText,
            {
              color: theme.text + '90',
            },
          ]}
        >
          Your complaint helps us improve the
          experience for everyone.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  /* CLOSE */

  closeBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,

    elevation: 2,

    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  /* HEADER */

  header: {
    marginBottom: 30,
  },

  title: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
  },

  subtitle: {
    fontSize: 14,
    marginTop: 7,
  },

  /* CARDS */

  cardsContainer: {
    gap: 14,
  },

  complaintCard: {
    minHeight: 88,
    borderRadius: 18,
    borderWidth: 1,

    flexDirection: 'row',
    alignItems: 'center',

    paddingHorizontal: 13,
    paddingVertical: 13,

    elevation: 2,

    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 16,

    justifyContent: 'center',
    alignItems: 'center',

    marginRight: 13,
  },

  textContainer: {
    flex: 1,
    paddingRight: 8,
  },

  complaintTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 5,
  },

  description: {
    fontSize: 12,
    lineHeight: 17,
  },

  arrowContainer: {
    width: 34,
    height: 34,
    borderRadius: 17,

    justifyContent: 'center',
    alignItems: 'center',
  },

  /* INFO */

  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',

    borderWidth: 1,
    borderRadius: 16,

    padding: 15,

    marginTop: 30,
  },

  infoText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    marginLeft: 10,
  },
});