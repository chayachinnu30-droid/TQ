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

  const extractLink = async () => {
    if (!link.trim()) return;
    let url = link.trim();

    // Try to resolve short links (maps.app.goo.gl, goo.gl/maps)
    if (url.includes('goo.gl') || url.includes('maps.app')) {
      try {
        const res = await fetch(url, { method: 'HEAD', redirect: 'follow' });
        if (res.url) url = res.url;
      } catch (e) {
        // If CORS blocks it, continue with the original URL
      }
    }

    let lat = null, lng = null, name = null;

    // Extract place name from URL path: /place/Place+Name/
    const nameMatch = url.match(/\/place\/([^/@]+)/);
    if (nameMatch) {
      name = decodeURIComponent(nameMatch[1].replace(/\+/g, ' '));
    }

    // Pattern 1: @lat,lng (most common in full Google Maps URLs)
    const atMatch = url.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/);
    if (atMatch) {
      lat = atMatch[1];
      lng = atMatch[2];
    }

    // Pattern 2: ?q=lat,lng or &q=lat,lng
    if (!lat) {
      const qMatch = url.match(/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/);
      if (qMatch) {
        lat = qMatch[1];
        lng = qMatch[2];
      }
    }

    // Pattern 3: ?ll=lat,lng (Apple Maps style)
    if (!lat) {
      const llMatch = url.match(/[?&]ll=(-?\d+\.?\d*),(-?\d+\.?\d*)/);
      if (llMatch) {
        lat = llMatch[1];
        lng = llMatch[2];
      }
    }

    // Pattern 4: /dir/ or data with !3d and !4d (embedded coords)
    if (!lat) {
      const dataMatch = url.match(/!3d(-?\d+\.?\d*)!4d(-?\d+\.?\d*)/);
      if (dataMatch) {
        lat = dataMatch[1];
        lng = dataMatch[2];
      }
    }

    // Pattern 5: If the user just pasted a place name without a proper link, try search
    if (!lat && !url.startsWith('http')) {
      const searchRes = await searchPlaces(url);
      if (searchRes.length > 0) {
        setResults(searchRes);
        setTab('search');
        setQuery(url);
        return;
      }
    }

    if (lat && lng) {
      setSelectedPlace({
        name: name || 'Location from Maps Link',
        lat: lat,
        lon: lng,
        maps_link: link.trim()
      });
    } else {
      // Last resort: try to use the text as a Nominatim search
      if (nameMatch && name) {
        const searchRes = await searchPlaces(name);
        if (searchRes.length > 0) {
          setResults(searchRes);
          setTab('search');
          setQuery(name);
          return;
        }
      }
      alert('Could not extract coordinates from this link. Try pasting a full Google Maps URL that contains coordinates, or use Search instead.');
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
