import React, { createContext, useState } from "react";

export const DocumentContext = createContext();

export const DocumentProvider = ({ children }) => {

//   const [documents, setDocuments] = useState({
//     license: null,
//     insurance: null,
//     rc: null,
//   });

  const [docs, setDocs] = useState({
  driverLicense: null,
  insurance: null,
  vehicleRC: null,

  driverLicenseCredentials: null,
  insuranceCredentials: null,
  vehicleRCCredentials: null,
});

  return (
    <DocumentContext.Provider value={{ docs, setDocs }}>
      {children}
    </DocumentContext.Provider>
  );
};