import React, { useEffect, useState, useContext } from 'react';

import {
  View,
  StyleSheet,
  Text,
  Switch,
  TouchableOpacity,
  Alert,
  PermissionsAndroid,
  Platform,
} from 'react-native';

import MapView, { Marker } from 'react-native-maps';

import Geolocation from '@react-native-community/geolocation';

import Ionicons from '@react-native-vector-icons/ionicons';

import { ThemeContext } from '../Theme/ThemeContext';

import { AuthContext } from '../component/AuthContext';

import {
  goOnlineAPI,
  goOfflineAPI,
  updateDriverLocationAPI,
} from '../api/driverApi';

import socket from '../socket/socket';
import Sound from "react-native-sound";

const DriverHome = ({ navigation }) => {
  const { user } = useContext(AuthContext);
  Sound.setCategory("Playback");

const playNotification = () => {
  const sound = new Sound(
    "notification.mp3",
    Sound.MAIN_BUNDLE,
    error => {
      if (error) {
        console.log("Sound Error:", error);
        return;
      }

      sound.play(() => {
        sound.release();
      });
    }
  );
};

  const [rideRequest, setRideRequest] = useState(null);

  useEffect(() => {
    socket.on('new-ride', rideData => {
      console.log('NEW RIDE RECEIVED', rideData);
    
      playNotification();  
    
      setRideRequest(rideData);
    
      Alert.alert('New Ride Request', 'You have a new ride');
    });
    return () => {
      socket.off('new-ride');
    };
  }, []);

  //accept ride

  const acceptRide = rideId => {
    console.log('Accept clicked');
    console.log('Ride ID:', rideId);
    console.log('Socket Connected:', socket.connected);
    console.log('Socket ID:', socket.id);

    socket.emit('acceptRide', {
      rideId,
      driverId: user._id,
    });

    console.log('ACCEPT RIDE EMITTED');
  };
  const rejectRide = () => {

    if (!rideRequest) return;
  
    socket.emit("rejectRide", {
      rideId: rideRequest.rideId,
      driverId: user._id,
    });
  
  };
  

  /*useEffect(() => {
    socket.on("rideAssigned", data => {

      console.log("RIDE ASSIGNED:", data);
  
      navigation.navigate("RideScreen", {
        ride: data,
        driverId: user._id,
      });
  
  });

    return () => {
      socket.off('rideAssigned');
    };
  }, []);*/
  useEffect(() => {

    const rideUnavailableListener = (data) => {
  
      console.log("RIDE UNAVAILABLE:", data);
  
      if (
        rideRequest &&
        rideRequest.rideId === data.rideId
      ) {
        setRideRequest(null);
  
        Alert.alert(
          "Ride Unavailable",
          data.message
        );
      }
    };
  
    socket.on("rideUnavailable", rideUnavailableListener);
  
    return () => {
      socket.off("rideUnavailable", rideUnavailableListener);
    };
  
  }, [rideRequest]);
  useEffect(() => {

    const rideRejectedListener = (data) => {
  
      console.log("Ride rejected:", data);
  
      setRideRequest(null);
  
    };
  
    socket.on("rideRejected", rideRejectedListener);
  
    return () => {
      socket.off("rideRejected", rideRejectedListener);
    };
  
  }, []);
  useEffect(() => {

    const rideAssignedListener = data => {
  
      console.log("================================");
      console.log("RIDE ASSIGNED RAW");
      console.log(JSON.stringify(data, null, 2));
      console.log("================================");
  
      setRideRequest(null);   // ✅ Clear request immediately
  
      navigation.navigate("RideScreen", {
        ride: data,
        driverId: user._id,
      });
  
    };
  
    socket.on("rideAssigned", rideAssignedListener);
  
    return () => {
      socket.off("rideAssigned", rideAssignedListener);
    };
  
  }, [navigation, user]);
  //new
  
  useEffect(() => {
    socket.on("rideUnavailable", data => {
  
      console.log("RIDE UNAVAILABLE:", data);
  
      if (
        rideRequest &&
        rideRequest.rideId === data.rideId
      ) {
        setRideRequest(null);
  
        Alert.alert(
          "Ride Unavailable",
          data.message
        );
      }
  
    });
  
    return () => {
      socket.off("rideUnavailable");
    };
  
  }, [rideRequest]);
  
  useEffect(() => {
    if (!user?._id) return;

    console.log('Registering Driver:', user._id);

    console.log('SOCKET CONNECTED?', socket.connected);
    console.log('SOCKET ID:', socket.id);

    socket.emit('driver-online', user._id);

    console.log('REGISTER DRIVER EMITTED');

    socket.on('connect', () => {
      console.log('Socket Connected:', socket.id);

      socket.emit('driver-online', user._id);
    });

    return () => {
      socket.off('connect');
    };
  }, [user]);

  const { theme } = useContext(ThemeContext);

  const [location, setLocation] = useState(null);

  const [isOnline, setIsOnline] = useState(false);

  const [loading, setLoading] = useState(false);

  // LOCATION PERMISSION
  const requestLocationPermission = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );

      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }

    return true;
  };

  // TRACK DRIVER LOCATION
  useEffect(() => {
    let interval;

    const startTracking = async () => {
      const hasPermission = await requestLocationPermission();

      if (!hasPermission) {
        Alert.alert('Permission denied');

        return;
      }

      interval = setInterval(() => {
        Geolocation.getCurrentPosition(
          async pos => {
            const coords = {
              latitude: pos.coords.latitude,

              longitude: pos.coords.longitude,
            };

            setLocation(coords);

            console.log('DRIVER LOCATION:', coords);

            // SEND TO BACKEND
            if (isOnline) {
              try {
                const response = await updateDriverLocationAPI(
                  coords.latitude,
                  coords.longitude,
                );

                console.log('LOCATION UPDATED:', response);
              } catch (error) {
                console.log(
                  'LOCATION UPDATE ERROR:',
                  error.response?.data || error.message,
                );
              }
            }
          },

          err => {
            console.log('LOCATION ERROR:', err);
          },

          {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 10000,
          },
        );
      }, 5000);
    };

    startTracking();

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isOnline]);

  // ONLINE OFFLINE TOGGLE
  const handleToggle = async () => {
    try {
      setLoading(true);

      if (!isOnline) {
        const response = await goOnlineAPI();

        console.log('GO ONLINE:', response);

        setIsOnline(true);

        Alert.alert('Success', 'Driver is ONLINE');
      } else {
        const response = await goOfflineAPI();

        console.log('GO OFFLINE:', response);

        setIsOnline(false);

        Alert.alert('Info', 'Driver is OFFLINE');
      }
    } catch (error) {
      console.log('TOGGLE ERROR:', error.response?.data || error.message);

      Alert.alert(
        'Error',
        error.response?.data?.message || 'Something went wrong',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.background,
        },
      ]}
    >
      {/* MENU */}
      <TouchableOpacity
        style={[
          styles.menuBtn,
          {
            backgroundColor: theme.card,
          },
        ]}
        onPress={() => navigation.openDrawer()}
      >
        <Ionicons name="menu" size={28} color={theme.text} />
      </TouchableOpacity>

      {/* MAP */}
      {location && (
        <MapView
          style={styles.map}
          region={{
            latitude: location.latitude,

            longitude: location.longitude,

            latitudeDelta: 0.01,

            longitudeDelta: 0.01,
          }}
          showsUserLocation={true}
        >
          <Marker
            coordinate={{
              latitude: location.latitude,

              longitude: location.longitude,
            }}
          />
        </MapView>
      )}

      {/* TOP BAR */}
      <View
        style={[
          styles.topBar,
          {
            backgroundColor: theme.card,
          },
        ]}
      >
        <Text
          style={{
            color: theme.text,
            fontWeight: 'bold',
          }}
        >
          {isOnline ? 'ONLINE' : 'OFFLINE'}
        </Text>

        <Switch
          value={isOnline}
          onValueChange={handleToggle}
          disabled={loading}
          trackColor={{
            true: theme.primary,
          }}
        />
      </View>

      {/* BOTTOM */}
      <View
        style={[
          styles.bottomPanel,
          {
            backgroundColor: theme.card,
          },
        ]}
      >
        {rideRequest ? (
          <>
            <Text
              style={{
                color: theme.text,
                fontWeight: 'bold',
                fontSize: 18,
              }}
            >
              New Ride Request
            </Text>

            <Text
              style={{
                color: theme.text,
              }}
            >
              Pickup:{' '}
              {rideRequest?.pickup?.address ||
                `${rideRequest?.pickup?.lat}, ${rideRequest?.pickup?.lng}`}
            </Text>

            <Text
              style={{
                color: theme.text,
              }}
            >
              Drop:{' '}
              {rideRequest?.dropoff?.address ||
                `${rideRequest?.dropoff?.lat}, ${rideRequest?.dropoff?.lng}`}
            </Text>

            <Text
              style={{
                color: theme.text,
              }}
            >
              Fare: ₹{rideRequest.fare.amount}
            </Text>

            <View
  style={{
    flexDirection: 'row',
    marginTop: 10,
  }}
>
  <TouchableOpacity
    style={{
      flex: 1,
      backgroundColor: 'green',
      padding: 12,
      borderRadius: 8,
      marginRight: 5,
    }}
    onPress={() => acceptRide(rideRequest.rideId)}
  >
    <Text
      style={{
        color: '#fff',
        textAlign: 'center',
      }}
    >
      Accept Ride
    </Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={{
      flex: 1,
      backgroundColor: 'red',
      padding: 12,
      borderRadius: 8,
      marginLeft: 5,
    }}
    onPress={rejectRide}
  >
    <Text
      style={{
        color: '#fff',
        textAlign: 'center',
      }}
    >
      Reject Ride
    </Text>
  </TouchableOpacity>
</View>
          </>
        ) : (
          <Text
            style={{
              color: theme.text,
            }}
          >
            Waiting for ride requests...
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  map: {
    flex: 1,
  },

  menuBtn: {
    position: 'absolute',

    top: 50,

    left: 20,

    zIndex: 999,

    padding: 8,

    borderRadius: 10,

    elevation: 5,
  },

  topBar: {
    position: 'absolute',

    top: 50,

    left: 70,

    right: 20,

    padding: 12,

    borderRadius: 10,

    flexDirection: 'row',

    justifyContent: 'space-between',

    alignItems: 'center',
  },

  bottomPanel: {
    position: 'absolute',

    bottom: 0,

    width: '100%',

    padding: 20,

    borderTopLeftRadius: 20,

    borderTopRightRadius: 20,
  },
});

export default DriverHome;