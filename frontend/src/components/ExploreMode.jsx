import { useState, useEffect } from 'react';
import { Globe, Compass, ArrowRight } from 'lucide-react';
import AirportInput from './AirportInput';

const ExploreMode = ({ origin, onOriginChange }) => {
    const [destinations, setDestinations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (origin && origin.length === 3) {
            fetchDestinations();
        }
    }, [origin]);

    const fetchDestinations = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`http://localhost:8000/api/flights/inspiration?origin=${origin}`);
            if (!response.ok) throw new Error("Could not load inspiration data.");
            const data = await response.json();
            setDestinations(data.slice(0, 12)); // Show top 12
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-entrance">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '3rem' }}>
                <div style={{ padding: '0.75rem', background: 'var(--primary-glow)', borderRadius: '1rem' }}>
                    <Compass size={24} color="var(--primary)" />
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                        <h2 style={{ fontSize: '1.75rem', fontWeight: '900', margin: 0 }}>Explore from</h2>
                        <div style={{ width: '300px' }}>
                            <AirportInput
                                value={origin}
                                onChange={onOriginChange}
                                placeholder="Origin (e.g. BER)"
                            />
                        </div>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Discover the best deals available right now.</p>
                </div>
            </div>

            {(!origin || origin.length !== 3) ? (
                <div style={{ textAlign: 'center', padding: '4rem', opacity: 0.5 }}>
                    <Globe size={48} style={{ marginBottom: '1rem' }} />
                    <h3>Enter your home airport above to unlock deals.</h3>
                </div>
            ) : loading ? (
                <div style={{ textAlign: 'center', padding: '4rem' }}>Optimizing travel opportunities...</div>
            ) : (
                <div className="flight-grid">
                    {destinations.map((dest, idx) => (
                        <div key={idx} className="glass-panel flight-card-premium shadow-hover" style={{ cursor: 'pointer' }}>
                            <div style={{ height: '140px', background: 'rgba(255,255,255,0.05)', borderRadius: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                                <img
                                    src={`https://source.unsplash.com/400x300/?${dest.destination},landmark,travel`}
                                    alt={dest.destination}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }}
                                />
                                <div style={{ position: 'absolute', top: '1rem', right: '1rem', padding: '0.4rem 0.8rem', background: 'var(--bg-card)', borderRadius: '0.5rem', fontWeight: 'bold' }}>
                                    {dest.price.total} {dest.price.currency}
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <div style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>To {dest.destination}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Departure: {dest.departureDate}</div>
                                </div>
                                <div style={{ padding: '0.5rem', background: 'var(--glass)', borderRadius: '50%' }}>
                                    <ArrowRight size={18} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {error && <div style={{ color: '#ef4444', marginTop: '2rem' }}>{error} - (Sandbox Environment Limited)</div>}
        </div>
    );
};

export default ExploreMode;
