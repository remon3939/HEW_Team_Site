import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/free-solid-svg-icons';

const SearchBar: React.FC = () => {
  const [query, setQuery] = useState('');

  const handleSearch = () => {
    alert(`検索ワード: ${query}`);
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      backgroundColor: '#f9f9f9'
    }}>
      
      {/* 🔍 検索バーを relative にしてアイコンを中に入れる */}
      <div style={{ position: 'relative', width: '320px' }}>
  <input
    type="text"
    placeholder="商品を検索..."
    value={query}
    onChange={(e) => setQuery(e.target.value)}
    style={{
      width: '100%',
      padding: '10px',
      paddingRight: '10px',
      fontSize: '16px',
      border: '1px solid #ccc',
      borderRadius: '8px'
    }}
  />

  <FontAwesomeIcon
    icon={faSearch}
    onClick={handleSearch}
    style={{
      position: 'absolute',
      right: '2px',
      top: '50%',
      transform: 'translateY(-50%)',
      cursor: 'pointer',
      color: '#555',
      fontSize: '18px'
    }}
  />
</div>

    </div>
  );
};

export default SearchBar;
