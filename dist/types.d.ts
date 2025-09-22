export interface Candidate {
    id: number;
    name: string;
    position: 'chairman' | 'vice_chairman';
    class: string;
    photo: string;
    votes: number;
    paslon: number;
}
export interface Voter {
    studentName: string;
    studentClass: string;
    timestamp: string;
}
export interface Vote {
    id: number;
    voter: Voter;
    paslon: number;
    timestamp: string;
}
export interface SyncData {
    candidates: Candidate[];
    voters: Voter[];
    votes: Vote[];
    timestamp: number;
}
export interface PaslonData {
    paslon: number;
    chairman: Candidate;
    viceChairman: Candidate;
    totalVotes: number;
    percentage: number;
}
export interface VotingStats {
    totalVoters: number;
    totalVotes: number;
    participationRate: number;
    paslonResults: PaslonData[];
}
export interface ChartData {
    labels: string[];
    datasets: {
        data: number[];
        backgroundColor: string[];
        borderColor: string[];
        borderWidth: number;
        hoverOffset: number;
    }[];
}
export type ToastType = 'success' | 'error' | 'warning' | 'info';
export interface ToastOptions {
    message: string;
    type: ToastType;
    duration?: number;
}
export interface ModalOptions {
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel?: () => void;
}
export interface ExportData {
    voters: Voter[];
    votes: Vote[];
    candidates: Candidate[];
    stats: VotingStats;
    exportDate: string;
}
//# sourceMappingURL=types.d.ts.map