import React, { useContext, useState, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';

import Ionicons from '@react-native-vector-icons/ionicons';

import { useFocusEffect } from '@react-navigation/native';

import { launchImageLibrary, launchCamera } from 'react-native-image-picker';

import { ThemeContext } from '../Theme/ThemeContext';
import { AuthContext } from '../component/AuthContext';

import {
  createDriverProfile,
  getDrivers,
  changeEmail,
  changePhoneNumber,
} from '../api/driverApi';

export default function ProfileScreen({ navigation }) {
  const { theme } = useContext(ThemeContext);
  const { token } = useContext(AuthContext);

  const [loading, setLoading] = useState(false);

  // PROFILE
  const [fullname, setFullname] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [avatar, setAvatar] = useState(null);

  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [isEditingPhone, setIsEditingPhone] = useState(false);

  const [originalEmail, setOriginalEmail] = useState('');
  const [originalPhoneNumber, setOriginalPhoneNumber] = useState('');

  // DRIVER DETAILS
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [driverStatus, setDriverStatus] = useState('');
  const [approvalStatus, setApprovalStatus] = useState('');
  const [rating, setRating] = useState(0);
  const [totalTrips, setTotalTrips] = useState(0);

  // ADDRESS
  const [houseNumber, setHouseNumber] = useState('');
  const [area, setArea] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('');
  const [pincode, setPincode] = useState('');

  // FETCH PROFILE
  useFocusEffect(
    useCallback(() => {
      if (token) {
        fetchProfile();
      }
    }, [token]),
  );

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const res = await getDrivers();

      console.log('API RESPONSE:', res);

      const driver = res?.data?.[0];

      console.log('DRIVER:', driver);

      if (!driver) return;

      const profile = driver?.driverProfile || {};

      setFullname(profile?.fullname || '');

      setDateOfBirth(
        profile?.dateOfBirth ? profile.dateOfBirth.split('T')[0] : '',
      );

      setAvatar(profile?.avatar || null);

      const userEmail = driver?.email || '';
      const userPhone = driver?.phoneNumber || '';

      setEmail(userEmail);
      setOriginalEmail(userEmail);

      setPhoneNumber(userPhone);
      setOriginalPhoneNumber(userPhone);

      setDriverStatus(profile?.driverStatus || '');

      setApprovalStatus(profile?.profileApprovalStatus || '');

      setRating(profile?.rating || 0);

      setTotalTrips(profile?.totalTrips || 0);

      const address = profile?.address?.[0] || {};

      setHouseNumber(address?.houseNumber || '');
      setArea(address?.area || '');
      setLandmark(address?.landmark || '');
      setCity(address?.city || '');
      setState(address?.state || '');
      setCountry(address?.country || '');
      setPincode(address?.pincode || '');
    } catch (error) {
      console.log(
        'FETCH PROFILE ERROR:',
        error?.response?.data || error.message,
      );

      Alert.alert('Error', 'Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  // PICK IMAGE
  const pickImage = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.7,
      },
      response => {
        if (response.didCancel) return;

        if (response.assets && response.assets.length > 0) {
          setAvatar(response.assets[0].uri);
        }
      },
    );
  };

  // OPEN CAMERA
  const openCamera = () => {
    launchCamera(
      {
        mediaType: 'photo',
        quality: 0.7,
      },
      response => {
        if (response.didCancel) return;

        if (response.assets && response.assets.length > 0) {
          setAvatar(response.assets[0].uri);
        }
      },
    );
  };

  // UPDATE EMAIL AND PHONE NUMBER
  const updateEmail = async () => {
    if (email === originalEmail) {
      Alert.alert('No Changes', 'Please enter a different email.');
      return;
    }

    try {
      await changeEmail({
        oldEmail: originalEmail,
        newEmail: email,
      });

      Alert.alert('Success', 'Email updated successfully');
      setOriginalEmail(email);
      setIsEditingEmail(false);
      fetchProfile();
    } catch (error) {
      console.log(error.response?.data);
    }
  };

  const updatePhone = async () => {
    try {
      console.log('Sending:', {
        oldPhoneNumber: originalPhoneNumber,
        newPhoneNumber: phoneNumber,
      });

      await changePhoneNumber({
        oldPhoneNumber: originalPhoneNumber,
        newPhoneNumber: phoneNumber,
      });

      Alert.alert('Success', 'Phone number updated successfully');

      // Update original value after successful API call
      setOriginalPhoneNumber(phoneNumber);

      setIsEditingPhone(false);

      fetchProfile();
    } catch (error) {
      console.log(error?.response?.data);

      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to update phone number',
      );
    }
  };
  // SAVE PROFILE
  const saveProfile = async () => {
    if (!fullname || !dateOfBirth) {
      Alert.alert('Error', 'Fullname and DOB are required');

      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append('fullname', fullname);

      formData.append('dateOfBirth', dateOfBirth);

      // ADDRESS
      formData.append(
        'address',
        JSON.stringify([
          {
            houseNumber,
            area,
            landmark,
            city,
            state,
            country,
            pincode,
          },
        ]),
      );

      // IMAGE
      if (avatar && !avatar.startsWith('https://')) {
        formData.append('avatar', {
          uri: avatar.startsWith('file://') ? avatar : `file://${avatar}`,
          type: 'image/jpeg',
          name: 'avatar.jpg',
        });
      }

      console.log('SENDING FORM DATA');

      const response = await createDriverProfile(formData);

      console.log('SAVE PROFILE RESPONSE:', response);

      Alert.alert('Success', 'Profile saved successfully');

      fetchProfile();
    } catch (error) {
      console.log(
        'SAVE PROFILE ERROR:',
        error?.response?.data || error.message,
      );

      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to save profile',
      );
    } finally {
      setLoading(false);
    }
  };

  // LOADER
  if (loading) {
    return (
      <View
        style={[
          styles.loaderContainer,
          {
            backgroundColor: theme.background,
          },
        ]}
      >
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={[
        styles.container,
        {
          backgroundColor: theme.background,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color={theme.primary} />
        </TouchableOpacity>

        <Text style={[styles.title, { color: theme.primary }]}>
          Driver Profile
        </Text>
      </View>

      {/* AVATAR */}
      <TouchableOpacity
        style={styles.avatarBox}
        onPress={() =>
          Alert.alert('Select Image', 'Choose Option', [
            {
              text: 'Camera',
              onPress: openCamera,
            },
            {
              text: 'Gallery',
              onPress: pickImage,
            },
            {
              text: 'Cancel',
              style: 'cancel',
            },
          ])
        }
      >
        <Image
          source={avatar ? { uri: avatar } : require('../assets/profile.jpg')}
          style={styles.avatar}
        />

        <View style={styles.cameraIcon}>
          <Ionicons name="camera" size={18} color="#fff" />
        </View>
      </TouchableOpacity>

      {/* STATUS CARD */}
      <View
        style={[
          styles.card,
          {
            borderColor: theme.primary,
          },
        ]}
      >
        <Text style={[styles.cardTitle, { color: theme.primary }]}>
          Driver Status
        </Text>

        <Text style={{ color: theme.text }}>Status : {driverStatus}</Text>

        <Text style={{ color: theme.text }}>Approval : {approvalStatus}</Text>

        <Text style={{ color: theme.text }}>Rating : ⭐ {rating}</Text>

        <Text style={{ color: theme.text }}>Total Trips : {totalTrips}</Text>
      </View>

      {/* PERSONAL DETAILS */}
      <View
        style={[
          styles.card,
          {
            borderColor: theme.primary,
          },
        ]}
      >
        <Text style={[styles.cardTitle, { color: theme.primary }]}>
          Personal Details
        </Text>

        <TextInput
          placeholder="Full Name"
          placeholderTextColor="#888"
          value={fullname}
          onChangeText={setFullname}
          style={[
            styles.input,
            {
              color: theme.text,
              borderColor: theme.primary,
            },
          ]}
        />

        <TextInput
          placeholder="DOB (YYYY-MM-DD)"
          placeholderTextColor="#888"
          value={dateOfBirth}
          onChangeText={setDateOfBirth}
          style={[
            styles.input,
            {
              color: theme.text,
              borderColor: theme.primary,
            },
          ]}
        />

        <View style={styles.inputContainer}>
          <TextInput
            value={email}
            editable={isEditingEmail}
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor="#888"
            style={[
              styles.input,
              {
                color: theme.text,
                borderColor: theme.primary,
              },
            ]}
          />

          <TouchableOpacity
            style={styles.editIcon}
            onPress={() => {
              if (isEditingEmail) {
                updateEmail();
              } else {
                setIsEditingEmail(true);
              }
            }}
          >
            <Ionicons
              name={isEditingEmail ? 'checkmark' : 'create-outline'}
              size={22}
              color={theme.primary}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            value={phoneNumber}
            editable={isEditingPhone}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
            placeholder="Phone Number"
            placeholderTextColor="#888"
            style={[
              styles.input,
              {
                color: theme.text,
                borderColor: theme.primary,
              },
            ]}
          />

          <TouchableOpacity
            style={styles.editIcon}
            onPress={() => {
              if (isEditingPhone) {
                updatePhone();
              } else {
                setIsEditingPhone(true);
              }
            }}
          >
            <Ionicons
              name={isEditingPhone ? 'checkmark' : 'create-outline'}
              size={22}
              color={theme.primary}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* ADDRESS */}
      <View
        style={[
          styles.card,
          {
            borderColor: theme.primary,
          },
        ]}
      >
        <Text style={[styles.cardTitle, { color: theme.primary }]}>
          Address
        </Text>

        <TextInput
          placeholder="House Number"
          placeholderTextColor="#888"
          value={houseNumber}
          onChangeText={setHouseNumber}
          style={[
            styles.input,
            {
              color: theme.text,
              borderColor: theme.primary,
            },
          ]}
        />

        <TextInput
          placeholder="Area"
          placeholderTextColor="#888"
          value={area}
          onChangeText={setArea}
          style={[
            styles.input,
            {
              color: theme.text,
              borderColor: theme.primary,
            },
          ]}
        />

        <TextInput
          placeholder="Landmark"
          placeholderTextColor="#888"
          value={landmark}
          onChangeText={setLandmark}
          style={[
            styles.input,
            {
              color: theme.text,
              borderColor: theme.primary,
            },
          ]}
        />

        <TextInput
          placeholder="City"
          placeholderTextColor="#888"
          value={city}
          onChangeText={setCity}
          style={[
            styles.input,
            {
              color: theme.text,
              borderColor: theme.primary,
            },
          ]}
        />

        <TextInput
          placeholder="State"
          placeholderTextColor="#888"
          value={state}
          onChangeText={setState}
          style={[
            styles.input,
            {
              color: theme.text,
              borderColor: theme.primary,
            },
          ]}
        />

        <TextInput
          placeholder="Country"
          placeholderTextColor="#888"
          value={country}
          onChangeText={setCountry}
          style={[
            styles.input,
            {
              color: theme.text,
              borderColor: theme.primary,
            },
          ]}
        />

        <TextInput
          placeholder="Pincode"
          placeholderTextColor="#888"
          value={pincode}
          onChangeText={setPincode}
          keyboardType="numeric"
          style={[
            styles.input,
            {
              color: theme.text,
              borderColor: theme.primary,
            },
          ]}
        />
      </View>

      {/* SAVE BUTTON */}
      <TouchableOpacity
        style={[
          styles.saveBtn,
          {
            backgroundColor: theme.primary,
          },
        ]}
        onPress={saveProfile}
      >
        <Text style={styles.saveText}>Save Profile</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },

  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginLeft: 15,
  },

  avatarBox: {
    alignSelf: 'center',
    marginBottom: 25,
  },

  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },

  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#000',
    padding: 8,
    borderRadius: 20,
  },

  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  inputContainer: {
    position: 'relative',
    marginBottom: 14,
  },

  input: {
    borderWidth: 1.2,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    paddingRight: 45,
    marginBottom: 10,
  },

  editIcon: {
    position: 'absolute',
    right: 12,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },

  saveBtn: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 40,
  },

  saveText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});