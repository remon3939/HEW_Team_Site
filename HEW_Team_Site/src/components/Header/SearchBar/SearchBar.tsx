import React, { useState } from 'react';

const SearchBar: React.FC = () => {
  const [query, setQuery] = useState('');

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      // height: '100vh',
      // backgroundColor: '#f9f9f9'
    }}>
      <input
        type="text"
        placeholder="商品を検索..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{
          width: '400px',
          padding: '10px',
          fontSize: '16px',
          border: '1px solid #ccc',
          borderRadius: '8px'
        }}
      />
    </div>
  );
};

export default SearchBar;
