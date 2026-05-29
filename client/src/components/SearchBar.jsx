function SearchBar({ value, onChange }) {
  return (
    <div className="searchbar-wrap">
      <span className="searchbar-icon">🔍</span>
      <input
        className="searchbar-input"
        type="text"
        placeholder="Пошук за маркою, моделлю або описом..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button className="searchbar-clear" onClick={() => onChange("")}>
          ✕
        </button>
      )}
    </div>
  );
}

export default SearchBar;