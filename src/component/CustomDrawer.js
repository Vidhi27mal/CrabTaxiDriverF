import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';

import React, { useContext } from 'react';

import { ThemeContext } from '../Theme/ThemeContext';

import Ionicons from '@react-native-vector-icons/ionicons';

import { CommonActions } from '@react-navigation/native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { AuthContext } from '../component/AuthContext';


const CustomDrawer = ({ navigation }) => {

  const { theme, toggleTheme, isDark } =
    useContext(ThemeContext);

  const { logout } =
    useContext(AuthContext);


  const menuItems = [
    {
      title: 'Profile',
      icon: 'person-outline',
    },
    {
      title: 'Documents',
      icon: 'document-text-outline',
    },
    {
      title: 'Help',
      icon: 'help-circle-outline',
    },
    {
      title: 'Earnings',
      icon: 'wallet-outline',
    },
    {
      title: 'Settings',
      icon: 'settings-outline',
    },
  ];


  const handleNavigation = (item) => {

    if (item === 'Documents') {

      navigation.navigate('DocumentsStack', {
        screen: 'Documents',
      });

    } else {

      navigation.navigate(item);

    }

    navigation.closeDrawer();
  };


  const handleLogout = async () => {

    await AsyncStorage.multiRemove([
      'token',
      'user',
      'vehicleSelected',
    ]);

    if (logout) {
      await logout();
    }

    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: 'AuthStack',
          },
        ],
      })
    );
  };


  return (

    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.background,
          borderColor: theme.primary,
        },
      ]}
    >

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >

        {/* ================= HEADER ================= */}

        <View style={styles.header}>

          <TouchableOpacity
            onPress={() =>
              navigation.closeDrawer()
            }
            style={[
              styles.closeButton,
              {
                backgroundColor: theme.card,
                borderColor: theme.primary,
              },
            ]}
          >

            <Ionicons
              name="close"
              size={23}
              color={theme.text}
            />

          </TouchableOpacity>


          <View
            style={[
              styles.profileCircle,
              {
                backgroundColor: theme.card,
                borderColor: theme.primary,
              },
            ]}
          >

            <Ionicons
              name="person"
              size={32}
              color={theme.primary}
            />

          </View>

        </View>


        {/* ================= BRAND ================= */}

        <View style={styles.brandSection}>

          <Text
            style={[
              styles.brandTitle,
              {
                color: theme.text,
              },
            ]}
          >
           CamCabs
          </Text>

          <Text
            style={[
              styles.brandSubtitle,
              {
                color: theme.subText,
              },
            ]}
          >
            Driver Dashboard
          </Text>

        </View>


        {/* ================= DIVIDER ================= */}

        <View
          style={[
            styles.divider,
            {
              backgroundColor: theme.primary,
              opacity: 0.25,
            },
          ]}
        />


        {/* ================= MENU ================= */}

        <View style={styles.menuContainer}>

          {menuItems.map((item) => (

            <TouchableOpacity
              key={item.title}
              style={[
                styles.menuItem,
                {
                  backgroundColor: theme.card,
                },
              ]}
              activeOpacity={0.7}
              onPress={() =>
                handleNavigation(item.title)
              }
            >

              <View
                style={[
                  styles.iconContainer,
                  {
                    backgroundColor: isDark
                      ? '#292929'
                      : '#FFF3E8',
                  },
                ]}
              >

                <Ionicons
                  name={item.icon}
                  size={21}
                  color={theme.primary}
                />

              </View>


              <Text
                style={[
                  styles.menuText,
                  {
                    color: theme.text,
                  },
                ]}
              >
                {item.title}
              </Text>


              <Ionicons
                name="chevron-forward"
                size={19}
                color={theme.subText}
              />

            </TouchableOpacity>

          ))}


          {/* ================= MY RATINGS ================= */}

          <TouchableOpacity
            style={[
              styles.menuItem,
              {
                backgroundColor: theme.card,
              },
            ]}
            activeOpacity={0.7}
            onPress={() => {

              navigation.navigate(
                'MyRatings'
              );

              navigation.closeDrawer();

            }}
          >

            <View
              style={[
                styles.iconContainer,
                {
                  backgroundColor: isDark
                    ? '#292929'
                    : '#FFF3E8',
                },
              ]}
            >

              <Ionicons
                name="star"
                size={21}
                color={theme.primary}
              />

            </View>


            <Text
              style={[
                styles.menuText,
                {
                  color: theme.text,
                },
              ]}
            >
              My Ratings
            </Text>


            <Ionicons
              name="chevron-forward"
              size={19}
              color={theme.subText}
            />

          </TouchableOpacity>

        </View>


        {/* ================= ACCOUNT SECTION ================= */}

        <Text
          style={[
            styles.sectionTitle,
            {
              color: theme.subText,
            },
          ]}
        >
          ACCOUNT
        </Text>


        {/* ================= LOGOUT ================= */}

        <TouchableOpacity
          style={[
            styles.logoutButton,
            {
              backgroundColor: isDark
                ? '#2A1917'
                : '#FFF1F0',
            },
          ]}
          activeOpacity={0.7}
          onPress={handleLogout}
        >

          <View style={styles.logoutIcon}>

            <Ionicons
              name="log-out-outline"
              size={21}
              color={theme.danger}
            />

          </View>


          <Text
            style={[
              styles.logoutText,
              {
                color: theme.danger,
              },
            ]}
          >
            Logout
          </Text>

        </TouchableOpacity>


        {/* ================= THEME ================= */}

        <TouchableOpacity
          style={[
            styles.themeCard,
            {
              backgroundColor: theme.card,
            },
          ]}
          activeOpacity={0.8}
          onPress={toggleTheme}
        >

          <View
            style={[
              styles.themeIcon,
              {
                backgroundColor: isDark
                  ? '#292929'
                  : '#FFF3E8',
              },
            ]}
          >

            <Ionicons
              name={
                isDark
                  ? 'sunny-outline'
                  : 'moon-outline'
              }
              size={21}
              color={theme.primary}
            />

          </View>


          <View style={styles.themeInfo}>

            <Text
              style={[
                styles.themeTitle,
                {
                  color: theme.text,
                },
              ]}
            >
              Appearance
            </Text>

            <Text
              style={[
                styles.themeSubtitle,
                {
                  color: theme.subText,
                },
              ]}
            >
              {isDark
                ? 'Switch to light mode'
                : 'Switch to dark mode'}
            </Text>

          </View>


          <View
            style={[
              styles.modeBadge,
              {
                backgroundColor: isDark
                  ? '#292929'
                  : '#FFF3E8',
              },
            ]}
          >

            <Text
              style={[
                styles.modeBadgeText,
                {
                  color: theme.primary,
                },
              ]}
            >
              {isDark
                ? 'DARK'
                : 'LIGHT'}
            </Text>

          </View>

        </TouchableOpacity>


        {/* ================= FOOTER ================= */}

        <Text
          style={[
            styles.versionText,
            {
              color: theme.subText,
            },
          ]}
        >
          Crab Taxi • Driver App
        </Text>

      </ScrollView>

    </View>
  );
};


