import { Candidate, Voter, Vote, VotingStats } from './types';

export interface RealtimeUpdate {
  type: 'vote' | 'voter' | 'stats' | 'all';
  data: {
    candidates?: Candidate[];
    voters?: Voter[];
    votes?: Vote[];
    stats?: VotingStats;
  };
  timestamp: number;
}

export class RealtimeManager {
  private static instance: RealtimeManager;
  private updateInterval: number = 1000; // 1 second for real-time updates
  private intervals: Set<number> = new Set();
  private listeners: Map<string, Set<(update: RealtimeUpdate) => void>> = new Map();

  private constructor() {
    this.setupVisibilityChangeHandler();
    this.setupPageUnloadHandler();
  }

  public static getInstance(): RealtimeManager {
    if (!RealtimeManager.instance) {
      RealtimeManager.instance = new RealtimeManager();
    }
    return RealtimeManager.instance;
  }

  // Start real-time updates
  public startRealtimeUpdates(
    getData: () => { candidates: Candidate[]; voters: Voter[]; votes: Vote[]; stats: VotingStats }
  ): void {
    this.stopRealtimeUpdates(); // Clear existing intervals

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        const data = getData();
        this.broadcastUpdate({
          type: 'all',
          data,
          timestamp: Date.now()
        });
      }
    }, this.updateInterval);

    this.intervals.add(intervalId);
    console.log('Real-time updates started');
  }

  // Stop real-time updates
  public stopRealtimeUpdates(): void {
    this.intervals.forEach(intervalId => {
      clearInterval(intervalId);
    });
    this.intervals.clear();
    console.log('Real-time updates stopped');
  }

  // Subscribe to real-time updates
  public subscribe(eventType: string, callback: (update: RealtimeUpdate) => void): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    
    this.listeners.get(eventType)!.add(callback);

    // Return unsubscribe function
    return () => {
      const listeners = this.listeners.get(eventType);
      if (listeners) {
        listeners.delete(callback);
        if (listeners.size === 0) {
          this.listeners.delete(eventType);
        }
      }
    };
  }

  // Broadcast update to all listeners
  public broadcastUpdate(update: RealtimeUpdate): void {
    // Broadcast to specific type listeners
    const typeListeners = this.listeners.get(update.type);
    if (typeListeners) {
      typeListeners.forEach(callback => {
        try {
          callback(update);
        } catch (error) {
          console.error('Error in real-time update callback:', error);
        }
      });
    }

    // Broadcast to 'all' listeners
    const allListeners = this.listeners.get('all');
    if (allListeners) {
      allListeners.forEach(callback => {
        try {
          callback(update);
        } catch (error) {
          console.error('Error in real-time update callback:', error);
        }
      });
    }
  }

  // Update specific data type
  public updateVote(vote: Vote): void {
    this.broadcastUpdate({
      type: 'vote',
      data: { votes: [vote] },
      timestamp: Date.now()
    });
  }

  public updateVoter(voter: Voter): void {
    this.broadcastUpdate({
      type: 'voter',
      data: { voters: [voter] },
      timestamp: Date.now()
    });
  }

  public updateStats(stats: VotingStats): void {
    this.broadcastUpdate({
      type: 'stats',
      data: { stats },
      timestamp: Date.now()
    });
  }

  // Handle page visibility changes
  private setupVisibilityChangeHandler(): void {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        console.log('Page became visible, resuming real-time updates');
        // Trigger immediate update when page becomes visible
        this.broadcastUpdate({
          type: 'all',
          data: {},
          timestamp: Date.now()
        });
      } else {
        console.log('Page became hidden, pausing real-time updates');
      }
    });
  }

  // Handle page unload
  private setupPageUnloadHandler(): void {
    window.addEventListener('beforeunload', () => {
      this.stopRealtimeUpdates();
    });
  }

  // Set update interval
  public setUpdateInterval(interval: number): void {
    this.updateInterval = Math.max(500, interval); // Minimum 500ms
    console.log(`Update interval set to ${this.updateInterval}ms`);
  }

  // Get current update interval
  public getUpdateInterval(): number {
    return this.updateInterval;
  }

  // Check if real-time updates are active
  public isActive(): boolean {
    return this.intervals.size > 0;
  }

  // Get listener count
  public getListenerCount(eventType?: string): number {
    if (eventType) {
      return this.listeners.get(eventType)?.size || 0;
    }
    
    let total = 0;
    this.listeners.forEach(listeners => {
      total += listeners.size;
    });
    return total;
  }

  // Force immediate update
  public forceUpdate(
    getData: () => { candidates: Candidate[]; voters: Voter[]; votes: Vote[]; stats: VotingStats }
  ): void {
    const data = getData();
    this.broadcastUpdate({
      type: 'all',
      data,
      timestamp: Date.now()
    });
  }

  // Cleanup
  public destroy(): void {
    this.stopRealtimeUpdates();
    this.listeners.clear();
    console.log('RealtimeManager destroyed');
  }
}
