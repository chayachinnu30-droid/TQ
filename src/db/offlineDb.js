import { openDB } from 'idb';

const DB_NAME = 'itinerary_db';
const DB_VERSION = 2;

export async function initDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion, newVersion, transaction) {
      if (!db.objectStoreNames.contains('trip')) {
        db.createObjectStore('trip', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('days')) {
        db.createObjectStore('days', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('destinations')) {
        const destStore = db.createObjectStore('destinations', { keyPath: 'id' });
        destStore.createIndex('day_id', 'day_id');
      }
    },
  });
}

export async function getTrip() {
  const db = await initDB();
  return db.get('trip', 'active_trip');
}

export async function saveTrip(trip) {
  const db = await initDB();
  return db.put('trip', { ...trip, id: 'active_trip' });
}

export async function getAllDays() {
  const db = await initDB();
  const days = await db.getAll('days');
  return days.sort((a, b) => new Date(a.date) - new Date(b.date));
}

export async function getDestinationsForDay(dayId) {
  const db = await initDB();
  const dests = await db.getAllFromIndex('destinations', 'day_id', dayId);
  return dests.sort((a, b) => a.order_index - b.order_index);
}

export async function saveDay(day) {
  const db = await initDB();
  return db.put('days', day);
}

export async function saveDestination(dest) {
  const db = await initDB();
  return db.put('destinations', dest);
}

export async function deleteDestination(destId) {
  const db = await initDB();
  return db.delete('destinations', destId);
}

export async function clearAll() {
  const db = await initDB();
  await db.clear('destinations');
  await db.clear('days');
  await db.clear('trip');
}
