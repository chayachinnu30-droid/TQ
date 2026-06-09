const ORS_API_KEY = 'eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjkyNTNkNTZmM2ZlMDQ0MzJhMTg4MTA4NWFkYTNlNjcwIiwiaCI6Im11cm11cjY0In0=';
const BASE_URL = 'https://api.openrouteservice.org/v2/directions/driving-car';

export async function getRouteSummary(startLat, startLng, endLat, endLng) {
  try {
    const url = `${BASE_URL}?api_key=${ORS_API_KEY}&start=${startLng},${startLat}&end=${endLng},${endLat}`;
    const response = await fetch(url);
    if (response.ok) {
      const data = await response.json();
      if (data.features && data.features.length > 0) {
        const summary = data.features[0].properties.summary;
        return {
          distance: summary.distance, // meters
          duration: summary.duration // seconds
        };
      }
    } else {
      console.error('ORS Error:', response.statusText);
    }
  } catch (error) {
    console.error('Routing error:', error);
  }
  return null;
}
