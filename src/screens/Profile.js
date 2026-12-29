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
import {
  launchImageLibrary,
  launchCamera,
} from 'react-native-image-picker';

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

  // ============================================================
  // FETCH PROFILE
  // ============================================================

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
        profile?.dateOfBirth
          ? profile.dateOfBirth.split('T')[0]
          : '',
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

  // ============================================================
  // IMAGE PICKER
  // ============================================================

  const pickImage = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.7,
      },
      response => {
        if (response.didCancel) return;

        if (
          response.assets &&
          response.assets.length > 0
        ) {
          setAvatar(response.assets[0].uri);
        }
      },
    );
  };

  // ============================================================
  // CAMERA
  // ============================================================

  const openCamera = () => {
    launchCamera(
      {
        mediaType: 'photo',
        quality: 0.7,
      },
      response => {
        if (response.didCancel) return;

        if (
          response.assets &&
          response.assets.length > 0
        ) {
          setAvatar(response.assets[0].uri);
        }
      },
    );
  };

  // ============================================================
  // UPDATE EMAIL
  // ============================================================

  const updateEmail = async () => {
    if (email === originalEmail) {
      Alert.alert(
        'No Changes',
        'Please enter a different email.',
      );
      return;
    }

    try {
      await changeEmail({
        oldEmail: originalEmail,
        newEmail: email,
      });

      Alert.alert(
        'Success',
        'Email updated successfully',
      );

      setOriginalEmail(email);
      setIsEditingEmail(false);

      fetchProfile();

    } catch (error) {
      console.log(error.response?.data);

      Alert.alert(
        'Error',
        error?.response?.data?.message ||
          'Failed to update email',
      );
    }
  };

  // ============================================================
  // UPDATE PHONE
  // ============================================================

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

      Alert.alert(
        'Success',
        'Phone number updated successfully',
      );

      setOriginalPhoneNumber(phoneNumber);
      setIsEditingPhone(false);

      fetchProfile();

    } catch (error) {
      console.log(error?.response?.data);

      Alert.alert(
        'Error',
        error?.response?.data?.message ||
          'Failed to update phone number',
      );
    }
  };

  // ============================================================
  // SAVE PROFILE
  // ============================================================

  const saveProfile = async () => {
    if (!fullname || !dateOfBirth) {
      Alert.alert(
        'Error',
        'Fullname and DOB are required',
      );

      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append(
        'fullname',
        fullname,
      );

      formData.append(
        'dateOfBirth',
        dateOfBirth,
      );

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

      if (
        avatar &&
        !avatar.startsWith('https://')
      ) {
        formData.append('avatar', {
          uri: avatar.startsWith('file://')
            ? avatar
            : `file://${avatar}`,
          type: 'image/jpeg',
          name: 'avatar.jpg',
        });
      }

      console.log('SENDING FORM DATA');

      const response =
        await createDriverProfile(formData);

      console.log(
        'SAVE PROFILE RESPONSE:',
        response,
      );

      Alert.alert(
        'Success',
        'Profile saved successfully',
      );

      fetchProfile();

    } catch (error) {
      console.log(
        'SAVE PROFILE ERROR:',
        error?.response?.data ||
          error.message,
      );

      Alert.alert(
        'Error',
        error?.response?.data?.message ||
          'Failed to save profile',
      );

    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // LOADER
  // ============================================================

  if (loading) {
    return (
      <View
        style={[
          styles.loaderContainer,
          {
            backgroundColor:
              theme.background,
          },
        ]}
      >
        <ActivityIndicator
          size="large"
          color={theme.primary}
        />
      </View>
    );
  }

  // ============================================================
  // UI
  // ============================================================

  return (
    <ScrollView
      style={[
        styles.container,
        {
          backgroundColor:
            theme.background,
        },
      ]}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >

      {/* HEADER */}

      <View style={styles.header}>

        <TouchableOpacity
          style={[
            styles.backButton,
            {
              backgroundColor:
                theme.card,
            },
          ]}
          onPress={() =>
            navigation.goBack()
          }
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={theme.text}
          />
        </TouchableOpacity>

        <View style={styles.headerTextContainer}>
          <Text
            style={[
              styles.title,
              {
                color: theme.text,
              },
            ]}
          >
            Driver Profile
          </Text>

          <Text
            style={[
              styles.subtitle,
              {
                color: theme.subText,
              },
            ]}
          >
            Manage your personal information
          </Text>
        </View>

      </View>

      {/* PROFILE PHOTO */}

      <View style={styles.profileSection}>

        <TouchableOpacity
          style={[
            styles.avatarWrapper,
            {
              borderColor:
                theme.primary,
            },
          ]}
          onPress={() =>
            Alert.alert(
              'Profile Photo',
              'Choose an option',
              [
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
              ],
            )
          }
        >
          <Image
            source={
              avatar
                ? { uri: avatar }
                : require('../assets/profile.jpg')
            }
            style={styles.avatar}
          />

          <View
            style={[
              styles.cameraIcon,
              {
                backgroundColor:
                  theme.primary,
              },
            ]}
          >
            <Ionicons
              name="camera"
              size={17}
              color="#fff"
            />
          </View>
        </TouchableOpacity>

        <Text
          style={[
            styles.profilePhotoText,
            {
              color: theme.text,
            },
          ]}
        >
          Profile Photo
        </Text>

        <Text
          style={[
            styles.profilePhotoSubText,
            {
              color: theme.subText,
            },
          ]}
        >
          Tap to change your photo
        </Text>

      </View>

      {/* DRIVER STATUS */}

      <View
        style={[
          styles.card,
          {
            backgroundColor:
              theme.card,
          },
        ]}
      >

        <View style={styles.sectionHeader}>

          <View
            style={[
              styles.sectionIcon,
              {
                backgroundColor:
                  theme.primary + '18',
              },
            ]}
          >
            <Ionicons
              name="speedometer-outline"
              size={21}
              color={theme.primary}
            />
          </View>

          <View>
            <Text
              style={[
                styles.cardTitle,
                {
                  color: theme.text,
                },
              ]}
            >
              Driver Status
            </Text>

            <Text
              style={[
                styles.cardSubtitle,
                {
                  color: theme.subText,
                },
              ]}
            >
              Your current driving information
            </Text>
          </View>

        </View>

        <View style={styles.statusGrid}>

          <StatusItem
            icon="radio-outline"
            label="Status"
            value={driverStatus}
            theme={theme}
          />

          <StatusItem
            icon="checkmark-circle-outline"
            label="Approval"
            value={approvalStatus}
            theme={theme}
          />

          <StatusItem
            icon="star-outline"
            label="Rating"
            value={`⭐ ${rating}`}
            theme={theme}
          />

          <StatusItem
            icon="car-outline"
            label="Total Trips"
            value={totalTrips}
            theme={theme}
          />

        </View>

      </View>

      {/* PERSONAL DETAILS */}

      <View
        style={[
          styles.card,
          {
            backgroundColor:
              theme.card,
          },
        ]}
      >

        <SectionTitle
          icon="person-outline"
          title="Personal Details"
          subtitle="Update your personal information"
          theme={theme}
        />

        {/* FULL NAME */}

        <Field
          label="Full Name"
          placeholder="Enter your full name"
          value={fullname}
          onChangeText={setFullname}
          theme={theme}
        />

        {/* DATE OF BIRTH */}

        <Field
          label="Date of Birth"
          placeholder="YYYY-MM-DD"
          value={dateOfBirth}
          onChangeText={setDateOfBirth}
          theme={theme}
        />

        {/* EMAIL */}

        <EditableField
          label="Email Address"
          placeholder="Enter your email address"
          value={email}
          editable={isEditingEmail}
          onChangeText={setEmail}
          onPress={() => {
            if (isEditingEmail) {
              updateEmail();
            } else {
              setIsEditingEmail(true);
            }
          }}
          isEditing={isEditingEmail}
          theme={theme}
          icon={
            isEditingEmail
              ? 'checkmark'
              : 'create-outline'
          }
        />

        {/* PHONE */}

        <EditableField
          label="Phone Number"
          placeholder="Enter your phone number"
          value={phoneNumber}
          editable={isEditingPhone}
          onChangeText={setPhoneNumber}
          keyboardType="phone-pad"
          onPress={() => {
            if (isEditingPhone) {
              updatePhone();
            } else {
              setIsEditingPhone(true);
            }
          }}
          isEditing={isEditingPhone}
          theme={theme}
          icon={
            isEditingPhone
              ? 'checkmark'
              : 'create-outline'
          }
        />

      </View>

      {/* ADDRESS */}

      <View
        style={[
          styles.card,
          {
            backgroundColor:
              theme.card,
          },
        ]}
      >

        <SectionTitle
          icon="location-outline"
          title="Address"
          subtitle="Keep your address details updated"
          theme={theme}
        />

        <Field
          label="House Number"
          placeholder="Enter house number"
          value={houseNumber}
          onChangeText={setHouseNumber}
          theme={theme}
        />

        <Field
          label="Area"
          placeholder="Enter your area"
          value={area}
          onChangeText={setArea}
          theme={theme}
        />

        <Field
          label="Landmark"
          placeholder="Enter nearby landmark"
          value={landmark}
          onChangeText={setLandmark}
          theme={theme}
        />

        <Field
          label="City"
          placeholder="Enter your city"
          value={city}
          onChangeText={setCity}
          theme={theme}
        />

        <Field
          label="State"
          placeholder="Enter your state"
          value={state}
          onChangeText={setState}
          theme={theme}
        />

        <Field
          label="Country"
          placeholder="Enter your country"
          value={country}
          onChangeText={setCountry}
          theme={theme}
        />

        <Field
          label="Pincode"
          placeholder="Enter pincode"
          value={pincode}
          onChangeText={setPincode}
          keyboardType="numeric"
          theme={theme}
        />

      </View>

      {/* SAVE BUTTON */}

      <TouchableOpacity
        style={[
          styles.saveBtn,
          {
            backgroundColor:
              theme.primary,
          },
        ]}
        onPress={saveProfile}
        activeOpacity={0.85}
      >

        <Ionicons
          name="checkmark-circle-outline"
          size={21}
          color="#fff"
        />

        <Text style={styles.saveText}>
          Save Profile
        </Text>

      </TouchableOpacity>

    </ScrollView>
  );
}

// ============================================================
// SECTION TITLE COMPONENT
// ============================================================

const SectionTitle = ({
  icon,
  title,
  subtitle,
  theme,
}) => {
  return (
    <View style={styles.sectionHeader}>

      <View
        style={[
          styles.sectionIcon,
          {
            backgroundColor:
              theme.primary + '18',
          },
        ]}
      >
        <Ionicons
          name={icon}
          size={21}
          color={theme.primary}
        />
      </View>

      <View style={styles.sectionTitleContent}>

        <Text
          style={[
            styles.cardTitle,
            {
              color: theme.text,
            },
          ]}
        >
          {title}
        </Text>

        <Text
          style={[
            styles.cardSubtitle,
            {
              color: theme.subText,
            },
          ]}
        >
          {subtitle}
        </Text>

      </View>

    </View>
  );
};

// ============================================================
// NORMAL FIELD
// ============================================================

const Field = ({
  label,
  placeholder,
  value,
  onChangeText,
  keyboardType,
  theme,
}) => {
  return (
    <View style={styles.fieldContainer}>

      <Text
        style={[
          styles.fieldLabel,
          {
            color: theme.text,
          },
        ]}
      >
        {label}
      </Text>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={
          theme.subText
        }
        keyboardType={keyboardType}
        style={[
          styles.input,
          {
            color: theme.text,
            backgroundColor:
              theme.background,
            borderColor:
              theme.border || '#E5E5E5',
          },
        ]}
      />

    </View>
  );
};

// ============================================================
// EDITABLE FIELD
// ============================================================

const EditableField = ({
  label,
  placeholder,
  value,
  editable,
  onChangeText,
  onPress,
  keyboardType,
  isEditing,
  theme,
  icon,
}) => {
  return (
    <View style={styles.fieldContainer}>

      <Text
        style={[
          styles.fieldLabel,
          {
            color: theme.text,
          },
        ]}
      >
        {label}
      </Text>

      <View style={styles.editableContainer}>

        <TextInput
          value={value}
          editable={editable}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={
            theme.subText
          }
          keyboardType={keyboardType}
          style={[
            styles.input,
            styles.editableInput,
            {
              color: theme.text,
              backgroundColor:
                theme.background,
              borderColor:
                theme.border || '#E5E5E5',
            },
          ]}
        />

        <TouchableOpacity
          style={[
            styles.editButton,
            {
              backgroundColor:
                theme.primary + '15',
            },
          ]}
          onPress={onPress}
          activeOpacity={0.7}
        >
          <Ionicons
            name={icon}
            size={21}
            color={theme.primary}
          />
        </TouchableOpacity>

      </View>

    </View>
  );
};

// ============================================================
// STATUS ITEM
// ============================================================

const StatusItem = ({
  icon,
  label,
  value,
  theme,
}) => {
  return (
    <View
      style={[
        styles.statusItem,
        {
          backgroundColor:
            theme.background,
        },
      ]}
    >

      <Ionicons
        name={icon}
        size={20}
        color={theme.primary}
      />

      <Text
        style={[
          styles.statusLabel,
          {
            color: theme.subText,
          },
        ]}
      >
        {label}
      </Text>

      <Text
        style={[
          styles.statusValue,
          {
            color: theme.text,
          },
        ]}
        numberOfLines={1}
      >
        {value || '—'}
      </Text>

    </View>
  );
};

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({

  container: {
    flex: 1,
  },

  contentContainer: {
    padding: 18,
    paddingBottom: 45,
  },

  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // HEADER

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',

    elevation: 2,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },

  headerTextContainer: {
    marginLeft: 13,
    flex: 1,
  },

  title: {
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.4,
  },

  subtitle: {
    fontSize: 13,
    marginTop: 3,
  },

  // PROFILE PHOTO

  profileSection: {
    alignItems: 'center',
    marginBottom: 28,
  },

  avatarWrapper: {
    width: 126,
    height: 126,
    borderRadius: 63,
    borderWidth: 3,
    padding: 3,
    position: 'relative',

    elevation: 5,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },

  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 60,
  },

  cameraIcon: {
    position: 'absolute',
    right: -2,
    bottom: 3,

    width: 38,
    height: 38,
    borderRadius: 19,

    alignItems: 'center',
    justifyContent: 'center',

    borderWidth: 3,
    borderColor: '#fff',
  },

  profilePhotoText: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
  },

  profilePhotoSubText: {
    fontSize: 12,
    marginTop: 3,
  },

  // CARD

  card: {
    borderRadius: 18,
    padding: 17,
    marginBottom: 18,

    elevation: 2,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 7,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },

  sectionIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,

    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionTitleContent: {
    marginLeft: 11,
    flex: 1,
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
  },

  cardSubtitle: {
    fontSize: 12,
    marginTop: 3,
  },

  // STATUS

  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  statusItem: {
    width: '48%',
    borderRadius: 13,
    padding: 13,
    marginBottom: 10,
  },

  statusLabel: {
    fontSize: 11,
    marginTop: 7,
  },

  statusValue: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 3,
  },

  // FORM

  fieldContainer: {
    marginBottom: 17,
  },

  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },

  input: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 12,

    paddingHorizontal: 14,
    paddingVertical: 12,

    fontSize: 14,
  },

  editableContainer: {
    position: 'relative',
  },

  editableInput: {
    paddingRight: 52,
  },

  editButton: {
    position: 'absolute',

    right: 8,
    top: 7,

    width: 36,
    height: 36,

    borderRadius: 10,

    alignItems: 'center',
    justifyContent: 'center',
  },

  // SAVE

  saveBtn: {
    minHeight: 54,
    borderRadius: 15,

    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    marginTop: 3,

    elevation: 4,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 7,
  },

  saveText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
    marginLeft: 8,
  },

});