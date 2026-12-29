import React, { useCallback, useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Linking,
  PermissionsAndroid,
  Platform,
  TextInput,
  Modal,
  ScrollView,
} from 'react-native';

import MapView, { Marker, Polyline } from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';
import Ionicons from '@react-native-vector-icons/ionicons';

import { ThemeContext } from '../Theme/ThemeContext';

import { createRoom } from '../api/chatApi';

import Sound from 'react-native-sound';
import AsyncStorage from '@react-native-async-storage/async-storage';

import socket from '../socket/socket';


// ============================================================
// DISTANCE CALCULATION
// ============================================================

const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371000;

  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c =
    2 * Math.atan2(
      Math.sqrt(a),
      Math.sqrt(1 - a),
    );

  return R * c;
};


// ============================================================
// RIDE SCREEN
// ============================================================

export default function RideScreen({ route, navigation }) {

  const { ride, driverId } = route.params;

  const { theme } = useContext(ThemeContext);

  // ============================================================
  // STATES
  // ============================================================

  const [driverLocation, setDriverLocation] = useState(null);

  const [rideStatus, setRideStatus] = useState(
    ride.status || 'accepted',
  );

  const [otp, setOtp] = useState('');

  const [otpVerified, setOtpVerified] = useState(false);

  const [reachedPickup, setReachedPickup] = useState(false);

  const [distanceToPickup, setDistanceToPickup] = useState(0);

  const [rideCompleted, setRideCompleted] = useState(false);

  const [cancelReason, setCancelReason] = useState('');

  const [showCancelModal, setShowCancelModal] =
    useState(false);

  const [selectedReason, setSelectedReason] =
    useState('');

  const [unreadMessages, setUnreadMessages] =
    useState(0);

  const [roomId, setRoomId] = useState(null);


  // ============================================================
  // COORDINATES
  // ============================================================

  const pickupCoords = {
    latitude: ride.pickup.lat,
    longitude: ride.pickup.lng,
  };

  const dropCoords = {
    latitude: ride.dropoff.lat,
    longitude: ride.dropoff.lng,
  };


  // ============================================================
  // LOCATION PERMISSION
  // ============================================================

  async function requestPermission() {

    if (Platform.OS === 'android') {

      const granted =
        await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );

      return (
        granted ===
        PermissionsAndroid.RESULTS.GRANTED
      );
    }

    return true;
  }


  // ============================================================
  // NOTIFICATION SOUND
  // ============================================================

  const playNotificationSound = () => {

    const sound = new Sound(
      'message.mp3',
      Sound.MAIN_BUNDLE,
      error => {

        if (error) {
          console.log(
            'Failed to load sound:',
            error,
          );
          return;
        }

        sound.play(success => {

          if (!success) {
            console.log(
              'Sound playback failed',
            );
          }

          sound.release();
        });
      },
    );
  };


  // ============================================================
  // TODAY EARNINGS
  // ============================================================
  const addTodayEarning = useCallback(async () => {

    try {

      const fare = Number(
        ride?.fare?.amount || 0,
      );

      if (!fare) {
        console.log('No fare found');
        return;
      }

      const today =
        new Date().toLocaleDateString(
          'en-CA',
        );

      const storedData =
        await AsyncStorage.getItem(
          'todayEarnings',
        );

      let earningsData = storedData
        ? JSON.parse(storedData)
        : {
            date: today,
            amount: 0,
          };

      if (earningsData.date !== today) {

        earningsData = {
          date: today,
          amount: 0,
        };
      }

      earningsData.amount += fare;

      await AsyncStorage.setItem(
        'todayEarnings',
        JSON.stringify(
          earningsData,
        ),
      );

      console.log(
        "TODAY'S EARNINGS UPDATED:",
        earningsData,
      );

    } catch (error) {

      console.log(
        'EARNINGS ERROR:',
        error,
      );
    }
  }, [ride]);


  // ============================================================
  // CREATE CHAT ROOM
  // ============================================================

  useEffect(() => {

    const setupChatRoom = async () => {

      try {

        console.log(
          '🔥 Creating chat room for ride...',
        );

        const res =
          await createRoom({
            roomType: 'RIDE',

            rideId:
              ride.rideId ||
              ride._id,

            participants: [
              {
                role: 'DRIVER',
                userId: driverId,
              },
              {
                role: 'USER',
                userId:
                  ride.passengerId,
              },
            ],
          });

        const id =
          res.data.data._id;

        console.log(
          '🔥 CHAT ROOM ID:',
          id,
        );

        setRoomId(id);

        socket.emit(
          'joinRoom',
          {
            roomId: id,
          },
        );

      } catch (err) {

        console.log(
          '❌ CHAT ROOM ERROR:',
          err.response?.data ||
            err.message,
        );
      }
    };

    setupChatRoom();

  }, [driverId, ride._id, ride.passengerId, ride.rideId]);

  // ============================================================
  // DRIVER LOCATION TRACKING
  // ============================================================

  useEffect(() => {

    let interval;

    async function startTracking() {

      const ok =
        await requestPermission();

      if (!ok) return;

      interval = setInterval(() => {

        Geolocation.getCurrentPosition(

          position => {

            const coords = {
              latitude:
                position.coords.latitude,

              longitude:
                position.coords.longitude,
            };

            setDriverLocation(
              coords,
            );


            // ------------------------------------------
            // COMPLETE RIDE NEAR DROP
            // ------------------------------------------

            if (
              rideStatus ===
                'started' &&
              !rideCompleted
            ) {

              const distanceToDrop =
                getDistance(
                  coords.latitude,
                  coords.longitude,
                  dropCoords.latitude,
                  dropCoords.longitude,
                );

              if (
                distanceToDrop <=
                200
              ) {

                setRideCompleted(
                  true,
                );

                socket.emit(
                  'completeRide',
                  {
                    rideId:
                      ride.rideId ||
                      ride._id,

                    driverId,
                  },
                );
              }
            }


            // ------------------------------------------
            // DISTANCE TO PICKUP
            // ------------------------------------------

            const distance =
              getDistance(
                coords.latitude,
                coords.longitude,
                pickupCoords.latitude,
                pickupCoords.longitude,
              );

            setDistanceToPickup(
              distance,
            );


            // ------------------------------------------
            // REACHED PICKUP
            // ------------------------------------------

            if (
              distance <= 100 &&
              !reachedPickup
            ) {

              setReachedPickup(
                true,
              );
            }


            // ------------------------------------------
            // SEND LOCATION
            // ------------------------------------------

            socket.emit(
              'driverLocation',
              {
                userId: driverId,
                lat:
                  coords.latitude,
                lng:
                  coords.longitude,
              },
            );
          },

          error => {

            console.log(
              'LOCATION ERROR:',
              error,
            );
          },

          {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 5000,
          },
        );

      }, 3000);
    }

    startTracking();

    return () => {

      if (interval) {
        clearInterval(interval);
      }
    };

  }, [
    rideStatus,
    rideCompleted,
    driverId,
    dropCoords.latitude,
    dropCoords.longitude,
    pickupCoords.latitude,
    pickupCoords.longitude,
    reachedPickup,
    ride._id,
    ride.rideId,
  ]);

  // ============================================================
  // CHAT MESSAGE LISTENER
  // ============================================================

  useEffect(() => {

    const handleNewMessage =
      message => {

        console.log(
          '🔥 NEW MESSAGE:',
          message,
        );

        setUnreadMessages(
          prev => prev + 1,
        );

        playNotificationSound();
      };

    socket.on(
      'newMessage',
      handleNewMessage,
    );

    return () => {

      socket.off(
        'newMessage',
        handleNewMessage,
      );
    };

  }, []);


  // ============================================================
  // RIDE SOCKET EVENTS
  // ============================================================

  useEffect(() => {

    socket.on(
      'rideCancelled',
      data => {

        Alert.alert(
          'Ride Cancelled',
          data.message ||
            'Ride cancelled successfully.',
          [
            {
              text: 'OK',
              onPress: () =>
                navigation.goBack(),
            },
          ],
        );
      },
    );


    socket.on(
      'rideStarted',
      data => {

        console.log(
          'RIDE STARTED:',
          data,
        );

        setRideStatus(
          'started',
        );

        setOtpVerified(
          true,
        );

        Alert.alert(
          'Ride Started',
          'The ride has started successfully.',
        );
      },
    );


    socket.on(
      'rideCompleted',
      async () => {

        setRideStatus(
          'completed',
        );

        setRideCompleted(
          true,
        );

        await addTodayEarning();

        Alert.alert(
          'Ride Completed',
          'Ride has been completed successfully.',
          [
            {
              text: 'OK',
              onPress: () =>
                navigation.goBack(),
            },
          ],
        );
      },
    );


    socket.on(
      'rideError',
      err => {

        console.log(
          'Ride Error:',
          err,
        );

        if (
          err.message ===
          'Ride not started'
        ) {
          return;
        }

        Alert.alert(
          'Error',
          err.message,
        );
      },
    );


    return () => {

      socket.off(
        'rideCancelled',
      );

      socket.off(
        'rideStarted',
      );

      socket.off(
        'rideCompleted',
      );

      socket.off(
        'rideError',
      );
    };

  }, [addTodayEarning, navigation]);


  // ============================================================
  // GOOGLE MAPS
  // ============================================================

  const openGoogleMaps =
    () => {

      const destination =
        rideStatus ===
        'accepted'
          ? pickupCoords
          : dropCoords;

      const url =
        `https://www.google.com/maps/dir/?api=1&destination=${destination.latitude},${destination.longitude}&travelmode=driving`;

      Linking.openURL(url);
    };


  // ============================================================
  // START RIDE
  // ============================================================

  const startRide = () => {

    if (!otp.trim()) {

      Alert.alert(
        'Enter OTP',
        'Please enter the passenger OTP.',
      );

      return;
    }

    socket.emit(
      'startRide',
      {
        rideId:
          ride.rideId ||
          ride._id,

        otp,
      },
    );
  };


  // ============================================================
  // COMPLETE RIDE
  // ============================================================

  const completeRide = () => {

    socket.emit(
      'completeRide',
      {
        rideId:
          ride.rideId ||
          ride._id,

        driverId,
      },
    );
  };


  // ============================================================
  // CANCEL RIDE
  // ============================================================

  const cancelRide = () => {

    setShowCancelModal(
      true,
    );
  };


  const submitCancelRide =
    () => {

      const finalReason =
        selectedReason ===
        'Other'
          ? cancelReason
          : selectedReason;

      if (
        !finalReason.trim()
      ) {

        Alert.alert(
          'Select Reason',
          'Please select a cancellation reason.',
        );

        return;
      }

      socket.emit(
        'cancelRideByDriver',
        {
          rideId:
            ride.rideId ||
            ride._id,

          driverId,

          cancellationReason:
            finalReason,
        },
      );

      setShowCancelModal(
        false,
      );

      setSelectedReason(
        '',
      );

      setCancelReason(
        '',
      );
    };


  // ============================================================
  // OPEN CHAT
  // ============================================================

  const openChat = () => {

    setUnreadMessages(
      0,
    );

    if (!roomId) {

      console.log(
        '❌ Room ID not available',
      );

      return;
    }

    navigation.navigate(
      'InboxStack',
      {
        screen:
          'ChatScreen',

        params: {
          roomId,

          ride,

          driverId,
        },
      },
    );
  };


  // ============================================================
  // STATUS TEXT
  // ============================================================

  const getStatusTitle =
    () => {

      if (
        rideStatus ===
        'accepted'
      ) {
        return 'Heading to Pickup';
      }

      if (
        rideStatus ===
        'started'
      ) {
        return 'Ride in Progress';
      }

      return 'Ride Completed';
    };


  // ============================================================
  // UI
  // ============================================================

  return (

    <View
      style={[
        styles.container,
        {
          backgroundColor:
            theme.background,
        },
      ]}
    >

      {/* ======================================================
          MAP
      ====================================================== */}

      {driverLocation && (

        <MapView
          style={styles.map}
          showsUserLocation
          region={{
            latitude:
              driverLocation.latitude,

            longitude:
              driverLocation.longitude,

            latitudeDelta:
              0.01,

            longitudeDelta:
              0.01,
          }}
        >

          {/* DRIVER */}

          <Marker
            coordinate={
              driverLocation
            }
            title="Driver"
          />

          {/* PICKUP */}

          <Marker
            coordinate={
              pickupCoords
            }
            pinColor="#F97316"
            title="Pickup"
          />

          {/* DROP */}

          <Marker
            coordinate={
              dropCoords
            }
            pinColor="#EF4444"
            title="Drop"
          />


          {/* ROUTE */}

          <Polyline
            coordinates={[
              driverLocation,

              rideStatus ===
              'accepted'
                ? pickupCoords
                : dropCoords,
            ]}
            strokeWidth={5}
            strokeColor={
              theme.primary
            }
          />

        </MapView>
      )}


      {/* ======================================================
          TOP STATUS
      ====================================================== */}

      <View
        style={[
          styles.statusPill,
          {
            backgroundColor:
              theme.card,
          },
        ]}
      >

        <View
          style={[
            styles.statusDot,
            {
              backgroundColor:
                theme.primary,
            },
          ]}
        />

        <Text
          style={[
            styles.statusText,
            {
              color:
                theme.text,
            },
          ]}
        >
          {getStatusTitle()}
        </Text>

      </View>


      {/* ======================================================
          BOTTOM CARD
      ====================================================== */}

      <View
        style={[
          styles.bottomCard,
          {
            backgroundColor:
              theme.card,
          },
        ]}
      >

        <ScrollView
          showsVerticalScrollIndicator={
            false
          }
          contentContainerStyle={
            styles.cardContent
          }
        >

          {/* HANDLE */}

          <View
            style={[
              styles.handle,
              {
                backgroundColor:
                  theme.subText,
              },
            ]}
          />


          {/* STATUS */}

          <View
            style={
              styles.headingRow
            }
          >

            <View
              style={[
                styles.statusIcon,
                {
                  backgroundColor:
                    `${theme.primary}18`,
                },
              ]}
            >

              <Ionicons
                name={
                  rideStatus ===
                  'started'
                    ? 'car-sport'
                    : rideStatus ===
                      'completed'
                    ? 'checkmark-circle'
                    : 'navigate'
                }
                size={25}
                color={
                  theme.primary
                }
              />

            </View>

            <View
              style={
                styles.headingTextBox
              }
            >

              <Text
                style={[
                  styles.heading,
                  {
                    color:
                      theme.text,
                  },
                ]}
              >
                {getStatusTitle()}
              </Text>

              <Text
                style={[
                  styles.subHeading,
                  {
                    color:
                      theme.subText,
                  },
                ]}
              >
                {rideStatus ===
                'accepted'
                  ? 'Navigate to passenger pickup point'
                  : rideStatus ===
                    'started'
                  ? 'Passenger is on board'
                  : 'This ride has been completed'}
              </Text>

            </View>

          </View>


          {/* ROUTE */}

          <View
            style={[
              styles.routeCard,
              {
                backgroundColor:
                  theme.background,
              },
            ]}
          >

            {/* PICKUP */}

            <View
              style={
                styles.locationRow
              }
            >

              <View
                style={[
                  styles.locationIcon,
                  {
                    backgroundColor:
                      `${theme.primary}20`,
                  },
                ]}
              >

                <Ionicons
                  name="radio-button-on"
                  size={15}
                  color={
                    theme.primary
                  }
                />

              </View>

              <View
                style={
                  styles.locationContent
                }
              >

                <Text
                  style={[
                    styles.locationLabel,
                    {
                      color:
                        theme.subText,
                    },
                  ]}
                >
                  PICKUP
                </Text>

                <Text
                  style={[
                    styles.locationText,
                    {
                      color:
                        theme.text,
                    },
                  ]}
                >
                  {ride.pickup.address ??
                    `${ride.pickup.lat}, ${ride.pickup.lng}`}
                </Text>

              </View>

            </View>


            {/* CONNECTOR */}

            <View
              style={[
                styles.routeLine,
                {
                  backgroundColor:
                    theme.subText,
                },
              ]}
            />


            {/* DROP */}

            <View
              style={
                styles.locationRow
              }
            >

              <View
                style={[
                  styles.locationIcon,
                  styles.dropIcon,
                ]}
              >

                <Ionicons
                  name="location"
                  size={16}
                  color="#EF4444"
                />

              </View>

              <View
                style={
                  styles.locationContent
                }
              >

                <Text
                  style={[
                    styles.locationLabel,
                    {
                      color:
                        theme.subText,
                    },
                  ]}
                >
                  DROP-OFF
                </Text>

                <Text
                  style={[
                    styles.locationText,
                    {
                      color:
                        theme.text,
                    },
                  ]}
                >
                  {ride.dropoff.address ??
                    `${ride.dropoff.lat}, ${ride.dropoff.lng}`}
                </Text>

              </View>

            </View>

          </View>


          {/* FARE + DISTANCE */}

          <View
            style={
              styles.infoRow
            }
          >

            <View
              style={[
                styles.infoBox,
                {
                  backgroundColor:
                    theme.background,
                },
              ]}
            >

              <Text
                style={[
                  styles.infoLabel,
                  {
                    color:
                      theme.subText,
                  },
                ]}
              >
                FARE
              </Text>

              <Text
                style={[
                  styles.fare,
                  {
                    color:
                      theme.primary,
                  },
                ]}
              >
                ₹{ride.fare.amount}
              </Text>

            </View>


            {rideStatus ===
              'accepted' && (

              <View
                style={[
                  styles.infoBox,
                  {
                    backgroundColor:
                      theme.background,
                  },
                ]}
              >

                <Text
                  style={[
                    styles.infoLabel,
                    {
                      color:
                        theme.subText,
                    },
                  ]}
                >
                  DISTANCE
                </Text>

                <Text
                  style={[
                    styles.distance,
                    {
                      color:
                        theme.text,
                    },
                  ]}
                >
                  {Math.floor(
                    distanceToPickup,
                  )}{' '}
                  m
                </Text>

              </View>

            )}

          </View>


          {/* NAVIGATE */}

          {rideStatus !==
            'completed' && (

            <TouchableOpacity
              style={[
                styles.primaryButton,
                {
                  backgroundColor:
                    theme.primary,
                },
              ]}
              onPress={
                openGoogleMaps
              }
              activeOpacity={0.85}
            >

              <Ionicons
                name="navigate"
                size={20}
                color="#fff"
              />

              <Text
                style={
                  styles.primaryButtonText
                }
              >
                Navigate
              </Text>

            </TouchableOpacity>

          )}


          {/* ACTIONS */}

          {rideStatus !==
            'completed' && (

            <View
              style={
                styles.actionRow
              }
            >

              {/* CANCEL */}

              <TouchableOpacity
                style={[
                  styles.secondaryButton,
                  {
                    backgroundColor:
                      '#FEF2F2',
                  },
                ]}
                onPress={
                  cancelRide
                }
                activeOpacity={
                  0.85
                }
              >

                <Ionicons
                  name="close-circle-outline"
                  size={20}
                  color="#EF4444"
                />

                <Text
                  style={[
                    styles.secondaryButtonText,
                    {
                      color:
                        '#EF4444',
                    },
                  ]}
                >
                  Cancel
                </Text>

              </TouchableOpacity>


              {/* CHAT */}

              <TouchableOpacity
                style={[
                  styles.secondaryButton,
                  {
                    backgroundColor:
                      `${theme.primary}15`,
                  },
                ]}
                onPress={
                  openChat
                }
                activeOpacity={
                  0.85
                }
              >

                <Ionicons
                  name="chatbubble-outline"
                  size={20}
                  color={
                    theme.primary
                  }
                />

                <Text
                  style={[
                    styles.secondaryButtonText,
                    {
                      color:
                        theme.primary,
                    },
                  ]}
                >
                  Chat
                </Text>


                {/* UNREAD BADGE */}

                {unreadMessages >
                  0 && (

                  <View
                    style={
                      styles.chatBadge
                    }
                  >

                    <Text
                      style={
                        styles.chatBadgeText
                      }
                    >
                      {unreadMessages >
                      99
                        ? '99+'
                        : unreadMessages}
                    </Text>

                  </View>

                )}

              </TouchableOpacity>

            </View>

          )}


          {/* OTP SECTION */}

          {rideStatus ===
            'accepted' &&
            reachedPickup &&
            !otpVerified && (

            <View
              style={[
                styles.otpCard,
                {
                  backgroundColor:
                    `${theme.primary}10`,
                  borderColor:
                    `${theme.primary}35`,
                },
              ]}
            >

              <View
                style={
                  styles.otpHeader
                }
              >

                <View
                  style={[
                    styles.otpIcon,
                    {
                      backgroundColor:
                        theme.primary,
                    },
                  ]}
                >

                  <Ionicons
                    name="key-outline"
                    size={20}
                    color="#fff"
                  />

                </View>

                <View
                  style={
                    styles.otpTitleBox
                  }
                >

                  <Text
                    style={[
                      styles.otpTitle,
                      {
                        color:
                          theme.text,
                      },
                    ]}
                  >
                    Passenger Verification
                  </Text>

                  <Text
                    style={[
                      styles.otpSubtitle,
                      {
                        color:
                          theme.subText,
                      },
                    ]}
                  >
                    Ask the passenger for their 6-digit OTP
                  </Text>

                </View>

              </View>


              <View
                style={[
                  styles.reachedBadge,
                  {
                    backgroundColor:
                      `${theme.primary}18`,
                  },
                ]}
              >

                <Ionicons
                  name="checkmark-circle"
                  size={17}
                  color={
                    theme.primary
                  }
                />

                <Text
                  style={[
                    styles.reachedText,
                    {
                      color:
                        theme.primary,
                    },
                  ]}
                >
                  You have reached the pickup point
                </Text>

              </View>


              <Text
                style={[
                  styles.distanceSmall,
                  {
                    color:
                      theme.subText,
                  },
                ]}
              >
                {Math.floor(
                  distanceToPickup,
                )}{' '}
                meters from pickup
              </Text>


              <TextInput
                placeholder="Enter 6-digit OTP"
                placeholderTextColor={
                  theme.subText
                }
                value={otp}
                onChangeText={
                  setOtp
                }
                keyboardType="numeric"
                maxLength={6}
                style={[
                  styles.otpInput,
                  {
                    color:
                      theme.text,
                    backgroundColor:
                      theme.card,
                    borderColor:
                      `${theme.primary}55`,
                  },
                ]}
              />


              <TouchableOpacity
                style={[
                  styles.primaryButton,
                  {
                    backgroundColor:
                      theme.primary,
                  },
                ]}
                onPress={
                  startRide
                }
                activeOpacity={0.85}
              >

                <Ionicons
                  name="play"
                  size={20}
                  color="#fff"
                />

                <Text
                  style={
                    styles.primaryButtonText
                  }
                >
                  Start Ride
                </Text>

              </TouchableOpacity>

            </View>

          )}

        </ScrollView>

      </View>


      {/* ======================================================
          CANCEL MODAL
      ====================================================== */}

      <Modal
        visible={
          showCancelModal
        }
        transparent
        animationType="slide"
        onRequestClose={() =>
          setShowCancelModal(
            false,
          )
        }
      >

        <View
          style={
            styles.modalOverlay
          }
        >

          <View
            style={[
              styles.cancelSheet,
              {
                backgroundColor:
                  theme.card,
              },
            ]}
          >

            {/* HANDLE */}

            <View
              style={[
                styles.modalHandle,
                {
                  backgroundColor:
                    theme.subText,
                },
              ]}
            />


            {/* HEADER */}

            <View
              style={
                styles.modalHeader
              }
            >

              <View>

                <Text
                  style={[
                    styles.modalTitle,
                    {
                      color:
                        theme.text,
                    },
                  ]}
                >
                  Cancel Ride
                </Text>

                <Text
                  style={[
                    styles.modalSubtitle,
                    {
                      color:
                        theme.subText,
                    },
                  ]}
                >
                  Tell us why you want to cancel
                </Text>

              </View>

              <TouchableOpacity
                style={[
                  styles.modalClose,
                  {
                    backgroundColor:
                      theme.background,
                  },
                ]}
                onPress={() => {
                  setShowCancelModal(
                    false,
                  );

                  setSelectedReason(
                    '',
                  );

                  setCancelReason(
                    '',
                  );
                }}
              >

                <Ionicons
                  name="close"
                  size={22}
                  color={
                    theme.text
                  }
                />

              </TouchableOpacity>

            </View>


            {/* REASONS */}

            {[
              'Passenger not available',
              'Vehicle issue',
              'Traffic problem',
              'Other',
            ].map(reason => (

              <TouchableOpacity
                key={reason}
                onPress={() =>
                  setSelectedReason(
                    reason,
                  )
                }
                style={[
                  styles.reasonButton,
                  {
                    backgroundColor:
                      theme.background,
                    borderColor:
                      selectedReason ===
                      reason
                        ? theme.primary
                        : 'transparent',
                  },
                ]}
              >

                <Text
                  style={[
                    styles.reasonText,
                    {
                      color:
                        theme.text,
                    },
                  ]}
                >
                  {reason}
                </Text>

                <Ionicons
                  name={
                    selectedReason ===
                    reason
                      ? 'radio-button-on'
                      : 'radio-button-off'
                  }
                  size={21}
                  color={
                    selectedReason ===
                    reason
                      ? theme.primary
                      : theme.subText
                  }
                />

              </TouchableOpacity>

            ))}


            {/* OTHER REASON */}

            {selectedReason ===
              'Other' && (

              <TextInput
                placeholder="Write your reason..."
                placeholderTextColor={
                  theme.subText
                }
                value={
                  cancelReason
                }
                onChangeText={
                  setCancelReason
                }
                multiline
                style={[
                  styles.cancelInput,
                  {
                    color:
                      theme.text,
                    backgroundColor:
                      theme.background,
                    borderColor:
                      `${theme.primary}55`,
                  },
                ]}
              />

            )}


            {/* CONFIRM */}

            <TouchableOpacity
              style={[
                styles.cancelConfirmButton,
                {
                  backgroundColor:
                    '#EF4444',
                },
              ]}
              onPress={
                submitCancelRide
              }
              activeOpacity={0.85}
            >

              <Ionicons
                name="close-circle-outline"
                size={20}
                color="#fff"
              />

              <Text
                style={
                  styles.cancelConfirmText
                }
              >
                Confirm Cancellation
              </Text>

            </TouchableOpacity>


            {/* CLOSE */}

            <TouchableOpacity
              style={
                styles.keepRideButton
              }
              onPress={() => {
                setShowCancelModal(
                  false,
                );

                setSelectedReason(
                  '',
                );

                setCancelReason(
                  '',
                );
              }}
            >

              <Text
                style={[
                  styles.keepRideText,
                  {
                    color:
                      theme.primary,
                  },
                ]}
              >
                Keep My Ride
              </Text>

            </TouchableOpacity>

          </View>

        </View>

      </Modal>

    </View>
  );
}


// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({

  container: {
    flex: 1,
  },

  map: {
    flex: 1,
  },


  // ==========================================================
  // TOP STATUS
  // ==========================================================

  statusPill: {
    position: 'absolute',
    top: 50,
    alignSelf: 'center',

    flexDirection: 'row',
    alignItems: 'center',

    paddingHorizontal: 16,
    paddingVertical: 10,

    borderRadius: 30,

    elevation: 7,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },

  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,

    marginRight: 8,
  },

  statusText: {
    fontSize: 14,
    fontWeight: '700',
  },


  // ==========================================================
  // BOTTOM CARD
  // ==========================================================

  bottomCard: {
    position: 'absolute',

    bottom: 0,
    left: 0,
    right: 0,

    maxHeight: '68%',

    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,

    elevation: 20,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -5,
    },
    shadowOpacity: 0.15,
    shadowRadius: 15,
  },

  cardContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
  },

  handle: {
    width: 45,
    height: 5,
    borderRadius: 5,

    alignSelf: 'center',

    marginBottom: 20,

    opacity: 0.35,
  },


  // ==========================================================
  // HEADING
  // ==========================================================

  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',

    marginBottom: 18,
  },

  statusIcon: {
    width: 52,
    height: 52,

    borderRadius: 17,

    justifyContent: 'center',
    alignItems: 'center',
  },

  headingTextBox: {
    flex: 1,
    marginLeft: 13,
  },

  heading: {
    fontSize: 21,
    fontWeight: '800',
  },

  subHeading: {
    fontSize: 12,
    marginTop: 3,
  },


  // ==========================================================
  // ROUTE
  // ==========================================================

  routeCard: {
    padding: 15,

    borderRadius: 18,

    marginBottom: 14,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  locationIcon: {
    width: 35,
    height: 35,

    borderRadius: 12,

    justifyContent: 'center',
    alignItems: 'center',
  },

  dropIcon: {
    backgroundColor: '#EF444418',
  },

  locationContent: {
    flex: 1,
    marginLeft: 12,
  },

  locationLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },

  locationText: {
    fontSize: 13,
    fontWeight: '600',

    marginTop: 3,

    lineHeight: 18,
  },

  routeLine: {
    width: 1,
    height: 17,

    marginLeft: 17,

    opacity: 0.35,
  },


  // ==========================================================
  // INFO
  // ==========================================================

  infoRow: {
    flexDirection: 'row',

    gap: 10,

    marginBottom: 4,
  },

  infoBox: {
    flex: 1,

    padding: 13,

    borderRadius: 16,
  },

  infoLabel: {
    fontSize: 10,

    fontWeight: '800',

    letterSpacing: 0.8,
  },

  fare: {
    fontSize: 23,

    fontWeight: '800',

    marginTop: 4,
  },

  distance: {
    fontSize: 19,

    fontWeight: '800',

    marginTop: 5,
  },


  // ==========================================================
  // PRIMARY BUTTON
  // ==========================================================

  primaryButton: {
    height: 53,

    borderRadius: 16,

    flexDirection: 'row',

    alignItems: 'center',
    justifyContent: 'center',

    marginTop: 13,

    elevation: 4,

    shadowColor: '#F97316',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 7,
  },

  primaryButtonText: {
    color: '#fff',

    fontSize: 16,

    fontWeight: '800',

    marginLeft: 8,
  },


  // ==========================================================
  // ACTION BUTTONS
  // ==========================================================

  actionRow: {
    flexDirection: 'row',

    gap: 10,

    marginTop: 10,
  },

  secondaryButton: {
    flex: 1,

    height: 50,

    borderRadius: 15,

    flexDirection: 'row',

    justifyContent: 'center',
    alignItems: 'center',

    position: 'relative',
  },

  secondaryButtonText: {
    fontSize: 14,

    fontWeight: '700',

    marginLeft: 7,
  },


  // ==========================================================
  // CHAT BADGE
  // ==========================================================

  chatBadge: {
    position: 'absolute',

    top: -6,
    right: -4,

    minWidth: 21,
    height: 21,

    borderRadius: 11,

    backgroundColor: '#EF4444',

    justifyContent: 'center',
    alignItems: 'center',

    paddingHorizontal: 4,

    borderWidth: 2,
    borderColor: '#fff',
  },

  chatBadgeText: {
    color: '#fff',

    fontSize: 10,

    fontWeight: '800',
  },


  // ==========================================================
  // OTP CARD
  // ==========================================================

  otpCard: {
    marginTop: 18,

    padding: 16,

    borderRadius: 20,

    borderWidth: 1,
  },

  otpHeader: {
    flexDirection: 'row',

    alignItems: 'center',
  },

  otpIcon: {
    width: 42,
    height: 42,

    borderRadius: 13,

    justifyContent: 'center',
    alignItems: 'center',
  },

  otpTitleBox: {
    flex: 1,

    marginLeft: 11,
  },

  otpTitle: {
    fontSize: 15,

    fontWeight: '800',
  },

  otpSubtitle: {
    fontSize: 11,

    marginTop: 3,

    lineHeight: 16,
  },

  reachedBadge: {
    flexDirection: 'row',

    alignItems: 'center',

    padding: 10,

    borderRadius: 12,

    marginTop: 14,
  },

  reachedText: {
    fontSize: 11,

    fontWeight: '700',

    marginLeft: 6,

    flex: 1,
  },

  distanceSmall: {
    fontSize: 11,

    marginTop: 8,

    marginLeft: 2,
  },

  otpInput: {
    height: 53,

    borderWidth: 1.2,

    borderRadius: 15,

    paddingHorizontal: 16,

    marginTop: 12,

    fontSize: 18,

    fontWeight: '700',

    letterSpacing: 3,
  },


  // ==========================================================
  // CANCEL MODAL
  // ==========================================================

  modalOverlay: {
    flex: 1,

    justifyContent: 'flex-end',

    backgroundColor:
      'rgba(0,0,0,0.55)',
  },

  cancelSheet: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,

    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 25,
  },

  modalHandle: {
    width: 45,
    height: 5,

    borderRadius: 5,

    alignSelf: 'center',

    marginBottom: 20,

    opacity: 0.3,
  },

  modalHeader: {
    flexDirection: 'row',

    justifyContent:
      'space-between',

    alignItems: 'center',

    marginBottom: 18,
  },

  modalTitle: {
    fontSize: 22,

    fontWeight: '800',
  },

  modalSubtitle: {
    fontSize: 12,

    marginTop: 3,
  },

  modalClose: {
    width: 40,
    height: 40,

    borderRadius: 13,

    justifyContent: 'center',
    alignItems: 'center',
  },

  reasonButton: {
    flexDirection: 'row',

    alignItems: 'center',

    justifyContent:
      'space-between',

    paddingHorizontal: 15,
    paddingVertical: 14,

    borderRadius: 14,

    marginBottom: 9,

    borderWidth: 1.5,
  },

  reasonText: {
    fontSize: 14,

    fontWeight: '600',
  },

  cancelInput: {
    minHeight: 80,

    borderWidth: 1,

    borderRadius: 14,

    padding: 13,

    textAlignVertical:
      'top',

    fontSize: 14,

    marginBottom: 5,
  },

  cancelConfirmButton: {
    height: 52,

    borderRadius: 16,

    flexDirection: 'row',

    justifyContent: 'center',
    alignItems: 'center',

    marginTop: 10,
  },

  cancelConfirmText: {
    color: '#fff',

    fontSize: 15,

    fontWeight: '800',

    marginLeft: 8,
  },

  keepRideButton: {
    alignItems: 'center',

    paddingVertical: 14,
  },

  keepRideText: {
    fontSize: 14,

    fontWeight: '800',
  },

});