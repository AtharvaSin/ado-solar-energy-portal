/**
 * TicketTabs Component
 *
 * Tab navigation and content for the ticket detail page.
 * Includes: Summary, Evidence, Work Plan, Timeline, Comments
 */

import { FC, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Activity,
  ClipboardList,
  Clock,
  MessageSquare,
  CheckCircle,
  Circle,
  Link2,
  ExternalLink,
  Send,
} from 'lucide-react';
import { cn, formatDate, formatRelativeTime } from '@/lib/utils';
import { TicketTimeline, generateTimelineFromTicket } from './TicketTimeline';
import type { Ticket } from '@/lib/types';

export interface TicketTabsProps {
  /** The ticket to display */
  ticket: Ticket;
  /** Active tab index */
  activeTab?: number;
  /** Callback when tab changes */
  onTabChange?: (tabIndex: number) => void;
  /** Callback when adding a comment */
  onAddComment?: (content: string) => void;
  /** Additional CSS classes */
  className?: string;
}

interface TabConfig {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const TABS: TabConfig[] = [
  { id: 'summary', label: 'Summary', icon: <FileText className="w-4 h-4" /> },
  { id: 'evidence', label: 'Evidence', icon: <Activity className="w-4 h-4" /> },
  { id: 'workplan', label: 'Work Plan', icon: <ClipboardList className="w-4 h-4" /> },
  { id: 'timeline', label: 'Timeline', icon: <Clock className="w-4 h-4" /> },
  { id: 'comments', label: 'Comments', icon: <MessageSquare className="w-4 h-4" /> },
];

/**
 * Summary Tab Content
 */
const SummaryTab: FC<{ ticket: Ticket }> = ({ ticket }) => {
  return (
    <div className="space-y-6">
      {/* Problem Description */}
      <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-aurora-cyan" />
          Problem Description
        </h3>
        <p className="text-text-secondary leading-relaxed">{ticket.description}</p>
      </div>

      {/* Location & Scope */}
      <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">
          Location & Scope
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-text-muted mb-1">Inverter</p>
            <p className="text-text-primary font-mono">{ticket.inverterId}</p>
          </div>
          <div>
            <p className="text-sm text-text-muted mb-1">Site</p>
            <p className="text-text-primary font-mono">{ticket.siteId}</p>
          </div>
          <div>
            <p className="text-sm text-text-muted mb-1">Component</p>
            <p className="text-text-primary capitalize">{ticket.component}</p>
          </div>
          <div>
            <p className="text-sm text-text-muted mb-1">Created</p>
            <p className="text-text-primary">{formatDate(ticket.createdAt, 'PPp')}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Evidence Tab Content
 */
const EvidenceTab: FC<{ ticket: Ticket }> = ({ ticket }) => {
  const navigate = useNavigate();

  if (ticket.evidence.length === 0 && !ticket.linkedCaseId) {
    return (
      <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-8 text-center">
        <Activity className="w-12 h-12 text-text-muted mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-text-primary mb-2">No Evidence Linked</h3>
        <p className="text-text-secondary">
          This ticket was created manually without linked health case data.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Linked Health Case */}
      {ticket.linkedCaseId && (
        <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Link2 className="w-5 h-5 text-aurora-purple" />
            Linked Health Case
          </h3>
          <div className="flex items-center justify-between p-4 rounded-lg bg-aurora-purple/10 border border-aurora-purple/20">
            <div>
              <p className="font-mono text-aurora-purple">{ticket.linkedCaseId}</p>
              <p className="text-sm text-text-secondary mt-1">
                Predictive maintenance case with ML-detected anomalies
              </p>
            </div>
            <button
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-aurora-purple/20 text-aurora-purple hover:bg-aurora-purple/30 transition-colors"
              onClick={() => navigate(`/module-c/cases/${ticket.linkedCaseId}`)}
            >
              <ExternalLink className="w-4 h-4" />
              View Case
            </button>
          </div>
        </div>
      )}

      {/* Evidence Items */}
      {ticket.evidence.length > 0 && (
        <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-aurora-cyan" />
            Signal Evidence
          </h3>
          <div className="space-y-4">
            {ticket.evidence.map((evidence, index) => (
              <div
                key={index}
                className="p-4 rounded-lg bg-obsidian-700/50 border border-obsidian-600"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-mono text-sm text-aurora-cyan">{evidence.signal}</p>
                    <p className="text-text-secondary text-sm mt-1">
                      {evidence.description}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1">
                      <span className="text-sm text-text-muted">Correlation:</span>
                      <span className="text-sm font-medium text-text-primary">
                        {Math.round(evidence.correlation * 100)}%
                      </span>
                    </div>
                    <p className="text-xs text-text-muted mt-1">
                      {formatRelativeTime(evidence.timestamp)}
                    </p>
                  </div>
                </div>
                {/* Mini correlation bar */}
                <div className="mt-3 flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-obsidian-600 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-aurora-cyan rounded-full"
                      style={{ width: `${evidence.correlation * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Work Plan Tab Content
 */
const WorkPlanTab: FC<{ ticket: Ticket }> = ({ ticket }) => {
  // Generate sample checklist based on component
  const getChecklist = (component: string): Array<{ task: string; done: boolean }> => {
    const baseItems = [
      { task: 'Complete safety briefing and lockout/tagout', done: true },
      { task: 'Verify site access and equipment readiness', done: true },
    ];

    const componentItems: Record<string, Array<{ task: string; done: boolean }>> = {
      inverter: [
        { task: 'Check IGBT module temperatures', done: false },
        { task: 'Inspect DC link capacitors', done: false },
        { task: 'Clean cooling fans and filters', done: false },
        { task: 'Verify protection relay settings', done: false },
      ],
      mppt: [
        { task: 'Check MPPT tracking efficiency', done: false },
        { task: 'Verify input voltage ranges', done: false },
        { task: 'Inspect communication modules', done: false },
        { task: 'Test maximum power point tracking', done: false },
      ],
      dc_combiner: [
        { task: 'Inspect fuse holders and connections', done: false },
        { task: 'Check string input voltages', done: false },
        { task: 'Verify surge protection devices', done: false },
        { task: 'Test isolation switch operation', done: false },
      ],
      string: [
        { task: 'Measure string voltage and current', done: false },
        { task: 'Check connector integrity', done: false },
        { task: 'Verify panel connections', done: false },
        { task: 'Test string open circuit voltage', done: false },
      ],
      module: [
        { task: 'Visual inspection for cracks/damage', done: false },
        { task: 'Check for hotspots with thermal camera', done: false },
        { task: 'Inspect junction box seals', done: false },
        { task: 'Clean panel surface if needed', done: false },
      ],
      tracker: [
        { task: 'Check tracker motor operation', done: false },
        { task: 'Verify tracking angle accuracy', done: false },
        { task: 'Inspect drive mechanism', done: false },
        { task: 'Test stow position functionality', done: false },
      ],
      transformer: [
        { task: 'Check oil level and temperature', done: false },
        { task: 'Inspect bushings for damage', done: false },
        { task: 'Test insulation resistance', done: false },
        { task: 'Review thermal imaging results', done: false },
      ],
      junction_box: [
        { task: 'Inspect junction box seals', done: false },
        { task: 'Check bypass diode operation', done: false },
        { task: 'Verify terminal connections', done: false },
        { task: 'Test for moisture ingress', done: false },
      ],
      wiring: [
        { task: 'Inspect cable insulation integrity', done: false },
        { task: 'Check connector tightness', done: false },
        { task: 'Verify cable routing and support', done: false },
        { task: 'Test for ground faults', done: false },
      ],
      surge_protection: [
        { task: 'Check SPD status indicators', done: false },
        { task: 'Verify surge protection ratings', done: false },
        { task: 'Inspect grounding connections', done: false },
        { task: 'Test surge counter readings', done: false },
      ],
      monitoring: [
        { task: 'Check sensor calibration', done: false },
        { task: 'Verify data communication', done: false },
        { task: 'Inspect weather station sensors', done: false },
        { task: 'Test pyranometer accuracy', done: false },
      ],
    };

    const finalItems = [
      { task: 'Complete work order documentation', done: false },
      { task: 'Return inverter to service', done: false },
    ];

    return [
      ...baseItems,
      ...(componentItems[component] || []),
      ...finalItems,
    ];
  };

  const checklist = getChecklist(ticket.component);
  const completedCount = checklist.filter((item) => item.done).length;

  return (
    <div className="space-y-6">
      {/* Checklist */}
      <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-aurora-cyan" />
            Work Checklist
          </h3>
          <span className="text-sm text-text-secondary">
            {completedCount} of {checklist.length} complete
          </span>
        </div>

        {/* Progress bar */}
        <div className="mb-4 h-2 bg-obsidian-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-aurora-cyan transition-all"
            style={{ width: `${(completedCount / checklist.length) * 100}%` }}
          />
        </div>

        <div className="space-y-2">
          {checklist.map((item, index) => (
            <label
              key={index}
              className={cn(
                'flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors',
                item.done
                  ? 'bg-status-success/10 border border-status-success/20'
                  : 'bg-obsidian-700/50 hover:bg-obsidian-700 border border-transparent'
              )}
            >
              {item.done ? (
                <CheckCircle className="w-5 h-5 text-status-success flex-shrink-0" />
              ) : (
                <Circle className="w-5 h-5 text-text-muted flex-shrink-0" />
              )}
              <span
                className={cn(
                  'text-sm',
                  item.done ? 'text-text-muted line-through' : 'text-text-primary'
                )}
              >
                {item.task}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Safety Notes */}
      <div className="bg-status-high/10 rounded-lg border border-status-high/20 p-6">
        <h3 className="text-lg font-semibold text-status-high mb-3">Safety Notes</h3>
        <ul className="space-y-2 text-sm text-text-secondary">
          <li className="flex items-start gap-2">
            <span className="text-status-high">-</span>
            Ensure proper PPE is worn at all times
          </li>
          <li className="flex items-start gap-2">
            <span className="text-status-high">-</span>
            Verify lockout/tagout before any work
          </li>
          <li className="flex items-start gap-2">
            <span className="text-status-high">-</span>
            Confirm DC isolation before inverter work
          </li>
          <li className="flex items-start gap-2">
            <span className="text-status-high">-</span>
            Maintain radio contact with control room
          </li>
        </ul>
      </div>
    </div>
  );
};

/**
 * Timeline Tab Content
 */
const TimelineTab: FC<{ ticket: Ticket }> = ({ ticket }) => {
  const events = generateTimelineFromTicket(ticket);

  return (
    <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
      <h3 className="text-lg font-semibold text-text-primary mb-6 flex items-center gap-2">
        <Clock className="w-5 h-5 text-aurora-cyan" />
        Activity Timeline
      </h3>
      <TicketTimeline events={events} />
    </div>
  );
};

/**
 * Comments Tab Content
 */
const CommentsTab: FC<{
  ticket: Ticket;
  onAddComment?: (content: string) => void;
}> = ({ ticket, onAddComment }) => {
  const [newComment, setNewComment] = useState('');

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    if (newComment.trim()) {
      onAddComment?.(newComment.trim());
      setNewComment('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Comment Form */}
      <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-4">
        <form onSubmit={handleSubmit}>
          <textarea
            className={cn(
              'w-full p-3 rounded-lg resize-none',
              'bg-obsidian-700 border border-obsidian-600',
              'text-text-primary placeholder:text-text-muted',
              'focus:outline-none focus:ring-2 focus:ring-aurora-cyan/50'
            )}
            rows={3}
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
          />
          <div className="flex justify-end mt-3">
            <button
              type="submit"
              disabled={!newComment.trim()}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg',
                'font-medium text-sm transition-colors',
                newComment.trim()
                  ? 'bg-aurora-cyan text-obsidian-900 hover:bg-aurora-cyan/90'
                  : 'bg-obsidian-700 text-text-muted cursor-not-allowed'
              )}
            >
              <Send className="w-4 h-4" />
              Add Comment
            </button>
          </div>
        </form>
      </div>

      {/* Comments List */}
      <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-aurora-cyan" />
          Comments ({ticket.comments.length})
        </h3>

        {ticket.comments.length === 0 ? (
          <div className="text-center py-8 text-text-muted">
            No comments yet. Be the first to add one!
          </div>
        ) : (
          <div className="space-y-4">
            {ticket.comments.map((comment) => (
              <div
                key={comment.id}
                className="p-4 rounded-lg bg-obsidian-700/50 border border-obsidian-600"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-text-primary">{comment.author}</span>
                  <span className="text-xs text-text-muted">
                    {formatRelativeTime(comment.timestamp)}
                  </span>
                </div>
                <p className="text-text-secondary text-sm">{comment.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const TicketTabs: FC<TicketTabsProps> = ({
  ticket,
  activeTab = 0,
  onTabChange,
  onAddComment,
  className,
}) => {
  const [selectedTab, setSelectedTab] = useState(activeTab);

  const handleTabClick = (index: number): void => {
    setSelectedTab(index);
    onTabChange?.(index);
  };

  const renderTabContent = (): React.ReactNode => {
    switch (selectedTab) {
      case 0:
        return <SummaryTab ticket={ticket} />;
      case 1:
        return <EvidenceTab ticket={ticket} />;
      case 2:
        return <WorkPlanTab ticket={ticket} />;
      case 3:
        return <TimelineTab ticket={ticket} />;
      case 4:
        return <CommentsTab ticket={ticket} onAddComment={onAddComment} />;
      default:
        return <SummaryTab ticket={ticket} />;
    }
  };

  return (
    <div className={className}>
      {/* Tab Navigation */}
      <div className="flex gap-1 border-b border-obsidian-700 mb-6">
        {TABS.map((tab, index) => (
          <button
            key={tab.id}
            className={cn(
              'flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors',
              'border-b-2 -mb-px',
              selectedTab === index
                ? 'text-aurora-cyan border-aurora-cyan'
                : 'text-text-secondary hover:text-text-primary border-transparent'
            )}
            onClick={() => handleTabClick(index)}
          >
            {tab.icon}
            {tab.label}
            {tab.id === 'comments' && ticket.comments.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-obsidian-700 text-xs">
                {ticket.comments.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="animate-fade-in">{renderTabContent()}</div>
    </div>
  );
};
