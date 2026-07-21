import API from "./api";


export const createVehicleAPI = async (data) => {
  try {
    const formData = new FormData();


    formData.append("vehicleType", data.vehicleType);
    formData.append("brand", data.brand);
    formData.append("registrationNumber", data.registrationNumber);
    formData.append("color", data.color);
    formData.append("numberPlateNumber", data.numberPlateNumber);
    formData.append("model", data.model);
    formData.append("modelManufacturingYear", data.year);
    formData.append("modelExpiryDate", data.expiryDate);
    formData.append("seatCapacity", data.seatCapacity);

  
    if (data.image) {
      formData.append("images", {
        uri: data.image,
        type: "image/jpeg",
        name: "vehicle.jpg",
      });
    }

    const response = await API.post("/api/v1/driver/vehicle", formData, {
      headers: {
     
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;

  } catch (error) {
    console.log("CREATE VEHICLE ERROR:", error.response?.data || error.message);
    throw error;
  }
};

export const getVehiclesAPI = () => {
    return API.get("/api/v1/driver/vehicle");
  };

  export const deleteVehicleAPI = (id) => {
    return API.delete(`/api/v1/driver/vehicle/${id}`);
  };
 
export const getDriverVehicleAPI = async () => {
  try {
    const res = await API.get("/api/v1/driver/get-driver-vehicle");
    return res.data;
  } catch (error) {
    console.log("GET DRIVER VEHICLE ERROR:", error.response?.data || error.message);
    throw error;
  }
};