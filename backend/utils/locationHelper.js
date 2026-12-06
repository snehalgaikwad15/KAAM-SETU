const CITY_COORDINATES = {
  pune: { lat: 18.5204, lng: 73.8567, code: 'PNQ', state: 'Maharashtra' },
  mumbai: { lat: 19.076, lng: 72.8777, code: 'BOM', state: 'Maharashtra' },
  nashik: { lat: 19.9975, lng: 73.7898, code: 'ISK', state: 'Maharashtra' },
  nagpur: { lat: 21.1458, lng: 79.0882, code: 'NAG', state: 'Maharashtra' },
  thane: { lat: 19.2183, lng: 72.9781, code: 'THN', state: 'Maharashtra' },
  aurangabad: { lat: 19.8762, lng: 75.3433, code: 'IXU', state: 'Maharashtra' },
  'chhatrapati sambhajinagar': { lat: 19.8762, lng: 75.3433, code: 'CSN', state: 'Maharashtra' },
  kolhapur: { lat: 16.705, lng: 74.2433, code: 'KLH', state: 'Maharashtra' },
  solapur: { lat: 17.6599, lng: 75.9064, code: 'SSE', state: 'Maharashtra' },
  satara: { lat: 17.6805, lng: 74.0183, code: 'STR', state: 'Maharashtra' },
  navi_mumbai: { lat: 19.033, lng: 73.0297, code: 'NVM', state: 'Maharashtra' },
  'navi mumbai': { lat: 19.033, lng: 73.0297, code: 'NVM', state: 'Maharashtra' },
  pimpri: { lat: 18.6298, lng: 73.7997, code: 'PCMC', state: 'Maharashtra' },
  'pimpri-chinchwad': { lat: 18.6298, lng: 73.7997, code: 'PCMC', state: 'Maharashtra' },
  delhi: { lat: 28.6139, lng: 77.209, code: 'DEL', state: 'Delhi' },
  bengaluru: { lat: 12.9716, lng: 77.5946, code: 'BLR', state: 'Karnataka' },
  bangalore: { lat: 12.9716, lng: 77.5946, code: 'BLR', state: 'Karnataka' },
  hyderabad: { lat: 17.385, lng: 78.4867, code: 'HYD', state: 'Telangana' },
  ahmedabad: { lat: 23.0225, lng: 72.5714, code: 'AMD', state: 'Gujarat' },
  surat: { lat: 21.1702, lng: 72.8311, code: 'STV', state: 'Gujarat' },
  indore: { lat: 22.7196, lng: 75.8577, code: 'IDR', state: 'Madhya Pradesh' },
  jaipur: { lat: 26.9124, lng: 75.7873, code: 'JAI', state: 'Rajasthan' }
};

function getCityInfo(city = '') {
  const key = String(city).trim().toLowerCase();
  if (CITY_COORDINATES[key]) {
    return CITY_COORDINATES[key];
  }
  return {
    lat: 18.5204 + (Math.random() - 0.5) * 0.08,
    lng: 73.8567 + (Math.random() - 0.5) * 0.08,
    code: (key.slice(0, 3) || 'IND').toUpperCase(),
    state: 'Maharashtra'
  };
}

function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  if ([lat1, lng1, lat2, lng2].some((v) => typeof v !== 'number' || Number.isNaN(v))) {
    return null;
  }
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

module.exports = { CITY_COORDINATES, getCityInfo, calculateDistanceKm };
