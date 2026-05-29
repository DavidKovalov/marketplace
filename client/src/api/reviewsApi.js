import api from "./axios";

export const getReviews =
(id) =>
  api.get(
    `/reviews/${id}`
  );

export const addReview =
(data) =>
  api.post(
    "/reviews",
    data
  );