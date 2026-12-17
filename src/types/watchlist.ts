export interface SavedRoute {
  id: string;
  opportunityId: string;
  pair: string;
  buyVenue: string;
  sellVenue: string;
  notionalUsd: number;
  thresholdBps: number;
  paused: boolean;
  savedAt: string;
  liveDirection?: 'CEX_TO_DEX' | 'DEX_TO_CEX';
  source?: 'live' | 'illustrative';
}
