import api from "./axios";

export async function axiosBaseQuery({ url, method = "GET", params, data }) {
  try {
    const result = await api({ url, method, params, data });
    return { data: result.data };
  } catch (error) {
    return {
      error: {
        status: error.response?.status,
        data: error.response?.data || error.message,
      },
    };
  }
}
