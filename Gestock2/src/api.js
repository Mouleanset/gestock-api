// src/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api", // URL de ton backend Laravel
});

// ---- Intercepteur pour ajouter le token ----
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); // récupère le token stocké après login
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ---- AUTH ----
export const registerUser = (userData) => api.post("/register", userData);
export const loginUser = (credentials) => api.post("/login", credentials);
export const logoutUser = () => api.post("/logout");

// ---- CATEGORIES ----
export const fetchCategories = () => api.get("/categories");
export const createCategorie = (data) => api.post("/categories", data);
export const updateCategorie = (id, data) => api.put(`/categories/${id}`, data);
export const deleteCategorie = (id) => api.delete(`/categories/${id}`);

// ---- PRODUITS ----
export const fetchProduits = () => api.get("/produits");
export const createProduit = (data) => api.post("/produits", data);
export const updateProduit = (id, data) => api.put(`/produits/${id}`, data);
export const deleteProduit = (id) => api.delete(`/produits/${id}`);

// ---- VENTES ----
export const fetchVentes = () => api.get("/ventes");
export const createVente = (data) => api.post("/ventes", data);
export const updateVente = (id, data) => api.put(`/ventes/${id}`, data);
export const deleteVente = (id) => api.delete(`/ventes/${id}`);


export default api;
