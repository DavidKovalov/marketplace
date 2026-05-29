import api from "./axios";

export const getCarImages = (carId) =>
  api.get(`/images/car/${carId}`);

export const uploadCarImages = (carId, files) => {
  const formData = new FormData();
  for (const file of files) {
    formData.append("images", file);
  }
  return api.post(`/images/car/${carId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const deleteImage = (id) =>
  api.delete(`/images/${id}`);
