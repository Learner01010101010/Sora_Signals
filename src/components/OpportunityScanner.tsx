import { useMemo, useState } from 'react';
import {
  DEMO_OPPORTUNITIES,
  SCANNER_EXCHANGES,
  TRADE_SIZE_PRESETS,
} from '../data/demoArbitrageData';
import { useInView } from '../hooks/useInView';
import type {
  DemoOpportunity,
  RouteDirectionType,
  TradeSizeUsd,
} from '../types/arbitrage';
import {
  evaluateOpportunity,
  formatBps,
  formatCompactUsd,
  formatPercent,
  formatUsd,
} from '../utils/spreadMath';
import { SearchIcon } from './Icons';
import { OpportunityDetailsPanel } from './OpportunityDetailsPanel';
import './OpportunityScanner.css';

type SortKey = 'netSpreadPct' | 'netProfitUsd' | 'grossSpreadPct' | 'liquidityDepthUsd' | 'totalCostsBps';
type DirectionFilter = 'ALL' | RouteDirectionType;

const DIRECTION_OPTIONS: readonly { label: string; value: DirectionFilter }[] = [
  { label: 'All Routes', value: 'ALL' },
  { label: 'CEX → DEX', value: 'CEX->DEX' },
  { label: 'DEX → CEX', value: 'DEX->CEX' },
  { label: 'CEX → CEX', value: 'CEX->CEX' },
  { label: 'DEX → DEX', value: 'DEX->DEX' },
];

interface OpportunityScannerProps {
  onLoadIntoCalculator: (opportunity: DemoOpportunity, notionalUsd: TradeSizeUsd) => void;
  onSaveOpportunity: (opportunity: DemoOpportunity, notionalUsd: TradeSizeUsd) => void;
  savedOpportunityIds: string[];
}

