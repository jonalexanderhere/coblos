import { VotingSystem } from './voting';
import { UIManager } from './ui';
import { defaultCandidates } from './data';
import { DataStorage } from './storage';
import { RealtimeManager } from './realtime';

export class VotingApp {
  private votingSystem: VotingSystem;
  private uiManager: UIManager;
  private storage: DataStorage;
  private realtimeManager: RealtimeManager;

  constructor() {
    this.storage = DataStorage.getInstance();
    this.realtimeManager = RealtimeManager.getInstance();
    this.votingSystem = new VotingSystem();
    this.uiManager = new UIManager(this.votingSystem);
    
    this.initialize();
  }

  // Initialize the application
  private initialize(): void {
    console.log('Initializing Voting App with real data only...');
    
    // Initialize default candidates if none exist
    this.initializeDefaultCandidates();
    
    // Initialize voting system (this will clear test data)
    this.votingSystem.initialize();
    
    // Setup periodic updates
    this.setupPeriodicUpdates();
    
    // Initial display update
    this.uiManager.updateAllDisplays();
    
    console.log('Voting App initialized successfully with real data only');
  }

  // Initialize default candidates
  private initializeDefaultCandidates(): void {
    const { candidates } = this.storage.loadData();
    
    if (candidates.length === 0) {
      console.log('Initializing default candidates...');
      this.storage.saveData(defaultCandidates, [], []);
    }
  }

  // Setup periodic updates (now handled by RealtimeManager)
  private setupPeriodicUpdates(): void {
    // Real-time updates are now handled by RealtimeManager
    // This ensures consistent, efficient updates across the application
    console.log('Real-time updates managed by RealtimeManager');
  }

  // Get voting system instance
  public getVotingSystem(): VotingSystem {
    return this.votingSystem;
  }

  // Get UI manager instance
  public getUIManager(): UIManager {
    return this.uiManager;
  }

  // Reset all data
  public resetAllData(): void {
    this.uiManager.showModal({
      title: 'Reset Semua Data',
      message: 'Apakah Anda yakin ingin menghapus semua data pemilihan? Tindakan ini tidak dapat dibatalkan!',
      onConfirm: () => {
        this.votingSystem.resetAllData();
        this.uiManager.showToast('Semua data telah direset!', 'success');
        console.log('All data has been reset');
      }
    });
  }

  // Clear all test data and ensure only real data
  public clearTestData(): void {
    this.uiManager.showModal({
      title: 'Hapus Data Test',
      message: 'Apakah Anda yakin ingin menghapus semua data test? Hanya data pemilihan real yang akan dipertahankan.',
      onConfirm: () => {
        // Get current data
        const voters = this.votingSystem.getVoters();
        const votes = this.votingSystem.getVotes();
        
        // Filter out test data (remove entries with "Test" in name)
        const realVoters = voters.filter(voter => 
          !voter.studentName.toLowerCase().includes('test') &&
          !voter.studentName.toLowerCase().includes('demo') &&
          !voter.studentName.toLowerCase().includes('sample')
        );
        
        const realVotes = votes.filter(vote => 
          !vote.voter.studentName.toLowerCase().includes('test') &&
          !vote.voter.studentName.toLowerCase().includes('demo') &&
          !vote.voter.studentName.toLowerCase().includes('sample')
        );
        
        // Update candidates vote counts
        const candidates = this.votingSystem.getCandidates();
        candidates.forEach(candidate => {
          candidate.votes = realVotes.filter(vote => vote.paslon === candidate.paslon).length;
        });
        
        // Save only real data
        this.storage.saveData(candidates, realVoters, realVotes);
        
        this.uiManager.showToast('Data test berhasil dihapus!', 'success');
        console.log('Test data cleared, real data preserved:', {
          realVoters: realVoters.length,
          realVotes: realVotes.length
        });
      }
    });
  }

  // Export all data
  public exportAllData(): void {
    const data = this.votingSystem.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `voting_data_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
    this.uiManager.showToast('Data berhasil diekspor!', 'success');
  }

  // Import data
  public importData(file: File): void {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const jsonData = e.target?.result as string;
        const success = this.votingSystem.importData(jsonData);
        
        if (success) {
          this.uiManager.showToast('Data berhasil diimpor!', 'success');
        } else {
          this.uiManager.showToast('Gagal mengimpor data!', 'error');
        }
      } catch (error) {
        console.error('Import error:', error);
        this.uiManager.showToast('Format file tidak valid!', 'error');
      }
    };
    
    reader.readAsText(file);
  }

  // Get application statistics
  public getAppStats() {
    return {
      ...this.votingSystem.getDataStats(),
      votingStats: this.votingSystem.getVotingStats(),
      realtimeStats: {
        isActive: this.realtimeManager.isActive(),
        updateInterval: this.realtimeManager.getUpdateInterval(),
        listenerCount: this.realtimeManager.getListenerCount()
      }
    };
  }

  // Cleanup application
  public destroy(): void {
    this.uiManager.destroy();
    this.realtimeManager.destroy();
    console.log('VotingApp destroyed');
  }
}

// Global functions for HTML onclick handlers
declare global {
  interface Window {
    votingApp: VotingApp;
    resetAllData: () => void;
    clearTestData: () => void;
    exportAllData: () => void;
  }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM loaded, initializing app...');
  
  // Create global app instance
  window.votingApp = new VotingApp();
  
  // Expose global functions
  window.resetAllData = () => window.votingApp.resetAllData();
  window.clearTestData = () => window.votingApp.clearTestData();
  window.exportAllData = () => window.votingApp.exportAllData();
  
  console.log('App ready!');
});
