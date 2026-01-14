/**
 * Module C - Case Detail Page
 *
 * Detailed view of a health prediction case with evidence timeline,
 * charts workbench, suggested actions, and ticket creation.
 */

import { FC, useState, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Ticket,
  CheckCircle2,
  BellOff,
  Clock,
  MapPin,
  Info,
  Wrench,
  Package,
  MessageSquare,
  ExternalLink,
  TrendingUp,
} from 'lucide-react';
import { cn, formatDate, formatRelativeTime } from '@/lib/utils';
import { useHealthCase } from '@/hooks/useHealth';
import { useInverter } from '@/hooks/useInverters';
import { useSite } from '@/hooks/useSites';
import { useModuleNavigation } from '@/hooks/useQueryParams';
import {
  createTicketFromHealthHandoff,
  createViewForecastImpactHandoff,
} from '@/lib/navigation';
import { ROUTES } from '@/lib/constants';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { EvidenceDrawer } from '@/components/ui/EvidenceDrawer';
import {
  EvidenceTimelinePanel,
  CaseWorkbench,
} from '@/components/features/health';

interface SuggestedAction {
  id: string;
  label: string;
  completed: boolean;
}

interface SuggestedPart {
  name: string;
  partNumber: string;
  quantity: number;
}

/**
 * Get suggested actions based on component type
 */
const getSuggestedActions = (component: string): SuggestedAction[] => {
  const actions: Record<string, string[]> = {
    gearbox: [
      'Inspect gearbox bearings',
      'Check oil level and condition',
      'Review lubrication schedule',
      'Verify sensor calibration',
      'Inspect coupling alignment',
    ],
    generator: [
      'Check winding insulation resistance',
      'Inspect cooling system',
      'Review bearing temperatures',
      'Verify brush condition',
      'Check electrical connections',
    ],
    pitch: [
      'Inspect pitch motor current draw',
      'Check blade angle sensors',
      'Verify hydraulic pressure',
      'Inspect pitch bearings',
      'Review battery backup status',
    ],
    yaw: [
      'Check yaw brake wear',
      'Inspect yaw motor condition',
      'Verify wind vane alignment',
      'Check hydraulic fluid level',
      'Review yaw bearing grease',
    ],
    inverter: [
      'Inspect IGBT module temperatures',
      'Check DC link capacitors',
      'Verify cooling fan operation',
      'Review power output quality',
      'Check electrical connections',
    ],
    blade: [
      'Visual inspection for cracks',
      'Check leading edge erosion',
      'Verify blade balance',
      'Inspect lightning protection',
      'Review blade pitch angles',
    ],
    transformer: [
      'Check oil level and quality',
      'Inspect bushings',
      'Review temperature trends',
      'Verify tap changer operation',
      'Check grounding connections',
    ],
  };

  return (
    actions[component]?.map((label, index) => ({
      id: `action-${index}`,
      label,
      completed: false,
    })) ?? []
  );
};

/**
 * Get suggested parts based on component type
 */
const getSuggestedParts = (component: string): SuggestedPart[] => {
  const parts: Record<string, SuggestedPart[]> = {
    gearbox: [
      { name: 'Main bearing kit', partNumber: 'SKF-6328-2RS', quantity: 1 },
      { name: 'Gearbox oil filter', partNumber: 'HYD-OF-200', quantity: 2 },
      { name: 'O-ring seal set', partNumber: 'VIT-RS-100', quantity: 1 },
    ],
    generator: [
      { name: 'Bearing kit NDE', partNumber: 'SKF-6224-C3', quantity: 1 },
      { name: 'Cooling fan motor', partNumber: 'CFM-5500W', quantity: 1 },
      { name: 'Insulation tape', partNumber: 'INS-HT-50', quantity: 4 },
    ],
    pitch: [
      { name: 'Pitch motor', partNumber: 'PM-15KW-AC', quantity: 1 },
      { name: 'Pitch bearing', partNumber: 'ROT-PB-2000', quantity: 1 },
      { name: 'Backup battery', partNumber: 'BAT-48V-200AH', quantity: 1 },
    ],
    yaw: [
      { name: 'Yaw brake pads', partNumber: 'YBP-350', quantity: 4 },
      { name: 'Yaw motor', partNumber: 'YM-22KW', quantity: 1 },
      { name: 'Yaw bearing grease', partNumber: 'GRE-NLGI2-20KG', quantity: 1 },
    ],
    inverter: [
      { name: 'IGBT module', partNumber: 'IGBT-FF600R', quantity: 1 },
      { name: 'DC link capacitor', partNumber: 'CAP-4700UF', quantity: 3 },
      { name: 'Cooling fan', partNumber: 'FAN-12V-120MM', quantity: 2 },
    ],
    blade: [
      { name: 'Erosion tape kit', partNumber: 'LEP-TAPE-50M', quantity: 1 },
      { name: 'Resin repair kit', partNumber: 'RES-EPOXY-5L', quantity: 1 },
    ],
    transformer: [
      { name: 'Transformer oil', partNumber: 'OIL-TRANS-200L', quantity: 1 },
      { name: 'Bushing insulator', partNumber: 'BUSH-36KV', quantity: 1 },
    ],
  };

  return parts[component] ?? [];
};

