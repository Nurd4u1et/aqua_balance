import { useCallback } from 'react';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ErrorState } from '../components/ui/ErrorState.jsx';
import { Pagination } from '../components/ui/Pagination.jsx';
import { SpeciesFilters } from '../components/species/SpeciesFilters.jsx';
import { SpeciesGrid } from '../components/species/SpeciesGrid.jsx';
import { SpeciesSearch } from '../components/species/SpeciesSearch.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { useSpeciesQuery } from '../hooks/useSpeciesQuery.js';
import { getSpeciesFacets } from '../services/speciesService.js';
import styles from './SpeciesPage.module.css';

const filterKeys = ['category', 'water', 'temperament', 'diet', 'difficulty', 'origin'];
const filterNames = {
  q: 'Search', category: 'Category', water: 'Water', temperament: 'Temperament',
  diet: 'Diet', difficulty: 'Care level', origin: 'Origin',
};

function titleCase(value) {
  return value.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function SpeciesPage() {
  const catalog = useSpeciesQuery();
  const loadFacets = useCallback(({ signal }) => getSpeciesFacets({ signal }), []);
  const facets = useFetch(loadFacets, [loadFacets]);
  const filters = Object.fromEntries(filterKeys.map((key) => [key, catalog.searchParams.get(key) || '']));
  const searchText = catalog.searchParams.get('q') || '';
  const page = catalog.params.page;
  const pageSize = catalog.params.pageSize;
  const total = catalog.meta?.total || 0;

  const chips = ['q', ...filterKeys].flatMap((key) => {
    const value = catalog.searchParams.get(key);
    return value ? [{ key, label: filterNames[key], value: key === 'q' ? `“${value}”` : titleCase(value) }] : [];
  });

  function clearFilters() {
    catalog.updateParams({
      q: '', category: '', water: '', temperament: '', diet: '', difficulty: '', origin: '',
      sort: '', order: '', page: '', pageSize: '',
    }, { resetPage: false });
  }

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <div><p className={styles.eyebrow}>FIELD GUIDE · {facets.data?.total || '—'} SPECIES</p>
          <h1>Meet your next<br /><em>aquatic companion.</em></h1>
          <p className={styles.lead}>Explore the needs, temperaments, and habitats of aquatic life before you plan your ecosystem.</p>
        </div>
        <div className={styles.introNote}><span>FIELD NOTE 01</span><p>Healthy aquariums begin with understanding who belongs together.</p></div>
      </header>

      <div className={styles.searchRow}>
        <SpeciesSearch value={searchText} onChange={(value) => catalog.updateParams({ q: value }, { replace: true })} />
        <span className={styles.searchHint}>Search across the species catalog</span>
      </div>

      {chips.length > 0 && (
        <div className={styles.activeFilters} aria-label="Active filters">
          <span>FILTERED BY</span>
          {chips.map((chip) => (
            <button type="button" key={chip.key} onClick={() => catalog.updateParams({ [chip.key]: '' })} aria-label={`Remove ${chip.label} filter ${chip.value}`}>
              {chip.label}: {chip.value}<b aria-hidden="true">×</b>
            </button>
          ))}
          <button className={styles.resetAll} type="button" onClick={clearFilters}>Clear all</button>
        </div>
      )}

      <div className={styles.catalogLayout}>
        <SpeciesFilters
          facets={facets.data}
          values={filters}
          onChange={(key, value) => catalog.updateParams({ [key]: value })}
          onClear={clearFilters}
          hasFilters={chips.length > 0}
        />

        <section className={styles.results} aria-label="Species results">
          <div className={styles.toolbar}>
            <p aria-live="polite">{catalog.loading ? 'Exploring the catalog…' : <><strong>{total}</strong> species to explore</>}</p>
            <div className={styles.sortControls}>
              <label>Sort
                <select value={catalog.params.sort} onChange={(event) => catalog.updateParams({ sort: event.target.value })}>
                  <option value="name">Name</option><option value="price">Price</option><option value="size">Size</option><option value="popularity">Popularity</option><option value="difficulty">Care level</option>
                </select>
              </label>
              <button type="button" className={styles.orderButton} onClick={() => catalog.updateParams({ order: catalog.params.order === 'desc' ? 'asc' : 'desc' }, { resetPage: false })} aria-label={`Sort ${catalog.params.order === 'desc' ? 'ascending' : 'descending'}`}>
                {catalog.params.order === 'desc' ? '↓' : '↑'}
              </button>
            </div>
          </div>

          {facets.error && <div className={styles.facetError} role="status">Filter options couldn’t load. You can still search the catalog. <button type="button" onClick={facets.retry}>Retry filters</button></div>}
          {catalog.waking && catalog.loading && <p className={styles.waking} role="status">The API may be waking after inactivity. The first response can take around 30 seconds.</p>}
          {catalog.error && <ErrorState error={catalog.error} onRetry={catalog.retry} />}
          {!catalog.error && <SpeciesGrid species={catalog.data} loading={catalog.loading} />}
          {!catalog.loading && !catalog.error && catalog.data.length === 0 && <EmptyState onClear={clearFilters} />}
          {!catalog.loading && !catalog.error && catalog.meta && total > 0 && (
            <Pagination
              page={page}
              pageSize={pageSize}
              total={total}
              onPageChange={(nextPage) => catalog.updateParams({ page: nextPage }, { resetPage: false })}
              onPageSizeChange={(nextPageSize) => catalog.updateParams({ pageSize: nextPageSize })}
            />
          )}
        </section>
      </div>
    </div>
  );
}
