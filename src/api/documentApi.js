import API from "./api";

export const uploadDocumentsAPI = async (docs) => {
  const formData = new FormData();

  const createFile = (file, name) => ({
    uri: file.uri,
    type: file.type || "image/jpeg",
    name: file.fileName || name,
  });

  // FILES
  formData.append("driverLicense", createFile(docs.driverLicense, "license.jpg"));
  formData.append("insurance", createFile(docs.insurance, "insurance.jpg"));
  formData.append("vehicleRC", createFile(docs.vehicleRC, "rc.jpg"));

  // CREDENTIALS
  formData.append(
    "driverLicenseCredentials",
    JSON.stringify(docs.driverLicenseCredentials)
  );

  formData.append(
    "insuranceCredentials",
    JSON.stringify(docs.insuranceCredentials)
  );

  formData.append(
    "vehicleRCCredentials",
    JSON.stringify(docs.vehicleRCCredentials)
  );

  try {
    const response = await API.post(
      "/api/v1/driver/driver-documents",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;

  } catch (error) {
    console.log("UPLOAD ERROR:", error.response?.data || error.message);
    throw error;
  }
};


export const getDriverDocumentsAPI = async () => {
  try {
    const response = await API.get(
      `/api/v1/driver/get-driver-documents`
    );

    return response.data;

  } catch (error) {
    console.log("GET ERROR:", error.response?.data || error.message);
    throw error;
  }
};