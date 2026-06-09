import { useState } from 'react';
import { useItineraryStore } from '../store/itineraryStore';

export default function CreateTrip() {
  const { createTrip } = useItineraryStore();
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleCreate = () => {
    if (!name || !startDate || !endDate) return;
    createTrip(name, startDate, endDate);
  };

  return (
    <div className="empty-state">
      <h2>Create New Trip</h2>
      <p>Set up your travel dates to begin planning.</p>
      
      <div style={{ width: '100%', maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 16, marginTop: 24, textAlign: 'left' }}>
        <div>
          <label style={{display:'block', marginBottom:8, fontSize:13, color:'var(--text-secondary)'}}>Trip Name</label>
          <input type="text" placeholder="e.g. Summer in Paris" value={name} onChange={e=>setName(e.target.value)} />
        </div>
        <div style={{display:'flex', gap:16}}>
          <div style={{flex:1}}>
            <label style={{display:'block', marginBottom:8, fontSize:13, color:'var(--text-secondary)'}}>Start Date</label>
            <input type="date" value={startDate} onChange={e=>setStartDate(e.target.value)} />
          </div>
          <div style={{flex:1}}>
            <label style={{display:'block', marginBottom:8, fontSize:13, color:'var(--text-secondary)'}}>End Date</label>
            <input type="date" value={endDate} onChange={e=>setEndDate(e.target.value)} />
          </div>
        </div>
        <button className="btn btn-primary" onClick={handleCreate} style={{marginTop: 16, padding: 12}}>Generate Itinerary</button>
      </div>
    </div>
  );
}
