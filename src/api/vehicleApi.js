import API from "./api";

export const createVehicleAPI = async (data) => {
  try {
    const formData = new FormData();

    // Vehicle details
    formData.append("vehicleCategory", data.vehicleCategory);
    formData.append("brand", data.brand);
    formData.append("registrationNumber", data.registrationNumber);
    formData.append("color", data.color);
    formData.append("numberPlateNumber", data.numberPlateNumber);
    formData.append("model", data.model);
    formData.append(
      "modelManufacturingYear",
      data.modelManufacturingYear
    );
    formData.append(
      "modelExpiryDate",
      data.modelExpiryDate
    );
    formData.append("seatCapacity", data.seatCapacity);

    // Vehicle image
    if (data.image) {
      formData.append("images", {
        uri: data.image,
        type: "image/jpeg",
        name: "vehicle.jpg",
      });
    }

    console.log("VEHICLE FORM DATA:", {
      vehicleCategory: data.vehicleCategory,
      brand: data.brand,
      registrationNumber: data.registrationNumber,
      color: data.color,
      numberPlateNumber: data.numberPlateNumber,
      model: data.model,
      modelManufacturingYear: data.modelManufacturingYear,
      modelExpiryDate: data.modelExpiryDate,
      seatCapacity: data.seatCapacity,
      image: data.image,
    });

    const response = await API.post(
      "/api/v1/driver/vehicle",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    console.log("CREATE VEHICLE RESPONSE:", response.data);

    return response.data;

  } catch (error) {
    console.log(
      "CREATE VEHICLE ERROR:",
      error.response?.data || error.message
    );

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
    const res = await API.get(
      "/api/v1/driver/get-driver-vehicle"
    );

    console.log(
      "GET DRIVER VEHICLE API:",
      res.data
    );

    return res.data;

  } catch (error) {
    console.log(
      "GET DRIVER VEHICLE ERROR:",
      error.response?.data || error.message
    );

    throw error;
  }
};
