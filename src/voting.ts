import { Candidate, Voter, Vote, VotingStats, PaslonData } from './types';
import { PASLON_INFO, PASLON_COLORS } from './data';
import { DataStorage } from './storage';
import { RealtimeManager } from './realtime';

export class VotingSystem {
  private storage: DataStorage;
  private realtimeManager: RealtimeManager;
  private candidates: Candidate[] = [];
  private voters: Voter[] = [];
  private votes: Vote[] = [];
  private currentVoter: Voter | null = null;
  private selectedPaslon: number | null = null;

  constructor() {
    this.storage = DataStorage.getInstance();
    this.realtimeManager = RealtimeManager.getInstance();
    this.loadData();
    this.setupSyncListener();
    this.setupRealtimeUpdates();
  }

  // Initialize the voting system
  public initialize(): void {
    this.loadData();
    this.clearTestData();
    console.log('Voting system initialized with real data only:', {
      candidates: this.candidates.length,
      voters: this.voters.length,
      votes: this.votes.length
    });
  }

  // Clear test data from storage
  private clearTestData(): void {
    const testPatterns = ['test', 'demo', 'sample', 'example'];
    
    // Filter out test voters
    this.voters = this.voters.filter(voter => 
      !testPatterns.some(pattern => 
        voter.studentName.toLowerCase().includes(pattern)
      )
    );
    
    // Filter out test votes
    this.votes = this.votes.filter(vote => 
      !testPatterns.some(pattern => 
        vote.voter.studentName.toLowerCase().includes(pattern)
      )
    );
    
    // Recalculate candidate votes
    this.candidates.forEach(candidate => {
      candidate.votes = this.votes.filter(vote => vote.paslon === candidate.paslon).length;
    });
    
    // Save cleaned data
    this.saveData();
  }

  // Load data from storage
  private loadData(): void {
    const data = this.storage.loadData();
    this.candidates = data.candidates;
    this.voters = data.voters;
    this.votes = data.votes;
  }

  // Setup cross-device sync
  private setupSyncListener(): void {
    this.storage.setupSyncListener((candidates, voters, votes) => {
      this.candidates = candidates;
      this.voters = voters;
      this.votes = votes;
      this.onDataUpdate();
    });
  }

  // Save data to storage
  private saveData(): void {
    this.storage.saveData(this.candidates, this.voters, this.votes);
    this.triggerRealtimeUpdate();
  }

  // Setup real-time updates
  private setupRealtimeUpdates(): void {
    this.realtimeManager.startRealtimeUpdates(() => ({
      candidates: this.candidates,
      voters: this.voters,
      votes: this.votes,
      stats: this.getVotingStats()
    }));
  }

  // Trigger real-time update
  private triggerRealtimeUpdate(): void {
    this.realtimeManager.forceUpdate(() => ({
      candidates: this.candidates,
      voters: this.voters,
      votes: this.votes,
      stats: this.getVotingStats()
    }));
  }

  // Handle voter form submission
  public handleVoterSubmission(studentName: string, studentClass: string): boolean {
    if (!studentName.trim() || !studentClass.trim()) {
      return false;
    }

    // Check if student already voted
    const existingVoter = this.voters.find(voter => 
      voter.studentName.toLowerCase() === studentName.toLowerCase() && 
      voter.studentClass.toLowerCase() === studentClass.toLowerCase()
    );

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
  public selectPaslon(paslon: number): void {
    if (paslon >= 1 && paslon <= 3) {
      this.selectedPaslon = paslon;
    }
  }

  // Submit vote
  public submitVote(): boolean {
    if (!this.currentVoter || !this.selectedPaslon) {
      return false;
    }

    // Create vote record
    const vote: Vote = {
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
  public resetVote(): void {
    this.currentVoter = null;
    this.selectedPaslon = null;
  }

  // Get voting statistics
  public getVotingStats(): VotingStats {
    const totalVoters = this.voters.length;
    const totalVotes = this.votes.length;
    const participationRate = totalVoters > 0 ? ((totalVotes / totalVoters) * 100) : 0;

    // Calculate paslon results
    const paslonResults: PaslonData[] = [1, 2, 3].map(paslon => {
      const paslonVotes = this.votes.filter(vote => vote.paslon === paslon).length;
      const chairman = this.candidates.find(c => c.paslon === paslon && c.position === 'chairman')!;
      const viceChairman = this.candidates.find(c => c.paslon === paslon && c.position === 'vice_chairman')!;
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
  public getVoters(): Voter[] {
    return [...this.voters];
  }

  // Get all votes
  public getVotes(): Vote[] {
    return [...this.votes];
  }

  // Get all candidates
  public getCandidates(): Candidate[] {
    return [...this.candidates];
  }

  // Get paslon information
  public getPaslonInfo(paslon: number) {
    return PASLON_INFO[paslon as keyof typeof PASLON_INFO];
  }

  // Get paslon colors
  public getPaslonColors(paslon: number) {
    return PASLON_COLORS[paslon as keyof typeof PASLON_COLORS];
  }

  // Search voters
  public searchVoters(query: string): Voter[] {
    if (!query.trim()) return this.voters;

    const searchTerm = query.toLowerCase();
    return this.voters.filter(voter => 
      voter.studentName.toLowerCase().includes(searchTerm) ||
      voter.studentClass.toLowerCase().includes(searchTerm)
    );
  }

  // Reset all data
  public resetAllData(): void {
    this.candidates = [];
    this.voters = [];
    this.votes = [];
    this.currentVoter = null;
    this.selectedPaslon = null;
    
    this.storage.clearAllData();
    this.onDataUpdate();
  }

  // Export data
  public exportData(): string {
    return this.storage.exportData(this.candidates, this.voters, this.votes);
  }

  // Import data
  public importData(jsonData: string): boolean {
    try {
      const data = this.storage.importData(jsonData);
      this.candidates = data.candidates;
      this.voters = data.voters;
      this.votes = data.votes;
      this.saveData();
      this.onDataUpdate();
      return true;
    } catch (error) {
      console.error('Import failed:', error);
      return false;
    }
  }

  // Get current voter
  public getCurrentVoter(): Voter | null {
    return this.currentVoter;
  }

  // Get selected paslon
  public getSelectedPaslon(): number | null {
    return this.selectedPaslon;
  }

  // Check if voter can vote
  public canVote(studentName: string, studentClass: string): boolean {
    return !this.voters.some(voter => 
      voter.studentName.toLowerCase() === studentName.toLowerCase() && 
      voter.studentClass.toLowerCase() === studentClass.toLowerCase()
    );
  }

  // Data update callback (to be overridden by UI)
  private onDataUpdate(): void {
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
  public getDataStats() {
    return this.storage.getDataStats();
  }
}
