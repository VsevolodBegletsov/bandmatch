import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';

const FeedPage = () => {
  const [profiles, setProfiles] = useState([]);
  const [filters, setFilters] = useState({ genres: [], instruments: [] });

  useEffect(() => {
    // Fetch feed data from API
    fetch('http://localhost:8000/api/v1/feed/')
      .then(response => response.json())
      .then(data => setProfiles(data.profiles || []))
      .catch(console.error);
  }, [filters]);

  return (
    <>
      <Navbar />
      <div style={{ padding: '16px' }}>
        <h1>Лента профилей</h1>
        
        {/* Filters */}
        <div style={{ marginBottom: '16px', background: '#fff', padding: '16px', borderRadius: '8px' }}>
          <h3>Фильтры</h3>
          {['rock', 'pop', 'jazz'].map(genre => (
            <label key={genre} style={{ marginRight: '16px', display: 'inline-block' }}>
              <input
                type="checkbox"
                checked={filters.genres.includes(genre)}
                onChange={() => {
                  const newFilters = filters.genres.includes(genre)
                    ? filters.genres.filter(g => g !== genre)
                    : [...filters.genres, genre];
                  setFilters(prev => ({ ...prev, genres: newFilters }));
                }}
              />
              {genre}
            </label>
          ))}
        </div>

        {/* Profile cards */}
        <div>
          {profiles.map(profile => (
            <ProfileCard key={profile.id} profile={profile} />
          ))}
        </div>
      </div>
    </>
  );
};

export default FeedPage;
