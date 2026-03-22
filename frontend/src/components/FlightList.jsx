import { useState, useEffect } from 'react';
import FlightDetails from './FlightDetails';
import { Info, ExternalLink, Clock, TrendingDown, TrendingUp, AlertCircle } from 'lucide-react';

const FlightList = ({ flights, loading }) => {
    const [selectedFlight, setSelectedFlight] = useState(null);
    const [comparisonList, setComparisonList] = useState([]);
    const [priceInsights, setPriceInsights] = useState(null);

    useEffect(() => {
        if (flights.length > 0) {
            fetchPriceInsights();
        }
    }, [flights]);

    const fetchPriceInsights = async () => {
        try {
            const f = flights[0];
            const origin = f.itineraries[0].segments[0].departure.iataCode;
            const dest = f.itineraries[0].segments[f.itineraries[0].segments.length - 1].arrival.iataCode;
            const date = f.itineraries[0].segments[0].departure.at.split('T')[0];

            const response = await fetch(`http://localhost:8000/api/flights/price-analysis?origin=${origin}&destination=${dest}&departureDate=${date}`);
            if (response.ok) {
                const data = await response.json();
                setPriceInsights(data[0]); // Take first metric
            }
        } catch (e) {
            console.warn("Price metrics not available for this route.");
        }
    };

    const toggleCompare = (flightId) => {
        setComparisonList(prev =>
            prev.includes(flightId) ? prev.filter(id => id !== flightId) : [...prev, flightId]
        );
    };
    if (loading) {
        return (
            <div style={{ textAlign: 'center', marginTop: '3rem' }}>
                <div className="animate-fade" style={{ color: 'var(--text-muted)' }}>Searching for the best deals...</div>
            </div>
        );
    }

    if (!flights || flights.length === 0) {
        return null;
    }

    return (
        <div className="animate-entrance" style={{ marginTop: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '900' }}>Best Offers</h2>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    {flights.length} Connections Found
                </div>
            </div>

            <div className="flight-grid">
                {flights.map((flight) => (
                    <div key={flight.id} className="glass-panel flight-card-premium shadow-hover" style={{
                        opacity: comparisonList.includes(flight.id) ? 1 : 0.8,
                        border: comparisonList.includes(flight.id) ? '1px solid var(--primary)' : '1px solid var(--glass-border)',
                        background: comparisonList.includes(flight.id) ? 'rgba(99, 102, 241, 0.15)' : 'var(--bg-card)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                            <div>
                                <div className="price-tag">{flight.price.total} {flight.price.currency}</div>
                                {priceInsights && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.7rem', marginTop: '0.4rem', fontWeight: '800', color: parseFloat(flight.price.total) < parseFloat(priceInsights.priceMetrics[0].amount) ? 'var(--accent)' : 'var(--text-secondary)' }}>
                                        {parseFloat(flight.price.total) < parseFloat(priceInsights.priceMetrics[0].amount) ? <TrendingDown size={12} /> : <AlertCircle size={12} />}
                                        {parseFloat(flight.price.total) < parseFloat(priceInsights.priceMetrics[0].amount) ? 'GREAT DEAL (BELOW AVG)' : 'MARKET PRICE'}
                                    </div>
                                )}
                            </div>
                            <input
                                type="checkbox"
                                checked={comparisonList.includes(flight.id)}
                                onChange={() => toggleCompare(flight.id)}
                                title="Select to compare"
                            />
                        </div>
                        {flight.itineraries.map((itinerary, idx) => (
                            <div key={idx} style={{ padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '1rem', marginBottom: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <span style={{ fontWeight: '600', fontSize: '1.1rem' }}>
                                        {itinerary.segments[0].departure.at.split('T')[1].substring(0, 5)} → {itinerary.segments[itinerary.segments.length - 1].arrival.at.split('T')[1].substring(0, 5)}
                                    </span>
                                    <span style={{ color: 'var(--accent)', fontSize: '0.8rem', fontWeight: '800' }}>
                                        {itinerary.segments.length - 1 === 0 ? 'DIRECT' : `${itinerary.segments.length - 1} STOP(S)`}
                                    </span>
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Clock size={12} /> {itinerary.duration.replace('PT', '').toLowerCase()}
                                </div>
                            </div>
                        ))}

                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem' }}>
                            <button
                                onClick={() => setSelectedFlight(flight)}
                                style={{ flex: 1, background: 'rgba(148, 163, 184, 0.1)', border: '1px solid var(--glass-border)', color: 'white' }}
                            >
                                <Info size={16} /> Details
                            </button>
                            <button
                                onClick={() => window.open(`https://www.google.com/flights?q=flights+from+${flight.itineraries[0].segments[0].departure.iataCode}+to+${flight.itineraries[0].segments[flight.itineraries[0].segments.length - 1].arrival.iataCode}`, '_blank')}
                                style={{ flex: 1 }}
                            >
                                <ExternalLink size={16} /> Book
                            </button>
                        </div>
                    </div>
                ))}
            </div>


            {selectedFlight && (
                <FlightDetails
                    flight={selectedFlight}
                    onClose={() => setSelectedFlight(null)}
                />
            )}
        </div>
    );
};

export default FlightList;
