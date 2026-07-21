import API from "./api";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const createDriverProfile = async (formData) => {
  try {

    const token = await AsyncStorage.getItem("token");

    const response = await API.post(
      "/api/v1/driver/driver-profile",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;

  } catch (error) {

    console.log(
      "CREATE DRIVER PROFILE ERROR:",
      error.response?.data || error.message
    );

    throw error;
  }
};

// Get Drivers
export const getDrivers = async () => {
  const token = await AsyncStorage.getItem("token");

  const res = await API.get("/api/v1/driver/driver-profile", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    
  });
  

  return res.data;
};
// 🔥 GO ONLINE

export const goOnlineAPI = async () => {

  try {

    const token = await AsyncStorage.getItem("token");

    const res = await API.post(

      "/api/v1/driver/go-online",

      {},

      {

        headers: {

          Authorization: `Bearer ${token}`,

        },

      }

    );

    return res.data;

  } catch (error) {

    console.log(

      "GO ONLINE ERROR:",

      error.response?.data || error.message

    );

    throw error;

  }

};

// 🔥 GO OFFLINE (optional but recommended)

export const goOfflineAPI = async () => {

  try {

    const token = await AsyncStorage.getItem("token");

    const res = await API.post(

      "/api/v1/driver/go-offline",

      {},

      {

        headers: {

          Authorization: `Bearer ${token}`,

        },

      }

    );

    return res.data;

  } catch (error) {

    console.log(

      "GO OFFLINE ERROR:",

      error.response?.data || error.message

    );

    throw error;

  }

};

// UPDATE DRIVER LOCATION

export const updateDriverLocationAPI = async (lat, lng) => {

  try {

    const token = await AsyncStorage.getItem("token");

    const res = await API.post(

      "/api/v1/driver/update-location",

      {
        lat,
        lng,
      },

      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return res.data;

  } catch (error) {

    console.log(
      "UPDATE LOCATION ERROR:",
      error.response?.data || error.message
    );

    throw error;
  }
};

// UPDATE EMAIL AND PHONE NUMBER
export const changeEmail = data => API.post('/api/v1/users/change-email', data);

export const changePhoneNumber = data =>
  API.post('/api/v1/users/change-phone-number', data);