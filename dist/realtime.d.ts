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
export declare class RealtimeManager {
    private static instance;
    private updateInterval;
    private intervals;
    private listeners;
    private constructor();
    static getInstance(): RealtimeManager;
    startRealtimeUpdates(getData: () => {
        candidates: Candidate[];
        voters: Voter[];
        votes: Vote[];
        stats: VotingStats;
    }): void;
    stopRealtimeUpdates(): void;
    subscribe(eventType: string, callback: (update: RealtimeUpdate) => void): () => void;
    broadcastUpdate(update: RealtimeUpdate): void;
    updateVote(vote: Vote): void;
    updateVoter(voter: Voter): void;
    updateStats(stats: VotingStats): void;
    private setupVisibilityChangeHandler;
    private setupPageUnloadHandler;
    setUpdateInterval(interval: number): void;
    getUpdateInterval(): number;
    isActive(): boolean;
    getListenerCount(eventType?: string): number;
    forceUpdate(getData: () => {
        candidates: Candidate[];
        voters: Voter[];
        votes: Vote[];
        stats: VotingStats;
    }): void;
    destroy(): void;
}
//# sourceMappingURL=realtime.d.ts.map