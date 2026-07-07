import axios from "axios";

// Every API call in the app goes through this one instance so we get
// consistent base URL handling and a single place to add error logging later.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 15000,
});

// Not doing anything fancy here, just surfacing backend error messages
// consistently so components don't have to dig into axios's error shape.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message || error.message || "Something went wrong. Please try again.";
    return Promise.reject(new Error(message));
  }
);

export default api;
