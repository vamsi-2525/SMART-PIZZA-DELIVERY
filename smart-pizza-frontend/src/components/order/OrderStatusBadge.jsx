import React from 'react';

const OrderStatusBadge = ({ status }) => {
  const getBadgeClass = (status) => {
    switch (status) {
      case 'PENDING': return 'badge-warning';
      case 'CONFIRMED': return 'badge-info';
      case 'PREPARING': return 'badge-primary';
      case 'OUT_FOR_DELIVERY': return 'badge-primary';
      case 'DELIVERED': return 'badge-success';
      case 'CANCELLED': return 'badge-danger';
      default: return 'badge-secondary';
    }
  };

  return (
    <span className={`badge ${getBadgeClass(status)}`}>
      {status ? status.replace(/_/g, ' ') : 'UNKNOWN'}
    </span>
  );
};

export default OrderStatusBadge;
