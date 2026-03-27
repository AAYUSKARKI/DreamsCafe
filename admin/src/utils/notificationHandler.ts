import { toast } from "react-toastify";
import type { ToastOptions } from "react-toastify";

/**
 * Notification utilities for consistent toast messages across the app
 */

const defaultOptions: ToastOptions = {
  position: "bottom-right",
  autoClose: 3000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
};

export const notifySuccess = (message: string, timeout?: number) => {
  toast.success(message, {
    ...defaultOptions,
    autoClose: timeout ?? 3000,
  });
};

export const notifyError = (message: string, timeout?: number) => {
  toast.error(message, {
    ...defaultOptions,
    autoClose: timeout ?? 4000,
  });
};

export const notifyInfo = (message: string, timeout?: number) => {
  toast.info(message, {
    ...defaultOptions,
    autoClose: timeout ?? 3000,
  });
};

export const notifyWarning = (message: string, timeout?: number) => {
  toast.warning(message, {
    ...defaultOptions,
    autoClose: timeout ?? 3000,
  });
};

/**
 * Payment-specific notifications
 */
export const notifyPayment = {
  // Processing state
  processing: () =>
    toast.loading("Processing payment...", {
      ...defaultOptions,
      autoClose: false,
    }),
  
  // Success states
  success: (method: string) =>
    notifySuccess(`Payment via ${method} completed successfully!`),
  
  // Error states
  insufficientAmount: () =>
    notifyError("Received amount is less than the total amount"),
  
  processingError: (error: string) =>
    notifyError(`Payment processing failed: ${error}`),
  
  // Validation
  validationError: (message: string) =>
    notifyError(`Validation error: ${message}`),
};

/**
 * Order-specific notifications
 */
export const notifyOrder = {
  created: () => notifySuccess("Order created successfully!"),
  updated: () => notifySuccess("Order updated successfully!"),
  cancelled: () => notifySuccess("Order cancelled successfully!"),
  statusChanged: (status: string) =>
    notifySuccess(`Order status changed to ${status}`),
  paymentStatusChanged: (status: string) =>
    notifySuccess(`Payment status changed to ${status}`),
  discountApplied: (amount: number) =>
    notifySuccess(`Discount of NPR ${amount} applied!`),
  error: (error: string) => notifyError(`Order operation failed: ${error}`),
};

/**
 * Generic operation notifications
 */
export const notifyOperation = {
  loading: (operation: string) =>
    toast.loading(`${operation}...`, { ...defaultOptions, autoClose: false }),
  success: (message: string) => notifySuccess(message),
  error: (operation: string, errorMsg: string) =>
    notifyError(`${operation}: ${errorMsg}`),
};

/**
 * Update an existing toast
 */
export const updateToast = (toastId: string | number, options: ToastOptions & { render?: string | React.ReactNode; type?: "success" | "error" | "info" | "warning" }) => {
  toast.update(toastId, options);
};
