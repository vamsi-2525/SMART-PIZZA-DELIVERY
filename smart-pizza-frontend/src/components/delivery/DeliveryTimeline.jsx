import React from 'react';

const DeliveryTimeline = ({ status }) => {
  const steps = ['PENDING', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];
  const currentIndex = steps.indexOf(status) >= 0 ? steps.indexOf(status) : 0;

  return (
    <div className="delivery-timeline">
      {steps.map((step, index) => (
        <div key={step} className={`timeline-step ${index <= currentIndex ? 'active' : ''}`}>
          <div className="step-circle">{index + 1}</div>
          <div className="step-label">{step.replace(/_/g, ' ')}</div>
          {index < steps.length - 1 && <div className="step-line" />}
        </div>
      ))}
    </div>
  );
};

export default DeliveryTimeline;
