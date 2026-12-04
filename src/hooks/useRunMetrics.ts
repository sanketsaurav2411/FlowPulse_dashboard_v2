import { useState, useEffect } from 'react';
import { metricsEngine, RunMetrics } from '../services/metricsEngine';

/**
 * React hook to access run-specific numerical data and calculations.
 * Automatically triggers re-render when activeRunId changes or when
 * "Refresh Data" updates notebook metrics from Google Drive.
 */
export function useRunMetrics(runId: string = '20261028T130007Z'): RunMetrics {
  const [metrics, setMetrics] = useState<RunMetrics>(() => metricsEngine.getMetrics(runId));

  useEffect(() => {
    // Immediate update when runId prop changes
    setMetrics(metricsEngine.getMetrics(runId));

    // Subscribe to dynamic notebook executions and Drive sync events
    const unsubscribe = metricsEngine.subscribe(() => {
      setMetrics(metricsEngine.getMetrics(runId));
    });

    return unsubscribe;
  }, [runId]);

  return metrics;
}
