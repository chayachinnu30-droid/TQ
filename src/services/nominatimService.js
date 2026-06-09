export async function searchPlaces(query) {
  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5`);
    if (response.ok) {
      return await response.json();
    }
  } catch (error) {
    console.error("Nominatim Search Error", error);
  }
  return [];
}
