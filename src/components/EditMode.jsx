import { useState } from 'react';
import { useItineraryStore } from '../store/itineraryStore';
import { searchPlaces } from '../services/nominatimService';
import { Search, Plus, MapPin, Check } from 'lucide-react';

export default function EditMode({ onDone }) {
  const { days, addDay, addDestination } = useItineraryStore();
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedDay, setSelectedDay] = useState(days[0]?.id || '');

  // Form states for new destination
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [arrivalTime, setArrivalTime] = useState('');
  const [stayDuration, setStayDuration] = useState('60');
  const [category, setCategory] = useState('Other');

  const categories = ['Hotel', 'Beach', 'Cafe', 'Restaurant', 'Attraction', 'Shopping', 'Park', 'Transport', 'Other'];

  const handleSearch = async () => {
    if (!query) return;
    const results = await searchPlaces(query);
    setSearchResults(results);
  };

  const handleAddDay = () => {
    const d = new Date();
    d.setDate(d.getDate() + days.length);
    addDay(d.toISOString().split('T')[0]);
    // automatically select it if it's the first
    if (days.length === 0) {
      setSelectedDay('day-' + Date.now()); // approximate, better to use the exact id generated
    }
  };

  const handleSaveDestination = async () => {
    // If no day is selected but days exist, fallback to first day
    const targetDayId = selectedDay || (days.length > 0 ? days[0].id : null);
    if (!targetDayId || !selectedPlace || !arrivalTime) return;

    const [hours, minutes] = arrivalTime.split(':');
    const d = new Date();
    d.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    await addDestination(targetDayId, {
      name: selectedPlace.name || selectedPlace.display_name.split(',')[0],
      category: category,
      lat: parseFloat(selectedPlace.lat),
      lng: parseFloat(selectedPlace.lon),
      arrival_time: d.toISOString(),
      stay_duration_mins: stayDuration
    });

    setSelectedPlace(null);
    setQuery('');
    setSearchResults([]);
    setArrivalTime('');
  };

  return (
    <div style={{ padding: '0 20px 40px 20px' }}>
      <div className="header" style={{ marginBottom: 20, padding: '20px 0' }}>
        <h2 style={{margin:0}}>Edit Itinerary</h2>
        <button className="btn btn-primary" onClick={onDone}><Check size={16}/> Done</button>
      </div>

      <div style={{ marginBottom: 30 }}>
        <h3>Days</h3>
        {days.length === 0 ? <p style={{color:'#a0a0b0'}}>No days added.</p> : (
          <select 
            className="form-input" 
            value={selectedDay} 
            onChange={e => setSelectedDay(e.target.value)}
            style={{ width: '100%', marginBottom: 10 }}
          >
            {days.map((d, i) => <option key={d.id} value={d.id}>Day {i+1} ({d.date.split('T')[0]})</option>)}
          </select>
        )}
        <button className="btn" onClick={handleAddDay}><Plus size={16}/> Add Day</button>
      </div>

      {days.length > 0 && (
        <div>
          <h3>Add Destination</h3>
          <div style={{ display:'flex', gap:10, marginBottom:10 }}>
            <input 
              type="text" 
              className="form-input" 
              placeholder="Search Place (e.g. Eiffel Tower)..." 
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              style={{ flex:1 }}
            />
            <button className="btn btn-primary" onClick={handleSearch}><Search size={16}/></button>
          </div>

          {searchResults.length > 0 && !selectedPlace && (
            <div className="search-results">
              {searchResults.map(res => (
                <div key={res.place_id} className="search-item" onClick={() => setSelectedPlace(res)}>
                  <MapPin size={16} /> {res.display_name}
                </div>
              ))}
            </div>
          )}

          {selectedPlace && (
            <div className="destination-form">
              <p style={{margin:'0 0 10px 0'}}><strong>Selected:</strong> {selectedPlace.name || selectedPlace.display_name.split(',')[0]}</p>
              <div style={{ display: 'grid', gap: 10, marginBottom: 15 }}>
                <select className="form-input" value={category} onChange={e=>setCategory(e.target.value)}>
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <div style={{display:'flex', gap:10}}>
                  <div style={{flex:1}}>
                    <label style={{fontSize:12, color:'#a0a0b0'}}>Arrival Time</label>
                    <input type="time" className="form-input" style={{width:'100%', boxSizing:'border-box'}} value={arrivalTime} onChange={e=>setArrivalTime(e.target.value)} />
                  </div>
                  <div style={{flex:1}}>
                    <label style={{fontSize:12, color:'#a0a0b0'}}>Duration (mins)</label>
                    <input type="number" className="form-input" style={{width:'100%', boxSizing:'border-box'}} placeholder="60" value={stayDuration} onChange={e=>setStayDuration(e.target.value)} />
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-primary" onClick={handleSaveDestination} style={{ flex: 1 }}>Save Destination</button>
                <button className="btn" onClick={() => setSelectedPlace(null)}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
