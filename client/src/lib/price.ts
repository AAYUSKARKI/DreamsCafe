export const toNumber = (price: string | number) =>
  typeof price === 'number'
    ? price
    : parseFloat(price.replace(/[^0-9.]/g, '').replace(/^\.+/, '')) || 0;

export const formatPrice = (price: string | number) => `Rs ${toNumber(price)}`;