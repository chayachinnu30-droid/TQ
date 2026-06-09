import { useState } from 'react';
import { useItineraryStore } from '../store/itineraryStore';
import { searchPlaces } from '../services/nominatimService';

export default function AddLocationDrawer({ dayId, onClose }) {
  const { addDestination } = useItineraryStore();
  const [tab, setTab] = useState('search');
  const [query, setQuery] = useState('');
  const [link, setLink] = useState('');
  const [results, setResults] = useState([]);
  
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [category, setCategory] = useState('Other');
  const [arrivalTime, setArrivalTime] = useState('');
  const [duration, setDuration] = useState('60');

  const categories = ['Hotel', 'Beach', 'Cafe', 'Restaurant', 'Attraction', 'Shopping', 'Park', 'Transport', 'Other'];
  const presets = ['15', '30', '45', '60', '120'];

  const handleSearch = async () => {
    if (!query) return;
    const res = await searchPlaces(query);
    setResults(res);
  };

  const extractLink = () => {
    const match = link.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (match) {
      setSelectedPlace({
        name: 'Location from Maps Link',
        lat: match[1],
        lon: match[2],
        maps_link: link
      });
    } else {
      alert('Could not extract coordinates directly from this link. Try using Search instead.');
    }
  };

  const handleSave = async () => {
    if (!selectedPlace || !arrivalTime) return;
    const [h, m] = arrivalTime.split(':');
    const d = new Date();
    d.setHours(parseInt(h), parseInt(m), 0, 0);

    await addDestination(dayId, {
      name: selectedPlace.name || selectedPlace.display_name.split(',')[0],
      category,
      lat: parseFloat(selectedPlace.lat),
      lng: parseFloat(selectedPlace.lon),
      maps_link: selectedPlace.maps_link || null,
      arrival_time: d.toISOString(),
      stay_duration_mins: duration
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="drawer" onClick={e => e.stopPropagation()}>
        <h3 style={{marginBottom:16}}>Add Location</h3>
        
        {!selectedPlace ? (
          <div>
            <div style={{display:'flex', gap:8, marginBottom: 16}}>
              <button className={`btn ${tab==='search' ? 'btn-accent' : ''}`} onClick={()=>setTab('search')}>Search Place</button>
              <button className={`btn ${tab==='link' ? 'btn-accent' : ''}`} onClick={()=>setTab('link')}>Paste Maps Link</button>
            </div>

            {tab === 'search' && (
              <div>
                <div style={{display:'flex', gap:8}}>
                  <input type="text" placeholder="Search OpenStreetMap..." value={query} onChange={e=>setQuery(e.target.value)} />
                  <button className="btn btn-primary" onClick={handleSearch}>Search</button>
                </div>
                <div style={{marginTop: 16, maxHeight: '30vh', overflowY: 'auto'}}>
                  {results.map(r => (
                    <div key={r.place_id} style={{padding:12, borderBottom:'1px solid var(--border)', cursor:'pointer'}} onClick={()=>setSelectedPlace(r)}>
                      {r.display_name}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'link' && (
              <div style={{display:'flex', gap:8}}>
                <input type="text" placeholder="https://maps.google.com/..." value={link} onChange={e=>setLink(e.target.value)} />
                <button className="btn btn-primary" onClick={extractLink}>Extract</button>
              </div>
            )}
          </div>
        ) : (
          <div>
            <p><strong>Selected:</strong> {selectedPlace.name || selectedPlace.display_name?.split(',')[0]}</p>
            <div style={{margin:'16px 0'}}>
              <label style={{display:'block', marginBottom:8, fontSize:13}}>Category</label>
              <div style={{display:'flex', gap:8, flexWrap:'wrap'}}>
                {categories.map(c => (
                  <button key={c} className={`preset-btn ${category === c ? 'selected' : ''}`} onClick={()=>setCategory(c)}>{c}</button>
                ))}
              </div>
            </div>

            <div style={{display:'flex', gap:16, marginBottom:24}}>
              <div style={{flex:1}}>
                <label style={{display:'block', marginBottom:8, fontSize:13}}>Arrival Time</label>
                <input type="time" value={arrivalTime} onChange={e=>setArrivalTime(e.target.value)} />
              </div>
              <div style={{flex:1}}>
                <label style={{display:'block', marginBottom:8, fontSize:13}}>Stay Duration (mins)</label>
                <div style={{display:'flex', gap:8, marginBottom:8, flexWrap:'wrap'}}>
                  {presets.map(p => (
                     <button key={p} className={`preset-btn ${duration === p ? 'selected' : ''}`} onClick={()=>setDuration(p)}>{p}m</button>
                  ))}
                </div>
                <input type="number" value={duration} onChange={e=>setDuration(e.target.value)} />
              </div>
            </div>

            <div style={{display:'flex', gap:12}}>
              <button className="btn btn-primary" style={{flex:1}} onClick={handleSave}>Save Destination</button>
              <button className="btn" onClick={()=>setSelectedPlace(null)}>Back</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
