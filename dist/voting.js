import { PASLON_INFO, PASLON_COLORS } from './data';
import { DataStorage } from './storage';
import { RealtimeManager } from './realtime';
export class VotingSystem {
    storage;
    realtimeManager;
    candidates = [];
    voters = [];
    votes = [];
    currentVoter = null;
    selectedPaslon = null;
    constructor() {
        this.storage = DataStorage.getInstance();
        this.realtimeManager = RealtimeManager.getInstance();
        this.loadData();
        this.setupSyncListener();
        this.setupRealtimeUpdates();
    }
    // Initialize the voting system
    initialize() {
        this.loadData();
        this.clearTestData();
        console.log('Voting system initialized with real data only:', {
            candidates: this.candidates.length,
            voters: this.voters.length,
            votes: this.votes.length
        });
    }
    // Clear test data from storage
    clearTestData() {
        const testPatterns = ['test', 'demo', 'sample', 'example'];
        // Filter out test voters
        this.voters = this.voters.filter(voter => !testPatterns.some(pattern => voter.studentName.toLowerCase().includes(pattern)));
        // Filter out test votes
        this.votes = this.votes.filter(vote => !testPatterns.some(pattern => vote.voter.studentName.toLowerCase().includes(pattern)));
        // Recalculate candidate votes
        this.candidates.forEach(candidate => {
            candidate.votes = this.votes.filter(vote => vote.paslon === candidate.paslon).length;
        });
        // Save cleaned data
        this.saveData();
    }
    // Load data from storage
    loadData() {
        const data = this.storage.loadData();
        this.candidates = data.candidates;
        this.voters = data.voters;
        this.votes = data.votes;
    }
    // Setup cross-device sync
    setupSyncListener() {
        this.storage.setupSyncListener((candidates, voters, votes) => {
            this.candidates = candidates;
            this.voters = voters;
            this.votes = votes;
            this.onDataUpdate();
        });
    }
    // Save data to storage
    saveData() {
        this.storage.saveData(this.candidates, this.voters, this.votes);
        this.triggerRealtimeUpdate();
    }
    // Setup real-time updates
    setupRealtimeUpdates() {
        this.realtimeManager.startRealtimeUpdates(() => ({
            candidates: this.candidates,
            voters: this.voters,
            votes: this.votes,
            stats: this.getVotingStats()
        }));
    }
    // Trigger real-time update
    triggerRealtimeUpdate() {
        this.realtimeManager.forceUpdate(() => ({
            candidates: this.candidates,
            voters: this.voters,
            votes: this.votes,
            stats: this.getVotingStats()
        }));
    }
    // Handle voter form submission
    handleVoterSubmission(studentName, studentClass) {
        if (!studentName.trim() || !studentClass.trim()) {
            return false;
        }
        // Check if student already voted
        const existingVoter = this.voters.find(voter => voter.studentName.toLowerCase() === studentName.toLowerCase() &&
            voter.studentClass.toLowerCase() === studentClass.toLowerCase());
        if (existingVoter) {
            return false;
        }
        // Store current voter info
        this.currentVoter = {
            studentName: studentName.trim(),
            studentClass: studentClass.trim(),
            timestamp: new Date().toISOString()
        };
        return true;
    }
    // Select a paslon
    selectPaslon(paslon) {
        if (paslon >= 1 && paslon <= 3) {
            this.selectedPaslon = paslon;
        }
    }
    // Submit vote
    submitVote() {
        if (!this.currentVoter || !this.selectedPaslon) {
            return false;
        }
        // Create vote record
        const vote = {
            id: Date.now(),
            voter: this.currentVoter,
            paslon: this.selectedPaslon,
            timestamp: new Date().toISOString()
        };
        // Add to arrays
        this.votes.push(vote);
        this.voters.push(this.currentVoter);
        // Update candidate vote counts
        this.candidates.forEach(candidate => {
            if (candidate.paslon === this.selectedPaslon) {
                candidate.votes = (candidate.votes || 0) + 1;
            }
        });
        // Save data and trigger real-time updates
        this.saveData();
        // Broadcast specific updates
        this.realtimeManager.updateVote(vote);
        this.realtimeManager.updateVoter(this.currentVoter);
        this.realtimeManager.updateStats(this.getVotingStats());
        // Reset for next voter
        this.resetVote();
        return true;
    }
    // Reset current vote
    resetVote() {
        this.currentVoter = null;
        this.selectedPaslon = null;
    }
    // Get voting statistics
    getVotingStats() {
        const totalVoters = this.voters.length;
        const totalVotes = this.votes.length;
        const participationRate = totalVoters > 0 ? ((totalVotes / totalVoters) * 100) : 0;
        // Calculate paslon results
        const paslonResults = [1, 2, 3].map(paslon => {
            const paslonVotes = this.votes.filter(vote => vote.paslon === paslon).length;
            const chairman = this.candidates.find(c => c.paslon === paslon && c.position === 'chairman');
            const viceChairman = this.candidates.find(c => c.paslon === paslon && c.position === 'vice_chairman');
            const percentage = totalVotes > 0 ? (paslonVotes / totalVotes) * 100 : 0;
            return {
                paslon,
                chairman,
                viceChairman,
                totalVotes: paslonVotes,
                percentage
            };
        });
        return {
            totalVoters,
            totalVotes,
            participationRate,
            paslonResults
        };
    }
    // Get all voters
    getVoters() {
        return [...this.voters];
    }
    // Get all votes
    getVotes() {
        return [...this.votes];
    }
    // Get all candidates
    getCandidates() {
        return [...this.candidates];
    }
    // Get paslon information
    getPaslonInfo(paslon) {
        return PASLON_INFO[paslon];
    }
    // Get paslon colors
    getPaslonColors(paslon) {
        return PASLON_COLORS[paslon];
    }
    // Search voters
    searchVoters(query) {
        if (!query.trim())
            return this.voters;
        const searchTerm = query.toLowerCase();
        return this.voters.filter(voter => voter.studentName.toLowerCase().includes(searchTerm) ||
            voter.studentClass.toLowerCase().includes(searchTerm));
    }
    // Reset all data
    resetAllData() {
        this.candidates = [];
        this.voters = [];
        this.votes = [];
        this.currentVoter = null;
        this.selectedPaslon = null;
        this.storage.clearAllData();
        this.onDataUpdate();
    }
    // Export data
    exportData() {
        return this.storage.exportData(this.candidates, this.voters, this.votes);
    }
    // Import data
    importData(jsonData) {
        try {
            const data = this.storage.importData(jsonData);
            this.candidates = data.candidates;
            this.voters = data.voters;
            this.votes = data.votes;
            this.saveData();
            this.onDataUpdate();
            return true;
        }
        catch (error) {
            console.error('Import failed:', error);
            return false;
        }
    }
    // Get current voter
    getCurrentVoter() {
        return this.currentVoter;
    }
    // Get selected paslon
    getSelectedPaslon() {
        return this.selectedPaslon;
    }
    // Check if voter can vote
    canVote(studentName, studentClass) {
        return !this.voters.some(voter => voter.studentName.toLowerCase() === studentName.toLowerCase() &&
            voter.studentClass.toLowerCase() === studentClass.toLowerCase());
    }
    // Data update callback (to be overridden by UI)
    onDataUpdate() {
        // This will be called when data is updated
        // UI components can listen to this
        window.dispatchEvent(new CustomEvent('votingDataUpdated', {
            detail: {
                candidates: this.candidates,
                voters: this.voters,
                votes: this.votes,
                stats: this.getVotingStats()
            }
        }));
    }
    // Get data statistics
    getDataStats() {
        return this.storage.getDataStats();
    }
}
//# sourceMappingURL=voting.js.map