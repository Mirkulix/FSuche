import { useState, useCallback, useEffect, useRef } from 'react';
import debounce from 'lodash/debounce';
import { Plane, MapPin } from 'lucide-react';

const AirportInput = ({ label, value, onChange, placeholder }) => {
    const [suggestions, setSuggestions] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const wrapperRef = useRef(null);

    const fetchSuggestions = useCallback(
        debounce(async (query) => {
            if (query.length < 2) {
                setSuggestions([]);
                return;
            }
            setLoading(true);
            try {
                const response = await fetch(`http://localhost:8000/api/airports?keyword=${query}`);
                const data = await response.json();
                setSuggestions(data.slice(0, 5)); // Show top 5
            } catch (error) {
                console.error("Error fetching airports:", error);
            } finally {
                setLoading(false);
            }
        }, 300),
        []
    );

    useEffect(() => {
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleInputChange = (e) => {
        const val = e.target.value;
        onChange(val);
        fetchSuggestions(val);
        setIsOpen(true);
    };

    const handleSelect = (airport) => {
        onChange(airport.iataCode);
        setIsOpen(false);
        setSuggestions([]);
    };

    return (
        <div ref={wrapperRef} style={{ position: 'relative' }}>
            <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{label}</label>
            <div style={{ position: 'relative' }}>
                <input
                    type="text"
                    placeholder={placeholder}
                    value={value}
                    onChange={handleInputChange}
                    onFocus={() => value.length >= 2 && setIsOpen(true)}
                    required
                />
                {loading && (
                    <div style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-1px)', fontSize: '0.75rem', color: 'var(--primary)' }}>
                        ...
                    </div>
                )}
            </div>

            {isOpen && suggestions.length > 0 && (
                <div className="glass-panel" style={{
                    position: 'absolute',
                    top: 'calc(100% + 1rem)',
                    left: 0,
                    right: 0,
                    zIndex: 100,
                    padding: '0.5rem',
                    animation: 'entrance 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
                }}>
                    {suggestions.map((item) => (
                        <div
                            key={item.id}
                            onClick={() => handleSelect(item)}
                            style={{
                                padding: '1rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '1rem',
                                borderRadius: '0.75rem',
                                transition: 'background 0.2s'
                            }}
                            className="suggestion-item"
                        >
                            <div style={{ padding: '0.5rem', background: 'var(--primary-glow)', borderRadius: '0.5rem' }}>
                                <Plane size={18} color="var(--primary)" />
                            </div>
                            <div>
                                <div style={{ fontSize: '1rem', fontWeight: 'bold' }}>{item.iataCode} — {item.name}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.address.cityName}, {item.address.countryName}</div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AirportInput;
