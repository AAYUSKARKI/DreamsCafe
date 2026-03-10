// Utility functions
export const formatCurrency = (amount: number): string => {
  return `$${amount.toFixed(2)}`;
};

export const getCurrentDate = (): string => {
  return new Date().toLocaleDateString();
};