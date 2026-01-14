/**
 * Module C - Model & Data Status Page
 *
 * System health monitoring for ML models and data pipelines.
 * Shows SCADA ingestion health, missing sensors, model runs, and drift indicators.
 */

import { FC, useMemo } from 'react';
import {
  Settings,
  Database,
  AlertTriangle,
  Cpu,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  Activity,
  RefreshCw,
} from 'lucide-react';
import { cn, formatDate, formatRelativeTime } from '@/lib/utils';
import { useSites } from '@/hooks/useSites';
import { DataTable, DataTableColumn } from '@/components/ui/DataTable';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { KPICard } from '@/components/ui/KPICard';

interface StatusTile {
  id: string;
  icon: typeof Database;
  label: string;
  status: 'healthy' | 'warning' | 'error';
  detail: string;
  lastUpdated?: string;
}

interface ModelVersion extends Record<string, unknown> {
  id: string;
  site: string;
  version: string;
  trained: string;
  accuracy: number;
  status: 'active' | 'updating' | 'deprecated';
  driftScore: number;
}

interface SensorStatus extends Record<string, unknown> {
  id: string;
  name: string;
  turbine: string;
  lastReading: string;
  status: 'online' | 'offline' | 'degraded';
  issue?: string;
}

/**
 * Generate mock status tiles
 */
const getStatusTiles = (): StatusTile[] => {
  const now = new Date();
  const twoMinutesAgo = new Date(now.getTime() - 2 * 60 * 1000);
  const sixHoursAgo = new Date(now.getTime() - 6 * 60 * 60 * 1000);

  return [
    {
      id: 'scada',
      icon: Database,
      label: 'SCADA Ingestion',
      status: 'healthy',
      detail: 'All streams active',
      lastUpdated: twoMinutesAgo.toISOString(),
    },
    {
      id: 'sensors',
      icon: AlertTriangle,
      label: 'Missing Sensors',
      status: 'warning',
      detail: '3 sensors offline',
      lastUpdated: now.toISOString(),
    },
    {
      id: 'model',
      icon: Cpu,
      label: 'Last Model Run',
      status: 'healthy',
      detail: 'Completed 06:00 UTC',
      lastUpdated: sixHoursAgo.toISOString(),
    },
    {
      id: 'drift',
      icon: TrendingUp,
      label: 'Model Drift',
      status: 'healthy',
      detail: 'No drift detected',
      lastUpdated: now.toISOString(),
    },
  ];
};

/**
 * Generate mock model versions
 */
const getModelVersions = (): ModelVersion[] => [
  {
    id: 'model-001',
    site: 'Al Dhafra Wind Farm',
    version: 'v2.4.1',
    trained: '2024-01-15',
    accuracy: 94.2,
    status: 'active',
    driftScore: 0.02,
  },
  {
    id: 'model-002',
    site: 'Dumat Al Jandal',
    version: 'v2.4.1',
    trained: '2024-01-15',
    accuracy: 93.8,
    status: 'active',
    driftScore: 0.03,
  },
  {
    id: 'model-003',
    site: 'Ras Al Khaimah',
    version: 'v2.3.2',
    trained: '2023-12-15',
    accuracy: 89.5,
    status: 'updating',
    driftScore: 0.08,
  },
  {
    id: 'model-004',
    site: 'Kuwait Al Shagaya',
    version: 'v2.4.0',
    trained: '2024-01-01',
    accuracy: 91.3,
    status: 'active',
    driftScore: 0.04,
  },
  {
    id: 'model-005',
    site: 'Sur Wind Energy',
    version: 'v2.4.1',
    trained: '2024-01-15',
    accuracy: 92.7,
    status: 'active',
    driftScore: 0.02,
  },
];

/**
 * Generate mock sensor status data
 */