export function OpportunityScanner({
  onLoadIntoCalculator,
  onSaveOpportunity,
  savedOpportunityIds,
}: OpportunityScannerProps) {
  const { ref, isVisible } = useInView<HTMLElement>();
  const [searchQuery, setSearchQuery] = useState('');
  const [directionFilter, setDirectionFilter] = useState<DirectionFilter>('ALL');
  const [exchangeFilter, setExchangeFilter] = useState('ALL');
  const [profitableOnly, setProfitableOnly] = useState(false);
  const [notionalUsd, setNotionalUsd] = useState<TradeSizeUsd>(25000);
  const [sortKey, setSortKey] = useState<SortKey>('netSpreadPct');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [selectedOppId, setSelectedOppId] = useState(DEMO_OPPORTUNITIES[0].id);

  const enrichedRows = useMemo(() => {
    return DEMO_OPPORTUNITIES.map((opp) => ({
      opp,
      metrics: evaluateOpportunity(opp, notionalUsd),
    }));
  }, [notionalUsd]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return enrichedRows
      .filter(({ opp, metrics }) => {
        if (directionFilter !== 'ALL' && opp.direction !== directionFilter) {
          return false;
        }
        if (
          exchangeFilter !== 'ALL' &&
          opp.buyVenue !== exchangeFilter &&
          opp.sellVenue !== exchangeFilter
        ) {
          return false;
        }
        if (profitableOnly && metrics.netProfitUsd <= 0) {
          return false;
        }
        if (q) {
          const haystack = `${opp.pair} ${opp.baseAsset} ${opp.buyVenue} ${opp.sellVenue} ${opp.settlementRail}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        let aVal = 0;
        let bVal = 0;

        switch (sortKey) {
          case 'netSpreadPct':
            aVal = a.metrics.netSpreadPct;
            bVal = b.metrics.netSpreadPct;
            break;
          case 'netProfitUsd':
            aVal = a.metrics.netProfitUsd;
            bVal = b.metrics.netProfitUsd;
            break;
          case 'grossSpreadPct':
            aVal = a.metrics.grossSpreadPct;
            bVal = b.metrics.grossSpreadPct;
            break;
          case 'liquidityDepthUsd':
            aVal = a.opp.liquidityDepthUsd;
            bVal = b.opp.liquidityDepthUsd;
            break;
          case 'totalCostsBps':
            aVal = a.metrics.totalCostsBps;
            bVal = b.metrics.totalCostsBps;
            break;
        }

        return sortDir === 'desc' ? bVal - aVal : aVal - bVal;
      });
  }, [
    directionFilter,
    enrichedRows,
    exchangeFilter,
    profitableOnly,
    searchQuery,
    sortDir,
    sortKey,
  ]);

  const selectedEntry = useMemo(() => {
    if (filteredRows.length === 0) return null;
    const match = filteredRows.find((row) => row.opp.id === selectedOppId);
    return match ?? filteredRows[0];
  }, [filteredRows, selectedOppId]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'totalCostsBps' ? 'asc' : 'desc');
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setDirectionFilter('ALL');
    setExchangeFilter('ALL');
    setProfitableOnly(false);
  };

  const getAriaSort = (key: SortKey): 'ascending' | 'descending' | 'none' => {
    if (sortKey !== key) return 'none';
    return sortDir === 'asc' ? 'ascending' : 'descending';
  };

  return (
    <section
      id="scanner"
      ref={ref}
      className="scanner-section"
      aria-labelledby="scanner-heading"
    >
      <div className="container">
        <div
          className={`scanner-header reveal ${isVisible ? 'is-visible' : ''}`}
        >
          <div style={{ maxWidth: '640px' }}>
            <span className="editorial-kicker">01 · Cross-Venue Scanner</span>
            <h2 id="scanner-heading" className="editorial-heading">
              Interactive opportunity scanner.
            </h2>
            <p className="editorial-lead">
              Filter fictional CEX &amp; DEX spreads by exchange, route direction,
              search keyword, and net profitability. Click any row to inspect depth
              and fee friction.
            </p>
          </div>

          <div className="scanner-header-meta">
            <span className="ledger-sub">
              Illustrative sample data · Static dataset
            </span>
          </div>
        </div>

        <div className={`reveal ${isVisible ? 'is-visible' : ''}`}>
          {/* Filter & Search Toolbar */}
          <div className="scanner-toolbar">
            <div className="scanner-toolbar-top">
              <div className="search-field">
                <span className="search-icon-wrap">
                  <SearchIcon />
                </span>
                <input
                  type="search"
                  className="search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search pair, exchange, or network (e.g. ETH, PulseSwap, Arbitrum)..."
                  aria-label="Search arbitrage opportunities"
                />
              </div>

              <select
                className="filter-select"
                value={exchangeFilter}
                onChange={(e) => setExchangeFilter(e.target.value)}
                aria-label="Filter by exchange"
              >
                <option value="ALL">All Exchanges</option>
                {SCANNER_EXCHANGES.map((exchange) => (
                  <option key={exchange} value={exchange}>
                    {exchange}
                  </option>
                ))}
              </select>

              <div className="control-group" role="group" aria-label="Scanner notional size">
                <span className="control-group-label">Size</span>
                {TRADE_SIZE_PRESETS.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className="segment-btn tabular-nums"
                    aria-pressed={size === notionalUsd}
                    onClick={() => setNotionalUsd(size)}
                  >
                    ${size >= 1000 ? `${size / 1000}k` : size}
                  </button>
                ))}
              </div>
            </div>

            <div className="scanner-toolbar-bottom">
              <div className="direction-pills" role="group" aria-label="Filter by route type">
                {DIRECTION_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className="filter-pill"
                    aria-pressed={directionFilter === option.value}
                    onClick={() => setDirectionFilter(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <div className="scanner-toggle-row">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={profitableOnly}
                    onChange={(e) => setProfitableOnly(e.target.checked)}
                  />
                  <span>Profitable Net Only</span>
                </label>

                <span className="scanner-count tabular-nums">
                  {filteredRows.length} of {DEMO_OPPORTUNITIES.length} routes
                </span>
              </div>
            </div>
          </div>

          {/* Scanner Split Workspace */}
          <div className="scanner-workspace">
            <div className="scanner-table-pane">
              {filteredRows.length === 0 ? (
                <div className="scanner-empty">
                  <p>No simulated routes match your current filter criteria.</p>
                  <button
                    type="button"
                    className="reset-filters-btn"
                    onClick={resetFilters}
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <table className="scanner-table">
                  <thead>
                    <tr>
                      <th>Pair</th>
                      <th>Route (Buy → Sell)</th>
                      <th aria-sort={getAriaSort('grossSpreadPct')}>
                        <button
                          type="button"
                          className="sort-btn"
                          data-active={sortKey === 'grossSpreadPct'}
                          onClick={() => handleSort('grossSpreadPct')}
                        >
                          Gross {sortKey === 'grossSpreadPct' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
                        </button>
                      </th>
                      <th aria-sort={getAriaSort('totalCostsBps')}>
                        <button
                          type="button"
                          className="sort-btn"
                          data-active={sortKey === 'totalCostsBps'}
                          onClick={() => handleSort('totalCostsBps')}
                        >
                          Friction {sortKey === 'totalCostsBps' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
                        </button>
                      </th>
                      <th aria-sort={getAriaSort('netSpreadPct')}>
                        <button
                          type="button"
                          className="sort-btn"
                          data-active={sortKey === 'netSpreadPct'}
                          onClick={() => handleSort('netSpreadPct')}
                        >
                          Net % {sortKey === 'netSpreadPct' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
                        </button>
                      </th>
                      <th aria-sort={getAriaSort('netProfitUsd')}>
                        <button
                          type="button"
                          className="sort-btn"
                          data-active={sortKey === 'netProfitUsd'}
                          onClick={() => handleSort('netProfitUsd')}
                        >
                          Est. Net {sortKey === 'netProfitUsd' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
                        </button>
                      </th>
                      <th aria-sort={getAriaSort('liquidityDepthUsd')}>
                        <button
                          type="button"
                          className="sort-btn"
                          data-active={sortKey === 'liquidityDepthUsd'}
                          onClick={() => handleSort('liquidityDepthUsd')}
                        >
                          Depth {sortKey === 'liquidityDepthUsd' ? (sortDir === 'desc' ? '↓' : '↑') : ''}
                        </button>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map(({ opp, metrics }) => {
                      const isSelected = selectedEntry?.opp.id === opp.id;
                      const isPositive = metrics.netProfitUsd > 0;

                      return (
                        <tr
                          key={opp.id}
                          className="scanner-row"
                          data-selected={isSelected}
                          tabIndex={0}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              setSelectedOppId(opp.id);
                            }
                          }}
                          onClick={() => setSelectedOppId(opp.id)}
                        >
                          <td>
                            <button
                              type="button"
                              className="scanner-row-select-btn"
                              aria-pressed={isSelected}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedOppId(opp.id);
                              }}
                            >
                              <span>{opp.pair}</span>
                              <span className="scanner-pair-sub">
                                {opp.direction.replace('->', ' → ')}
                              </span>
                            </button>
                          </td>
                          <td>
                            <div className="scanner-route-cell">
                              <span className="scanner-route-venues">
                                {opp.buyVenue} → {opp.sellVenue}
                              </span>
                              <span className="scanner-route-rail">
                                {opp.settlementRail}
                              </span>
                            </div>
                          </td>
                          <td className="tabular-nums">
                            {formatPercent(metrics.grossSpreadPct)}
                          </td>
                          <td className="tabular-nums" style={{ color: 'var(--accent-coral)' }}>
                            -{formatBps(metrics.totalCostsBps)}
                          </td>
                          <td>
                            <span
                              className={`net-pill tabular-nums ${
                                isPositive ? 'net-pill--positive' : 'net-pill--negative'
                              }`}
                            >
                              {formatPercent(metrics.netSpreadPct)}
                            </span>
                          </td>
                          <td
                            className="tabular-nums"
                            style={{
                              fontWeight: 700,
                              color: isPositive
                                ? 'var(--accent-sage)'
                                : 'var(--accent-coral)',
                            }}
                          >
                            {formatUsd(metrics.netProfitUsd, true)}
                          </td>
                          <td className="tabular-nums">
                            {formatCompactUsd(opp.liquidityDepthUsd)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            <OpportunityDetailsPanel
              opportunity={selectedEntry?.opp ?? null}
              metrics={selectedEntry?.metrics ?? null}
              notionalUsd={notionalUsd}
              onLoadIntoCalculator={(opp) => onLoadIntoCalculator(opp, notionalUsd)}
              onSaveOpportunity={(opp) => onSaveOpportunity(opp, notionalUsd)}
              isSaved={selectedEntry ? savedOpportunityIds.includes(selectedEntry.opp.id) : false}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
