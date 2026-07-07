import api from "./axios";

export const fetchProperties = (params) => api.get("/properties", { params }).then((r) => r.data.data);

export const fetchFeaturedProperties = () =>
  api.get("/properties/featured").then((r) => r.data.data);

export const fetchPropertyById = (id) => api.get(`/properties/${id}`).then((r) => r.data.data);
