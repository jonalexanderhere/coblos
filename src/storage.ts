import { Candidate, Voter, Vote, SyncData } from './types';
import { STORAGE_KEYS } from './data';

export class DataStorage {
  private static instance: DataStorage;
  
  private constructor() {}
  
  public static getInstance(): DataStorage {
    if (!DataStorage.instance) {
      DataStorage.instance = new DataStorage();
    }
    return DataStorage.instance;
  }

  // Save data to localStorage with sync capability
  public saveData(candidates: Candidate[], voters: Voter[], votes: Vote[]): void {
    try {
      // Filter out any test data before saving
      const cleanVoters = this.filterTestData(voters);
      const cleanVotes = this.filterTestVotes(votes);
      
      // Recalculate candidate votes based on clean data
      const cleanCandidates = candidates.map(candidate => ({
        ...candidate,
        votes: cleanVotes.filter(vote => vote.paslon === candidate.paslon).length
      }));
      
      // Save individual data
      localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify(cleanCandidates));
      localStorage.setItem(STORAGE_KEYS.VOTERS, JSON.stringify(cleanVoters));
      localStorage.setItem(STORAGE_KEYS.VOTES, JSON.stringify(cleanVotes));
      
      // Create sync data
      const syncData: SyncData = {
        candidates: cleanCandidates,
        voters: cleanVoters,
        votes: cleanVotes,
        timestamp: Date.now()
      };
      
      // Store sync data
      localStorage.setItem(STORAGE_KEYS.SYNC_DATA, JSON.stringify(syncData));
      
      // Trigger storage event for cross-device sync
      this.triggerStorageEvent(syncData);
      
      console.log('Real data saved successfully:', {
        candidates: cleanCandidates.length,
        voters: cleanVoters.length,
        votes: cleanVotes.length
      });
    } catch (error) {
      console.error('Error saving data:', error);
      throw new Error('Failed to save data to localStorage');
    }
  }

  // Filter out test data from voters
  private filterTestData(voters: Voter[]): Voter[] {
    const testPatterns = ['test', 'demo', 'sample', 'example'];
    return voters.filter(voter => 
      !testPatterns.some(pattern => 
        voter.studentName.toLowerCase().includes(pattern)
      )
    );
  }

  // Filter out test data from votes
  private filterTestVotes(votes: Vote[]): Vote[] {
    const testPatterns = ['test', 'demo', 'sample', 'example'];
    return votes.filter(vote => 
      !testPatterns.some(pattern => 
        vote.voter.studentName.toLowerCase().includes(pattern)
      )
    );
  }

  // Load data from localStorage
  public loadData(): { candidates: Candidate[]; voters: Voter[]; votes: Vote[] } {
    try {
      const candidates = this.parseJson<Candidate[]>(localStorage.getItem(STORAGE_KEYS.CANDIDATES)) || [];
      const voters = this.parseJson<Voter[]>(localStorage.getItem(STORAGE_KEYS.VOTERS)) || [];
      const votes = this.parseJson<Vote[]>(localStorage.getItem(STORAGE_KEYS.VOTES)) || [];
      
      // Filter out test data when loading
      const cleanVoters = this.filterTestData(voters);
      const cleanVotes = this.filterTestVotes(votes);
      
      // Recalculate candidate votes based on clean data
      const cleanCandidates = candidates.map(candidate => ({
        ...candidate,
        votes: cleanVotes.filter(vote => vote.paslon === candidate.paslon).length
      }));
      
      console.log('Real data loaded successfully:', {
        candidates: cleanCandidates.length,
        voters: cleanVoters.length,
        votes: cleanVotes.length
      });
      
      return { candidates: cleanCandidates, voters: cleanVoters, votes: cleanVotes };
    } catch (error) {
      console.error('Error loading data:', error);
      return { candidates: [], voters: [], votes: [] };
    }
  }

  // Clear all data
  public clearAllData(): void {
    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
      console.log('All data cleared successfully');
    } catch (error) {
      console.error('Error clearing data:', error);
      throw new Error('Failed to clear data from localStorage');
    }
  }

  // Setup cross-device sync listener
  public setupSyncListener(
    onDataUpdate: (candidates: Candidate[], voters: Voter[], votes: Vote[]) => void
  ): void {
    window.addEventListener('storage', (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.SYNC_DATA && e.newValue) {
        try {
          const syncData = this.parseJson<SyncData>(e.newValue);
          if (syncData && syncData.timestamp > (parseInt(localStorage.getItem(STORAGE_KEYS.LAST_SYNC) || '0'))) {
            localStorage.setItem(STORAGE_KEYS.LAST_SYNC, syncData.timestamp.toString());
            onDataUpdate(syncData.candidates, syncData.voters, syncData.votes);
            console.log('Data synced from another device');
          }
        } catch (error) {
          console.error('Error syncing data:', error);
        }
      }
    });
  }

  // Export data for backup
  public exportData(candidates: Candidate[], voters: Voter[], votes: Vote[]): string {
    const exportData = {
      candidates,
      voters,
      votes,
      exportDate: new Date().toISOString(),
      version: '1.0.0'
    };
    
    return JSON.stringify(exportData, null, 2);
  }

  // Import data from backup
  public importData(jsonData: string): { candidates: Candidate[]; voters: Voter[]; votes: Vote[] } {
    try {
      const data = this.parseJson<{
        candidates: Candidate[];
        voters: Voter[];
        votes: Vote[];
        exportDate: string;
        version: string;
      }>(jsonData);
      
      if (!data || !data.candidates || !data.voters || !data.votes) {
        throw new Error('Invalid data format');
      }
      
      return {
        candidates: data.candidates,
        voters: data.voters,
        votes: data.votes
      };
    } catch (error) {
      console.error('Error importing data:', error);
      throw new Error('Failed to import data');
    }
  }

  // Private helper methods
  private parseJson<T>(jsonString: string | null): T | null {
    if (!jsonString) return null;
    try {
      return JSON.parse(jsonString) as T;
    } catch {
      return null;
    }
  }

  private triggerStorageEvent(syncData: SyncData): void {
    // Create and dispatch a custom storage event
    const event = new StorageEvent('storage', {
      key: STORAGE_KEYS.SYNC_DATA,
      newValue: JSON.stringify(syncData),
      url: window.location.href
    });
    
    window.dispatchEvent(event);
  }

  // Get data statistics
  public getDataStats(): {
    totalCandidates: number;
    totalVoters: number;
    totalVotes: number;
    lastUpdate: string | null;
  } {
    const { candidates, voters, votes } = this.loadData();
    const lastSync = localStorage.getItem(STORAGE_KEYS.LAST_SYNC);
    
    return {
      totalCandidates: candidates.length,
      totalVoters: voters.length,
      totalVotes: votes.length,
      lastUpdate: lastSync ? new Date(parseInt(lastSync)).toLocaleString() : null
    };
  }
}
