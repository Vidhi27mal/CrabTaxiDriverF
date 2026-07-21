import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DocumentProvider } from "../component/DocumentContext";

import Documents from '../screens/Documents';
import DriverLicense from '../screens/DriverLicense';
import LicensePreview from '../screens/LicensePreview';
import DocumentPreview from '../screens/DocumentPreview'
import Credentials from '../screens/Credentials';
import UploadSuccesss from '../screens/UploadSuccesss';

const Stack = createNativeStackNavigator();

export default function DocumentsStack() {
  return (
    <DocumentProvider>
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Documents" component={Documents} />
      <Stack.Screen name="DriverLicense" component={DriverLicense} />
      <Stack.Screen name="LicensePreview" component={LicensePreview} />
      <Stack.Screen name="DocumentPreview" component={DocumentPreview} />
     
      <Stack.Screen name="Credentials" component={Credentials} />
      <Stack.Screen name="UploadSuccesss" component={UploadSuccesss} />
    </Stack.Navigator>
    </DocumentProvider>
  );
}