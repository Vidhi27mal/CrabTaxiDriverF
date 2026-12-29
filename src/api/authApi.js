import API from "./api";
import AsyncStorage from '@react-native-async-storage/async-storage';

export const registerDriver = async (data) => {

  try {

    const response = await API.post(
      "/api/v1/users/register",
      data
    );

    return response.data;

  } catch (error) {

    console.log(
      "REGISTER ERROR:",
      error.response?.data || error.message
    );

    throw error;
  }
};

export const loginDriver = async (data) => {

    try {
  
      const response = await API.post(
        "/api/v1/users/login",
        data
      );
  
      return response.data;
  
    } catch (error) {
  
      console.log(
        "LOGIN ERROR:",
        error.response?.data || error.message
      );
  
      throw error;
    }
  };


  export const forgotPassword = async (email) => {
  try {
    const response = await API.post("/api/v1/users/forgot-password", {email: email});

    return response.data;
  } catch (error) {
    console.log("Forgot Password Error:", error.response?.data || error.message);

    throw error.response?.data || error.message;
  }
};



export const changePassword = async (data) => {
  const token = await AsyncStorage.getItem("token");

  const response = await API.post(
    "/api/v1/users/change-password",
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};


//logout 
  export const logoutDriver = async () => {

    try {
  
      const response = await API.post(
        "/api/v1/users/logout"
      );
  
      return response.data;
  
    } catch (error) {
  
      console.log(
        "LOGOUT ERROR:",
        error.response?.data || error.message
      );
  
      throw error;
  
    }
  
  };
  export const verifyEmail = async (email, otp) => {
    try {
      const response = await API.post(
        "/api/v1/users/verify-email",
        {
          email,
          otp,
        }
      );
  
      return response.data;
    } catch (error) {
      console.log(
        "VERIFY EMAIL ERROR:",
        error.response?.data || error.message
      );
  
      throw error;
    }
  };
  
  export const resendEmailVerification = async (email) => {
    try {
      const response = await API.post(
        "/api/v1/users/resend-verification",
        {
          email,
        }
      );
  
      return response.data;
    } catch (error) {
      console.log(
        "RESEND OTP ERROR:",
        error.response?.data || error.message
      );
  
      throw error;
    }
  };