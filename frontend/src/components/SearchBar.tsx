import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/free-solid-svg-icons';
import './Header.css';



// 完成2025.11.26



// この三点インストールしないと動かない

// npm install @fortawesome/fontawesome-svg-core

// npm install @fortawesome/free-solid-svg-icons

// npm install @fortawesome/react-fontawesome



interface SearchBarProps {
  onSearchChange?: (query: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearchChange }) => {

  const [query, setQuery] = useState('');



  const handleSearch = () => {
    if (onSearchChange) {
      onSearchChange(query);
    } else {
      alert(`検索ワード: ${query}`);
    }
  };

  
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };



  return (
    <div className="searchBarContainer">
      <input
        id="search-input"
        type="text"
        placeholder="商品を検索..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyPress={handleKeyPress}
        className="searchInput"
      />
      <FontAwesomeIcon
        icon={faSearch}
        onClick={handleSearch}
        className="searchIcon"
      />
    </div>
  );

};



export default SearchBar;

