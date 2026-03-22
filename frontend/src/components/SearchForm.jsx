import { useState } from 'react';
import AirportInput from './AirportInput';
import { Search } from 'lucide-react';

const SearchForm = ({ onSearch }) => {
    const [origin, setOrigin] = useState('');
    const [destination, setDestination] = useState('');
    const [departureDate, setDepartureDate] = useState('');
    const [returnDate, setReturnDate] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        onSearch({ origin, destination, departureDate, returnDate });
    };

    return (
        <div className="glass-card animate-fade">
            <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                <AirportInput
                    label="From"
                    placeholder="Origin City/Airport"
                    value={origin}
                    onChange={setOrigin}
                />
                <AirportInput
                    label="To"
                    placeholder="Destination City/Airport"
                    value={destination}
                    onChange={setDestination}
                />
                <div>
                    <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Departure</label>
                    <input
                        type="date"
                        value={departureDate}
                        onChange={(e) => setDepartureDate(e.target.value)}
                        required
                        style={{ display: 'block' }}
                    />
                </div>
                <div>
                    <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Return (Optional)</label>
                    <input
                        type="date"
                        value={returnDate}
                        onChange={(e) => setReturnDate(e.target.value)}
                        style={{ display: 'block' }}
                    />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gridColumn: '1 / -1' }}>
                    <button type="submit" style={{ width: '100%', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                        <Search size={20} />
                        Search Flights
                    </button>
                </div>
            </form>
        </div>
    );
};

export default SearchForm;
