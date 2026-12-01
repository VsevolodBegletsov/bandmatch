import React, { useState, useEffect } from 'react';
import { profileAPI } from '../api/client';
import ProfileCard from '../components/Profile/ProfileCard';
import ProfileEditor from '../components/Profile/ProfileEditor';
import Navbar from '../components/Navbar';

const ProfilePage = () => {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editingProfile, setEditingProfile] = useState(null);

  useEffect(() => {
    profileAPI.list()
      .then((response) => {
        if (response.data.success) {
          setProfiles(response.data.data.profiles || []);
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching profiles:', error);
        setLoading(false);
      });
  }, []);

  const handleCreate = () => {
    setEditingProfile(null);
    setEditing(true);
  };

  const handleEdit = (profile) => {
    setEditingProfile(profile);
    setEditing(true);
  };

  const handleSave = (profileData) => {
    setEditing(false);
    setEditingProfile(null);
    profileAPI.list()
      .then((response) => {
        if (response.data.success) {
          setProfiles(response.data.data.profiles || []);
        }
      });
  };

  const handleCancel = () => {
    setEditing(false);
    setEditingProfile(null);
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '20px' }}>Загрузка...</div>;

  return (
    <>
      <Navbar />
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h1>Профили музыкантов</h1>
          {!editing && (
            <button
              onClick={handleCreate}
              style={{ background: '#2196f3', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer' }}
            >
              Создать профиль
            </button>
          )}
        </div>

        {editing && (
          <ProfileEditor
            initialData={editingProfile}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        )}

        {!editing && profiles.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
            {profiles.map((profile) => (
              <ProfileCard
                key={profile.id}
                profile={profile}
                onEdit={handleEdit}
              />
            ))}
          </div>
        )}

        {!editing && profiles.length === 0 && (
          <p style={{ textAlign: 'center', color: '#666' }}>Профилей пока нет. Создайте первый профиль!</p>
        )}
      </div>
    </>
  );
};

export default ProfilePage;
