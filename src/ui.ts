import { VotingSystem } from './voting';
import { Candidate, Voter, Vote, VotingStats, ToastType, ModalOptions } from './types';
import { PASLON_INFO, PASLON_COLORS } from './data';
import { RealtimeManager, RealtimeUpdate } from './realtime';
import { PerformanceMonitor, DOMBatcher, debounce } from './performance';
import Chart from 'chart.js/auto';

export class UIManager {
  private votingSystem: VotingSystem;
  private realtimeManager: RealtimeManager;
  private performanceMonitor: PerformanceMonitor;
  private domBatcher: DOMBatcher;
  private paslonChart: Chart | null = null;
  private unsubscribeRealtime: (() => void) | null = null;
  private debouncedUpdate: () => void;

  constructor(votingSystem: VotingSystem) {
    this.votingSystem = votingSystem;
    this.realtimeManager = RealtimeManager.getInstance();
    this.performanceMonitor = PerformanceMonitor.getInstance();
    this.domBatcher = new DOMBatcher();
    
    // Debounce updates to prevent excessive re-renders
    this.debouncedUpdate = debounce(() => {
      this.updateAllDisplays();
    }, 100);
    
    this.initializeEventListeners();
    this.setupRealtimeListener();
  }

  // Initialize event listeners
  private initializeEventListeners(): void {
    // Voter form submission
    const voterForm = document.getElementById('voterForm') as HTMLFormElement;
    if (voterForm) {
      voterForm.addEventListener('submit', (e) => this.handleVoterFormSubmit(e));
    }

    // Vote submission
    const submitVoteBtn = document.getElementById('submitVote') as HTMLButtonElement;
    if (submitVoteBtn) {
      submitVoteBtn.addEventListener('click', () => this.handleVoteSubmission());
    }

    // Reset vote
    const resetVoteBtn = document.getElementById('resetVote') as HTMLButtonElement;
    if (resetVoteBtn) {
      resetVoteBtn.addEventListener('click', () => this.handleResetVote());
    }

    // Export data
    const exportDataBtn = document.getElementById('exportData') as HTMLButtonElement;
    if (exportDataBtn) {
      exportDataBtn.addEventListener('click', () => this.handleExportData());
    }

    // Export results
    const exportResultsBtn = document.getElementById('exportResults') as HTMLButtonElement;
    if (exportResultsBtn) {
      exportResultsBtn.addEventListener('click', () => this.handleExportResults());
    }

    // Search voters
    const searchVotersInput = document.getElementById('searchVoters') as HTMLInputElement;
    if (searchVotersInput) {
      searchVotersInput.addEventListener('input', () => this.handleSearchVoters());
    }

    // Tab switching
    const tabButtons = document.querySelectorAll('.nav-tab');
    tabButtons.forEach(button => {
      button.addEventListener('click', (e) => this.handleTabSwitch(e));
    });

    // Modal events
    const modalCancel = document.getElementById('modalCancel') as HTMLButtonElement;
    const modalConfirm = document.getElementById('modalConfirm') as HTMLButtonElement;
    
    if (modalCancel) {
      modalCancel.addEventListener('click', () => this.hideModal());
    }
    
    if (modalConfirm) {
      modalConfirm.addEventListener('click', () => this.confirmModalAction());
    }
  }

  // Setup real-time listener
  private setupRealtimeListener(): void {
    this.unsubscribeRealtime = this.realtimeManager.subscribe('all', (update: RealtimeUpdate) => {
      this.handleRealtimeUpdate(update);
    });
  }

  // Handle real-time updates
  private handleRealtimeUpdate(update: RealtimeUpdate): void {
    // Throttle updates to prevent excessive re-renders
    if (this.shouldUpdateUI(update) && !this.performanceMonitor.shouldThrottleUpdate()) {
      this.performanceMonitor.incrementUpdateCount();
      this.debouncedUpdate();
    }
  }

  // Check if UI should update based on update type
  private shouldUpdateUI(update: RealtimeUpdate): boolean {
    // Always update for stats changes
    if (update.type === 'stats' || update.type === 'all') {
      return true;
    }
    
    // Update for vote/voter changes
    if (update.type === 'vote' || update.type === 'voter') {
      return true;
    }
    
    return false;
  }

