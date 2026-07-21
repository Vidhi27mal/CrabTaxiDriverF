import API from "./api";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const getDriverRatingsAPI = async () => {
  try {
    const token = await AsyncStorage.getItem("token");

    const response = await API.get(
      "/api/v1/ride/rating",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data.data;

  } catch (error) {
    console.log(
      "GET RATINGS ERROR:",
      error.response?.data || error.message
    );

    throw error;
  }
};