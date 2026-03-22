import { useState, useEffect } from 'react';
import { ArrowRight, Clock, MapPin, Grid } from 'lucide-react';

const FlightDetails = ({ flight, onClose }) => {
    const [seatMap, setSeatMap] = useState(null);
    const [loadingSeats, setLoadingSeats] = useState(false);

    useEffect(() => {
        fetchSeatMap();
    }, [flight]);

    const fetchSeatMap = async () => {
        setLoadingSeats(true);
        try {
            // The seatmap API expects the flight offer object
            const response = await fetch(`http://localhost:8000/api/flights/seatmap`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(flight)
            });
            if (response.ok) {
                const data = await response.json();
                setSeatMap(data);
            }
        } catch (e) {
            console.warn("SeatMap not available in test environment.");
        } finally {
            setLoadingSeats(false);
        }
    };
    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(4px)'
        }}>
            <div className="glass-panel animate-entrance" style={{ maxWidth: '700px', width: '95%', maxHeight: '90vh', overflowY: 'auto', position: 'relative', padding: '3rem' }}>
                <button onClick={onClose} style={{ position: 'absolute', right: '1.5rem', top: '1.5rem', background: 'rgba(255,255,255,0.05)', padding: '0.5rem', width: '40px', height: '40px', borderRadius: '50%' }}>✕</button>

                <h2 style={{ fontSize: '2rem', fontWeight: '900', marginBottom: '2.5rem', letterSpacing: '-0.02em' }}>
                    Itinerary Details
                </h2>

                {flight.itineraries.map((itinerary, iIdx) => (
                    <div key={iIdx} style={{ marginBottom: '2rem', padding: '1rem', border: '1px solid var(--border)', borderRadius: '0.75rem' }}>
                        <div style={{ fontWeight: 'bold', marginBottom: '1rem', color: 'var(--primary)' }}>
                            {iIdx === 0 ? 'Outbound' : 'Return'} • {itinerary.duration.replace('PT', '').toLowerCase()}
                        </div>

                        {itinerary.segments.map((segment, sIdx) => (
                            <div key={segment.id}>
                                <div style={{ display: 'flex', gap: '1rem', position: 'relative' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--primary)' }}></div>
                                        <div style={{ width: '2px', flex: 1, background: 'var(--border)', minHeight: '40px' }}></div>
                                        {sIdx === itinerary.segments.length - 1 && <div style={{ width: '12px', height: '12px', borderRadius: '50%', border: '2px solid var(--primary)' }}></div>}
                                    </div>

                                    <div style={{ flex: 1, paddingBottom: sIdx === itinerary.segments.length - 1 ? 0 : '1.5rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ fontWeight: 'bold' }}>{segment.departure.iataCode}</span>
                                            <span style={{ color: 'var(--text-muted)' }}>{new Date(segment.departure.at).toLocaleString()}</span>
                                        </div>
                                        <div style={{ fontSize: '0.875rem', margin: '0.25rem 0' }}>Flight {segment.carrierCode} {segment.number}</div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                                            <span style={{ fontWeight: 'bold' }}>{segment.arrival.iataCode}</span>
                                            <span style={{ color: 'var(--text-muted)' }}>{new Date(segment.arrival.at).toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>

                                {sIdx < itinerary.segments.length - 1 && (
                                    <div style={{ margin: '1rem 0 1rem 2.5rem', color: 'var(--accent)', fontSize: '0.8rem', fontStyle: 'italic' }}>
                                        Layover: {segment.arrival.iataCode}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ))}

                <div style={{ marginTop: '2.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                        <Grid size={18} /> <span style={{ fontWeight: '600' }}>Seat Configuration Preview</span>
                    </div>
                    {loadingSeats ? (
                        <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '1rem', textAlign: 'center', fontSize: '0.8rem' }}>
                            Accessing airline cabin layout...
                        </div>
                    ) : seatMap ? (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '0.5rem', padding: '1.5rem', background: 'rgba(0,0,0,0.3)', borderRadius: '1rem' }}>
                            {/* Simplified Seat Visualization */}
                            {[...Array(24)].map((_, i) => (
                                <div key={i} style={{
                                    height: '30px',
                                    background: i % 7 === 0 ? 'rgba(239, 68, 68, 0.4)' : 'var(--primary-glow)',
                                    borderRadius: '4px',
                                    border: '1px solid var(--glass-border)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '0.6rem',
                                    opacity: i % 7 === 0 ? 0.3 : 1
                                }}>
                                    {String.fromCharCode(65 + (i % 6))}{Math.floor(i / 6) + 12}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ padding: '1.5rem', background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '1rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            Seat selection is managed by the airline after booking.
                            <span style={{ display: 'block', fontSize: '0.7rem', marginTop: '0.5rem' }}>Typical layout: 3-3 Configuration</span>
                        </div>
                    )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '3rem', padding: '2rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '1.5rem', border: '1px solid var(--primary-glow)' }}>
                    <div>
                        <div style={{ fontSize: '2rem', fontWeight: '900', color: 'white' }}>{flight.price.total} {flight.price.currency}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Best available price</div>
                    </div>
                    <button onClick={() => window.open(`https://www.google.com/flights?q=flights+from+${flight.itineraries[0].segments[0].departure.iataCode}+to+${flight.itineraries[0].segments[flight.itineraries[0].segments.length - 1].arrival.iataCode}`, '_blank')} style={{ padding: '1.25rem 2.5rem' }}>
                        Book Now
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FlightDetails;
