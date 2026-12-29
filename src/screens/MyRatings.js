import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { SafeAreaView } from "react-native-safe-area-context";

import { getDriverRatingsAPI } from "../api/ratingApi";

const ORANGE = "#F97316";
const DARK_ORANGE = "#EA580C";
const LIGHT_ORANGE = "#FFF7ED";
const BORDER_ORANGE = "#FED7AA";
const BACKGROUND = "#F8FAFC";
const TEXT_DARK = "#1F2937";
const TEXT_SECONDARY = "#64748B";

const MyRating = () => {
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRatings = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const data = await getDriverRatingsAPI();

      console.log(
        "RATINGS API RESPONSE:",
        JSON.stringify(data, null, 2)
      );

      // Supports either an array or a common API response wrapper.
      const ratingList = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.data?.ratings)
            ? data.data.ratings
            : [];

      setRatings(ratingList);
    } catch (err) {
      console.log(
        "RATING ERROR:",
        err.response?.data || err.message
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchRatings();
  }, [fetchRatings]);

  const averageRating =
    ratings.length > 0
      ? ratings.reduce(
          (total, item) => total + (Number(item.rating) || 0),
          0
        ) / ratings.length
      : 0;

  const renderStars = (rating, size = 17) => {
    const value = Number(rating) || 0;

    return (
      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Ionicons
            key={star}
            name={value >= star ? "star" : "star-outline"}
            size={size}
            color={ORANGE}
            style={styles.starIcon}
          />
        ))}
      </View>
    );
  };

  const renderRating = ({ item }) => {
    const passengerName =
      item.passengerId?.fullname || "Passenger";

    const ratingValue = Number(item.rating) || 0;

    return (
      <View style={styles.card}>
        {/* REVIEWER DETAILS */}
        <View style={styles.cardHeader}>
          <View style={styles.avatar}>
            <Ionicons
              name="person-outline"
              size={23}
              color={ORANGE}
            />
          </View>

          <View style={styles.reviewerInfo}>
            <Text style={styles.name}>{passengerName}</Text>

            <View style={styles.ratingDetails}>
              {renderStars(ratingValue, 14)}

              <Text style={styles.ratingValue}>
                {ratingValue.toFixed(1)}
              </Text>
            </View>
          </View>

          <View style={styles.ratingBadge}>
            <Ionicons
              name="star"
              size={13}
              color={ORANGE}
            />

            <Text style={styles.badgeText}>
              {ratingValue}/5
            </Text>
          </View>
        </View>

        {/* REVIEW TEXT */}
        {item.review ? (
          <View style={styles.reviewContainer}>
            <View style={styles.quoteIcon}>
              <Ionicons
                name="chatbox-ellipses-outline"
                size={17}
                color={ORANGE}
              />
            </View>

            <Text style={styles.review}>{item.review}</Text>
          </View>
        ) : (
          <Text style={styles.noReview}>
            No written review provided.
          </Text>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        backgroundColor={BACKGROUND}
        barStyle="dark-content"
      />

      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons
              name="star-half-outline"
              size={29}
              color={ORANGE}
            />
          </View>

          <View style={styles.headerTextContainer}>
            <Text style={styles.heading}>My Ratings</Text>

            <Text style={styles.subtitle}>
              See what passengers think about your rides.
            </Text>
          </View>
        </View>

        {/* RATING SUMMARY */}
        {!loading && ratings.length > 0 && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryLeft}>
              <Text style={styles.summaryLabel}>
                Overall Rating
              </Text>

              <View style={styles.averageRow}>
                <Text style={styles.averageRating}>
                  {averageRating.toFixed(1)}
                </Text>

                <View style={styles.outOfFive}>
                  <Text style={styles.outOfText}>/ 5.0</Text>
                  {renderStars(averageRating, 13)}
                </View>
              </View>

              <Text style={styles.totalReviews}>
                Based on {ratings.length}{" "}
                {ratings.length === 1 ? "review" : "reviews"}
              </Text>
            </View>

            <View style={styles.summaryIcon}>
              <Ionicons
                name="trophy-outline"
                size={35}
                color={ORANGE}
              />
            </View>
          </View>
        )}

        {/* SECTION TITLE */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Passenger Feedback
          </Text>

          {!loading && (
            <View style={styles.countBadge}>
              <Text style={styles.countText}>
                {ratings.length}
              </Text>
            </View>
          )}
        </View>

        {/* LOADING */}
        {loading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={ORANGE} />

            <Text style={styles.stateText}>
              Loading your ratings...
            </Text>
          </View>
        ) : (
          <FlatList
            data={ratings}
            keyExtractor={(item, index) =>
              item._id || String(index)
            }
            renderItem={renderRating}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={
              ratings.length === 0
                ? styles.emptyList
                : styles.listContent
            }
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => fetchRatings(true)}
                tintColor={ORANGE}
                colors={[ORANGE]}
              />
            }
            ListEmptyComponent={
              <View style={styles.centerState}>
                <View style={styles.emptyIcon}>
                  <Ionicons
                    name="star-outline"
                    size={40}
                    color={ORANGE}
                  />
                </View>

                <Text style={styles.emptyTitle}>
                  No Ratings Yet
                </Text>

                <Text style={styles.stateText}>
                  Passenger ratings will appear here after they review
                  your rides.
                </Text>

                <TouchableOpacity
                  style={styles.refreshButton}
                  onPress={() => fetchRatings(true)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="refresh-outline"
                    size={18}
                    color="#FFFFFF"
                  />

                  <Text style={styles.refreshButtonText}>
                    Refresh Ratings
                  </Text>
                </TouchableOpacity>
              </View>
            }
            ListFooterComponent={
              ratings.length > 0 ? (
                <View style={styles.footer}>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={17}
                    color={ORANGE}
                  />

                  <Text style={styles.footerText}>
                    You're all caught up!
                  </Text>
                </View>
              ) : null
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
};

export default MyRating;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },

  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 15,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },

  headerIcon: {
    width: 57,
    height: 57,
    borderRadius: 19,
    backgroundColor: LIGHT_ORANGE,
    borderWidth: 1,
    borderColor: BORDER_ORANGE,
    justifyContent: "center",
    alignItems: "center",
  },

  headerTextContainer: {
    flex: 1,
    marginLeft: 14,
  },

  heading: {
    fontSize: 25,
    fontWeight: "800",
    color: TEXT_DARK,
  },

  subtitle: {
    fontSize: 12,
    color: TEXT_SECONDARY,
    lineHeight: 18,
    marginTop: 5,
  },

  summaryCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: LIGHT_ORANGE,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: BORDER_ORANGE,
    padding: 20,
    marginBottom: 27,
  },

  summaryLeft: {
    flex: 1,
  },

  summaryLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: TEXT_SECONDARY,
  },

  averageRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },

  averageRating: {
    fontSize: 39,
    fontWeight: "900",
    color: TEXT_DARK,
  },

  outOfFive: {
    marginLeft: 10,
    justifyContent: "center",
  },

  outOfText: {
    fontSize: 12,
    color: TEXT_SECONDARY,
    marginBottom: 4,
  },

  starsRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  starIcon: {
    marginRight: 2,
  },

  totalReviews: {
    fontSize: 12,
    color: TEXT_SECONDARY,
    marginTop: 7,
  },

  summaryIcon: {
    width: 65,
    height: 65,
    borderRadius: 21,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: TEXT_DARK,
  },

  countBadge: {
    minWidth: 25,
    height: 25,
    paddingHorizontal: 7,
    borderRadius: 9,
    backgroundColor: LIGHT_ORANGE,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 9,
  },

  countText: {
    fontSize: 12,
    color: ORANGE,
    fontWeight: "800",
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 19,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.035,
    shadowRadius: 8,
    elevation: 2,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 49,
    height: 49,
    borderRadius: 16,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
  },

  reviewerInfo: {
    flex: 1,
    marginLeft: 12,
  },

  name: {
    fontSize: 15,
    fontWeight: "800",
    color: TEXT_DARK,
  },

  ratingDetails: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },

  ratingValue: {
    fontSize: 11,
    color: TEXT_SECONDARY,
    marginLeft: 5,
    fontWeight: "700",
  },

  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: LIGHT_ORANGE,
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 7,
    gap: 4,
    marginLeft: 6,
  },

  badgeText: {
    fontSize: 11,
    color: DARK_ORANGE,
    fontWeight: "800",
  },

  reviewContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 17,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },

  quoteIcon: {
    width: 31,
    height: 31,
    borderRadius: 10,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  review: {
    flex: 1,
    fontSize: 13,
    color: TEXT_SECONDARY,
    lineHeight: 21,
  },

  noReview: {
    fontSize: 12,
    color: TEXT_SECONDARY,
    marginTop: 14,
    fontStyle: "italic",
  },

  centerState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 25,
    paddingVertical: 35,
  },

  stateText: {
    fontSize: 13,
    color: TEXT_SECONDARY,
    textAlign: "center",
    lineHeight: 21,
    marginTop: 10,
  },

  emptyList: {
    flexGrow: 1,
    justifyContent: "center",
  },

  emptyIcon: {
    width: 85,
    height: 85,
    borderRadius: 27,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 19,
  },

  emptyTitle: {
    fontSize: 19,
    color: TEXT_DARK,
    fontWeight: "800",
  },

  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: ORANGE,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 13,
    marginTop: 20,
    gap: 8,
  },

  refreshButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },

  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    marginBottom: 25,
    gap: 7,
  },

  footerText: {
    fontSize: 12,
    color: TEXT_SECONDARY,
    fontWeight: "600",
  },
});