import React, {
  useEffect,
  useState,
  useContext,
  useRef,
  useCallback,
} from 'react';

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
import Sound from 'react-native-sound';

import { ThemeContext } from '../Theme/ThemeContext';
import { AuthContext } from '../component/AuthContext';

import {
  goOnlineAPI,
  goOfflineAPI,
  updateDriverLocationAPI,
  getDriverEarningsAPI,
  startDriverBreakAPI,
  endDriverBreakAPI,
} from '../api/driverApi';

import socket from '../socket/socket';

const DriverHome = ({ navigation }) => {
  const { user } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);

  const orange = '#F97316';

  const [rideRequest, setRideRequest] = useState(null);
  const [todayEarnings, setTodayEarnings] = useState(0);
  const [location, setLocation] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isOnBreak, setIsOnBreak] = useState(false);
  const [breakStartTime, setBreakStartTime] = useState(null);
  const [breakDuration, setBreakDuration] = useState(0);

  // Keep the latest values accessible inside socket listeners.
  const isOnlineRef = useRef(false);
  const isOnBreakRef = useRef(false);
  const rideRequestRef = useRef(null);
  const acceptingRideRef = useRef(false);
  const navigatingRideRef = useRef(false);
  const lastNavigatedRideRef = useRef(null);

  // Keep state and refs synchronized.
  const updateOnlineStatus = useCallback(value => {
    isOnlineRef.current = value;
    setIsOnline(value);
  }, []);

  const updateBreakStatus = useCallback(value => {
    isOnBreakRef.current = value;
    setIsOnBreak(value);
  }, []);

  const updateRideRequest = useCallback(ride => {
    rideRequestRef.current = ride;
    setRideRequest(ride);
  }, []);

  // Notification sound.
  useEffect(() => {
    Sound.setCategory('Playback');
  }, []);

  const playNotification = useCallback(() => {
    const sound = new Sound(
      'notification.mp3',
      Sound.MAIN_BUNDLE,
      error => {
        if (error) {
          console.log('Sound Error:', error);
          return;
        }

        sound.play(() => {
          sound.release();
        });
      },
    );
  }, []);

  // Register the driver with the socket.
  useEffect(() => {
    if (!user?._id) {
      return;
    }

    const registerDriver = () => {
      console.log('Registering driver:', user._id);
      console.log('Socket connected:', socket.connected);
      console.log('Socket ID:', socket.id);

      socket.emit('driver-online', user._id);
    };

    if (socket.connected) {
      registerDriver();
    }

    socket.on('connect', registerDriver);

    return () => {
      socket.off('connect', registerDriver);
    };
  }, [user?._id]);

  // Fetch today's earnings.
  useEffect(() => {
    let mounted = true;

    const fetchTodayEarnings = async () => {
      try {
        const response = await getDriverEarningsAPI();

        console.log('TODAY EARNINGS:', response);

        if (mounted) {
          setTodayEarnings(
            response?.data?.todayEarnings ?? 0,
          );
        }
      } catch (error) {
        console.log(
          'TODAY EARNINGS ERROR:',
          error.response?.data || error.message,
        );
      }
    };

    fetchTodayEarnings();

    return () => {
      mounted = false;
    };
  }, []);

  // Handle incoming ride requests from Socket.IO.
  useEffect(() => {
    const handleIncomingRide = (rideData, source) => {
      console.log(
        `${source} RECEIVED:`,
        JSON.stringify(rideData, null, 2),
      );

      if (!rideData) {
        console.log('Empty ride data received.');
        return;
      }

      if (!isOnlineRef.current) {
        console.log('Driver is offline. Ignoring ride request.');
        return;
      }

      if (isOnBreakRef.current) {
        console.log('Driver is on break. Ignoring ride request.');
        return;
      }

      if (acceptingRideRef.current || navigatingRideRef.current) {
        console.log('Driver is already processing a ride.');
        return;
      }

      const incomingRideId =
        rideData.rideId ||
        rideData.ride?._id ||
        rideData.ride?.rideId ||
        rideData._id;

      const currentRideId =
        rideRequestRef.current?.rideId ||
        rideRequestRef.current?._id;

      // Ignore duplicate delivery of the same pending request.
      if (
        incomingRideId &&
        currentRideId &&
        String(incomingRideId) === String(currentRideId)
      ) {
        console.log('Duplicate ride request ignored.');
        return;
      }

      // Don't replace an already visible request unexpectedly.
      if (rideRequestRef.current) {
        console.log('Another ride request is already displayed.');
        return;
      }

      const normalizedRide = {
        ...rideData,
        rideId: incomingRideId || rideData.rideId,
      };

      updateRideRequest(normalizedRide);
      playNotification();

      Alert.alert(
        source === 'newRideAssigned'
          ? 'New Ride Assigned'
          : 'New Ride Request',
        source === 'newRideAssigned'
          ? 'You have been assigned a new ride.'
          : 'You have a new ride request.',
      );
    };

    const newRideListener = data => {
      handleIncomingRide(data, 'new-ride');
    };

    const newRideAssignedListener = data => {
      handleIncomingRide(data, 'newRideAssigned');
    };

    socket.on('new-ride', newRideListener);
    socket.on('newRideAssigned', newRideAssignedListener);

    return () => {
      socket.off('new-ride', newRideListener);
      socket.off('newRideAssigned', newRideAssignedListener);
    };
  }, [playNotification, updateRideRequest]);

  // Accept a ride.
  const acceptRide = useCallback(
    rideId => {
      if (!rideId || !user?._id) {
        Alert.alert(
          'Unable to Accept',
          'Ride information is missing. Please try again.',
        );
        return;
      }

      if (!isOnlineRef.current) {
        Alert.alert('You are offline', 'Go online to accept a ride.');
        return;
      }

      if (isOnBreakRef.current) {
        Alert.alert(
          'You are on break',
          'End your break before accepting a ride.',
        );
        return;
      }

      if (acceptingRideRef.current || navigatingRideRef.current) {
        return;
      }

      acceptingRideRef.current = true;

      console.log('ACCEPT RIDE REQUEST:', {
        rideId,
        driverId: user._id,
      });

      // Backend must confirm acceptance by emitting rideAssigned.
      socket.emit('acceptRide', {
        rideId,
        driverId: user._id,
      });

      console.log('ACCEPT RIDE EVENT EMITTED');
    },
    [user?._id],
  );

  // Reject the current ride request.
  const rejectRide = useCallback(() => {
    const currentRide = rideRequestRef.current;

    if (!currentRide || !user?._id) {
      return;
    }

    const rideId =
      currentRide.rideId ||
      currentRide._id;

    if (!rideId) {
      Alert.alert('Error', 'Ride ID is missing.');
      return;
    }

    console.log('REJECTING RIDE:', rideId);

    socket.emit('rejectRide', {
      rideId,
      driverId: user._id,
    });

    updateRideRequest(null);
  }, [user?._id, updateRideRequest]);

  // Handle backend confirmation that a ride has been assigned.
  useEffect(() => {
    const rideAssignedListener = data => {
      console.log(
        'RIDE ASSIGNED EVENT RECEIVED:',
        JSON.stringify(data, null, 2),
      );

      if (!data) {
        console.log('Ride assignment response is empty.');
        acceptingRideRef.current = false;
        return;
      }

      const assignedRide =
        data.ride && typeof data.ride === 'object'
          ? data.ride
          : data;

      const assignedRideId =
        assignedRide.rideId ||
        assignedRide._id ||
        data.rideId ||
        data._id;

      if (!assignedRideId) {
        console.log(
          'Ride assignment response has no ride ID.',
        );

        acceptingRideRef.current = false;

        Alert.alert(
          'Ride Assignment Error',
          'The server did not return a ride ID.',
        );

        return;
      }

      // Ignore duplicate assignment events for the same navigation.
      if (
        navigatingRideRef.current &&
        lastNavigatedRideRef.current === String(assignedRideId)
      ) {
        console.log('Duplicate ride assignment ignored.');
        return;
      }

      // Ignore an old assignment event if we aren't accepting
      // a ride and the event belongs to a previously completed ride.
      if (
        !acceptingRideRef.current &&
        lastNavigatedRideRef.current === String(assignedRideId)
      ) {
        console.log('Old ride assignment ignored.');
        return;
      }

      const currentRide = rideRequestRef.current;

      const currentRideId =
        currentRide?.rideId ||
        currentRide?._id;

      // If the driver is accepting a specific ride, make sure
      // the backend confirms that same ride.
      if (
        acceptingRideRef.current &&
        currentRideId &&
        String(currentRideId) !== String(assignedRideId)
      ) {
        console.log('Assignment ride ID does not match pending ride.', {
          pendingRideId: currentRideId,
          assignedRideId,
        });

        return;
      }

      const acceptedRide = {
        ...(currentRide || {}),
        ...assignedRide,
        rideId: assignedRideId,
      };

      acceptingRideRef.current = false;
      navigatingRideRef.current = true;
      lastNavigatedRideRef.current = String(assignedRideId);

      updateRideRequest(null);

      console.log(
        'NAVIGATING TO RIDESCREEN:',
        JSON.stringify(acceptedRide, null, 2),
      );

      navigation.navigate('RideScreen', {
        ride: acceptedRide,
        driverId: user?._id,
      });
    };

    socket.on('rideAssigned', rideAssignedListener);

    return () => {
      socket.off('rideAssigned', rideAssignedListener);
    };
  }, [navigation, user?._id, updateRideRequest]);

  // Reset ride-navigation protection when RideScreen loses focus.
  // The next ride can then be accepted normally.
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      navigatingRideRef.current = false;
    });

    return unsubscribe;
  }, [navigation]);

  // Handle ride acceptance/rejection failures from the backend.
  useEffect(() => {
    const rideRejectedListener = data => {
      console.log('RIDE REJECTED:', data);

      acceptingRideRef.current = false;
      navigatingRideRef.current = false;

      const rejectedRideId =
        data?.rideId ||
        data?._id;

      const currentRideId =
        rideRequestRef.current?.rideId ||
        rideRequestRef.current?._id;

      if (
        !rejectedRideId ||
        !currentRideId ||
        String(rejectedRideId) === String(currentRideId)
      ) {
        updateRideRequest(null);
      }

      if (data?.message) {
        Alert.alert('Ride Update', data.message);
      }
    };

    socket.on('rideRejected', rideRejectedListener);

    return () => {
      socket.off('rideRejected', rideRejectedListener);
    };
  }, [updateRideRequest]);

  // One rideUnavailable listener only.
  useEffect(() => {
    const rideUnavailableListener = data => {
      console.log('RIDE UNAVAILABLE:', data);

      const currentRide = rideRequestRef.current;

      const currentRideId =
        currentRide?.rideId ||
        currentRide?._id;

      if (
        currentRide &&
        data?.rideId &&
        String(currentRideId) === String(data.rideId)
      ) {
        updateRideRequest(null);
        acceptingRideRef.current = false;

        Alert.alert(
          'Ride Unavailable',
          data.message || 'This ride is no longer available.',
        );
      }
    };

    socket.on('rideUnavailable', rideUnavailableListener);

    return () => {
      socket.off('rideUnavailable', rideUnavailableListener);
    };
  }, [updateRideRequest]);

  // Request location permission.
  const requestLocationPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );

        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (error) {
        console.log('LOCATION PERMISSION ERROR:', error);
        return false;
      }
    }

    return true;
  };

  // Track driver location.
  useEffect(() => {
    let interval;
    let mounted = true;

    const startTracking = async () => {
      const hasPermission = await requestLocationPermission();

      if (!mounted) {
        return;
      }

      if (!hasPermission) {
        Alert.alert(
          'Location Permission Required',
          'Allow location access to use the driver map.',
        );
        return;
      }

      const updateLocation = () => {
        Geolocation.getCurrentPosition(
          async position => {
            if (!mounted) {
              return;
            }

            const coords = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            };

            setLocation(coords);

            console.log('DRIVER LOCATION:', coords);

            if (isOnlineRef.current) {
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
          error => {
            console.log('LOCATION ERROR:', error);
          },
          {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 10000,
          },
        );
      };

      updateLocation();

      interval = setInterval(updateLocation, 5000);
    };

    startTracking();

    return () => {
      mounted = false;

      if (interval) {
        clearInterval(interval);
      }
    };
  }, []);

  // Online/offline toggle.
  const handleToggle = async () => {
    if (loading) {
      return;
    }

    try {
      setLoading(true);

      if (!isOnlineRef.current) {
        const response = await goOnlineAPI();

        console.log('GO ONLINE:', response);

        updateOnlineStatus(true);

        Alert.alert('Success', 'Driver is ONLINE');
      } else {
        if (isOnBreakRef.current) {
          Alert.alert(
            'End Break First',
            'Please end your break before going offline.',
          );
          return;
        }

        const response = await goOfflineAPI();

        console.log('GO OFFLINE:', response);

        updateOnlineStatus(false);
        updateRideRequest(null);

        Alert.alert('Info', 'Driver is OFFLINE');
      }
    } catch (error) {
      console.log(
        'TOGGLE ERROR:',
        error.response?.data || error.message,
      );

      Alert.alert(
        'Error',
        error.response?.data?.message || 'Something went wrong.',
      );
    } finally {
      setLoading(false);
    }
  };

  // Break timer.
  useEffect(() => {
    let interval;

    if (isOnBreak && breakStartTime) {
      interval = setInterval(() => {
        const elapsed = Math.floor(
          (Date.now() - breakStartTime) / 1000,
        );

        setBreakDuration(elapsed);
      }, 1000);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isOnBreak, breakStartTime]);

  const formatBreakTime = () => {
    const hours = Math.floor(breakDuration / 3600);

    const minutes = Math.floor(
      (breakDuration % 3600) / 60,
    );

    const seconds = breakDuration % 60;

    return `${String(hours).padStart(2, '0')}:${String(
      minutes,
    ).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  // Start break.
  const handleStartBreak = async () => {
    if (!isOnlineRef.current) {
      Alert.alert(
        'Go Online',
        'You need to be online before taking a break.',
      );
      return;
    }

    if (loading) {
      return;
    }

    try {
      setLoading(true);

      const response = await startDriverBreakAPI();

      console.log('BREAK STARTED:', response);

      updateBreakStatus(true);
      setBreakStartTime(Date.now());
      setBreakDuration(0);

      updateRideRequest(null);

      Alert.alert('Break Started', 'You are now on break.');
    } catch (error) {
      console.log(
        'START BREAK ERROR:',
        error.response?.data || error.message,
      );

      Alert.alert(
        'Error',
        error.response?.data?.message || 'Unable to start break.',
      );
    } finally {
      setLoading(false);
    }
  };

  // End break.
  const handleEndBreak = async () => {
    if (loading) {
      return;
    }

    try {
      setLoading(true);

      const response = await endDriverBreakAPI();

      console.log('BREAK ENDED:', response);

      updateBreakStatus(false);
      setBreakStartTime(null);
      setBreakDuration(0);

      Alert.alert('Break Ended', 'You are back online.');
    } catch (error) {
      console.log(
        'END BREAK ERROR:',
        error.response?.data || error.message,
      );

      Alert.alert(
        'Error',
        error.response?.data?.message || 'Unable to end break.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background },
      ]}
    >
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
          showsUserLocation
        >
          <Marker coordinate={location} />
        </MapView>
      )}

      <View pointerEvents="none" style={styles.mapOverlay} />

      {/* MENU BUTTON */}
      <TouchableOpacity
        style={[
          styles.menuBtn,
          {
            backgroundColor: theme.card,
            shadowColor: '#000',
          },
        ]}
        onPress={() => navigation.openDrawer()}
      >
        <Ionicons
          name="menu-outline"
          size={26}
          color={theme.text}
        />
      </TouchableOpacity>

      {/* STATUS BAR */}
      <View
        style={[
          styles.topBar,
          {
            backgroundColor: theme.card,
            shadowColor: '#000',
          },
        ]}
      >
        <View style={styles.statusInfo}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor: isOnBreak
                  ? '#F59E0B'
                  : isOnline
                    ? theme.primary
                    : '#9CA3AF',
              },
            ]}
          />

          <View>
            <Text
              style={[
                styles.statusLabel,
                { color: theme.subText },
              ]}
            >
              DRIVER STATUS
            </Text>

            <Text
              style={[
                styles.statusText,
                { color: theme.text },
              ]}
            >
              {isOnBreak
                ? 'On Break'
                : isOnline
                  ? 'Online'
                  : 'Offline'}
            </Text>
          </View>
        </View>

        <Switch
          value={isOnline}
          onValueChange={handleToggle}
          disabled={loading || isOnBreak}
          trackColor={{
            false: '#D1D5DB',
            true: theme.primary,
          }}
          thumbColor="#FFFFFF"
          ios_backgroundColor="#D1D5DB"
        />
      </View>

      {/* BREAK BUTTON */}
      {isOnline && (
        <TouchableOpacity
          style={[
            styles.breakButton,
            {
              backgroundColor: theme.card,
              borderColor: theme.primary,
            },
          ]}
          onPress={isOnBreak ? handleEndBreak : handleStartBreak}
          disabled={loading}
        >
          <Ionicons
            name={isOnBreak ? 'play-outline' : 'pause-outline'}
            size={18}
            color={theme.primary}
          />

          <Text
            style={[
              styles.breakButtonText,
              { color: theme.primary },
            ]}
          >
            {isOnBreak ? 'End Break' : 'Take Break'}
          </Text>
        </TouchableOpacity>
      )}

      {/* BREAK TIMER */}
      {isOnBreak && (
        <View
          style={[
            styles.breakTimer,
            {
              backgroundColor: theme.card,
              shadowColor: '#000',
            },
          ]}
        >
          <Text
            style={[
              styles.breakTimerLabel,
              { color: theme.subText },
            ]}
          >
            BREAK TIME
          </Text>

          <Text
            style={[
              styles.breakTimeText,
              { color: theme.primary },
            ]}
          >
            {formatBreakTime()}
          </Text>
        </View>
      )}

      {/* BOTTOM PANEL */}
      <View
        style={[
          styles.bottomPanel,
          {
            backgroundColor: theme.card,
            shadowColor: '#000',
          },
        ]}
      >
        {/* EARNINGS */}
        <View style={styles.earningsHeader}>
          <View>
            <Text
              style={[
                styles.earningsTitle,
                { color: theme.subText },
              ]}
            >
              TODAY'S EARNINGS
            </Text>

            <Text
              style={[
                styles.earningsAmount,
                { color: theme.text },
              ]}
            >
              ₹{todayEarnings}
            </Text>
          </View>

          <View
            style={[
              styles.earningsIcon,
              { backgroundColor: `${theme.primary}18` },
            ]}
          >
            <Ionicons
              name="wallet-outline"
              size={25}
              color={theme.primary}
            />
          </View>
        </View>

        {/* RIDE REQUEST */}
        {rideRequest ? (
          <View
            style={[
              styles.rideCard,
              {
                backgroundColor: theme.background,
                borderColor: `${theme.primary}30`,
              },
            ]}
          >
            <View style={styles.rideHeader}>
              <View>
                <Text
                  style={[
                    styles.rideSmallTitle,
                    { color: theme.primary },
                  ]}
                >
                  NEW RIDE REQUEST
                </Text>

                <Text
                  style={[
                    styles.rideTitle,
                    { color: theme.text },
                  ]}
                >
                  Passenger Ride
                </Text>
              </View>

              <View
                style={[
                  styles.fareBadge,
                  { backgroundColor: `${theme.primary}18` },
                ]}
              >
                <Text
                  style={[
                    styles.fareBadgeText,
                    { color: theme.primary },
                  ]}
                >
                  ₹
                  {rideRequest?.fare?.amount?.totalamount ??
                    rideRequest?.fare?.amount ??
                    rideRequest?.fare?.totalamount ??
                    0}
                </Text>
              </View>
            </View>

            {/* ROUTE */}
            <View style={styles.routeContainer}>
              <View style={styles.routeLine}>
                <View
                  style={[
                    styles.pickupDot,
                    { backgroundColor: theme.primary },
                  ]}
                />

                <View style={styles.verticalLine} />

                <View style={styles.dropDot} />
              </View>

              <View style={styles.routeDetails}>
                <View style={styles.locationBlock}>
                  <Text
                    style={[
                      styles.locationLabel,
                      { color: theme.subText },
                    ]}
                  >
                    PICKUP
                  </Text>

                  <Text
                    numberOfLines={1}
                    style={[
                      styles.locationText,
                      { color: theme.text },
                    ]}
                  >
                    {rideRequest?.pickup?.address ||
                      `${rideRequest?.pickup?.lat ?? ''}, ${
                        rideRequest?.pickup?.lng ?? ''
                      }`}
                  </Text>
                </View>

                <View style={styles.locationBlock}>
                  <Text
                    style={[
                      styles.locationLabel,
                      { color: theme.subText },
                    ]}
                  >
                    DROP-OFF
                  </Text>

                  <Text
                    numberOfLines={1}
                    style={[
                      styles.locationText,
                      { color: theme.text },
                    ]}
                  >
                    {rideRequest?.dropoff?.address ||
                      `${rideRequest?.dropoff?.lat ?? ''}, ${
                        rideRequest?.dropoff?.lng ?? ''
                      }`}
                  </Text>
                </View>
              </View>
            </View>

            {/* BUTTONS */}
            <View style={styles.actionRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.rejectButton,
                  { borderColor: theme.danger },
                ]}
                onPress={rejectRide}
                disabled={loading}
              >
                <Ionicons
                  name="close-outline"
                  size={20}
                  color={theme.danger}
                />

                <Text
                  style={[
                    styles.rejectText,
                    { color: theme.danger },
                  ]}
                >
                  Reject
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                style={[
                  styles.acceptButton,
                  {
                    backgroundColor: theme.primary,
                    opacity: acceptingRideRef.current ? 0.7 : 1,
                  },
                ]}
                onPress={() => acceptRide(rideRequest.rideId)}
                disabled={loading || acceptingRideRef.current}
              >
                <Ionicons
                  name="checkmark-outline"
                  size={21}
                  color="#FFFFFF"
                />

                <Text style={styles.acceptText}>
                  {acceptingRideRef.current
                    ? 'Accepting...'
                    : 'Accept Ride'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.emptyState}>
            <View
              style={[
                styles.emptyIcon,
                { backgroundColor: `${theme.primary}15` },
              ]}
            >
              <Ionicons
                name="car-outline"
                size={28}
                color={theme.primary}
              />
            </View>

            <Text
              style={[
                styles.emptyTitle,
                { color: theme.text },
              ]}
            >
              Ready for your next ride?
            </Text>

            <Text
              style={[
                styles.emptyText,
                { color: theme.subText },
              ]}
            >
              {isOnBreak
                ? 'End your break when you are ready to receive rides.'
                : isOnline
                  ? "We'll notify you when a new ride request arrives."
                  : 'Go online to start receiving ride requests.'}
            </Text>
          </View>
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

  mapOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.04)',
  },

  menuBtn: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 999,
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 4,
    },
  },

  topBar: {
    position: 'absolute',
    top: 50,
    left: 78,
    right: 20,
    minHeight: 62,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 17,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 8,
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },
  },

  statusInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },

  statusLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },

  statusText: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
  },

  breakButton: {
    position: 'absolute',
    top: 125,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    elevation: 4,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  breakButtonText: {
    marginLeft: 6,
    fontSize: 13,
    fontWeight: '700',
  },

  breakTimer: {
    position: 'absolute',
    top: 180,
    right: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    elevation: 7,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 4,
    },
  },

  breakTimerLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },

  breakTimeText: {
    fontSize: 21,
    fontWeight: '800',
    marginTop: 3,
  },

  bottomPanel: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 24,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    elevation: 20,
    shadowOpacity: 0.15,
    shadowRadius: 15,
    shadowOffset: {
      width: 0,
      height: -5,
    },
  },

  earningsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },

  earningsTitle: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },

  earningsAmount: {
    fontSize: 28,
    fontWeight: '800',
    marginTop: 3,
  },

  earningsIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  rideCard: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
  },

  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },

  rideSmallTitle: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },

  rideTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginTop: 3,
  },

  fareBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },

  fareBadgeText: {
    fontSize: 15,
    fontWeight: '800',
  },

  routeContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },

  routeLine: {
    width: 22,
    alignItems: 'center',
    paddingTop: 5,
  },

  pickupDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },

  verticalLine: {
    width: 1,
    height: 30,
    backgroundColor: '#D1D5DB',
    marginVertical: 3,
  },

  dropDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#6B7280',
  },

  routeDetails: {
    flex: 1,
    marginLeft: 7,
  },

  locationBlock: {
    marginBottom: 12,
  },

  locationLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 3,
  },

  locationText: {
    fontSize: 13,
    fontWeight: '600',
  },

  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },

  rejectButton: {
    flex: 0.38,
    height: 48,
    borderRadius: 13,
    borderWidth: 1.3,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },

  rejectText: {
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 5,
  },

  acceptButton: {
    flex: 0.62,
    height: 48,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    elevation: 5,
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  acceptText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    marginLeft: 5,
  },

  emptyState: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 20,
  },

  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },

  emptyText: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 4,
  },
});

export default DriverHome;