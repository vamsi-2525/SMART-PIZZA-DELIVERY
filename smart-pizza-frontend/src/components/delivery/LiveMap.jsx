import React, { useEffect, useRef } from 'react';

const LiveMap = ({ agentLat, agentLng, deliveryLat, deliveryLng, status }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const agentMarkerRef = useRef(null);
  const deliveryMarkerRef = useRef(null);
  const restaurantMarkerRef = useRef(null);
  const polylineRef = useRef(null);

  // Restaurant is assumed to be a fixed point near the customer/agent for demo
  const restLat = deliveryLat ? deliveryLat - 0.012 : 12.956;
  const restLng = deliveryLng ? deliveryLng - 0.012 : 77.580;

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize map if it doesn't exist
    if (!mapRef.current) {
      const initialLat = agentLat || deliveryLat || 12.9716;
      const initialLng = agentLng || deliveryLng || 77.5946;

      mapRef.current = L.map(mapContainerRef.current).setView([initialLat, initialLng], 14);

      // Add OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(mapRef.current);
    }

    const map = mapRef.current;

    // Setup custom icons
    const agentIcon = L.divIcon({
      html: `<div style="font-size: 28px; filter: drop-shadow(0px 2px 4px rgba(0,0,0,0.3));">🛵</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      className: 'leaflet-agent-icon'
    });

    const customerIcon = L.divIcon({
      html: `<div style="font-size: 28px; filter: drop-shadow(0px 2px 4px rgba(0,0,0,0.3));">🏠</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      className: 'leaflet-customer-icon'
    });

    const restaurantIcon = L.divIcon({
      html: `<div style="font-size: 28px; filter: drop-shadow(0px 2px 4px rgba(0,0,0,0.3));">🍕</div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      className: 'leaflet-restaurant-icon'
    });

    // Update or add Restaurant Marker
    if (deliveryLat && deliveryLng) {
      if (!restaurantMarkerRef.current) {
        restaurantMarkerRef.current = L.marker([restLat, restLng], { icon: restaurantIcon })
          .addTo(map)
          .bindPopup('<b>Pizza Kitchen</b><br/>Preparing your order.');
      } else {
        restaurantMarkerRef.current.setLatLng([restLat, restLng]);
      }
    }

    // Update or add Customer Marker
    if (deliveryLat && deliveryLng) {
      if (!deliveryMarkerRef.current) {
        deliveryMarkerRef.current = L.marker([deliveryLat, deliveryLng], { icon: customerIcon })
          .addTo(map)
          .bindPopup('<b>Delivery Address</b><br/>Your location.');
      } else {
        deliveryMarkerRef.current.setLatLng([deliveryLat, deliveryLng]);
      }
    }

    // Update or add Agent Marker
    if (agentLat && agentLng) {
      if (!agentMarkerRef.current) {
        agentMarkerRef.current = L.marker([agentLat, agentLng], { icon: agentIcon })
          .addTo(map)
          .bindPopup('<b>Delivery Agent</b><br/>Live Location.');
      } else {
        agentMarkerRef.current.setLatLng([agentLat, agentLng]);
      }
    }

    // Update Route Line (Pizza Kitchen -> Agent -> Home)
    const points = [];
    if (deliveryLat && deliveryLng) points.push([restLat, restLng]);
    if (agentLat && agentLng) points.push([agentLat, agentLng]);
    if (deliveryLat && deliveryLng) points.push([deliveryLat, deliveryLng]);

    if (points.length >= 2) {
      if (!polylineRef.current) {
        polylineRef.current = L.polyline(points, { color: 'var(--primary, #ff5a5f)', weight: 4, dashArray: '5, 8' }).addTo(map);
      } else {
        polylineRef.current.setLatLngs(points);
      }
    }

    // Adjust map viewport to fit all markers
    const validPositions = [];
    if (deliveryLat && deliveryLng) {
      validPositions.push([restLat, restLng]);
      validPositions.push([deliveryLat, deliveryLng]);
    }
    if (agentLat && agentLng) {
      validPositions.push([agentLat, agentLng]);
    }

    if (validPositions.length > 0) {
      const bounds = L.latLngBounds(validPositions);
      map.fitBounds(bounds, { padding: [50, 50] });
    }

  }, [agentLat, agentLng, deliveryLat, deliveryLng]);

  // Clean up map instance on unmount
  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div 
      ref={mapContainerRef} 
      className="live-map" 
      style={{ 
        height: '400px', 
        width: '100%', 
        borderRadius: '16px', 
        border: '1px solid var(--border)', 
        boxShadow: 'var(--shadow-lg)',
        zIndex: 1 
      }} 
    />
  );
};

export default LiveMap;
