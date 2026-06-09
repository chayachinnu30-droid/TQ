import { useEffect, useState } from 'react';
import { useItineraryStore } from './store/itineraryStore';
import { Navigation, Clock, Trash2, Plus, GripVertical } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import CreateTrip from './components/CreateTrip';
import AddLocationDrawer from './components/AddLocationDrawer';

export default function App() {
  const { trip, days, destinationsByDay, isLoading, loadData, delayDestinations, skipDestination, reorderDestinations, startNewTrip } = useItineraryStore();
  
  const [activeDayId, setActiveDayId] = useState(null);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onDragEnd = (result) => {
    if (!result.destination) return;
    const { source, destination } = result;
    if (source.droppableId !== destination.droppableId) return; 
    
    reorderDestinations(source.droppableId, source.index, destination.index);
  };

  if (isLoading) return <div style={{padding: 24}}>Loading...</div>;

  if (!trip) {
    return <CreateTrip />;
  }

  let foundCurrent = false;

  return (
    <div style={{minHeight: '100vh', paddingBottom: 60}}>
      <div className="header">
        <div>
          <h2 style={{margin: 0}}>{trip.name}</h2>
          <p style={{fontSize: 13, color: 'var(--text-secondary)'}}>{trip.startDate} to {trip.endDate}</p>
        </div>
        <button className="btn btn-danger" onClick={startNewTrip} title="Reset">Reset</button>
      </div>

      <div className="container">
        <DragDropContext onDragEnd={onDragEnd}>
          {days.map(day => {
            const dests = destinationsByDay[day.id] || [];
            return (
              <div key={day.id} style={{marginBottom: 48}}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: 16}}>
                  <h3 style={{fontSize: 18}}>{new Date(day.date).toLocaleDateString(undefined, {weekday:'long', month:'short', day:'numeric'})}</h3>
                  <button className="btn btn-accent" onClick={() => setActiveDayId(day.id)}><Plus size={16}/> Add Location</button>
                </div>

                {dests.length === 0 ? (
                  <div style={{padding: 24, border: '1px dashed var(--border)', borderRadius: 10, textAlign:'center', color:'var(--text-secondary)'}}>
                    No destinations planned for this day.
                  </div>
                ) : (
                  <Droppable droppableId={day.id}>
                    {(provided) => (
                      <div {...provided.droppableProps} ref={provided.innerRef}>
                        {dests.map((dest, index) => {
                          const now = new Date();
                          const arrival = new Date(dest.arrival_time);
                          const departure = new Date(arrival.getTime() + dest.stay_duration_mins * 60000);
                          
                          let status = '';
                          if (dest.is_completed) {
                            status = 'completed';
                          } else if (!foundCurrent && now <= departure) {
                            status = 'current';
                            foundCurrent = true;
                          } else if (foundCurrent && dests[index-1] && dests[index-1].is_completed === false) {
                            status = 'next';
                          }

                          return (
                            <Draggable key={dest.id} draggableId={dest.id} index={index}>
                              {(provided) => (
                                <div ref={provided.innerRef} {...provided.draggableProps} style={{...provided.draggableProps.style, marginBottom: 16}}>
                                  <div className={`timeline-card ${status}`}>
                                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-start'}}>
                                      <div>
                                        <div style={{fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4}}>
                                          {arrival.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • Stay: {dest.stay_duration_mins} min
                                        </div>
                                        <h4 style={{fontSize: 16, marginBottom: 2}}>{dest.name}</h4>
                                        <p style={{fontSize: 13, color: 'var(--text-secondary)'}}>{dest.category}</p>
                                      </div>
                                      <div {...provided.dragHandleProps} style={{color:'var(--border)', cursor:'grab', padding: 8}}>
                                        <GripVertical size={20} />
                                      </div>
                                    </div>
                                    
                                    <div style={{display:'flex', gap:8, marginTop: 12}}>
                                      <button className="btn" onClick={() => window.open(`https://maps.google.com/?q=${dest.lat},${dest.lng}`)}>
                                        <Navigation size={14}/> Navigate
                                      </button>
                                      <button className="btn" onClick={() => delayDestinations(day.id, index, 15)}>
                                        <Clock size={14}/> Delay
                                      </button>
                                      <button className="btn btn-danger" onClick={() => skipDestination(day.id, dest.id)}>
                                        <Trash2 size={14}/> Skip
                                      </button>
                                    </div>
                                  </div>

                                  {index < dests.length - 1 && dests[index+1] && (
                                    <div className="routing-info">
                                      {dests[index+1].distance_from_prev_meters > 0 
                                        ? `${(dests[index+1].distance_from_prev_meters / 1000).toFixed(1)} km • ${dests[index+1].travel_time_from_prev_mins} min from previous stop`
                                        : 'Calculating route...'}
                                    </div>
                                  )}
                                </div>
                              )}
                            </Draggable>
                          );
                        })}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                )}
              </div>
            );
          })}
        </DragDropContext>
      </div>

      {activeDayId && <AddLocationDrawer dayId={activeDayId} onClose={() => setActiveDayId(null)} />}
    </div>
  );
}
