import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import React, { useContext } from 'react';

import SplashScreen from '../screens/SplashScreen';
import AuthStack from './AuthStack';
import DrawerNavigator from './DrawerNavigator';
//import ChooseVehicle from '../auth/ChooseVehicle';
import { AuthContext } from '../component/AuthContext';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const { token, loading } = useContext(AuthContext);

  if (loading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>

        {!token ? (
          
          <Stack.Screen name="AuthStack" component={AuthStack} />

        ) : (
        
          <>
            
            <Stack.Screen name="DrawerNavigator" component={DrawerNavigator} />
          </>
        )}

      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;