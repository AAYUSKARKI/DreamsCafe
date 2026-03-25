import apiClient from "./client";
import type { ApiResponse, HealthCheck } from "../../types/api";

export const healthApi = {
  get: async () => {
    const { data } = await apiClient.get<ApiResponse<HealthCheck>>(
      "/health-check"
    );
    return data.data;
  },
};