const styles = StyleSheet.create({

  container: {
    flex: 1,

    borderLeftWidth: 1,

    borderTopWidth: 1,

    borderBottomWidth: 1,

    borderTopRightRadius: 24,

    borderBottomRightRadius: 24,

    overflow: 'hidden',

    shadowOffset: {
      width: 4,
      height: 0,
    },

    shadowOpacity: 0.12,

    shadowRadius: 12,

    elevation: 8,
  },


  scrollContent: {
    paddingHorizontal: 20,

    paddingTop: 22,

    paddingBottom: 30,
  },


  /* HEADER */

  header: {
    flexDirection: 'row',

    justifyContent: 'space-between',

    alignItems: 'center',

    marginBottom: 18,
  },


  closeButton: {
    width: 42,

    height: 42,

    borderRadius: 14,

    borderWidth: 1,

    justifyContent: 'center',

    alignItems: 'center',

    elevation: 2,

    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.08,

    shadowRadius: 5,
  },


  profileCircle: {
    width: 64,

    height: 64,

    borderRadius: 32,

    borderWidth: 2,

    justifyContent: 'center',

    alignItems: 'center',

    elevation: 3,

    shadowOffset: {
      width: 0,
      height: 3,
    },

    shadowOpacity: 0.1,

    shadowRadius: 6,
  },


  /* BRAND */

  brandSection: {
    marginBottom: 18,
  },


  brandTitle: {
    fontSize: 23,

    fontWeight: '800',

    letterSpacing: 1.2,
  },


  brandSubtitle: {
    fontSize: 13,

    marginTop: 4,

    fontWeight: '500',

    letterSpacing: 0.3,
  },


  divider: {
    height: 1,

    width: '100%',

    marginBottom: 16,
  },


  /* MENU */

  menuContainer: {
    gap: 9,
  },


  menuItem: {
    minHeight: 58,

    borderRadius: 16,

    flexDirection: 'row',

    alignItems: 'center',

    paddingHorizontal: 12,

    marginBottom: 2,

    elevation: 1,

    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.04,

    shadowRadius: 4,
  },


  iconContainer: {
    width: 40,

    height: 40,

    borderRadius: 12,

    justifyContent: 'center',

    alignItems: 'center',

    marginRight: 13,
  },


  menuText: {
    flex: 1,

    fontSize: 16,

    fontWeight: '600',

    letterSpacing: 0.2,
  },


  sectionTitle: {
    fontSize: 11,

    fontWeight: '700',

    letterSpacing: 1.5,

    marginTop: 25,

    marginBottom: 10,

    marginLeft: 4,
  },


  /* LOGOUT */

  logoutButton: {
    minHeight: 55,

    borderRadius: 16,

    flexDirection: 'row',

    alignItems: 'center',

    paddingHorizontal: 14,

    marginBottom: 12,
  },


  logoutIcon: {
    width: 40,

    height: 40,

    justifyContent: 'center',

    alignItems: 'center',

    marginRight: 10,
  },


  logoutText: {
    fontSize: 16,

    fontWeight: '700',
  },


  /* THEME */

  themeCard: {
    minHeight: 68,

    borderRadius: 18,

    flexDirection: 'row',

    alignItems: 'center',

    paddingHorizontal: 12,

    elevation: 2,

    shadowOffset: {
      width: 0,
      height: 2,
    },

    shadowOpacity: 0.06,

    shadowRadius: 5,
  },


  themeIcon: {
    width: 40,

    height: 40,

    borderRadius: 12,

    justifyContent: 'center',

    alignItems: 'center',

    marginRight: 12,
  },


  themeInfo: {
    flex: 1,
  },


  themeTitle: {
    fontSize: 15,

    fontWeight: '700',
  },


  themeSubtitle: {
    fontSize: 11,

    marginTop: 3,
  },


  modeBadge: {
    paddingHorizontal: 9,

    paddingVertical: 5,

    borderRadius: 8,
  },


  modeBadgeText: {
    fontSize: 9,

    fontWeight: '800',

    letterSpacing: 0.7,
  },


  /* FOOTER */

  versionText: {
    textAlign: 'center',

    fontSize: 11,

    marginTop: 25,

    opacity: 0.7,
  },

});


export default CustomDrawer;