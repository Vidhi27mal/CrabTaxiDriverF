import React from 'react'
import { createDrawerNavigator } from '@react-navigation/drawer'
import HomeScreen from '../screens/HomeScreen'
import RideScreen from '../screens/RideScreen.js'
import CustomDrawerContent from '../component/CustomDrawer'
import Profile from '../screens/Profile'
import InboxStackNavigator from './InboxStackNavigator.js';
import Inbox from '../screens/Inbox.js'
import MessagesScreen from '../screens/MessageScreen.js'
import ChatScreen from '../screens/ChatScreen.js'
import Help from '../screens/Help&Support.js'
import DocumentsStack from './DocumentsStack.js'
import EmailSupport from '../screens/EmailSupport.js'
import ChatSupport from '../screens/ChatSupport.js'
import Chatting from '../screens/Chatting.js'
import CallSupport from '../screens/CallSupport.js'
import FAQ from '../screens/FAQ.js'
import Settings from '../screens/Settings'
import ManageVehicle from '../screens/ManageVehicle.js'
import MyRatings from "../screens/MyRatings";
import UploadSuccess from '../screens/UploadSucess.js'
import Security from '../screens/Security'
import Password from '../screens/Password'
import ChangePassword from '../screens/ChangePassword'
import PasswordChangeSuccessfully from '../screens/PasswordChangeSuccessfully.js'
import EarningsScreen from '../screens/Earnings';



const Drawer = createDrawerNavigator();

const DrawerNavigator = () => {
  return (
    <Drawer.Navigator screenOptions={{
      headerShown: false,
      drawerPosition: 'right'
    }}
      drawerContent={(props) => <CustomDrawerContent {...props} />}

    >


      <Drawer.Screen name='Home' component={HomeScreen}></Drawer.Screen>
      <Drawer.Screen name='RideScreen' component={RideScreen}></Drawer.Screen>
      <Drawer.Screen name='Profile' component={Profile}></Drawer.Screen>
      <Drawer.Screen name='InboxStack' component={InboxStackNavigator}></Drawer.Screen>
      <Drawer.Screen name='Inbox' component={Inbox}></Drawer.Screen>
      <Drawer.Screen name='MessageScreen' component={MessagesScreen}></Drawer.Screen>
      <Drawer.Screen name='ChatScreen' component={ChatScreen}></Drawer.Screen>

      <Drawer.Screen name='Help' component={Help}></Drawer.Screen>
      <Drawer.Screen name='EmailSupport' component={EmailSupport}></Drawer.Screen>
      <Drawer.Screen name='ChatSupport' component={ChatSupport}></Drawer.Screen>
      <Drawer.Screen name='Chatting' component={Chatting}></Drawer.Screen>
      <Drawer.Screen name='CallSupport' component={CallSupport}></Drawer.Screen>
      <Drawer.Screen name='FAQ' component={FAQ}></Drawer.Screen>
      <Drawer.Screen name='Settings' component={Settings}></Drawer.Screen>
      <Drawer.Screen name='ManageVehicle' component={ManageVehicle}></Drawer.Screen>

      <Drawer.Screen name='UploadSuccess' component={UploadSuccess}></Drawer.Screen>
      <Drawer.Screen name='DocumentsStack' component={DocumentsStack} />
      <Drawer.Screen name="MyRatings" component={MyRatings} />

      <Drawer.Screen name='Security' component={Security} />
      <Drawer.Screen name='Password' component={Password} />
      <Drawer.Screen name='ChangePassword' component={ChangePassword} />
      <Drawer.Screen name='PasswordChangeSuccessfully' component={PasswordChangeSuccessfully} />
      <Drawer.Screen name="Earnings" component={EarningsScreen}/>


    </Drawer.Navigator>
  )
}

export default DrawerNavigator