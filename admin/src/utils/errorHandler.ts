import type { AxiosError } from "axios";
import { createLogger } from "./logger";

interface ErrorResponse {
  message?: string;
  error?: string;
  details?: Record<string, unknown>;
  statusCode?: number;
}

const logger = createLogger("errors");

/**
 * Extracts user-friendly error message from API response
 * Handles various error formats from backend
 */
export const getErrorMessage = (error: unknown): string => {
  // Axios error
  if (error && typeof error === "object" && "response" in error) {
    const axiosError = error as AxiosError;
    
    // Try to get message from response data
    if (axiosError.response?.data) {
      const data = axiosError.response.data as ErrorResponse;
      if (data.message) return data.message;
      if (data.error) return data.error;
    }
    
    // Fallback to status code messages
    if (axiosError.response?.status === 400) {
      return "Invalid input. Please check your data and try again.";
    }
    if (axiosError.response?.status === 401) {
      return "Unauthorized. Please log in again.";
    }
    if (axiosError.response?.status === 403) {
      return "You don't have permission to perform this action.";
    }
    if (axiosError.response?.status === 404) {
      return "Resource not found.";
    }
    if (axiosError.response?.status === 409) {
      return "Conflict. The data may have been modified by another user.";
    }
    if (axiosError.response?.status === 422) {
      return "Validation failed. Please check your input and try again.";
    }
    if (axiosError.response?.status === 500) {
      return "Server error. Please try again later.";
    }
    if (axiosError.message === "timeout of 15000ms exceeded") {
      return "Request timeout. Please check your connection and try again.";
    }
    if (axiosError.message === "Network Error") {
      return "Network error. Please check your connection.";
    }
    
    return axiosError.message || "An error occurred. Please try again.";
  }
  
  // Regular Error
  if (error instanceof Error) {
    return error.message;
  }
  
  // String error
  if (typeof error === "string") {
    return error;
  }
  
  return "An unexpected error occurred. Please try again.";
};

/**
 * Logs error to console in development
 */
export const logError = (context: string, error: unknown): void => {
  logger.error(context, { error });
};

/**
 * Combines logging and message extraction
 */
export const handleError = (context: string, error: unknown): string => {
  logError(context, error);
  return getErrorMessage(error);
};
