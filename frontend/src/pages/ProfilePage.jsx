import React, { useState, useEffect } from 'react';
import ProfileCard from '../components/Profile/ProfileCard';
import Navbar from '../components/Navbar';

const ProfilePage = () => {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch profiles from API
    fetch('http://localhost:8000/api/v1/profiles/')
      .then(response => response.json())
      .then(data => {
        setProfiles(data.profiles || []);
        setLoading(false);
      })
      .catch(error => console.error('Error fetching profiles:', error));
  }, []);

  if (loading) return <div>Загрузка...</div>;

  return (
    <>
      <Navbar />
      <div className="container">
        <h1>Профили музыкантов</h1>
        {profiles.map(profile => (
          <ProfileCard key={profile.id} profile={profile} />
        ))}
      </div>
    </>
  );
};

export default ProfilePage;
