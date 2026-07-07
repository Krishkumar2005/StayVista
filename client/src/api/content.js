import api from "./axios";

export const fetchAllContent = () => api.get("/content").then((r) => r.data.data);

export const fetchCurrentWeather = (city) =>
  api.get("/content/weather/current", { params: { city } }).then((r) => r.data.data);

export const updateContentSection = (key, value) =>
  api.put(`/content/${key}`, { value }).then((r) => r.data.data);
