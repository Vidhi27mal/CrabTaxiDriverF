import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

import { getDriverRatingsAPI } from "../api/ratingApi";

const MyRating = () => {

  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRatings();
  }, []);

  const fetchRatings = async () => {
    try {
      const data = await getDriverRatingsAPI();
  
      console.log("RATINGS API RESPONSE:", JSON.stringify(data, null, 2));
  
      setRatings(data);
    } catch (err) {
      console.log("RATING ERROR:", err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <ActivityIndicator
        size="large"
        style={{ marginTop: 40 }}
      />
    );
  }

  return (
    <View style={styles.container}>

      <Text style={styles.heading}>
        My Ratings
      </Text>

      <FlatList
        data={ratings}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={styles.card}>

            <Text style={styles.name}>
              {item.passengerId?.fullname}
            </Text>

            <Text style={styles.rating}>
              ⭐ {item.rating}/5
            </Text>

            <Text style={styles.review}>
              {item.review}
            </Text>

          </View>
        )}
      />

    </View>
  );
};

export default MyRating;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 15,
  },

  heading: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },

  card: {
    backgroundColor: "#F5F5F5",
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
  },

  name: {
    fontSize: 17,
    fontWeight: "bold",
  },

  rating: {
    color: "#FF9800",
    marginTop: 5,
  },

  review: {
    marginTop: 8,
  },
});