import React from 'react';

const MapView = ({ latitude, longitude, markerTitle = 'Bus Location' }) => {
  // Google Maps Embed API URL
  const mapUrl = `https://maps.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`;

  return (
    <div className="map-container">
      <iframe
        title={markerTitle}
        width="100%"
        height="400"
        frameBorder="0"
        style={{ border: 0, borderRadius: '8px' }}
        src={mapUrl}
        allowFullScreen
        loading="lazy"
      />
      <div className="map-info">
        <p>📍 Coordinates: {latitude.toFixed(6)}, {longitude.toFixed(6)}</p>
      </div>
    </div>
  );
};

export default MapView;
