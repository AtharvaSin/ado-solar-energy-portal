/**
 * Saved Scenarios Page
 *
 * Displays saved calculation scenarios with filters, search,
 * and actions for reopen, duplicate, delete, and export.
 */

import { FC, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Search,
  Filter,
  Calendar,
  Plus,
  Download,
  Grid,
  List,
} from 'lucide-react';
import { cn, generateId } from '@/lib/utils';
import { useSites } from '@/hooks/useSites';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScenarioCard, type Scenario } from '@/components/features/calculator';

/**
 * Initial mock scenarios for demo purposes
 */
const initialScenarios: Scenario[] = [
  {
    id: 'scenario-001',
    name: 'Summer Peak Analysis',
    siteId: 'site-001',
    siteName: 'Al Dhafra Wind Farm',
    turbineIds: ['turb-001', 'turb-002', 'turb-003', 'turb-004', 'turb-005'],
    modelType: 'V150-4.5 MW',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    assumptions: 'Assuming 8.5 m/s average wind speed, 95% availability, no curtailment during peak hours.',
    expectedOutput: 18750,
  },
  {
    id: 'scenario-002',
    name: 'Dumat Al Jandal Full Capacity',
    siteId: 'site-002',
    siteName: 'Dumat Al Jandal Wind Farm',
    turbineIds: ['turb-007', 'turb-008', 'turb-009', 'turb-010', 'turb-011'],
    modelType: 'SG 5.8-170',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    assumptions: 'High wind conditions scenario with 10 m/s sustained winds, all turbines operational.',
    expectedOutput: 27550,
  },
  {
    id: 'scenario-003',
    name: 'RAK Winter Forecast',
    siteId: 'site-003',
    siteName: 'Ras Al Khaimah Wind Park',
    turbineIds: ['turb-015', 'turb-016', 'turb-019', 'turb-020'],
    modelType: 'Cypress 5.3-158',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    assumptions: 'Winter season projection with reduced solar heating effects and moderate wind patterns.',
    expectedOutput: 15200,
  },
  {
    id: 'scenario-004',
    name: 'Kuwait Night Operations',
    siteId: 'site-004',
    siteName: 'Kuwait Al Shagaya Wind Farm',
    turbineIds: ['turb-021', 'turb-022', 'turb-023'],
    modelType: 'V150-4.5 MW',
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    assumptions: 'Night-time operations without noise curtailment restrictions, 100% capacity available.',
    expectedOutput: 12150,
  },
  {
    id: 'scenario-005',
    name: 'Sur New Installation Test',
    siteId: 'site-005',
    siteName: 'Sur Wind Energy Project',
    turbineIds: ['turb-026', 'turb-027', 'turb-029', 'turb-030'],
    modelType: 'SG 5.8-170',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    assumptions: 'New installation performance testing with conservative 85% efficiency factor applied.',
    expectedOutput: 19720,
  },
  {
    id: 'scenario-006',
    name: 'Maintenance Window Analysis',
    siteId: 'site-001',
    siteName: 'Al Dhafra Wind Farm',
    turbineIds: ['turb-001', 'turb-002', 'turb-003'],
    modelType: 'V150-4.5 MW',
    createdAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
    assumptions: 'Reduced capacity during scheduled maintenance window with 3 turbines available.',
    expectedOutput: 10800,
  },
];

type ViewMode = 'grid' | 'list';
type DateFilter = 'all' | 'week' | 'month' | 'quarter';

/**
 * SavedScenarios - Main scenarios management page
 */
