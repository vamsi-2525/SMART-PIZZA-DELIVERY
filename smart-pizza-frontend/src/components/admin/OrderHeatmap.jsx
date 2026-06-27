import React from 'react';

const OrderHeatmap = () => {
  return (
    <div style={{ height: 200, background: 'linear-gradient(to right, #111, #222)', borderRadius: 12, position: 'relative', overflow: 'hidden' }}>
      {/* Simulated heatmap spots */}
      <div style={{ position:'absolute', top:'20%', left:'30%', width:80, height:80, background:'radial-gradient(circle, rgba(255,77,0,0.6) 0%, rgba(255,77,0,0) 70%)', filter:'blur(8px)' }} />
      <div style={{ position:'absolute', top:'60%', left:'50%', width:120, height:120, background:'radial-gradient(circle, rgba(255,214,10,0.5) 0%, rgba(255,77,0,0) 70%)', filter:'blur(10px)' }} />
      <div style={{ position:'absolute', top:'40%', left:'70%', width:60, height:60, background:'radial-gradient(circle, rgba(255,77,0,0.8) 0%, rgba(255,77,0,0) 70%)', filter:'blur(6px)' }} />
      <p style={{ position:'absolute', bottom:10, right:15, color:'var(--text-muted)', fontSize:'0.8rem' }}>Live demand mapped to geographical zones</p>
    </div>
  );
};

export default OrderHeatmap;
