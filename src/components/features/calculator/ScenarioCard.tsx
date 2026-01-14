/**
 * ScenarioCard Component
 *
 * Card displaying a saved scenario with actions for reopen, duplicate, delete, and export.
 */

import { FC, useState, useRef, useEffect } from 'react';
import {
  MoreVertical,
  Clock,
  Wind,
  Map,
  Copy,
  Trash2,
  Download,
  Edit2,
  Check,
  X,
} from 'lucide-react';
import { cn, formatRelativeTime } from '@/lib/utils';

export interface Scenario {
  /** Unique ID */
  id: string;
  /** Scenario name */
  name: string;
  /** Site/farm ID */
  siteId: string;
  /** Site/farm name */
  siteName: string;
  /** Turbine IDs included */
  turbineIds: string[];
  /** Model type filter used */
  modelType?: string;
  /** Date created */
  createdAt: string;
  /** Assumptions summary */
  assumptions: string;
  /** Expected output in kW */
  expectedOutput: number;
}

export interface ScenarioCardProps {
  /** Scenario data */
  scenario: Scenario;
  /** Reopen handler */
  onReopen: (scenario: Scenario) => void;
  /** Duplicate handler */
  onDuplicate: (scenario: Scenario) => void;
  /** Delete handler */
  onDelete: (scenarioId: string) => void;
  /** Export handler */
  onExport: (scenario: Scenario) => void;
  /** Rename handler */
  onRename: (scenarioId: string, newName: string) => void;
  /** Additional CSS classes */
  className?: string;
}

/**
 * ScenarioCard - Saved scenario display with actions
 */
export const ScenarioCard: FC<ScenarioCardProps> = ({
  scenario,
  onReopen,
  onDuplicate,
  onDelete,
  onExport,
  onRename,
  className,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(scenario.name);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  /**
   * Close menu when clicking outside
   */
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /**
   * Focus input when editing starts
   */
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  /**
   * Handle rename submit
   */
  const handleRenameSubmit = (): void => {
    if (editName.trim() && editName !== scenario.name) {
      onRename(scenario.id, editName.trim());
    }
    setIsEditing(false);
  };

  /**
   * Handle rename cancel
   */
  const handleRenameCancel = (): void => {
    setEditName(scenario.name);
    setIsEditing(false);
  };

  /**
   * Handle key press in edit mode
   */
  const handleKeyDown = (e: React.KeyboardEvent): void => {
    if (e.key === 'Enter') {
      handleRenameSubmit();
    } else if (e.key === 'Escape') {
      handleRenameCancel();
    }
  };

  /**
   * Format expected output
   */
  const formatOutput = (kw: number): string => {
    if (kw >= 1000) {
      return `${(kw / 1000).toFixed(1)} MW`;
    }
    return `${kw.toLocaleString()} kW`;
  };

  return (
    <div
      className={cn(
        'bg-obsidian-800 rounded-lg border border-obsidian-700',
        'p-4 hover:border-obsidian-600 transition-colors',
        'flex flex-col h-full',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0 mr-2">
          {isEditing ? (
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={handleKeyDown}
                className={cn(
                  'w-full px-2 py-1 rounded',
                  'bg-obsidian-700 border border-obsidian-600',
                  'text-text-primary text-sm font-semibold',
                  'focus:outline-none focus:ring-2 focus:ring-aurora-cyan'
                )}
              />
              <button
                type="button"
                onClick={handleRenameSubmit}
                className="p-1 text-status-success hover:bg-obsidian-700 rounded"
                aria-label="Save name"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleRenameCancel}
                className="p-1 text-text-muted hover:bg-obsidian-700 rounded"
                aria-label="Cancel editing"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <h3
              className="font-semibold text-text-primary truncate cursor-pointer hover:text-aurora-cyan"
              onClick={() => setIsEditing(true)}
              title="Click to rename"
            >
              {scenario.name}
            </h3>
          )}
          <p className="text-sm text-text-secondary mt-1 truncate">
            {scenario.siteName}
          </p>
        </div>

        {/* Actions Menu */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={cn(
              'p-1.5 rounded hover:bg-obsidian-700 transition-colors',
              isMenuOpen && 'bg-obsidian-700'
            )}
            aria-label="Scenario actions"
            aria-expanded={isMenuOpen}
          >
            <MoreVertical className="w-4 h-4 text-text-muted" />
          </button>

          {isMenuOpen && (
            <div
              className={cn(
                'absolute right-0 mt-1 w-40 z-50',
                'bg-obsidian-800 border border-obsidian-700 rounded-lg shadow-lg',
                'py-1 animate-fade-in'
              )}
            >
              <button
                type="button"
                onClick={() => {
                  onReopen(scenario);
                  setIsMenuOpen(false);
                }}
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 text-sm',
                  'text-text-primary hover:bg-obsidian-700 transition-colors'
                )}
              >
                <Map className="w-4 h-4 text-aurora-cyan" />
                Reopen
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(true);
                  setIsMenuOpen(false);
                }}
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 text-sm',
                  'text-text-primary hover:bg-obsidian-700 transition-colors'
                )}
              >
                <Edit2 className="w-4 h-4 text-aurora-purple" />
                Rename
              </button>
              <button
                type="button"
                onClick={() => {
                  onDuplicate(scenario);
                  setIsMenuOpen(false);
                }}
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 text-sm',
                  'text-text-primary hover:bg-obsidian-700 transition-colors'
                )}
              >
                <Copy className="w-4 h-4 text-text-muted" />
                Duplicate
              </button>
              <button
                type="button"
                onClick={() => {
                  onExport(scenario);
                  setIsMenuOpen(false);
                }}
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 text-sm',
                  'text-text-primary hover:bg-obsidian-700 transition-colors'
                )}
              >
                <Download className="w-4 h-4 text-text-muted" />
                Export
              </button>
              <hr className="my-1 border-obsidian-700" />
              <button
                type="button"
                onClick={() => {
                  onDelete(scenario.id);
                  setIsMenuOpen(false);
                }}
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 text-sm',
                  'text-status-critical hover:bg-obsidian-700 transition-colors'
                )}
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 mb-3">
        <div className="flex items-center gap-1.5 text-text-secondary">
          <Wind className="w-4 h-4 text-aurora-cyan" />
          <span className="text-sm">{scenario.turbineIds.length} turbines</span>
        </div>
        {scenario.modelType && (
          <span className="text-xs px-2 py-0.5 rounded bg-obsidian-700 text-text-muted">
            {scenario.modelType}
          </span>
        )}
      </div>

      {/* Expected Output */}
      <div className="bg-obsidian-700/30 rounded p-3 mb-3">
        <p className="text-xs text-text-muted mb-1">Expected Output</p>
        <p className="text-lg font-semibold text-aurora-cyan">
          {formatOutput(scenario.expectedOutput)}
        </p>
      </div>

      {/* Assumptions */}
      <p className="text-xs text-text-secondary flex-1 line-clamp-2 mb-3">
        {scenario.assumptions}
      </p>

      {/* Footer */}
      <div className="flex items-center gap-2 text-text-muted text-xs pt-2 border-t border-obsidian-700">
        <Clock className="w-3 h-3" />
        <span>{formatRelativeTime(scenario.createdAt)}</span>
      </div>
    </div>
  );
};