  // Cleanup real-time listener
  public destroy(): void {
    if (this.unsubscribeRealtime) {
      this.unsubscribeRealtime();
      this.unsubscribeRealtime = null;
    }
    
    // Log final performance metrics
    this.performanceMonitor.logMetrics();
  }

  // Handle voter form submission
  private handleVoterFormSubmit(e: Event): void {
    e.preventDefault();
    
    const form = e.target as HTMLFormElement;
    const studentName = (form.querySelector('#studentName') as HTMLInputElement).value.trim();
    const studentClass = (form.querySelector('#studentClass') as HTMLInputElement).value.trim();

    if (!studentName || !studentClass) {
      this.showToast('Nama dan kelas harus diisi!', 'warning');
      return;
    }

    const success = this.votingSystem.handleVoterSubmission(studentName, studentClass);
    
    if (success) {
      // Show candidates section
      const candidatesSection = document.getElementById('candidatesSection');
      const voterForm = document.getElementById('voterForm');
      
      if (candidatesSection) candidatesSection.style.display = 'block';
      if (voterForm) voterForm.style.display = 'none';
      
      this.showToast('Silakan pilih paslon Anda', 'success');
    } else {
      this.showToast('Anda sudah memilih sebelumnya!', 'error');
    }
  }

  // Handle vote submission
  private handleVoteSubmission(): void {
    const success = this.votingSystem.submitVote();
    
    if (success) {
      const currentVoter = this.votingSystem.getCurrentVoter();
      this.showToast(`Suara ${currentVoter?.studentName} berhasil dikirim!`, 'success');
      
      // Reset form and show voter form
      this.resetVoteForm();
    } else {
      this.showToast('Silakan pilih salah satu paslon!', 'warning');
    }
  }

  // Handle reset vote
  private handleResetVote(): void {
    this.votingSystem.resetVote();
    this.updateCandidatesDisplay();
    this.disableSubmitButton();
  }

  // Handle export data
  private handleExportData(): void {
    const csvContent = this.generateVotersCSV();
    this.downloadCSV(csvContent, 'data_pemilih.csv');
    this.showToast('Data pemilih berhasil diekspor!', 'success');
  }

  // Handle export results
  private handleExportResults(): void {
    const csvContent = this.generateResultsCSV();
    this.downloadCSV(csvContent, 'hasil_pemilihan.csv');
    this.showToast('Hasil pemilihan berhasil diekspor!', 'success');
  }

  // Handle search voters
  private handleSearchVoters(): void {
    const searchInput = document.getElementById('searchVoters') as HTMLInputElement;
    const query = searchInput.value;
    this.filterVoters(query);
  }

  // Handle tab switch
  private handleTabSwitch(e: Event): void {
    const button = e.target as HTMLButtonElement;
    const tabId = button.getAttribute('data-tab');
    
    if (tabId) {
      this.switchTab(tabId);
    }
  }

  // Update all displays
  public updateAllDisplays(): void {
    this.performanceMonitor.startRender();
    
    this.domBatcher.add(() => {
      this.updateCandidatesDisplay();
    });
    
    this.domBatcher.add(() => {
      this.updateResults();
    });
    
    this.domBatcher.add(() => {
      this.updateVotersTable();
    });
    
    this.domBatcher.add(() => {
      this.updateStats();
    });
    
    this.performanceMonitor.endRender();
  }

  // Update candidates display
  public updateCandidatesDisplay(): void {
    const candidatesGrid = document.getElementById('candidatesGrid');
    if (!candidatesGrid) return;

    candidatesGrid.innerHTML = '';

    [1, 2, 3].forEach(paslon => {
      const paslonInfo = this.votingSystem.getPaslonInfo(paslon);
      const paslonColors = this.votingSystem.getPaslonColors(paslon);
      const selectedPaslon = this.votingSystem.getSelectedPaslon();
      
      const card = document.createElement('div');
      card.className = `paslon-card ${selectedPaslon === paslon ? 'selected' : ''}`;
      card.onclick = () => this.selectPaslon(paslon);
      
      card.innerHTML = `
        <div class="candidate-photo">
          <img src="${paslonInfo.photo}" alt="Paslon ${paslon}" loading="lazy">
          <div class="photo-overlay">
            <div class="paslon-number">${paslon}</div>
          </div>
        </div>
        <div class="candidate-info">
          <h3>Paslon ${paslon}</h3>
          <div class="candidate-details">
            <div class="candidate-pair">
              <div class="candidate-item">
                <span class="position">Ketua OSIS</span>
                <span class="name">${paslonInfo.chairman}</span>
              </div>
              <div class="candidate-item">
                <span class="position">Wakil Ketua OSIS</span>
                <span class="name">${paslonInfo.viceChairman}</span>
              </div>
            </div>
            <div class="candidate-class">${paslonInfo.class}</div>
          </div>
          <div class="selection-indicator">
            <i class="fas fa-check-circle"></i>
            <span>Pilih Paslon ${paslon}</span>
          </div>
        </div>
      `;
      
      candidatesGrid.appendChild(card);
    });
  }

