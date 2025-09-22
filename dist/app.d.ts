import { VotingSystem } from './voting';
import { UIManager } from './ui';
export declare class VotingApp {
    private votingSystem;
    private uiManager;
    private storage;
    private realtimeManager;
    constructor();
    private initialize;
    private initializeDefaultCandidates;
    private setupPeriodicUpdates;
    getVotingSystem(): VotingSystem;
    getUIManager(): UIManager;
    resetAllData(): void;
    clearTestData(): void;
    exportAllData(): void;
    importData(file: File): void;
    getAppStats(): {
        votingStats: import("./types").VotingStats;
        realtimeStats: {
            isActive: boolean;
            updateInterval: number;
            listenerCount: number;
        };
        totalCandidates: number;
        totalVoters: number;
        totalVotes: number;
        lastUpdate: string | null;
    };
    destroy(): void;
}
declare global {
    interface Window {
        votingApp: VotingApp;
        resetAllData: () => void;
        clearTestData: () => void;
        exportAllData: () => void;
    }
}
//# sourceMappingURL=app.d.ts.map