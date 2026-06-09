import { create } from 'zustand';
import * as db from '../db/offlineDb';
import { addDays, format, differenceInDays } from 'date-fns';

export const useItineraryStore = create((set, get) => ({
  trip: null,
  days: [],
  destinationsByDay: {},
  isLoading: true,

  loadData: async () => {
    set({ isLoading: true });
    const trip = await db.getTrip();
    const days = await db.getAllDays();
    const destsByDay = {};
    for (let day of days) {
      destsByDay[day.id] = await db.getDestinationsForDay(day.id);
    }
    set({ trip: trip || null, days, destinationsByDay: destsByDay, isLoading: false });
  },

  createTrip: async (name, startDateStr, endDateStr) => {
    const trip = { name, startDate: startDateStr, endDate: endDateStr };
    await db.saveTrip(trip);

    const start = new Date(startDateStr);
    const end = new Date(endDateStr);
    const numDays = differenceInDays(end, start) + 1;

    const days = [];
    const destsByDay = {};
    for (let i = 0; i < numDays; i++) {
      const date = format(addDays(start, i), 'yyyy-MM-dd');
      const day = { id: `day-${i}`, date, order_index: i };
      days.push(day);
      await db.saveDay(day);
      destsByDay[day.id] = [];
    }

    set({ trip, days, destinationsByDay: destsByDay });
  },

  addDestination: async (dayId, destData) => {
    const state = get();
    const dayDests = state.destinationsByDay[dayId] || [];
    
    const newDest = {
      id: 'dest-' + Date.now(),
      day_id: dayId,
      name: destData.name,
      category: destData.category,
      lat: destData.lat,
      lng: destData.lng,
      maps_link: destData.maps_link || null,
      arrival_time: destData.arrival_time,
      stay_duration_mins: parseInt(destData.stay_duration_mins),
      distance_from_prev_meters: 0,
      travel_time_from_prev_mins: 0,
      is_completed: false,
      order_index: dayDests.length
    };

    if (dayDests.length > 0) {
      const prev = dayDests[dayDests.length - 1];
      try {
        const routeService = await import('../services/routingService.js');
        const route = await routeService.getRouteSummary(prev.lat, prev.lng, newDest.lat, newDest.lng);
        if (route) {
          newDest.distance_from_prev_meters = route.distance;
          newDest.travel_time_from_prev_mins = Math.round(route.duration / 60);
        }
      } catch(e) { console.error(e); }
    }

    await db.saveDestination(newDest);
    set({ destinationsByDay: { ...state.destinationsByDay, [dayId]: [...dayDests, newDest] } });
  },

  reorderDestinations: async (dayId, startIndex, endIndex) => {
    const state = get();
    const list = Array.from(state.destinationsByDay[dayId]);
    const [removed] = list.splice(startIndex, 1);
    list.splice(endIndex, 0, removed);

    for (let i = 0; i < list.length; i++) {
      list[i] = { ...list[i], order_index: i };
      await db.saveDestination(list[i]);
    }
    
    set({ destinationsByDay: { ...state.destinationsByDay, [dayId]: list } });
  },

  deleteDestination: async (dayId, destId) => {
    const state = get();
    const list = Array.from(state.destinationsByDay[dayId]);
    const index = list.findIndex(d => d.id === destId);
    if(index > -1) {
       list.splice(index, 1);
       await db.deleteDestination(destId);
       set({ destinationsByDay: { ...state.destinationsByDay, [dayId]: list } });
    }
  },

  startNewTrip: async () => {
    await db.clearAll();
    set({ trip: null, days: [], destinationsByDay: {} });
  }
}));
