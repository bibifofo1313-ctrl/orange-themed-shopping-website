import type { FilterState, ProductCondition, SortOption } from "../types";

interface ProductFiltersProps {
  brands: string[];
  conditions: ProductCondition[];
  filters: FilterState;
  priceBounds: [number, number];
  onChange: (filters: FilterState) => void;
}

const sortOptions: Array<{ value: SortOption; label: string }> = [
  { value: "featured", label: "מומלצים" },
  { value: "price-low", label: "מחיר: מהנמוך לגבוה" },
  { value: "price-high", label: "מחיר: מהגבוה לנמוך" },
  { value: "speed", label: "ביצועים: מהירות" },
  { value: "newest", label: "הכי חדש בזירה" },
];

export function ProductFilters({
  brands,
  conditions,
  filters,
  priceBounds,
  onChange,
}: ProductFiltersProps) {
  const [minBound, maxBound] = priceBounds;

  const toggleBrand = (brand: string, checked: boolean) => {
    const nextBrands = checked
      ? [...filters.brands, brand]
      : filters.brands.filter((entry) => entry !== brand);

    onChange({ ...filters, brands: nextBrands });
  };

  const toggleCondition = (condition: ProductCondition, checked: boolean) => {
    const nextConditions = checked
      ? [...filters.conditions, condition]
      : filters.conditions.filter((entry) => entry !== condition);

    onChange({ ...filters, conditions: nextConditions });
  };

  const setSort = (sortBy: SortOption) => {
    onChange({ ...filters, sortBy });
  };

  const setMinPrice = (nextMin: number) => {
    onChange({
      ...filters,
      priceRange: [Math.min(nextMin, filters.priceRange[1]), filters.priceRange[1]],
    });
  };

  const setMaxPrice = (nextMax: number) => {
    onChange({
      ...filters,
      priceRange: [filters.priceRange[0], Math.max(nextMax, filters.priceRange[0])],
    });
  };

  const clearFilters = () => {
    onChange({
      brands: [],
      conditions: [],
      priceRange: priceBounds,
      query: filters.query,
      sortBy: "featured",
    });
  };

  const hasActiveFilters =
    filters.brands.length > 0 ||
    filters.conditions.length > 0 ||
    filters.priceRange[0] !== minBound ||
    filters.priceRange[1] !== maxBound ||
    filters.sortBy !== "featured";

  return (
    <aside className="filters-panel" aria-label="פילטרים למוצרים">
      {hasActiveFilters ? (
        <section className="filters-card">
          <div className="filters-card__header">
            <h2>פילטרים פעילים</h2>
            <button className="text-button" type="button" onClick={clearFilters}>
              איפוס
            </button>
          </div>
          <div className="chip-list">
            {filters.brands.map((brand) => (
              <button
                key={brand}
                className="chip"
                type="button"
                onClick={() => toggleBrand(brand, false)}
              >
                {brand}
                <span aria-hidden="true">×</span>
              </button>
            ))}
            {filters.conditions.map((condition) => (
              <button
                key={condition}
                className="chip"
                type="button"
                onClick={() => toggleCondition(condition, false)}
              >
                {condition}
                <span aria-hidden="true">×</span>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <section className="filters-card">
        <h2>סידור</h2>
        <div className="sort-list">
          {sortOptions.map((option) => (
            <button
              key={option.value}
              className={filters.sortBy === option.value ? "sort-pill sort-pill--active" : "sort-pill"}
              type="button"
              onClick={() => setSort(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className="filters-card">
        <h2>מותג</h2>
        <div className="checkbox-list">
          {brands.map((brand) => {
            const checked = filters.brands.includes(brand);
            return (
              <label key={brand} className="checkbox-row">
                <input
                  checked={checked}
                  type="checkbox"
                  onChange={(event) => toggleBrand(brand, event.target.checked)}
                />
                <span>{brand}</span>
              </label>
            );
          })}
        </div>
      </section>

      <section className="filters-card">
        <h2>מצב</h2>
        <div className="checkbox-list">
          {conditions.map((condition) => {
            const checked = filters.conditions.includes(condition);
            return (
              <label key={condition} className="checkbox-row">
                <input
                  checked={checked}
                  type="checkbox"
                  onChange={(event) => toggleCondition(condition, event.target.checked)}
                />
                <span>{condition}</span>
              </label>
            );
          })}
        </div>
      </section>

      <section className="filters-card">
        <h2>טווח מחיר</h2>
        <div className="range-stack">
          <label className="range-field">
            <span>מינימום</span>
            <input
              max={filters.priceRange[1]}
              min={minBound}
              step={10}
              type="range"
              value={filters.priceRange[0]}
              onChange={(event) => setMinPrice(Number(event.target.value))}
            />
            <strong>₪{filters.priceRange[0]}</strong>
          </label>
          <label className="range-field">
            <span>מקסימום</span>
            <input
              max={maxBound}
              min={filters.priceRange[0]}
              step={10}
              type="range"
              value={filters.priceRange[1]}
              onChange={(event) => setMaxPrice(Number(event.target.value))}
            />
            <strong>₪{filters.priceRange[1]}</strong>
          </label>
        </div>
      </section>
    </aside>
  );
}
