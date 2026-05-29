import { useEffect, useState, useRef } from "react";
import { getCars } from "../api/carsApi";
import CarCard from "../components/CarCard";
import SearchBar from "../components/SearchBar";
import "../styles/Cars.css";
import "../styles/HomeSlider.css";

const HERO_SLIDES = [
  { bg: "http://localhost:5000/upload/bmw_5series_2019.jpg",      label: "Знайди своє авто мрії" },
  { bg: "http://localhost:5000/upload/mercedes_eclass_2021.jpg",  label: "Тисячі пропозицій щодня" },
  { bg: "http://localhost:5000/upload/toyota_camry_2020.jpg",     label: "Продай швидко та вигідно" },
];

function Home() {
  const [allCars, setAllCars] = useState([]);
  const [cars, setCars]       = useState([]);
  const [search, setSearch]   = useState("");
  const [filters, setFilters] = useState({ brand: "", minPrice: "", maxPrice: "", minYear: "", maxYear: "" });
  const [slide, setSlide]     = useState(0);
  const [fade, setFade]       = useState(true);
  const timerRef = useRef(null);

  useEffect(() => { loadCars(); }, []);

  // Живий пошук + фільтри — спрацьовують разом при кожній зміні
  useEffect(() => {
    applyAll(allCars, search, filters);
  }, [search, allCars]);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setSlide(s => (s + 1) % HERO_SLIDES.length);
        setFade(true);
      }, 400);
    }, 10000);
    return () => clearInterval(timerRef.current);
  }, []);

  const goToSlide = (idx) => {
    if (idx === slide) return;
    clearInterval(timerRef.current);
    setFade(false);
    setTimeout(() => { setSlide(idx); setFade(true); }, 400);
    timerRef.current = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setSlide(s => (s + 1) % HERO_SLIDES.length);
        setFade(true);
      }, 400);
    }, 10000);
  };

  const loadCars = async () => {
    const res = await getCars();
    setAllCars(res.data);
    setCars(res.data);
  };

  const applyAll = (base, searchVal, filtersVal) => {
    let f = [...base];

    // Пошуковий рядок — по марці, моделі та опису
    if (searchVal.trim()) {
      const q = searchVal.trim().toLowerCase();
      f = f.filter(c =>
        c.brand.toLowerCase().includes(q) ||
        c.model.toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q)
      );
    }

    // Фільтри
    if (filtersVal.brand)    f = f.filter(c => c.brand.toLowerCase().includes(filtersVal.brand.toLowerCase()));
    if (filtersVal.minPrice) f = f.filter(c => c.price >= Number(filtersVal.minPrice));
    if (filtersVal.maxPrice) f = f.filter(c => c.price <= Number(filtersVal.maxPrice));
    if (filtersVal.minYear)  f = f.filter(c => c.year  >= Number(filtersVal.minYear));
    if (filtersVal.maxYear)  f = f.filter(c => c.year  <= Number(filtersVal.maxYear));

    setCars(f);
  };

  const handleFilterChange = (e) => {
    const updated = { ...filters, [e.target.name]: e.target.value };
    setFilters(updated);
  };

  const applyFilters = () => applyAll(allCars, search, filters);

  const resetAll = () => {
    setSearch("");
    setFilters({ brand: "", minPrice: "", maxPrice: "", minYear: "", maxYear: "" });
    setCars(allCars);
  };

  return (
    <div>
      {/* ─── HERO SLIDER ─── */}
      <div
        className={`home-hero home-hero--slider ${fade ? "hero-fade-in" : "hero-fade-out"}`}
        style={{ backgroundImage: `url('${HERO_SLIDES[slide].bg}')` }}
      >
        <div className="hero-dots">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              className={`hero-dot ${i === slide ? "active" : ""}`}
              onClick={() => goToSlide(i)}
              aria-label={`Слайд ${i + 1}`}
            />
          ))}
        </div>
        <div className="hero-progress" key={slide}>
          <div className="hero-progress-bar" />
        </div>
      </div>

      {/* ─── SEARCHBAR ─── */}
      <div style={{ maxWidth: 1200, margin: "20px auto 0", padding: "0 20px" }}>
        <SearchBar value={search} onChange={setSearch} />
      </div>

      {/* ─── FILTERS ─── */}
      <div className="filters">
        <input name="brand"    placeholder="Марка (BMW, Audi...)" value={filters.brand}    onChange={handleFilterChange} />
        <input name="minPrice" placeholder="Ціна від $"           value={filters.minPrice} onChange={handleFilterChange} />
        <input name="maxPrice" placeholder="Ціна до $"            value={filters.maxPrice} onChange={handleFilterChange} />
        <input name="minYear"  placeholder="Рік від"              value={filters.minYear}  onChange={handleFilterChange} />
        <input name="maxYear"  placeholder="Рік до"               value={filters.maxYear}  onChange={handleFilterChange} />
        <button onClick={applyFilters}>Фільтрувати</button>
        <button onClick={resetAll}>Скинути</button>
      </div>

      {/* ─── CARS GRID ─── */}
      <div className="cars-container">
        {cars.length === 0
          ? <p style={{ padding: "20px", color: "#adb5bd" }}>Нічого не знайдено</p>
          : cars.map(car => <CarCard key={car.id} car={car} />)
        }
      </div>
    </div>
  );
}

export default Home;