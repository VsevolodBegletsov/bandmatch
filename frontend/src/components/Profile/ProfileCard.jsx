import React from 'react';

const ProfileCard = ({ profile, onEdit, onLike }) => {
  if (!profile) return null;

  const isLiked = profile.is_liked || false;

  return (
    <div style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '16px', width: '300px' }}>
      <img
        src={`https://via.placeholder.com/200`}
        alt={profile.full_name}
        style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '4px' }}
      />
      <h3 style={{ marginTop: '16px', marginBottom: '8px' }}>{profile.full_name}</h3>
      <p style={{ color: '#666', fontSize: '14px' }}>{profile.bio || ''}</p>
      
      {profile.instruments && profile.instruments.length > 0 && (
        <div style={{ margin: '8px 0' }}>
          <strong>Инструменты:</strong>
          <ul style={{ marginLeft: '16px', color: '#444' }}>
            {profile.instruments.map((inst, i) => (
              <li key={i}>{inst}</li>
            ))}
          </ul>
        </div>
      )}

      {profile.genres && profile.genres.length > 0 && (
        <div style={{ margin: '8px 0' }}>
          <strong>Жанры:</strong>
          <span style={{ display: 'inline-block', background: '#e0e0e0', padding: '4px 8px', borderRadius: '4px', marginLeft: '4px' }}>
            {profile.genres.join(', ')}
          </span>
        </div>
      )}

      <div style={{ marginTop: '16px', display: 'flex', gap: '8px' }}>
        {onEdit && (
          <button
            onClick={() => onEdit(profile)}
            style={{
              flex: 1,
              padding: '8px',
              background: '#ff9800',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Редактировать
          </button>
        )}
        <button
          onClick={() => onLike?.(profile.id)}
          style={{
            flex: 1,
            padding: '8px',
            background: isLiked ? '#f44336' : '#2196f3',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          {isLiked ? 'Нравится' : 'Нравится'}
        </button>
      </div>
    </div>
  );
};

export default ProfileCard;
