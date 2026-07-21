import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import React, { useContext } from 'react';
import { ThemeContext } from '../Theme/ThemeContext';

import Ionicons from '@react-native-vector-icons/ionicons';
import { CommonActions } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from '../component/AuthContext';

const CustomDrawer = ({ navigation }) => {

  const { theme, toggleTheme, isDark } = useContext(ThemeContext);
  const { logout } = useContext(AuthContext);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>

      <View style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20
      }}>

        <TouchableOpacity
          onPress={() => navigation.closeDrawer()}
          style={styles.closeBtn}
        >
          <Ionicons name="close" size={30} color="red" />
        </TouchableOpacity>

        <Ionicons
          name="person"
          style={[styles.profileIcon, { color: theme.text }]}
        />
      </View>

      {/* Menu Items */}
      {["Profile", "Documents", "Help", "Settings"].map(
        (item) => (
          <TouchableOpacity
            key={item}
            style={styles.menuItem}
            onPress={() => {
              if (item === "Documents") {
                navigation.navigate("DocumentsStack", {
                  screen: "Documents",
                });
              } else {
                navigation.navigate(item);
              }

              navigation.closeDrawer();
            }}
          >
            <Text style={[styles.menuText, { color: theme.text }]}>
              {item}
            </Text>
          </TouchableOpacity>
        )
      )}

      {/* Logout */}
      <TouchableOpacity
        style={styles.menuItem}
        onPress={async () => {

          // ✅ Clear ALL stored auth data
          await AsyncStorage.multiRemove([
            "token",
            "user",
            "vehicleSelected"
          ]);

          // ✅ Context logout (if implemented)
          if (logout) {
            await logout();
          }

          // ✅ Reset navigation stack
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'AuthStack' }],
            })
          );
        }}
      >
        <Text style={styles.logout}>Logout</Text>
      </TouchableOpacity>

      {/* Theme Toggle */}
      {/* My Ratings */}
<TouchableOpacity
  style={styles.menuItem}
  onPress={() => {
    navigation.navigate("MyRatings");
    navigation.closeDrawer();
  }}
>
  <Text style={[styles.menuText, { color: theme.text }]}>
    ⭐ My Ratings
  </Text>
</TouchableOpacity>

{/* Theme Toggle */}
<TouchableOpacity
  style={styles.themeRow}
  onPress={toggleTheme}
>
  <Ionicons
    name={isDark ? "sunny" : "moon"}
    size={24}
    color={isDark ? "orange" : theme.text}
  />

  <Text style={[styles.themeText, { color: theme.text }]}>
    {isDark ? "Day Mode" : "Night Mode"}
  </Text>
</TouchableOpacity>

    </View>
  );
};

export default CustomDrawer;



const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    borderLeftWidth: 4,
    borderTopWidth: 4,
    borderBottomWidth: 4,
    borderColor: "#00bf63",
    borderRadius: 10,
  },

  closeBtn: {
    borderWidth: 3,
    borderColor: "#00bf63",
  },

  profileIcon: {
    fontSize: 50,
    borderWidth: 2,
    borderColor: "#00bf63",
    padding: 10,
    borderRadius: 40,
  },

  name: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    marginVertical: 15,
  },

  menuItem: {
    paddingVertical: 12,
  },

  menuText: {
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
  },

  logout: {
    fontSize: 18,
    fontWeight: "700",
    color: "red",
    textAlign: "center",
  },

  emergencyBtn: {
    flexDirection: "row",
    backgroundColor: "red",
    padding: 14,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },

  emergencyText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },

  themeRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 25,
    width: "100%",
  },
  
  themeText: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 8,
  },
});