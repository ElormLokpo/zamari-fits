
import axios from "axios";

const apiUrl = process.env.NODE_ENV === "production"
  ? process.env.NEXT_PUBLIC_PRODUCTION_API_URL || process.env.NEXT_PUBLIC_API_URL
  : process.env.NEXT_PUBLIC_API_URL;

if (!apiUrl) {
  throw new Error("The API URL is not configured for this deployment.");
}

export const api = axios.create({
  baseURL: apiUrl,

  headers: {
    "Content-Type": "application/json",
  },

  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error),
);
