// Indian Rupee currency formatter (en-IN)

export function formatINR(amount) {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '₹0';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export function formatNumberIndian(amount) {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '0';
  }
  return Number(amount).toLocaleString('en-IN');
}

export default formatINR;
