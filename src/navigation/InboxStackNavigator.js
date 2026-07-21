import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Inbox from '../screens/Inbox';
import MessageScreen from '../screens/MessageScreen'
import ChatScreen from '../screens/ChatScreen'
import AuthStack from './AuthStack';

const InboxStack = createNativeStackNavigator();

const InboxStackNavigator = () => {
  return (
    <InboxStack.Navigator screenOptions={{ headerShown: false }}>
      <InboxStack.Screen name="Inbox" component={Inbox} /> 
      <InboxStack.Screen name="MessageScreen" component={MessageScreen} />
      <InboxStack.Screen name="ChatScreen" component={ChatScreen} />
     <InboxStack.Screen name="AuthStack" component={AuthStack}></InboxStack.Screen>
</InboxStack.Navigator>
  );
};

export default InboxStackNavigator;