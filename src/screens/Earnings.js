import React, {
  useEffect,
  useState,
  useContext,
  useCallback,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  RefreshControl,
} from "react-native";

import Icon from "@react-native-vector-icons/ionicons";

import { ThemeContext } from "../Theme/ThemeContext";

import {
  getDriverEarningsAPI,
  getDriverDrivingTimeAPI,
  getDriverEarningsHistoryAPI,
  getDriverWeeklyEarningsHistoryAPI,
} from "../api/driverApi";

const ORANGE = "#F97316";
const DARK_ORANGE = "#EA580C";
const LIGHT_ORANGE = "#FFF7ED";
const MUTED = "#78716C";

const formatCurrency = (amount) => {
  const value = Number(amount) || 0;

  return `₹${value.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
};

const EarningsScreen = () => {
  const { theme } = useContext(ThemeContext);

  const [todayEarnings, setTodayEarnings] = useState(0);
  const [weeklyEarnings, setWeeklyEarnings] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [drivingHours, setDrivingHours] = useState(0);
  const [drivingMinutes, setDrivingMinutes] = useState(0);
  const [totalRides, setTotalRides] = useState(0);

  const [dailyHistory, setDailyHistory] = useState([]);
  const [weeklyHistory, setWeeklyHistory] = useState([]);

  const fetchEarnings = useCallback(async () => {
    try {
      const response = await getDriverEarningsAPI();

      console.log("EARNINGS SCREEN:", response);

      setTodayEarnings(
        response?.data?.todayEarnings ?? 0
      );

      setWeeklyEarnings(
        response?.data?.weeklyEarnings ?? 0
      );
    } catch (error) {
      console.log(
        "EARNINGS SCREEN ERROR:",
        error.response?.data || error.message
      );
    }
  }, []);

  const fetchDrivingTime = useCallback(async () => {
    try {
      const response = await getDriverDrivingTimeAPI();

      console.log("DRIVING TIME RESPONSE:", response);

      const data = response?.data;

      setDrivingHours(data?.totalDrivingHours ?? 0);
      setDrivingMinutes(data?.remainingMinutes ?? 0);
      setTotalRides(data?.totalRides ?? 0);
    } catch (error) {
      console.log(
        "FETCH DRIVING TIME ERROR:",
        error.response?.data || error.message
      );
    }
  }, []);

  const fetchEarningsHistory = useCallback(async () => {
    try {
      const [dailyResponse, weeklyResponse] = await Promise.all([
        getDriverEarningsHistoryAPI(),
        getDriverWeeklyEarningsHistoryAPI(),
      ]);

      console.log("DAILY EARNINGS HISTORY:", dailyResponse);
      console.log("WEEKLY EARNINGS HISTORY:", weeklyResponse);

      setDailyHistory(
        Array.isArray(dailyResponse?.data)
          ? dailyResponse.data
          : []
      );

      setWeeklyHistory(
        Array.isArray(weeklyResponse?.data)
          ? weeklyResponse.data
          : []
      );
    } catch (error) {
      console.log(
        "EARNINGS HISTORY ERROR:",
        error.response?.data || error.message
      );
    }
  }, []);

  const loadEarningsData = useCallback(async () => {
    try {
      await Promise.all([
        fetchEarnings(),
        fetchDrivingTime(),
        fetchEarningsHistory(),
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [
    fetchEarnings,
    fetchDrivingTime,
    fetchEarningsHistory,
  ]);

  useEffect(() => {
    loadEarningsData();
  }, [loadEarningsData]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadEarningsData();
  };

  const renderHistoryItem = (item, index, type) => {
    const label =
      type === "daily"
        ? item.date || `Day ${index + 1}`
        : item.week || item.date || `Week ${index + 1}`;

    const amount = item.amount ?? item.total ?? 0;

    return (
      <View
        key={`${type}-${index}`}
        style={[
          styles.historyRow,
          { borderBottomColor: theme.border || "#E7E5E4" },
        ]}
      >
        <View style={styles.historyLeft}>
          <View style={styles.historyIcon}>
            <Icon
              name="calendar-outline"
              size={19}
              color={ORANGE}
            />
          </View>

          <View style={styles.historyLabelContainer}>
            <Text
              style={[
                styles.historyDate,
                { color: theme.text },
              ]}
            >
              {label}
            </Text>

            <Text style={styles.historySubtext}>
              {type === "daily"
                ? "Daily earnings"
                : "Weekly earnings"}
            </Text>
          </View>
        </View>

        <Text style={styles.historyAmount}>
          {formatCurrency(amount)}
        </Text>
      </View>
    );
  };

  const renderHistoryCard = (title, data, type) => (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.card || "#FFFFFF",
          borderColor: theme.border || "#F0EBE7",
        },
      ]}
    >
      <View style={styles.cardHeadingRow}>
        <View
          style={[
            styles.headingIcon,
            { backgroundColor: LIGHT_ORANGE },
          ]}
        >
          <Icon
            name={
              type === "daily"
                ? "calendar-outline"
                : "calendar-number-outline"
            }
            size={20}
            color={ORANGE}
          />
        </View>

        <View style={styles.cardHeadingText}>
          <Text
            style={[
              styles.cardTitle,
              { color: theme.text },
            ]}
          >
            {title}
          </Text>

          <Text style={styles.cardSubtitle}>
            {data.length} {data.length === 1 ? "record" : "records"}
          </Text>
        </View>
      </View>

      {data.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Icon
              name="receipt-outline"
              size={25}
              color="#A8A29E"
            />
          </View>

          <Text style={styles.emptyTitle}>
            No earnings yet
          </Text>

          <Text style={styles.emptyText}>
            Your earnings records will appear here.
          </Text>
        </View>
      ) : (
        data.map((item, index) =>
          renderHistoryItem(item, index, type)
        )
      )}
    </View>
  );

  if (loading) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: theme.background },
        ]}
      >
        <View style={styles.loadingIconCircle}>
          <ActivityIndicator
            size="large"
            color={ORANGE}
          />
        </View>

        <Text
          style={[
            styles.loadingTitle,
            { color: theme.text },
          ]}
        >
          Loading your earnings
        </Text>

        <Text style={styles.loadingSubtitle}>
          Fetching your latest earning details...
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background },
      ]}
    >
      <StatusBar
        backgroundColor={theme.background}
        barStyle="dark-content"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={ORANGE}
            colors={[ORANGE]}
          />
        }
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text
              style={[
                styles.heading,
                { color: theme.text },
              ]}
            >
              My Earnings
            </Text>

            <Text style={styles.headerSubtitle}>
              Track your income and driving activity
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Icon
              name="wallet-outline"
              size={25}
              color={ORANGE}
            />
          </View>
        </View>

        {/* TODAY'S EARNINGS */}
        <View style={styles.featuredCard}>
          <View style={styles.featuredTopRow}>
            <View>
              <Text style={styles.featuredLabel}>
                TODAY'S EARNINGS
              </Text>

              <Text style={styles.featuredAmount}>
                {formatCurrency(todayEarnings)}
              </Text>
            </View>

            <View style={styles.featuredIconCircle}>
              <Icon
                name="trending-up"
                size={27}
                color={ORANGE}
              />
            </View>
          </View>

          <View style={styles.featuredDivider} />

          <View style={styles.featuredBottomRow}>
            <Icon
              name="checkmark-circle-outline"
              size={17}
              color="#FFEDD5"
            />

            <Text style={styles.featuredBottomText}>
              Your earnings for today
            </Text>
          </View>
        </View>

        {/* WEEKLY EARNINGS */}
        <View style={styles.sectionHeader}>
          <Text
            style={[
              styles.sectionTitle,
              { color: theme.text },
            ]}
          >
            Earnings Overview
          </Text>
        </View>

        <View style={styles.overviewRow}>
          <View
            style={[
              styles.overviewCard,
              {
                backgroundColor: theme.card || "#FFFFFF",
                borderColor: theme.border || "#F0EBE7",
              },
            ]}
          >
            <View
              style={[
                styles.overviewIcon,
                { backgroundColor: LIGHT_ORANGE },
              ]}
            >
              <Icon
                name="calendar-outline"
                size={21}
                color={ORANGE}
              />
            </View>

            <Text style={styles.overviewLabel}>
              This Week
            </Text>

            <Text
              style={[
                styles.overviewAmount,
                { color: theme.text },
              ]}
            >
              {formatCurrency(weeklyEarnings)}
            </Text>

            <Text style={styles.overviewCaption}>
              Weekly income
            </Text>
          </View>

          <View
            style={[
              styles.overviewCard,
              {
                backgroundColor: theme.card || "#FFFFFF",
                borderColor: theme.border || "#F0EBE7",
              },
            ]}
          >
            <View
              style={[
                styles.overviewIcon,
                { backgroundColor: LIGHT_ORANGE },
              ]}
            >
              <Icon
                name="car-outline"
                size={21}
                color={ORANGE}
              />
            </View>

            <Text style={styles.overviewLabel}>
              Total Rides
            </Text>

            <Text
              style={[
                styles.overviewAmount,
                { color: theme.text },
              ]}
            >
              {totalRides}
            </Text>

            <Text style={styles.overviewCaption}>
              Completed rides
            </Text>
          </View>
        </View>

        {/* DRIVING TIME */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.card || "#FFFFFF",
              borderColor: theme.border || "#F0EBE7",
            },
          ]}
        >
          <View style={styles.cardHeadingRow}>
            <View
              style={[
                styles.headingIcon,
                { backgroundColor: LIGHT_ORANGE },
              ]}
            >
              <Icon
                name="time-outline"
                size={21}
                color={ORANGE}
              />
            </View>

            <View style={styles.cardHeadingText}>
              <Text
                style={[
                  styles.cardTitle,
                  { color: theme.text },
                ]}
              >
                Driving Activity
              </Text>

              <Text style={styles.cardSubtitle}>
                Your total time on the road
              </Text>
            </View>
          </View>

          <View style={styles.drivingTimeBox}>
            <Icon
              name="speedometer-outline"
              size={25}
              color={ORANGE}
            />

            <View style={styles.drivingTimeText}>
              <Text style={styles.drivingTimeLabel}>
                Total Driving Time
              </Text>

              <Text
                style={[
                  styles.drivingTimeAmount,
                  { color: theme.text },
                ]}
              >
                {drivingHours}h {drivingMinutes}m
              </Text>
            </View>
          </View>
        </View>

        {/* DAILY HISTORY */}
        {renderHistoryCard(
          "Daily Earnings History",
          dailyHistory,
          "daily"
        )}

        {/* WEEKLY HISTORY */}
        {renderHistoryCard(
          "Weekly Earnings History",
          weeklyHistory,
          "weekly"
        )}

        <View style={styles.footerNoteContainer}>
          <Icon
            name="shield-checkmark-outline"
            size={16}
            color={ORANGE}
          />

          <Text style={styles.footerNote}>
            Your earnings are based on the information available in your account.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 35,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },

  loadingIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingTitle: {
    fontSize: 17,
    fontWeight: "800",
    marginTop: 18,
  },

  loadingSubtitle: {
    color: MUTED,
    fontSize: 12,
    marginTop: 7,
    textAlign: "center",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },

  heading: {
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: -0.6,
  },

  headerSubtitle: {
    color: MUTED,
    fontSize: 12,
    marginTop: 6,
  },

  headerIcon: {
    width: 49,
    height: 49,
    borderRadius: 17,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
  },

  featuredCard: {
    backgroundColor: ORANGE,
    padding: 21,
    borderRadius: 24,
    marginBottom: 26,
  },

  featuredTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  featuredLabel: {
    color: "#FFEDD5",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },

  featuredAmount: {
    color: "#FFFFFF",
    fontSize: 35,
    fontWeight: "900",
    marginTop: 9,
  },

  featuredIconCircle: {
    width: 55,
    height: 55,
    borderRadius: 19,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  featuredDivider: {
    height: 1,
    backgroundColor: "#FFFFFF40",
    marginVertical: 17,
  },

  featuredBottomRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  featuredBottomText: {
    color: "#FFF7ED",
    fontSize: 11,
    marginLeft: 8,
  },

  sectionHeader: {
    marginBottom: 13,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
  },

  overviewRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  overviewCard: {
    width: "48%",
    borderWidth: 1,
    borderRadius: 20,
    padding: 15,
  },

  overviewIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },

  overviewLabel: {
    color: MUTED,
    fontSize: 11,
    fontWeight: "600",
  },

  overviewAmount: {
    fontSize: 22,
    fontWeight: "900",
    marginTop: 6,
  },

  overviewCaption: {
    color: "#A8A29E",
    fontSize: 10,
    marginTop: 5,
  },

  card: {
    borderWidth: 1,
    borderRadius: 21,
    padding: 17,
    marginBottom: 15,
  },

  cardHeadingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 17,
  },

  headingIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  cardHeadingText: {
    flex: 1,
    marginLeft: 12,
  },

  cardTitle: {
    fontSize: 15,
    fontWeight: "800",
  },

  cardSubtitle: {
    color: MUTED,
    fontSize: 10,
    marginTop: 5,
  },

  drivingTimeBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: LIGHT_ORANGE,
    padding: 15,
    borderRadius: 15,
  },

  drivingTimeText: {
    marginLeft: 12,
  },

  drivingTimeLabel: {
    color: DARK_ORANGE,
    fontSize: 11,
    fontWeight: "600",
  },

  drivingTimeAmount: {
    fontSize: 24,
    fontWeight: "900",
    marginTop: 5,
  },

  historyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 13,
    borderBottomWidth: 1,
  },

  historyLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },

  historyIcon: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: LIGHT_ORANGE,
    alignItems: "center",
    justifyContent: "center",
  },

  historyLabelContainer: {
    marginLeft: 10,
    flex: 1,
  },

  historyDate: {
    fontSize: 12,
    fontWeight: "700",
  },

  historySubtext: {
    fontSize: 10,
    color: MUTED,
    marginTop: 4,
  },

  historyAmount: {
    color: DARK_ORANGE,
    fontSize: 14,
    fontWeight: "900",
  },

  emptyContainer: {
    alignItems: "center",
    paddingVertical: 22,
  },

  emptyIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: "#F5F5F4",
    justifyContent: "center",
    alignItems: "center",
  },

  emptyTitle: {
    color: "#57534E",
    fontSize: 13,
    fontWeight: "800",
    marginTop: 12,
  },

  emptyText: {
    color: "#A8A29E",
    fontSize: 11,
    marginTop: 5,
    textAlign: "center",
  },

  footerNoteContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    marginTop: 4,
  },

  footerNote: {
    flex: 1,
    color: MUTED,
    fontSize: 10,
    lineHeight: 16,
    marginLeft: 7,
  },
});

export default EarningsScreen;