import axios from "axios";
import createAuthApi from "./endpoints/authApi.js";
import createEmployeeApi from "./endpoints/employeeApi.js";
import createShipmentOrderApi from "./endpoints/shipmentOrderApi.js";
import createRoleApi from "./endpoints/roleApi.js";
import createUserPermissionApi from "./endpoints/userPermissionApi.js";
import { baseURL as baseUrl } from "../constant/index.jsx";
import { toast } from "react-toastify";
import store from "../redux/store";

export const postWithFormData = async (api, url, formData) => {
  if (!api || typeof api.post !== "function") {
    throw new Error("Invalid Axios instance provided to postWithFormData.");
  }
  return api.post(url, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

const createBackendServer = (baseURL) => {
  const api = axios.create({
    baseURL,
    withCredentials: true,
    headers: {
      Accept: "application/json",
      "Ngrok-Skip-Browser-Warning": "true",
    },
    timeout: 60 * 1000,
  });

  // Request Interceptor
  // No localStorage token and no Authorization header.
  // Browser automatically sends eligible cookies.
  api.interceptors.request.use(
    (config) => config,
    (error) => Promise.reject(error)
  );

  // Response Interceptor to handle errors
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      const location = window.location;
      const isAuthenticated = store.getState()?.auth?.isAuthenticated;

      if (error?.response?.status === 401) {
        if (isAuthenticated && location?.pathname !== "/login") {
          toast.error(
            "Your session has expired. Please log in again."
          );

          if (location?.pathname !== "/login") {
            window.location.href = `${location.origin}/login`;
          }
        }
      }

      if (error?.response?.status === 403) {
        const location = window.location;
        const isAuthenticated = store.getState()?.auth?.isAuthenticated;

        if (isAuthenticated && location?.pathname !== "/login") {
          toast.error(
            "You are not authorized to access the Logistics Portal."
          );

          if (location?.pathname !== "/login") {
            window.location.href = `${location.origin}/login`;
          }
        }
      }

      const message =
        error?.response?.data?.data?.error ||
        error?.response?.data?.data?.message ||
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        "Something went wrong. Please try again.";
      return Promise.reject(message);
    }
  );

  // Send FormData
  const sendFormData = async (url, formData, method = "POST") => {
    const response = await api({
      url,
      method,
      data: formData,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  };

  return {
    ...createAuthApi(api),
    ...createEmployeeApi(api),
    ...createShipmentOrderApi(api),
    ...createRoleApi(api),
    ...createUserPermissionApi(api),
    sendFormData,
  };
};

const apis = createBackendServer(baseUrl);

export default apis;