/**
 * Case Detail Page Component
 */
export const CaseDetail: FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { navigateWithState, getFromModule } = useModuleNavigation();

  // Check if navigated from another module
  const fromModule = getFromModule();

  // State
  const [actionStates, setActionStates] = useState<Record<string, boolean>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerContent, setDrawerContent] = useState<'explanation' | 'quality' | 'tickets'>('explanation');

  // Data fetching
  const {
    data: healthCase,
    isLoading: caseLoading,
    error: caseError,
    refetch: refetchCase,
  } = useHealthCase(id ?? '');

  const { data: inverter, isLoading: inverterLoading } = useInverter(
    healthCase?.inverterId ?? ''
  );

  const { data: site, isLoading: siteLoading } = useSite(
    healthCase?.siteId ?? ''
  );

  /**
   * Get suggested actions with state
   */
  const suggestedActions = useMemo(() => {
    if (!healthCase) return [];
    return getSuggestedActions(healthCase.component).map((action) => ({
      ...action,
      completed: actionStates[action.id] ?? false,
    }));
  }, [healthCase, actionStates]);

  /**
   * Get suggested parts
   */
  const suggestedParts = useMemo(() => {
    if (!healthCase) return [];
    return getSuggestedParts(healthCase.component);
  }, [healthCase]);

  /**
   * Toggle action completion
   */
  const toggleAction = useCallback((actionId: string) => {
    setActionStates((prev) => ({
      ...prev,
      [actionId]: !prev[actionId],
    }));
  }, []);

  /**
   * Handle acknowledge
   */
  const handleAcknowledge = useCallback(() => {
    // In a real app, this would call an API
  }, []);

  /**
   * Handle snooze
   */
  const handleSnooze = useCallback(() => {
    // In a real app, this would call an API
  }, []);

  /**
   * Handle create ticket - uses cross-module handoff
   */
  const handleCreateTicket = useCallback(() => {
    if (healthCase) {
      const handoff = createTicketFromHealthHandoff({
        healthCaseId: healthCase.id,
        turbineId: healthCase.inverterId,
        siteId: healthCase.siteId,
        component: healthCase.component,
        severity: healthCase.severity,
      });
      navigateWithState(handoff.path, handoff.params, handoff.state);
    }
  }, [healthCase, navigateWithState]);

  /**
   * Handle view forecast impact
   */
  const handleViewForecastImpact = useCallback(() => {
    if (healthCase) {
      const handoff = createViewForecastImpactHandoff({
        siteId: healthCase.siteId,
        turbineId: healthCase.inverterId,
      });
      navigateWithState(handoff.path, handoff.params, handoff.state);
    }
  }, [healthCase, navigateWithState]);

  /**
   * Open drawer with specific content
   */
  const openDrawer = useCallback(
    (content: 'explanation' | 'quality' | 'tickets') => {
      setDrawerContent(content);
      setDrawerOpen(true);
    },
    []
  );

  // Loading state
  if (caseLoading || inverterLoading || siteLoading) {
    return (
      <div className="p-6 space-y-6">
        <LoadingSkeleton variant="card" count={1} />
        <div className="grid grid-cols-3 gap-6">
          <LoadingSkeleton variant="card" count={1} />
          <LoadingSkeleton variant="chart" count={1} />
          <LoadingSkeleton variant="card" count={1} />
        </div>
      </div>
    );
  }

  // Error state
  if (caseError || !healthCase) {
    return (
      <div className="p-6">
        <ErrorState
          message="Failed to load case details. Please try again."
          onRetry={() => refetchCase()}
        />
      </div>
    );
  }

  const failureWindowText = `${formatDate(healthCase.predictedFailureWindow.earliest, 'MMM d')} - ${formatDate(healthCase.predictedFailureWindow.latest, 'MMM d, yyyy')}`;
  const completedActions = suggestedActions.filter((a) => a.completed).length;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          {/* Back Button */}
          <button
            type="button"
            onClick={() => {
              if (fromModule === 'tickets') {
                navigate(ROUTES.TICKETS);
              } else {
                navigate(ROUTES.HEALTH_INBOX);
              }
            }}
            className="flex items-center gap-2 text-text-secondary hover:text-text-primary mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">
              {fromModule === 'tickets' ? 'Back to Tickets' : 'Back to Inbox'}
            </span>
          </button>

          {/* Title */}
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-text-primary">
              Case {healthCase.id}
            </h1>
            <StatusBadge severity={healthCase.severity} />
            {healthCase.status === 'new' && (
              <span className="px-2 py-0.5 rounded-full text-xs bg-aurora-purple/20 text-aurora-purple">
                NEW
              </span>
            )}
          </div>

          {/* Subtitle */}
          <div className="flex items-center gap-4 mt-2 text-text-secondary">
            <span className="font-mono text-aurora-cyan">
              {inverter?.name ?? healthCase.inverterId}
            </span>
            <span className="text-text-muted">|</span>
            <span>
              {healthCase.component.charAt(0).toUpperCase() +
                healthCase.component.slice(1)}
            </span>
            <span className="text-text-muted">|</span>
            <span className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              {site?.name ?? healthCase.siteId}
            </span>
          </div>

          {/* Metadata Row */}
          <div className="flex items-center gap-6 mt-3 text-sm text-text-muted">
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              Detected {formatRelativeTime(healthCase.createdAt)}
            </span>
            <span>
              Failure window: <span className="text-text-secondary">{failureWindowText}</span>
            </span>
            <span>
              Confidence:{' '}
              <span
                className={cn(
                  'font-medium',
                  healthCase.confidence >= 90
                    ? 'text-status-critical'
                    : healthCase.confidence >= 80
                      ? 'text-status-high'
                      : 'text-status-medium'
                )}
              >
                {healthCase.confidence}%
              </span>
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleViewForecastImpact}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg font-medium',
              'bg-obsidian-700 text-text-secondary',
              'hover:bg-obsidian-600 hover:text-text-primary transition-colors'
            )}
            aria-label="View forecast impact for this inverter"
          >
            <TrendingUp className="w-4 h-4" />
            Forecast Impact
          </button>
          {healthCase.status !== 'acknowledged' && (
            <button
              type="button"
              onClick={handleAcknowledge}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg font-medium',
                'bg-obsidian-700 text-text-secondary',
                'hover:bg-obsidian-600 hover:text-text-primary transition-colors'
              )}
              aria-label="Acknowledge this health case"
            >
              <CheckCircle2 className="w-4 h-4" />
              Acknowledge
            </button>
          )}
          <button
            type="button"
            onClick={handleSnooze}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg font-medium',
              'bg-obsidian-700 text-text-secondary',
              'hover:bg-obsidian-600 hover:text-text-primary transition-colors'
            )}
            aria-label="Snooze this health case"
          >
            <BellOff className="w-4 h-4" />
            Snooze
          </button>
          <button
            type="button"
            onClick={handleCreateTicket}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg font-medium',
              'bg-aurora-cyan text-obsidian-900',
              'hover:bg-aurora-cyan/90 transition-colors'
            )}
            aria-label="Create a maintenance ticket from this case"
          >
            <Ticket className="w-4 h-4" />
            Create Ticket
          </button>
        </div>
      </div>

      {/* Three Column Layout */}
      <div className="grid grid-cols-3 gap-6">
        {/* Left Panel - Evidence Timeline */}
        <EvidenceTimelinePanel healthCase={healthCase} />

        {/* Center Panel - Charts Workbench */}
        <CaseWorkbench healthCase={healthCase} />

        {/* Right Panel - Actions */}
        <div className="space-y-4">
          {/* Suggested Checks */}
          <div className="bg-obsidian-800 border border-obsidian-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
                <Wrench className="w-5 h-5 text-status-success" />
                Suggested Checks
              </h3>
              <span className="text-sm text-text-muted">
                {completedActions}/{suggestedActions.length}
              </span>
            </div>

            <div className="space-y-2">
              {suggestedActions.map((action) => (
                <label
                  key={action.id}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors',
                    'bg-obsidian-700/50 hover:bg-obsidian-700',
                    action.completed && 'bg-status-success/10 border border-status-success/20'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={action.completed}
                    onChange={() => toggleAction(action.id)}
                    className={cn(
                      'w-4 h-4 rounded border-obsidian-500',
                      'text-status-success focus:ring-status-success focus:ring-offset-obsidian-800'
                    )}
                  />
                  <span
                    className={cn(
                      'text-sm',
                      action.completed
                        ? 'text-text-muted line-through'
                        : 'text-text-primary'
                    )}
                  >
                    {action.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Suggested Parts */}
          <div className="bg-obsidian-800 border border-obsidian-700 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2 mb-4">
              <Package className="w-5 h-5 text-aurora-purple" />
              Suggested Parts
            </h3>

            <div className="space-y-3">
              {suggestedParts.map((part, index) => (
                <div
                  key={index}
                  className="p-3 rounded-lg bg-obsidian-700/50 border border-obsidian-600"
                >
                  <p className="text-sm text-text-primary font-medium">
                    {part.name}
                  </p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-aurora-cyan font-mono">
                      {part.partNumber}
                    </span>
                    <span className="text-xs text-text-muted">
                      Qty: {part.quantity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="bg-obsidian-800 border border-obsidian-700 rounded-lg p-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openDrawer('explanation')}
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm',
                  'bg-obsidian-700 text-text-secondary',
                  'hover:bg-obsidian-600 hover:text-text-primary transition-colors'
                )}
              >
                <Info className="w-4 h-4" />
                Model Explanation
              </button>
              <button
                type="button"
                onClick={() => openDrawer('quality')}
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm',
                  'bg-obsidian-700 text-text-secondary',
                  'hover:bg-obsidian-600 hover:text-text-primary transition-colors'
                )}
              >
                <MessageSquare className="w-4 h-4" />
                Data Quality
              </button>
              <button
                type="button"
                onClick={() => openDrawer('tickets')}
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm',
                  'bg-obsidian-700 text-text-secondary',
                  'hover:bg-obsidian-600 hover:text-text-primary transition-colors'
                )}
              >
                <ExternalLink className="w-4 h-4" />
                Linked Tickets
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Drawer for Additional Info */}
      <EvidenceDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={
          drawerContent === 'explanation'
            ? 'Model Explanation'
            : drawerContent === 'quality'
              ? 'Data Quality Notes'
              : 'Linked Tickets'
        }
      >
        {drawerContent === 'explanation' && (
          <div className="space-y-4">
            <div className="bg-obsidian-700/50 rounded-lg p-4">
              <p className="text-sm text-text-secondary mb-3">
                This prediction is based on pattern recognition from:
              </p>
              <ul className="space-y-2 text-sm text-text-primary">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-aurora-cyan mt-2 flex-shrink-0" />
                  <span>
                    Historical failure patterns from similar{' '}
                    {healthCase.component} components across the fleet
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-aurora-cyan mt-2 flex-shrink-0" />
                  <span>
                    SCADA data anomalies detected in the last{' '}
                    {healthCase.evidence.length} signals
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-aurora-cyan mt-2 flex-shrink-0" />
                  <span>
                    Correlation with manufacturer failure mode database
                  </span>
                </li>
              </ul>
            </div>

            <div className="bg-aurora-purple/10 border border-aurora-purple/20 rounded-lg p-4">
              <p className="text-sm text-aurora-purple font-medium mb-2">
                Model Version
              </p>
              <p className="text-sm text-text-primary">
                PredictiveHealth v2.4.1 - Updated Jan 15, 2024
              </p>
            </div>
          </div>
        )}

        {drawerContent === 'quality' && (
          <div className="space-y-4">
            <div className="bg-obsidian-700/50 rounded-lg p-4">
              <p className="text-sm text-text-secondary mb-3">
                Data quality assessment:
              </p>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-text-primary">Signal coverage</span>
                  <span className="text-sm text-status-success">98.5%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-text-primary">Missing data points</span>
                  <span className="text-sm text-text-secondary">12 of 8,640</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-text-primary">Sensor health</span>
                  <span className="text-sm text-status-success">Good</span>
                </div>
              </div>
            </div>

            {healthCase.evidence.some((e) => e.correlation < 0.7) && (
              <div className="bg-status-medium/10 border border-status-medium/20 rounded-lg p-4">
                <p className="text-sm text-status-medium">
                  Note: Some signals show lower correlation. Verify sensor
                  calibration before acting on this prediction.
                </p>
              </div>
            )}
          </div>
        )}

        {drawerContent === 'tickets' && (
          <div className="space-y-4">
            {healthCase.status === 'converted' ? (
              <div className="bg-obsidian-700/50 rounded-lg p-4">
                <p className="text-sm text-text-primary mb-2">
                  This case has been converted to a ticket:
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/module-d/tickets/tkt-12345')}
                  className="text-aurora-cyan hover:underline text-sm"
                >
                  View Ticket TKT-12345
                </button>
              </div>
            ) : (
              <div className="bg-obsidian-700/50 rounded-lg p-4 text-center">
                <p className="text-sm text-text-muted mb-4">
                  No tickets linked to this case yet.
                </p>
                <button
                  type="button"
                  onClick={handleCreateTicket}
                  className={cn(
                    'px-4 py-2 rounded-lg font-medium text-sm',
                    'bg-aurora-cyan text-obsidian-900',
                    'hover:bg-aurora-cyan/90 transition-colors'
                  )}
                >
                  Create Ticket
                </button>
              </div>
            )}
          </div>
        )}
      </EvidenceDrawer>
    </div>
  );
};
