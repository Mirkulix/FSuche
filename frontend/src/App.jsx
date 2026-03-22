import { useState } from 'react';
import SearchForm from './components/SearchForm';
import FlightList from './components/FlightList';
import ExploreMode from './components/ExploreMode';
import { Search, Compass, ShieldCheck } from 'lucide-react';
import './index.css';

function App() {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('search'); // 'search' or 'explore'
  const [homeAirport, setHomeAirport] = useState('');

  const handleLogin = () => {
    setIsLoggedIn(true);
    setCurrentUser("B. Barisic");
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
  };

  const handleSearch = async (searchData) => {
    setLoading(true);
    setError(null);
    setHomeAirport(searchData.origin);
    try {
      const { origin, destination, departureDate, returnDate } = searchData;
      let url = `http://localhost:8000/api/flights?origin=${origin}&destination=${destination}&departureDate=${departureDate}&adults=1`;

      if (returnDate) {
        url += `&returnDate=${returnDate}`;
      }

      const response = await fetch(url);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'No flights found for this route in the Test Environment.');
      }
      const data = await response.json();
      if (data.length === 0) {
        throw new Error('No results. Try MAD to JFK or LON to PAR on a future date (Amadeus Sandbox limit).');
      }
      setFlights(data);
    } catch (err) {
      setError(err.message);
      setFlights([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <nav className="nav-bar">
        <a href="/" className="logo">FSuche</a>

        <div className="glass-card" style={{ padding: '0.4rem', borderRadius: '1rem', display: 'flex', gap: '0.5rem', margin: 0 }}>
          <button
            onClick={() => setActiveTab('search')}
            style={{
              background: activeTab === 'search' ? 'var(--primary)' : 'transparent',
              padding: '0.5rem 1rem',
              fontSize: '0.9rem',
              color: activeTab === 'search' ? 'white' : 'var(--text-secondary)'
            }}
          >
            <Search size={16} /> Search
          </button>
          <button
            onClick={() => setActiveTab('explore')}
            style={{
              background: activeTab === 'explore' ? 'var(--primary)' : 'transparent',
              padding: '0.5rem 1rem',
              fontSize: '0.9rem',
              color: activeTab === 'explore' ? 'white' : 'var(--text-secondary)'
            }}
          >
            <Compass size={16} /> Explore
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          {isLoggedIn ? (
            <div className="glass-card" style={{ padding: '0.4rem 0.825rem', display: 'flex', alignItems: 'center', gap: '0.75rem', margin: 0 }}>
              <div style={{ width: '28px', height: '28px', background: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold' }}>
                B
              </div>
              <span style={{ fontSize: '0.9rem' }}>{currentUser}</span>
              <button onClick={handleLogout} style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                Logout
              </button>
            </div>
          ) : (
            <button onClick={handleLogin} style={{ background: 'var(--glass)', border: '1px solid var(--border)', fontSize: '0.9rem' }}>
              Sign In
            </button>
          )}
        </div>
      </nav>

      <main className="animate-entrance">
        {activeTab === 'search' ? (
          <>
            <div className="glass-panel" style={{ padding: '2rem', marginBottom: '4rem' }}>
              <SearchForm onSearch={handleSearch} />
            </div>

            {error && (
              <div className="glass-panel animate-entrance" style={{ marginTop: '2rem', borderLeft: '4px solid #ef4444', color: '#ef4444', padding: '1.5rem' }}>
                {error}
              </div>
            )}

            <FlightList flights={flights} loading={loading} />
          </>
        ) : (
          <ExploreMode origin={homeAirport} onOriginChange={setHomeAirport} />
        )}
      </main>

      <footer style={{ marginTop: '5rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.875rem', opacity: 0.5 }}>
        <p>&copy; 2026 FSuche Premium Meta-Search</p>
      </footer>
    </div>
  );
}

export default App;
