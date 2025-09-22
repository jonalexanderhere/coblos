import { Candidate, Voter, Vote, VotingStats } from './types';
export declare class VotingSystem {
    private storage;
    private realtimeManager;
    private candidates;
    private voters;
    private votes;
    private currentVoter;
    private selectedPaslon;
    constructor();
    initialize(): void;
    private clearTestData;
    private loadData;
    private setupSyncListener;
    private saveData;
    private setupRealtimeUpdates;
    private triggerRealtimeUpdate;
    handleVoterSubmission(studentName: string, studentClass: string): boolean;
    selectPaslon(paslon: number): void;
    submitVote(): boolean;
    resetVote(): void;
    getVotingStats(): VotingStats;
    getVoters(): Voter[];
    getVotes(): Vote[];
    getCandidates(): Candidate[];
    getPaslonInfo(paslon: number): {
        readonly chairman: "Ispa";
        readonly viceChairman: "Alip";
        readonly class: "XII IPA 1";
        readonly photo: "calon1.jpg";
    } | {
        readonly chairman: "Dimas";
        readonly viceChairman: "Aceng";
        readonly class: "XII IPS 2";
        readonly photo: "calon3.jpg";
    } | {
        readonly chairman: "Nova";
        readonly viceChairman: "Sasha";
        readonly class: "XII IPA 3";
        readonly photo: "calon2.jpg";
    };
    getPaslonColors(paslon: number): {
        readonly primary: "rgba(99, 102, 241, 0.8)";
        readonly border: "rgba(99, 102, 241, 1)";
        readonly name: "Paslon 1";
    } | {
        readonly primary: "rgba(16, 185, 129, 0.8)";
        readonly border: "rgba(16, 185, 129, 1)";
        readonly name: "Paslon 2";
    } | {
        readonly primary: "rgba(245, 158, 11, 0.8)";
        readonly border: "rgba(245, 158, 11, 1)";
        readonly name: "Paslon 3";
    };
    searchVoters(query: string): Voter[];
    resetAllData(): void;
    exportData(): string;
    importData(jsonData: string): boolean;
    getCurrentVoter(): Voter | null;
    getSelectedPaslon(): number | null;
    canVote(studentName: string, studentClass: string): boolean;
    private onDataUpdate;
    getDataStats(): {
        totalCandidates: number;
        totalVoters: number;
        totalVotes: number;
        lastUpdate: string | null;
    };
}
//# sourceMappingURL=voting.d.ts.map