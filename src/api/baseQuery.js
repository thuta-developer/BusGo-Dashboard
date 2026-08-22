import api from "./axios";

export async function axiosBaseQuery({ url, method = "GET", params, data }) {
  try {
    const result = await api({ url, method, params, data });
    return { data: result.data };
  } catch (axiosError) {
    const err = axiosError;
    return {
      error: {
        status: err.response?.status,
        data: err.response?.data || err.message,
      },
    };
  }
}