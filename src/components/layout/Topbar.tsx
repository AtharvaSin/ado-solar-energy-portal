import { FC, useState, useEffect } from 'react';
import {
  Search,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Bell,
  Check,
  RefreshCw,
  Beaker,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { TIME_RANGES } from '@/lib/constants';
import { useDemoMode } from '@/lib/demo-context';

/**
 * Portfolio hierarchy item
 */
interface PortfolioItem {
  id: string;
  name: string;
  type: 'portfolio' | 'farm' | 'turbine';
  children?: PortfolioItem[];
}

/**
 * Mock portfolio data for demo
 */
const portfolioData: PortfolioItem = {
  id: 'portfolio-1',
  name: 'All Assets',
  type: 'portfolio',
  children: [
    {
      id: 'farm-1',
      name: 'North Sea Alpha',
      type: 'farm',
      children: [
        { id: 'turbine-1', name: 'NSA-T001', type: 'turbine' },
        { id: 'turbine-2', name: 'NSA-T002', type: 'turbine' },
        { id: 'turbine-3', name: 'NSA-T003', type: 'turbine' },
      ],
    },
    {
      id: 'farm-2',
      name: 'Baltic Wind Park',
      type: 'farm',
      children: [
        { id: 'turbine-4', name: 'BWP-T001', type: 'turbine' },
        { id: 'turbine-5', name: 'BWP-T002', type: 'turbine' },
      ],
    },
  ],
};

/**
 * Type for time range values from constants
 */
type TimeRangeValue = typeof TIME_RANGES[keyof typeof TIME_RANGES];

/**
 * Time range options for the time control
 */
const timeRangeOptions: { value: TimeRangeValue; label: string }[] = [
  { value: TIME_RANGES.NOW, label: 'Now / Live' },
  { value: TIME_RANGES.LAST_24H, label: 'Last 24h' },
  { value: TIME_RANGES.LAST_7D, label: 'Last 7d' },
  { value: TIME_RANGES.LAST_30D, label: 'Last 30d' },
];

interface TopbarProps {
  className?: string;
}

/**
 * Top navigation bar component
 * Features portfolio selector, time controls, units toggle, and user menu
 */
export const Topbar: FC<TopbarProps> = ({ className }) => {
  const [selectedPortfolio, setSelectedPortfolio] = useState<PortfolioItem>(portfolioData);
  const [portfolioDropdownOpen, setPortfolioDropdownOpen] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRangeValue>(TIME_RANGES.NOW);
  const [timeDropdownOpen, setTimeDropdownOpen] = useState(false);
  const [units, setUnits] = useState<'kW' | 'MW'>('MW');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sessionDuration, setSessionDuration] = useState('0:00');

  // Demo mode context
  const { config, isResetting, resetDemoData, getSessionDuration } = useDemoMode();

  // Update session duration every second
  useEffect(() => {
    const interval = setInterval(() => {
      setSessionDuration(getSessionDuration());
    }, 1000);
    return () => clearInterval(interval);
  }, [getSessionDuration]);

  /**
   * Check if data is live
   */
  const isLive = timeRange === TIME_RANGES.NOW;

  /**
   * Close all dropdowns
   */
  const closeAllDropdowns = (): void => {
    setPortfolioDropdownOpen(false);
    setTimeDropdownOpen(false);
    setUserMenuOpen(false);
  };

  /**
   * Render portfolio dropdown item recursively
   */
  const renderPortfolioItem = (item: PortfolioItem, depth: number = 0): JSX.Element => (
    <div key={item.id}>
      <button
        onClick={() => {
          setSelectedPortfolio(item);
          closeAllDropdowns();
        }}
        className={cn(
          'w-full flex items-center gap-2 px-3 py-2 text-sm text-left',
          'hover:bg-obsidian-700 transition-colors',
          selectedPortfolio.id === item.id && 'bg-obsidian-700 text-wind-400'
        )}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
      >
        <span
          className={cn(
            'w-2 h-2 rounded-full',
            item.type === 'portfolio' && 'bg-aurora-purple',
            item.type === 'farm' && 'bg-aurora-cyan',
            item.type === 'turbine' && 'bg-wind-400'
          )}
        />
        <span className="truncate">{item.name}</span>
        {selectedPortfolio.id === item.id && (
          <Check className="w-4 h-4 ml-auto text-wind-400" />
        )}
      </button>
      {item.children?.map((child) => renderPortfolioItem(child, depth + 1))}
    </div>
  );

  return (
    <header
      className={cn(
        'flex items-center h-14 px-4 bg-obsidian-800 border-b border-obsidian-600',
        className
      )}
    >
      {/* Portfolio selector */}
      <div className="relative">
        <button
          onClick={() => {
            setPortfolioDropdownOpen(!portfolioDropdownOpen);
            setTimeDropdownOpen(false);
            setUserMenuOpen(false);
          }}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-lg',
            'bg-obsidian-700 hover:bg-obsidian-600',
            'text-text-primary text-sm font-medium',
            'transition-colors duration-200'
          )}
        >
          <span
            className={cn(
              'w-2 h-2 rounded-full',
              selectedPortfolio.type === 'portfolio' && 'bg-aurora-purple',
              selectedPortfolio.type === 'farm' && 'bg-aurora-cyan',
              selectedPortfolio.type === 'turbine' && 'bg-wind-400'
            )}
          />
          <span className="max-w-[150px] truncate">{selectedPortfolio.name}</span>
          <ChevronDown className="w-4 h-4 text-text-secondary" />
        </button>

        {/* Portfolio dropdown */}
        {portfolioDropdownOpen && (
          <div
            className={cn(
              'absolute top-full left-0 mt-1 w-64 z-[1100]',
              'bg-obsidian-800 border border-obsidian-600 rounded-lg shadow-xl',
              'max-h-80 overflow-y-auto'
            )}
          >
            <div className="py-1">
              {renderPortfolioItem(portfolioData)}
            </div>
          </div>
        )}
      </div>

      {/* Demo Badge */}
      {config.isDemoMode && config.features.showDemoBadge && (
        <div className="flex items-center gap-2 ml-4 px-3 py-1.5 rounded-lg bg-aurora-purple/20 border border-aurora-purple/30">
          <Beaker className="w-4 h-4 text-aurora-purple" />
          <span className="text-sm font-medium text-aurora-purple">DEMO</span>
          <span className="text-xs text-aurora-purple/70">{sessionDuration}</span>
          {config.features.allowReset && (
            <button
              onClick={() => resetDemoData()}
              disabled={isResetting}
              className={cn(
                'ml-1 p-1 rounded hover:bg-aurora-purple/20 transition-colors',
                isResetting && 'opacity-50 cursor-not-allowed'
              )}
              title="Reset demo data"
              aria-label="Reset demo data"
            >
              <RefreshCw
                className={cn(
                  'w-3 h-3 text-aurora-purple',
                  isResetting && 'animate-spin'
                )}
              />
            </button>
          )}
        </div>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Time control */}
      <div className="relative mr-3">
        <button
          onClick={() => {
            setTimeDropdownOpen(!timeDropdownOpen);
            setPortfolioDropdownOpen(false);
            setUserMenuOpen(false);
          }}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-lg',
            'bg-obsidian-700 hover:bg-obsidian-600',
            'text-text-primary text-sm font-medium',
            'transition-colors duration-200'
          )}
        >
          <span>{timeRangeOptions.find((t) => t.value === timeRange)?.label}</span>
          <ChevronDown className="w-4 h-4 text-text-secondary" />
        </button>

        {/* Time dropdown */}
        {timeDropdownOpen && (
          <div
            className={cn(
              'absolute top-full right-0 mt-1 w-36 z-[1100]',
              'bg-obsidian-800 border border-obsidian-600 rounded-lg shadow-xl'
            )}
          >
            <div className="py-1">
              {timeRangeOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => {
                    setTimeRange(option.value);
                    closeAllDropdowns();
                  }}
                  className={cn(
                    'w-full flex items-center justify-between px-3 py-2 text-sm text-left',
                    'hover:bg-obsidian-700 transition-colors',
                    timeRange === option.value && 'bg-obsidian-700 text-wind-400'
                  )}
                >
                  <span>{option.label}</span>
                  {timeRange === option.value && (
                    <Check className="w-4 h-4 text-wind-400" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Units toggle */}
      <div className="flex items-center mr-4">
        <div className="flex bg-obsidian-700 rounded-lg p-0.5">
          <button
            onClick={() => setUnits('kW')}
            className={cn(
              'px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
              units === 'kW'
                ? 'bg-solar-500 text-white'
                : 'text-text-secondary hover:text-text-primary'
            )}
          >
            kW
          </button>
          <button
            onClick={() => setUnits('MW')}
            className={cn(
              'px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
              units === 'MW'
                ? 'bg-solar-500 text-white'
                : 'text-text-secondary hover:text-text-primary'
            )}
          >
            MW
          </button>
        </div>
      </div>

      {/* Data freshness indicator */}
      <div className="flex items-center gap-2 mr-4 px-3 py-1.5 rounded-lg bg-obsidian-700/50">
        <span
          className={cn(
            'w-2 h-2 rounded-full',
            isLive ? 'bg-status-success animate-pulse' : 'bg-text-muted'
          )}
        />
        <span className="text-sm text-text-secondary">
          {isLive ? 'Live' : 'Historical'}
        </span>
      </div>

      {/* Global search */}
      <div className="relative mr-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search assets, tickets..."
            className={cn(
              'w-64 pl-10 pr-4 py-2 rounded-lg',
              'bg-obsidian-700 border border-obsidian-600',
              'text-text-primary placeholder:text-text-muted',
              'focus:outline-none focus:border-solar-500 focus:ring-1 focus:ring-solar-500',
              'transition-colors duration-200 text-sm'
            )}
          />
        </div>
      </div>

      {/* Notifications */}
      <button
        className={cn(
          'relative p-2 rounded-lg mr-2',
          'text-text-secondary hover:text-text-primary',
          'hover:bg-obsidian-700 transition-colors'
        )}
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        <span className="absolute top-1 right-1 w-2 h-2 bg-status-critical rounded-full" />
      </button>

      {/* User menu */}
      <div className="relative">
        <button
          onClick={() => {
            setUserMenuOpen(!userMenuOpen);
            setPortfolioDropdownOpen(false);
            setTimeDropdownOpen(false);
          }}
          className={cn(
            'flex items-center gap-2 p-2 rounded-lg',
            'hover:bg-obsidian-700 transition-colors'
          )}
        >
          <div className="w-8 h-8 rounded-full bg-solar-500/20 flex items-center justify-center">
            <User className="w-4 h-4 text-solar-400" />
          </div>
          <ChevronDown className="w-4 h-4 text-text-secondary" />
        </button>

        {/* User dropdown */}
        {userMenuOpen && (
          <div
            className={cn(
              'absolute top-full right-0 mt-1 w-48 z-[1100]',
              'bg-obsidian-800 border border-obsidian-600 rounded-lg shadow-xl'
            )}
          >
            <div className="p-3 border-b border-obsidian-600">
              <p className="text-sm font-medium text-text-primary">Demo User</p>
              <p className="text-xs text-text-secondary">demo@windops.io</p>
            </div>
            <div className="py-1">
              <button
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 text-sm text-left',
                  'text-text-secondary hover:text-text-primary',
                  'hover:bg-obsidian-700 transition-colors'
                )}
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </button>
              <button
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 text-sm text-left',
                  'text-text-secondary hover:text-text-primary',
                  'hover:bg-obsidian-700 transition-colors'
                )}
              >
                <LogOut className="w-4 h-4" />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
