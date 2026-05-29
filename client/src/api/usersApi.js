import api from "./axios";

export const registerUser = (data) =>
  api.post("/users/register", data);

export const loginUser = (data) =>
  api.post("/users/login", data);

export const findUserByEmail = (email) =>
  api.get(`/users/find-by-email?email=${encodeURIComponent(email)}`);

export const getUserById = (id) =>
  api.get(`/users/${id}`);