import { Candidate, Voter, Vote } from './types';
export declare class DataStorage {
    private static instance;
    private constructor();
    static getInstance(): DataStorage;
    saveData(candidates: Candidate[], voters: Voter[], votes: Vote[]): void;
    private filterTestData;
    private filterTestVotes;
    loadData(): {
        candidates: Candidate[];
        voters: Voter[];
        votes: Vote[];
    };
    clearAllData(): void;
    setupSyncListener(onDataUpdate: (candidates: Candidate[], voters: Voter[], votes: Vote[]) => void): void;
    exportData(candidates: Candidate[], voters: Voter[], votes: Vote[]): string;
    importData(jsonData: string): {
        candidates: Candidate[];
        voters: Voter[];
        votes: Vote[];
    };
    private parseJson;
    private triggerStorageEvent;
    getDataStats(): {
        totalCandidates: number;
        totalVoters: number;
        totalVotes: number;
        lastUpdate: string | null;
    };
}
//# sourceMappingURL=storage.d.ts.map