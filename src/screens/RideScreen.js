import React, { useEffect, useState } from 'react';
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
} from 'react-native';
import { Modal } from "react-native";

import MapView, { Marker, Polyline } from 'react-native-maps';

import Geolocation from '@react-native-community/geolocation';
import { createRoom } from '../api/chatApi';

import socket from '../socket/socket';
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

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

export default function RideScreen({ route, navigation }) {
  const { ride, driverId } = route.params;

  const [driverLocation, setDriverLocation] = useState(null);

  const [rideStatus, setRideStatus] = useState(ride.status || 'accepted');

  const [otp, setOtp] = useState('');

  const [otpVerified, setOtpVerified] = useState(false);
  const [reachedPickup, setReachedPickup] = useState(false);

  const [distanceToPickup, setDistanceToPickup] = useState(0);

  const [rideCompleted, setRideCompleted] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedReason, setSelectedReason] = useState("");
  const pickupCoords = {
    latitude: ride.pickup.lat,
    longitude: ride.pickup.lng,
  };

  const dropCoords = {
    latitude: ride.dropoff.lat,
    longitude: ride.dropoff.lng,
  };

  async function requestPermission() {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );

      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }

    return true;
  }

  useEffect(() => {
    let interval;

    async function startTracking() {
      const ok = await requestPermission();

      if (!ok) return;

      interval = setInterval(() => {
        Geolocation.getCurrentPosition(
          position => {
            const coords = {
              latitude: position.coords.latitude,

              longitude: position.coords.longitude,
            };

            setDriverLocation(coords);
            if (rideStatus === 'started' && !rideCompleted) {
              const distanceToDrop = getDistance(
                coords.latitude,
                coords.longitude,
                dropCoords.latitude,
                dropCoords.longitude,
              );

              if (distanceToDrop <= 150) {
                setRideCompleted(true);

                socket.emit('completeRide', {
                  rideId: ride.rideId || ride._id,
                  driverId,
                });
              }
            }

            const distance = getDistance(
              coords.latitude,
              coords.longitude,
              pickupCoords.latitude,
              pickupCoords.longitude,
            );

            setDistanceToPickup(distance);

            if (distance <= 100 && !reachedPickup) {
              setReachedPickup(true);
            }

            socket.emit('driverLocation', {
              userId: driverId,
              lat: coords.latitude,
              lng: coords.longitude,
            });
          },

          error => {
            console.log(error);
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
  }, [rideStatus, rideCompleted]);

  /*useEffect(() => {
    socket.on('rideStarted', data => {
      console.log(data);

      setRideStatus('started');

      setOtpVerified(true);

      Alert.alert('Ride Started');
    });

    socket.on('rideCompleted', () => {
      setRideStatus('completed');
      setRideCompleted(true);

      Alert.alert('Ride Completed', 'Ride has been completed successfully.', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    });
    socket.on('rideError', err => {
      console.log('Ride Error:', err);

      if (err.message === 'Ride not started') {
        return;
      }

      Alert.alert(err.message);
    });
    socket.onAny((event, data) => {
      console.log('SOCKET EVENT:', event, data);
    });

    return () => {
      socket.off('rideStarted');

      socket.off('rideCompleted');

      socket.off('rideError');
      socket.on("rideCancelled", data => {
        console.log("Ride Cancelled:", data);

        Alert.alert(
          "Ride Cancelled",
          "Ride cancelled successfully.",
          [
            {
              text: "OK",
              onPress: () => navigation.goBack(),
            },
          ]
        );
      });
    };
  }, []);*/
  useEffect(() => {

    socket.on("rideCancelled", data => {
      console.log("Ride Cancelled:", data);

      Alert.alert(
        "Ride Cancelled",
        data.message || "Ride cancelled successfully.",
        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    });

    socket.on("rideStarted", data => {
      console.log(data);
      setRideStatus("started");
      setOtpVerified(true);
      Alert.alert("Ride Started");
    });

    socket.on("rideCompleted", () => {
      setRideStatus("completed");
      setRideCompleted(true);

      Alert.alert(
        "Ride Completed",
        "Ride has been completed successfully.",
        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]
      );
    });

    socket.on("rideError", err => {
      console.log("Ride Error:", err);

      if (err.message === "Ride not started") return;

      Alert.alert("Error", err.message);
    });

    return () => {
      socket.off("rideCancelled");
      socket.off("rideStarted");
      socket.off("rideCompleted");
      socket.off("rideError");
    };

  }, []);
  const openGoogleMaps = () => {
    const destination = rideStatus === 'accepted' ? pickupCoords : dropCoords;

    const url = `https://www.google.com/maps/dir/?api=1&destination=${destination.latitude},${destination.longitude}&travelmode=driving`;

    Linking.openURL(url);
  };

  const startRide = () => {
    if (!otp.trim()) {
      Alert.alert('Enter OTP');

      return;
    }

    socket.emit('startRide', {
      rideId: ride.rideId || ride._id,

      otp,
    });
  };

  const completeRide = () => {
    socket.emit('completeRide', {
      rideId: ride.rideId || ride._id,

      driverId,
    });
  };
  //cancelRide
  const cancelRide = () => {
    setShowCancelModal(true);
  };
  const submitCancelRide = () => {
    const finalReason =
      selectedReason === "Other"
        ? cancelReason
        : selectedReason;

    if (!finalReason.trim()) {
      Alert.alert("Please select a reason");
      return;
    }

    socket.emit("cancelRideByDriver", {
      rideId: ride.rideId || ride._id,
      driverId,
      cancellationReason: finalReason,
    });

    // Clear everything
    setShowCancelModal(false);
    setSelectedReason("");
    setCancelReason("");
  };
  // Chat
  const openChat = async () => {
    try {
      const res = await createRoom({
        roomType: "RIDE",
        rideId: ride.rideId || ride._id,
        participants: [
          {
            role: "DRIVER",
            userId: driverId,
          },
          {
            role: "USER",
            userId: ride.passengerId,
          },
        ],
      });

      console.log("ROOM =", res.data);

      navigation.navigate("InboxStack", {
        screen: "ChatScreen",
        params: {
          roomId: res.data.data._id,
          ride,
          driverId,
        },
      });
    } catch (err) {
      console.log("STATUS:", err.response?.status);
      console.log("DATA:", err.response?.data);
      console.log("MESSAGE:", err.message);
    }
  };

  return (
    <View style={styles.container}>
      {driverLocation && (
        <MapView
          style={styles.map}
          showsUserLocation
          region={{
            latitude: driverLocation.latitude,

            longitude: driverLocation.longitude,

            latitudeDelta: 0.01,

            longitudeDelta: 0.01,
          }}
        >
          <Marker coordinate={driverLocation} title="Driver" />

          <Marker coordinate={pickupCoords} pinColor="green" title="Pickup" />

          <Marker coordinate={dropCoords} pinColor="red" title="Drop" />

          <Polyline
            coordinates={[
              driverLocation,

              rideStatus === 'accepted' ? pickupCoords : dropCoords,
            ]}
            strokeWidth={5}
          />
        </MapView>
      )}

      <View style={styles.bottomCard}>
        <Text style={styles.heading}>
          {rideStatus === 'accepted'
            ? 'Heading to Pickup'
            : rideStatus === 'started'
              ? 'Ride Started'
              : 'Ride Completed'}
        </Text>

        <Text style={styles.label}>Pickup</Text>

        <Text>
          {ride.pickup.address ?? `${ride.pickup.lat}, ${ride.pickup.lng}`}
        </Text>

        <Text style={styles.label}>Drop</Text>

        <Text>
          {ride.dropoff.address ?? `${ride.dropoff.lat}, ${ride.dropoff.lng}`}
        </Text>

        <Text style={styles.fare}>₹{ride.fare.amount}</Text>
        {rideStatus === 'accepted' && (
          <Text
            style={{
              marginTop: 10,
              fontWeight: 'bold',
              fontSize: 15,
            }}
          >
            Distance to Pickup: {Math.floor(distanceToPickup)} m
          </Text>
        )}


        {rideStatus !== 'completed' && (
          <TouchableOpacity style={styles.greenButton} onPress={openGoogleMaps}>
            <Text style={styles.buttonText}>Navigate</Text>
          </TouchableOpacity>

        )}
        {rideStatus !== "completed" && (
          <View style={styles.actionRow}>

            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: "#ef4444" }]}
              onPress={cancelRide}
            >
              <Text style={styles.buttonText}>Cancel Ride</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: "#2563eb" }]}
              onPress={openChat}
            >
              <Text style={styles.buttonText}>Chat</Text>
            </TouchableOpacity>

          </View>
        )}
        {rideStatus === 'accepted' && reachedPickup && !otpVerified && (
          <>
            <Text
              style={{
                marginTop: 15,
                fontSize: 16,
                fontWeight: 'bold',
                color: 'green',
              }}
            >
              You have reached the pickup point.
            </Text>

            <Text
              style={{
                marginTop: 8,
                fontSize: 14,
              }}
            >
              Distance:
              {Math.floor(distanceToPickup)} meters
            </Text>

            <TextInput
              placeholder="Enter OTP"
              value={otp}
              onChangeText={setOtp}
              keyboardType="numeric"
              style={styles.input}
            />

            <TouchableOpacity style={styles.greenButton} onPress={startRide}>
              <Text style={styles.buttonText}>Start Ride</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
      <Modal
        visible={showCancelModal}
        transparent
        animationType="slide"
      >
        <View style={{
          flex: 1,
          justifyContent: "flex-end",
          backgroundColor: "rgba(0,0,0,0.4)"
        }}>

          <View style={{
            backgroundColor: "#fff",
            borderTopLeftRadius: 25,
            borderTopRightRadius: 25,
            padding: 20
          }}>

            <Text
              style={{
                fontSize: 20,
                fontWeight: "bold",
                marginBottom: 15
              }}
            >
              Cancel Ride
            </Text>

            {[
              "Passenger not available",
              "Vehicle issue",
              "Traffic problem",
              "Other"
            ].map(reason => (

              <TouchableOpacity
                key={reason}
                onPress={() => setSelectedReason(reason)}
                style={{
                  padding: 15,
                  backgroundColor:
                    selectedReason === reason
                      ? "#00A859"
                      : "#f2f2f2",
                  borderRadius: 10,
                  marginBottom: 10
                }}
              >
                <Text
                  style={{
                    color:
                      selectedReason === reason
                        ? "#fff"
                        : "#000"
                  }}
                >
                  {reason}
                </Text>
              </TouchableOpacity>

            ))}

            {selectedReason === "Other" && (

              <TextInput
                placeholder="Write reason..."
                value={cancelReason}
                onChangeText={setCancelReason}
                style={styles.input}
              />

            )}

            <TouchableOpacity
              style={styles.greenButton}
              onPress={submitCancelRide}
            >
              <Text style={styles.buttonText}>
                Confirm Cancellation
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                marginTop: 10,
                alignItems: "center"
              }}
              onPress={() => {
                setShowCancelModal(false);
                setSelectedReason("");
                setCancelReason("");
              }}
            >
              <Text
                style={{
                  color: "red",
                  fontWeight: "bold"
                }}
              >
                Close
              </Text>
            </TouchableOpacity>

          </View>

        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  map: {
    flex: 1,
  },

  bottomCard: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: '#fff',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
    elevation: 15,
  },

  heading: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 15,
    color: '#111',
  },

  label: {
    marginTop: 12,
    fontSize: 13,
    color: '#777',
  },

  fare: {
    marginTop: 18,
    fontWeight: 'bold',
    fontSize: 22,
    color: '#00A859',
  },

  input: {
    marginTop: 18,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 50,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },

  greenButton: {
    backgroundColor: '#00A859',
    height: 55,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    marginTop: 18,
  },

  completeButton: {
    backgroundColor: '#2563eb',
    height: 55,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    marginTop: 18,
  },

  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
  },
  
  actionButton: {
    flex: 1,
    height: 55,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
  },
  
  // optional spacing
  actionButton: {
    flex: 1,
    height: 55,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
    marginHorizontal: 5,
  },
});