export const SavedScenarios: FC = () => {
  const navigate = useNavigate();

  // Scenarios state (stored locally for demo)
  const [scenarios, setScenarios] = useState<Scenario[]>(initialScenarios);

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSiteId, setSelectedSiteId] = useState<string>('all');
  const [selectedModelType, setSelectedModelType] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // Fetch sites for filter dropdown
  const { data: sites, isLoading: sitesLoading } = useSites();

  /**
   * Get unique model types from scenarios
   */
  const modelTypes = useMemo(() => {
    const types = new Set(scenarios.map((s) => s.modelType).filter(Boolean));
    return Array.from(types) as string[];
  }, [scenarios]);

  /**
   * Filter scenarios based on current filters
   */
  const filteredScenarios = useMemo(() => {
    return scenarios.filter((scenario) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = scenario.name.toLowerCase().includes(query);
        const matchesSite = scenario.siteName.toLowerCase().includes(query);
        if (!matchesName && !matchesSite) return false;
      }

      // Site filter
      if (selectedSiteId !== 'all' && scenario.siteId !== selectedSiteId) {
        return false;
      }

      // Model type filter
      if (selectedModelType !== 'all' && scenario.modelType !== selectedModelType) {
        return false;
      }

      // Date filter
      if (dateFilter !== 'all') {
        const createdDate = new Date(scenario.createdAt);
        const now = new Date();
        let cutoffDate: Date;

        switch (dateFilter) {
          case 'week':
            cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
          case 'month':
            cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            break;
          case 'quarter':
            cutoffDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
            break;
          default:
            cutoffDate = new Date(0);
        }

        if (createdDate < cutoffDate) return false;
      }

      return true;
    });
  }, [scenarios, searchQuery, selectedSiteId, selectedModelType, dateFilter]);

  /**
   * Handle scenario reopen - navigate to Map Explorer with scenario
   */
  const handleReopen = (scenario: Scenario): void => {
    // Navigate to Map Explorer with scenario data as state
    navigate('/calculator/map-explorer', {
      state: { scenario },
    });
  };

  /**
   * Handle scenario duplicate
   */
  const handleDuplicate = (scenario: Scenario): void => {
    const newScenario: Scenario = {
      ...scenario,
      id: `scenario-${generateId()}`,
      name: `${scenario.name} (Copy)`,
      createdAt: new Date().toISOString(),
    };
    setScenarios((prev) => [newScenario, ...prev]);
  };

  /**
   * Handle scenario delete
   */
  const handleDelete = (scenarioId: string): void => {
    setScenarios((prev) => prev.filter((s) => s.id !== scenarioId));
  };

  /**
   * Handle scenario export (mock)
   */
  const handleExport = (scenario: Scenario): void => {
    // Mock export - in real app would generate CSV/PDF
    const exportData = JSON.stringify(scenario, null, 2);
    const blob = new Blob([exportData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${scenario.name.replace(/\s+/g, '_')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  /**
   * Handle scenario rename
   */
  const handleRename = (scenarioId: string, newName: string): void => {
    setScenarios((prev) =>
      prev.map((s) =>
        s.id === scenarioId ? { ...s, name: newName } : s
      )
    );
  };

  /**
   * Clear all filters
   */
  const clearFilters = (): void => {
    setSearchQuery('');
    setSelectedSiteId('all');
    setSelectedModelType('all');
    setDateFilter('all');
  };

  const hasActiveFilters =
    searchQuery || selectedSiteId !== 'all' || selectedModelType !== 'all' || dateFilter !== 'all';

  // Loading state
  if (sitesLoading) {
    return (
      <div className="p-6 space-y-6">
        <LoadingSkeleton variant="card" count={6} />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
            <Bookmark className="w-7 h-7 text-aurora-purple" />
            Saved Scenarios
          </h1>
          <p className="text-text-secondary mt-1">
            Your saved calculation scenarios and configurations
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/calculator/map-explorer')}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg',
              'bg-solar-500 text-white',
              'hover:bg-solar-600 transition-colors'
            )}
          >
            <Plus className="w-4 h-4" />
            New Scenario
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              placeholder="Search scenarios..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn(
                'w-full pl-10 pr-4 py-2 rounded-lg',
                'bg-obsidian-700 border border-obsidian-600',
                'text-text-primary placeholder-text-muted',
                'focus:outline-none focus:ring-2 focus:ring-aurora-cyan'
              )}
            />
          </div>

          {/* Site Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-text-muted" />
            <select
              value={selectedSiteId}
              onChange={(e) => setSelectedSiteId(e.target.value)}
              className={cn(
                'px-3 py-2 rounded-lg',
                'bg-obsidian-700 border border-obsidian-600',
                'text-text-primary',
                'focus:outline-none focus:ring-2 focus:ring-aurora-cyan'
              )}
            >
              <option value="all">All Sites</option>
              {sites?.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
          </div>

          {/* Model Type Filter */}
          <select
            value={selectedModelType}
            onChange={(e) => setSelectedModelType(e.target.value)}
            className={cn(
              'px-3 py-2 rounded-lg',
              'bg-obsidian-700 border border-obsidian-600',
              'text-text-primary',
              'focus:outline-none focus:ring-2 focus:ring-aurora-cyan'
            )}
          >
            <option value="all">All Models</option>
            {modelTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          {/* Date Filter */}
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-text-muted" />
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as DateFilter)}
              className={cn(
                'px-3 py-2 rounded-lg',
                'bg-obsidian-700 border border-obsidian-600',
                'text-text-primary',
                'focus:outline-none focus:ring-2 focus:ring-aurora-cyan'
              )}
            >
              <option value="all">All Time</option>
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
              <option value="quarter">Last 90 Days</option>
            </select>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center border border-obsidian-600 rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={cn(
                'p-2 transition-colors',
                viewMode === 'grid'
                  ? 'bg-aurora-cyan/20 text-aurora-cyan'
                  : 'text-text-muted hover:bg-obsidian-700'
              )}
              aria-label="Grid view"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={cn(
                'p-2 transition-colors',
                viewMode === 'list'
                  ? 'bg-aurora-cyan/20 text-aurora-cyan'
                  : 'text-text-muted hover:bg-obsidian-700'
              )}
              aria-label="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm text-aurora-cyan hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Results count */}
        <div className="mt-3 pt-3 border-t border-obsidian-700 flex items-center justify-between">
          <p className="text-sm text-text-secondary">
            Showing {filteredScenarios.length} of {scenarios.length} scenarios
          </p>
          {filteredScenarios.length > 0 && (
            <button
              type="button"
              onClick={() => {
                // Export all filtered scenarios
                const exportData = JSON.stringify(filteredScenarios, null, 2);
                const blob = new Blob([exportData], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'scenarios_export.json';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              }}
              className={cn(
                'flex items-center gap-1.5 text-sm text-text-secondary',
                'hover:text-aurora-cyan transition-colors'
              )}
            >
              <Download className="w-4 h-4" />
              Export All
            </button>
          )}
        </div>
      </div>

      {/* Scenarios Grid/List */}
      {filteredScenarios.length === 0 ? (
        <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
          <EmptyState
            icon={Bookmark}
            title={hasActiveFilters ? 'No matching scenarios' : 'No saved scenarios'}
            description={
              hasActiveFilters
                ? 'Try adjusting your filters or search query to find scenarios.'
                : 'Create a new scenario from the Map Explorer to get started.'
            }
          />
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredScenarios.map((scenario) => (
            <ScenarioCard
              key={scenario.id}
              scenario={scenario}
              onReopen={handleReopen}
              onDuplicate={handleDuplicate}
              onDelete={handleDelete}
              onExport={handleExport}
              onRename={handleRename}
            />
          ))}
        </div>
      ) : (
        <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-obsidian-700 bg-obsidian-900/50">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Site
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Turbines
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Model
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Expected Output
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Created
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-text-secondary">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian-700">
              {filteredScenarios.map((scenario) => (
                <tr
                  key={scenario.id}
                  className="hover:bg-obsidian-700/30 transition-colors"
                >
                  <td className="px-4 py-3">
                    <span className="text-text-primary font-medium">
                      {scenario.name}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-text-secondary">
                    {scenario.siteName}
                  </td>
                  <td className="px-4 py-3 text-text-secondary">
                    {scenario.turbineIds.length}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs px-2 py-0.5 rounded bg-obsidian-700 text-text-muted">
                      {scenario.modelType ?? '-'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-aurora-cyan font-medium">
                    {scenario.expectedOutput >= 1000
                      ? `${(scenario.expectedOutput / 1000).toFixed(1)} MW`
                      : `${scenario.expectedOutput.toLocaleString()} kW`}
                  </td>
                  <td className="px-4 py-3 text-text-secondary text-sm">
                    {new Date(scenario.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleReopen(scenario)}
                        className={cn(
                          'px-3 py-1.5 text-sm rounded-lg',
                          'bg-aurora-cyan/10 text-aurora-cyan',
                          'hover:bg-aurora-cyan/20 transition-colors'
                        )}
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(scenario)}
                        className={cn(
                          'px-3 py-1.5 text-sm rounded-lg',
                          'text-text-secondary',
                          'hover:bg-obsidian-700 transition-colors'
                        )}
                      >
                        Duplicate
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(scenario.id)}
                        className={cn(
                          'px-3 py-1.5 text-sm rounded-lg',
                          'text-status-critical',
                          'hover:bg-status-critical/10 transition-colors'
                        )}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