const getMissingSensors = (): SensorStatus[] => [
  {
    id: 'sensor-001',
    name: 'gearbox_bearing_temp_2',
    turbine: 'WTG-06',
    lastReading: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    status: 'offline',
    issue: 'Communication timeout',
  },
  {
    id: 'sensor-002',
    name: 'yaw_motor_current',
    turbine: 'RAK-03',
    lastReading: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    status: 'offline',
    issue: 'Sensor malfunction',
  },
  {
    id: 'sensor-003',
    name: 'blade_pitch_angle_3',
    turbine: 'SUR-03',
    lastReading: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    status: 'degraded',
    issue: 'Intermittent readings',
  },
];

/**
 * Model Status Page Component
 */
export const ModelStatus: FC = () => {
  const { isLoading: sitesLoading } = useSites();

  const statusTiles = useMemo(() => getStatusTiles(), []);
  const modelVersions = useMemo(() => getModelVersions(), []);
  const missingSensors = useMemo(() => getMissingSensors(), []);

  /**
   * Get status color classes
   */
  const getStatusColors = (
    status: 'healthy' | 'warning' | 'error'
  ): { bg: string; text: string; border: string } => {
    switch (status) {
      case 'healthy':
        return {
          bg: 'bg-status-success/10',
          text: 'text-status-success',
          border: 'border-status-success/20',
        };
      case 'warning':
        return {
          bg: 'bg-status-medium/10',
          text: 'text-status-medium',
          border: 'border-status-medium/20',
        };
      case 'error':
        return {
          bg: 'bg-status-critical/10',
          text: 'text-status-critical',
          border: 'border-status-critical/20',
        };
    }
  };

  /**
   * Model version table columns
   */
  const modelColumns: DataTableColumn<ModelVersion>[] = [
    {
      key: 'site',
      label: 'Site',
      sortable: true,
      render: (_, row) => (
        <span className="text-text-primary font-medium">{row.site}</span>
      ),
    },
    {
      key: 'version',
      label: 'Version',
      sortable: true,
      render: (_, row) => (
        <span className="font-mono text-aurora-cyan">{row.version}</span>
      ),
    },
    {
      key: 'trained',
      label: 'Trained',
      sortable: true,
      render: (_, row) => (
        <span className="text-text-secondary">
          {formatDate(row.trained, 'MMM d, yyyy')}
        </span>
      ),
    },
    {
      key: 'accuracy',
      label: 'Accuracy',
      sortable: true,
      align: 'center',
      render: (_, row) => (
        <span
          className={cn(
            'font-medium',
            row.accuracy >= 92
              ? 'text-status-success'
              : row.accuracy >= 88
                ? 'text-status-medium'
                : 'text-status-critical'
          )}
        >
          {row.accuracy.toFixed(1)}%
        </span>
      ),
    },
    {
      key: 'driftScore',
      label: 'Drift',
      sortable: true,
      align: 'center',
      render: (_, row) => (
        <div className="flex items-center justify-center gap-2">
          <div className="w-16 h-1.5 bg-obsidian-600 rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full',
                row.driftScore <= 0.05
                  ? 'bg-status-success'
                  : row.driftScore <= 0.1
                    ? 'bg-status-medium'
                    : 'bg-status-critical'
              )}
              style={{ width: `${Math.min(row.driftScore * 500, 100)}%` }}
            />
          </div>
          <span
            className={cn(
              'text-xs',
              row.driftScore <= 0.05
                ? 'text-status-success'
                : row.driftScore <= 0.1
                  ? 'text-status-medium'
                  : 'text-status-critical'
            )}
          >
            {(row.driftScore * 100).toFixed(1)}%
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      align: 'center',
      render: (_, row) => (
        <span
          className={cn(
            'px-2 py-1 rounded text-xs font-medium',
            row.status === 'active' && 'bg-status-success/10 text-status-success',
            row.status === 'updating' && 'bg-status-medium/10 text-status-medium',
            row.status === 'deprecated' && 'bg-status-critical/10 text-status-critical'
          )}
        >
          {row.status.toUpperCase()}
        </span>
      ),
    },
  ];

  /**
   * Missing sensor table columns
   */
  const sensorColumns: DataTableColumn<SensorStatus>[] = [
    {
      key: 'name',
      label: 'Sensor',
      sortable: true,
      render: (_, row) => (
        <span className="font-mono text-aurora-cyan text-sm">{row.name}</span>
      ),
    },
    {
      key: 'turbine',
      label: 'Turbine',
      sortable: true,
      render: (_, row) => (
        <span className="text-text-primary">{row.turbine}</span>
      ),
    },
    {
      key: 'lastReading',
      label: 'Last Reading',
      sortable: true,
      render: (_, row) => (
        <span className="text-text-secondary text-sm">
          {formatRelativeTime(row.lastReading)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      align: 'center',
      render: (_, row) => (
        <span
          className={cn(
            'inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium',
            row.status === 'online' && 'bg-status-success/10 text-status-success',
            row.status === 'degraded' && 'bg-status-medium/10 text-status-medium',
            row.status === 'offline' && 'bg-status-critical/10 text-status-critical'
          )}
        >
          {row.status === 'offline' ? (
            <XCircle className="w-3 h-3" />
          ) : row.status === 'degraded' ? (
            <AlertTriangle className="w-3 h-3" />
          ) : (
            <CheckCircle className="w-3 h-3" />
          )}
          {row.status.toUpperCase()}
        </span>
      ),
    },
    {
      key: 'issue',
      label: 'Issue',
      render: (_, row) => (
        <span className="text-text-muted text-sm">{row.issue ?? '-'}</span>
      ),
    },
  ];

  // Loading state
  if (sitesLoading) {
    return (
      <div className="p-6 space-y-6">
        <LoadingSkeleton variant="card" count={4} />
        <LoadingSkeleton variant="table" count={5} />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
            <Settings className="w-7 h-7 text-aurora-cyan" />
            Model & Data Status
          </h1>
          <p className="text-text-secondary mt-1">
            System health monitoring for predictive models and data pipelines
          </p>
        </div>

        <button
          type="button"
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg font-medium',
            'bg-obsidian-700 text-text-secondary',
            'hover:bg-obsidian-600 hover:text-text-primary transition-colors'
          )}
        >
          <RefreshCw className="w-4 h-4" />
          Refresh Status
        </button>
      </div>

      {/* Status Tiles */}
      <div className="grid grid-cols-4 gap-4">
        {statusTiles.map((tile) => {
          const colors = getStatusColors(tile.status);
          const Icon = tile.icon;

          return (
            <div
              key={tile.id}
              className={cn(
                'bg-obsidian-800 rounded-lg border p-4',
                colors.border
              )}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={cn('p-2 rounded-lg', colors.bg)}>
                  <Icon className={cn('w-5 h-5', colors.text)} />
                </div>
                <span className="text-text-primary font-medium">
                  {tile.label}
                </span>
              </div>

              <div
                className={cn(
                  'inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium mb-2',
                  colors.bg,
                  colors.text
                )}
              >
                {tile.status === 'healthy' ? (
                  <CheckCircle className="w-3 h-3" />
                ) : tile.status === 'warning' ? (
                  <AlertTriangle className="w-3 h-3" />
                ) : (
                  <XCircle className="w-3 h-3" />
                )}
                {tile.status.toUpperCase()}
              </div>

              <p className="text-sm text-text-secondary">{tile.detail}</p>

              {tile.lastUpdated && (
                <p className="text-xs text-text-muted mt-2 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatRelativeTime(tile.lastUpdated)}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* System KPIs */}
      <div className="grid grid-cols-4 gap-4">
        <KPICard
          title="Total Data Points"
          value="1.2M"
          unit="/day"
          trend="up"
          trendValue={5.2}
          sparklineData={[980, 1050, 1100, 1150, 1180, 1200, 1220]}
        />
        <KPICard
          title="Prediction Accuracy"
          value={92.4}
          unit="%"
          trend="up"
          trendValue={1.8}
          baseline={90}
          sparklineData={[89, 90, 91, 91.5, 92, 92.2, 92.4]}
        />
        <KPICard
          title="Processing Latency"
          value={145}
          unit="ms"
          trend="down"
          trendValue={-12.5}
          sparklineData={[180, 170, 165, 155, 150, 148, 145]}
        />
        <KPICard
          title="Active Models"
          value={5}
          unit="sites"
          trend="flat"
          trendValue={0}
          sparklineData={[5, 5, 5, 5, 5, 5, 5]}
        />
      </div>

      {/* Model Versions Table */}
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Cpu className="w-5 h-5 text-aurora-purple" />
          Model Versions by Site
        </h3>
        <DataTable
          columns={modelColumns}
          data={modelVersions}
          pageSize={10}
          rowKeyField="id"
          emptyTitle="No models found"
          emptyDescription="No predictive models are currently deployed."
        />
      </div>

      {/* Missing Sensors */}
      {missingSensors.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-status-medium" />
            Missing or Degraded Sensors
          </h3>
          <DataTable
            columns={sensorColumns}
            data={missingSensors}
            pageSize={10}
            rowKeyField="id"
            emptyTitle="All sensors online"
            emptyDescription="All sensor connections are healthy."
          />
        </div>
      )}

      {/* Pipeline Status */}
      <div className="bg-obsidian-800 rounded-lg border border-obsidian-700 p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-aurora-cyan" />
          Pipeline Health
        </h3>

        <div className="grid grid-cols-3 gap-6">
          {/* Data Ingestion */}
          <div className="space-y-3">
            <p className="text-sm text-text-secondary font-medium">
              Data Ingestion
            </p>
            <div className="space-y-2">
              {[
                { name: 'SCADA Stream', status: 'active', latency: '< 1s' },
                { name: 'Weather API', status: 'active', latency: '5min' },
                { name: 'Grid Data', status: 'active', latency: '1min' },
              ].map((stream) => (
                <div
                  key={stream.name}
                  className="flex items-center justify-between p-2 rounded-lg bg-obsidian-700/50"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-status-success animate-pulse" />
                    <span className="text-sm text-text-primary">
                      {stream.name}
                    </span>
                  </div>
                  <span className="text-xs text-text-muted">{stream.latency}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Feature Engineering */}
          <div className="space-y-3">
            <p className="text-sm text-text-secondary font-medium">
              Feature Engineering
            </p>
            <div className="space-y-2">
              {[
                { name: 'Signal Processing', status: 'running', progress: 100 },
                { name: 'Anomaly Detection', status: 'running', progress: 100 },
                { name: 'Feature Store', status: 'synced', progress: 100 },
              ].map((job) => (
                <div
                  key={job.name}
                  className="flex items-center justify-between p-2 rounded-lg bg-obsidian-700/50"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-status-success" />
                    <span className="text-sm text-text-primary">{job.name}</span>
                  </div>
                  <span className="text-xs text-status-success">{job.status}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Model Inference */}
          <div className="space-y-3">
            <p className="text-sm text-text-secondary font-medium">
              Model Inference
            </p>
            <div className="space-y-2">
              {[
                { name: 'Batch Predictions', status: 'completed', time: '06:00' },
                { name: 'Real-time Scoring', status: 'active', time: 'continuous' },
                { name: 'Drift Monitoring', status: 'active', time: '1hr' },
              ].map((inference) => (
                <div
                  key={inference.name}
                  className="flex items-center justify-between p-2 rounded-lg bg-obsidian-700/50"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'w-2 h-2 rounded-full',
                        inference.status === 'active'
                          ? 'bg-status-success animate-pulse'
                          : 'bg-aurora-cyan'
                      )}
                    />
                    <span className="text-sm text-text-primary">
                      {inference.name}
                    </span>
                  </div>
                  <span className="text-xs text-text-muted">{inference.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
