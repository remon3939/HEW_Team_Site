import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";
import "./Header.css";

interface SearchBarProps {
  value: string;
  onValueChange: (v: string) => void;
  onSearch?: (query: string) => void; // Enter/クリックで発火
}

const SearchBar: React.FC<SearchBarProps> = ({ value, onValueChange, onSearch }) => {
  const handleSearch = () => {
    onSearch?.(value.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <div className="searchBarContainer">
      <input
        id="search-input"
        type="text"
        placeholder="商品を検索..."
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        onKeyDown={handleKeyDown}   // onKeyPressより安定
        className="searchInput"
      />
      <FontAwesomeIcon icon={faSearch} onClick={handleSearch} className="searchIcon" />
    </div>
  );
};

export default SearchBar;
