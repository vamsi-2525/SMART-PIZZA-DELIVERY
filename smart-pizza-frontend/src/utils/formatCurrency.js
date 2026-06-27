// Currency formatter
export const formatCurrency = (amount, currency = 'INR') =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(amount ?? 0);

// Date formatter
export const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

// Date-time formatter
export const formatDateTime = (dateStr) =>
  new Date(dateStr).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

// Truncate text
export const truncate = (text, max = 60) =>
  text?.length > max ? text.slice(0, max) + '…' : text;

// Status label map
export const statusLabel = {
  PENDING:          'Pending',
  CONFIRMED:        'Confirmed',
  PREPARING:        'Preparing',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED:        'Delivered',
  CANCELLED:        'Cancelled',
};

// Status badge class
export const statusClass = (status) => {
  const map = {
    PENDING: 'badge-warning', CONFIRMED: 'badge-info',
    PREPARING: 'badge-primary', OUT_FOR_DELIVERY: 'badge-info',
    DELIVERED: 'badge-success', CANCELLED: 'badge-danger',
  };
  return map[status] ?? 'badge-info';
};