  // Select paslon
  private selectPaslon(paslon: number): void {
    this.votingSystem.selectPaslon(paslon);
    this.updateCandidatesDisplay();
    this.enableSubmitButton();
  }

  // Update results
  public updateResults(): void {
    this.updateStats();
    this.updateCharts();
    this.updateResultsTable();
  }

  // Update statistics
  private updateStats(): void {
    const stats = this.votingSystem.getVotingStats();
    
    const totalVotersEl = document.getElementById('totalVoters');
    const totalVotesEl = document.getElementById('totalVotes');
    const participationRateEl = document.getElementById('participationRate');
    
    if (totalVotersEl) totalVotersEl.textContent = stats.totalVoters.toString();
    if (totalVotesEl) totalVotesEl.textContent = stats.totalVotes.toString();
    if (participationRateEl) participationRateEl.textContent = stats.participationRate.toFixed(1) + '%';
  }

  // Update charts
  private updateCharts(): void {
    this.updatePaslonChart();
  }

  // Update paslon chart
  private updatePaslonChart(): void {
    const canvas = document.getElementById('paslonChart') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stats = this.votingSystem.getVotingStats();
    
    if (this.paslonChart) {
      this.paslonChart.destroy();
    }

    this.paslonChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Paslon 1', 'Paslon 2', 'Paslon 3'],
        datasets: [{
          data: stats.paslonResults.map(result => result.totalVotes),
          backgroundColor: [
            PASLON_COLORS[1].primary,
            PASLON_COLORS[2].primary,
            PASLON_COLORS[3].primary
          ],
          borderColor: [
            PASLON_COLORS[1].border,
            PASLON_COLORS[2].border,
            PASLON_COLORS[3].border
          ],
          borderWidth: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 20,
              font: {
                size: 14,
                weight: 'bold'
              }
            }
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            titleColor: 'white',
            bodyColor: 'white',
            borderColor: 'rgba(255, 255, 255, 0.2)',
            borderWidth: 1,
            cornerRadius: 10,
            displayColors: true
          }
        },
        animation: {
          animateRotate: true,
          animateScale: true,
          duration: 1000
        }
      }
    });
  }

  // Update results table
  private updateResultsTable(): void {
    const tbody = document.getElementById('resultsTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    const stats = this.votingSystem.getVotingStats();

    stats.paslonResults.forEach((result, index) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${index + 1}</td>
        <td>Paslon ${result.paslon}</td>
        <td>${result.chairman.name} & ${result.viceChairman.name}</td>
        <td>${result.totalVotes}</td>
        <td>${result.percentage.toFixed(1)}%</td>
      `;
      tbody.appendChild(row);
    });
  }

  // Update voters table
  public updateVotersTable(): void {
    const tbody = document.getElementById('votersTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    const voters = this.votingSystem.getVoters();
    const votes = this.votingSystem.getVotes();

    voters.forEach((voter, index) => {
      const vote = votes.find(v => 
        v.voter.studentName === voter.studentName && 
        v.voter.studentClass === voter.studentClass
      );
      const paslonNumber = vote ? vote.paslon : null;

      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${index + 1}</td>
        <td>${voter.studentName}</td>
        <td>${voter.studentClass}</td>
        <td>${new Date(voter.timestamp).toLocaleString('id-ID')}</td>
        <td>${paslonNumber ? `Paslon ${paslonNumber}` : '-'}</td>
      `;
      tbody.appendChild(row);
    });
  }

  // Filter voters
  private filterVoters(query: string): void {
    const rows = document.querySelectorAll('#votersTableBody tr');
    const searchTerm = query.toLowerCase();

    rows.forEach(row => {
      const cells = row.querySelectorAll('td');
      const nameCell = cells[1];
      const classCell = cells[2];
      
      if (nameCell && classCell) {
        const name = nameCell.textContent?.toLowerCase() || '';
        const className = classCell.textContent?.toLowerCase() || '';

        const matchesSearch = name.includes(searchTerm) || className.includes(searchTerm);
        (row as HTMLElement).style.display = matchesSearch ? '' : 'none';
      }
    });
  }

  // Switch tab
  private switchTab(tabId: string): void {
    // Update tab buttons
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabId}"]`)?.classList.add('active');

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
      (content as HTMLElement).style.display = 'none';
    });
    document.getElementById(tabId)?.style.setProperty('display', 'block');
  }

  // Show toast notification
  public showToast(message: string, type: ToastType = 'info'): void {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');

    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  // Show modal
  public showModal(options: ModalOptions): void {
    const modal = document.getElementById('confirmModal');
    const title = document.getElementById('modalTitle');
    const message = document.getElementById('modalMessage');

    if (modal && title && message) {
      title.textContent = options.title;
      message.textContent = options.message;
      modal.style.display = 'block';

      // Store callback
      (modal as any).onConfirm = options.onConfirm;
      (modal as any).onCancel = options.onCancel;
    }
  }

  // Hide modal
  private hideModal(): void {
    const modal = document.getElementById('confirmModal');
    if (modal) {
      modal.style.display = 'none';
    }
  }

  // Confirm modal action
  private confirmModalAction(): void {
    const modal = document.getElementById('confirmModal');
    if (modal && (modal as any).onConfirm) {
      (modal as any).onConfirm();
    }
    this.hideModal();
  }

  // Reset vote form
  private resetVoteForm(): void {
    const voterForm = document.getElementById('voterForm') as HTMLFormElement;
    const candidatesSection = document.getElementById('candidatesSection');
    
    if (voterForm) {
      voterForm.reset();
      voterForm.style.display = 'block';
    }
    
    if (candidatesSection) {
      candidatesSection.style.display = 'none';
    }
    
    this.votingSystem.resetVote();
  }

  // Enable submit button
  private enableSubmitButton(): void {
    const submitBtn = document.getElementById('submitVote') as HTMLButtonElement;
    if (submitBtn) {
      submitBtn.disabled = false;
    }
  }

  // Disable submit button
  private disableSubmitButton(): void {
    const submitBtn = document.getElementById('submitVote') as HTMLButtonElement;
    if (submitBtn) {
      submitBtn.disabled = true;
    }
  }

  // Generate voters CSV
  private generateVotersCSV(): string {
    const headers = ['No', 'Nama', 'Kelas', 'Waktu Memilih', 'Pilihan Paslon'];
    const rows = [headers.join(',')];
    
    const voters = this.votingSystem.getVoters();
    const votes = this.votingSystem.getVotes();
    
    voters.forEach((voter, index) => {
      const vote = votes.find(v => 
        v.voter.studentName === voter.studentName && 
        v.voter.studentClass === voter.studentClass
      );
      const paslonNumber = vote ? vote.paslon : null;
      
      const row = [
        index + 1,
        `"${voter.studentName}"`,
        `"${voter.studentClass}"`,
        new Date(voter.timestamp).toLocaleString('id-ID'),
        paslonNumber ? `Paslon ${paslonNumber}` : '-'
      ];
      rows.push(row.join(','));
    });
    
    return rows.join('\n');
  }

  // Generate results CSV
  private generateResultsCSV(): string {
    const headers = ['No', 'Paslon', 'Ketua & Wakil', 'Jumlah Suara', 'Persentase'];
    const rows = [headers.join(',')];
    
    const stats = this.votingSystem.getVotingStats();
    
    stats.paslonResults.forEach((result, index) => {
      const row = [
        index + 1,
        `Paslon ${result.paslon}`,
        `"${result.chairman.name} & ${result.viceChairman.name}"`,
        result.totalVotes,
        `${result.percentage.toFixed(1)}%`
      ];
      rows.push(row.join(','));
    });
    
    return rows.join('\n');
  }

  // Download CSV
  private downloadCSV(csvContent: string, filename: string): void {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }
}
