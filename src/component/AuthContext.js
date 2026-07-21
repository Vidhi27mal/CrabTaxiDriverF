import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [vehicleSelected, setVehicleSelected] = useState(false);

  // Load user from storage when app starts
  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('user');
      const storedToken = await AsyncStorage.getItem('token');
      const vehicle = await AsyncStorage.getItem('vehicleSelected');

      if (storedUser && storedToken) {
        setUser(JSON.parse(storedUser));
        setToken(storedToken);
      }

      if (vehicle === 'true') {
        setVehicleSelected(true);
      }
    } catch (error) {
      console.log('LOAD USER ERROR:', error);
    } finally {
      setLoading(false);
    }
  };

  // Login function
  const login = async (userData, userToken) => {
    try {
      setUser(userData);
      setToken(userToken);

      await AsyncStorage.setItem('user', JSON.stringify(userData));
      await AsyncStorage.setItem('token', userToken);
    } catch (error) {
      console.log('LOGIN ERROR:', error);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      setUser(null);
      setToken(null);
      setVehicleSelected(false);

      await AsyncStorage.multiRemove(['user', 'token', 'vehicleSelected']);
    } catch (error) {
      console.log('LOGOUT ERROR:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        vehicleSelected,
        setVehicleSelected,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};