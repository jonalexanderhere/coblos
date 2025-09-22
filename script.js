// Global variables
let currentVoter = null;
let selectedPaslon = null;
let candidates = [];
let voters = [];
let votes = [];
let paslonChart = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadData();
    setupEventListeners();
    initializeVoting();
    initializeCharts();
    updateResults();
    setInterval(updateResults, 2000); // Update results every 2 seconds for more real-time
    setInterval(updateVotersTable, 2000); // Update voters table every 2 seconds
    setInterval(updateCharts, 2000); // Update charts every 2 seconds
    
    // Initialize with real data
    initializeRealData();
});

// Initialize with real data (no test data)
function initializeRealData() {
    // Clear any existing test data
    if (votes.length > 0) {
        console.log("Real data already exists:", votes.length, "votes");
        return;
    }
    
    console.log("Initializing with real data structure");
    console.log("Candidates:", candidates.length);
    console.log("Ready for real voting!");
}

// Function to simulate a vote for testing
function simulateVote() {
    const testNames = [
        { name: "Test User 1", class: "XII IPA 1" },
        { name: "Test User 2", class: "XII IPA 2" },
        { name: "Test User 3", class: "XII IPS 1" },
        { name: "Test User 4", class: "XII IPS 2" },
        { name: "Test User 5", class: "XII IPA 3" }
    ];
    
    const randomName = testNames[Math.floor(Math.random() * testNames.length)];
    const randomPaslon = Math.floor(Math.random() * 3) + 1;
    
    // Check if this test user already voted
    const existingVoter = voters.find(voter => 
        voter.studentName.toLowerCase() === randomName.name.toLowerCase() && 
        voter.studentClass.toLowerCase() === randomName.class.toLowerCase()
    );
    
    if (existingVoter) {
        showToast("Test user sudah memilih sebelumnya!", 'warning');
        return;
    }
    
    // Create test voter
    const testVoter = {
        studentName: randomName.name,
        studentClass: randomName.class,
        timestamp: new Date().toISOString()
    };
    
    // Create test vote
    const testVote = {
        id: Date.now(),
        voter: testVoter,
        paslon: randomPaslon,
        timestamp: testVoter.timestamp
    };
    
    // Add to arrays
    voters.push(testVoter);
    votes.push(testVote);
    
    // Update candidate vote counts
    candidates.forEach(candidate => {
        if (candidate.paslon === randomPaslon) {
            candidate.votes = (candidate.votes || 0) + 1;
        }
    });
    
    // Save data
    saveData();
    
    // Update displays
    updateResults();
    updateVotersTable();
    
    showToast(`Test vote berhasil! ${randomName.name} memilih Paslon ${randomPaslon}`, 'success');
    
    console.log("Simulated vote:", testVote);
}

// Reset all data function
function resetAllData() {
    showModal(
        'Reset Semua Data',
        'Apakah Anda yakin ingin menghapus semua data pemilihan? Tindakan ini tidak dapat dibatalkan!',
        function() {
            // Clear all data
            candidates = [];
            voters = [];
            votes = [];
            
            // Clear localStorage
            localStorage.removeItem('candidates');
            localStorage.removeItem('voters');
            localStorage.removeItem('votes');
            localStorage.removeItem('syncData');
            localStorage.removeItem('lastSync');
            
            // Reinitialize with default candidates
            initializeApp();
            
            // Update displays
            updateResults();
            updateVotersTable();
            updateCandidatesDisplay();
            
            showToast('Semua data telah direset!', 'success');
            console.log("All data has been reset");
        }
    );
}

// Initialize application
function initializeApp() {
    // Load default candidates if none exist
    if (!localStorage.getItem('candidates')) {
        const defaultCandidates = [
            {
                id: 1,
                name: "Ispa",
                position: "chairman",
                class: "XI TJKT",
                photo: "calon1.jpg",
                votes: 0,
                paslon: 1
            },
            {
                id: 2,
                name: "Alip",
                position: "vice_chairman",
                class: "X TJKT",
                photo: "calon1.jpg",
                votes: 0,
                paslon: 1
            },
            {
                id: 3,
                name: "Dimas",
                position: "chairman",
                class: "XI PH",
                photo: "calon3.jpg",
                votes: 0,
                paslon: 2
            },
            {
                id: 4,
                name: "Aceng",
                position: "vice_chairman",
                class: "X TITL",
                photo: "calon3.jpg",
                votes: 0,
                paslon: 2
            },
            {
                id: 5,
                name: "Nova",
                position: "chairman",
                class: "XI PH",
                photo: "calon2.jpg",
                votes: 0,
                paslon: 3
            },
            {
                id: 6,
                name: "Sasha",
                position: "vice_chairman",
                class: "X PH",
                photo: "calon2.jpg",
                votes: 0,
                paslon: 3
            }
        ];
        localStorage.setItem('candidates', JSON.stringify(defaultCandidates));
    }
}

// Load data from localStorage
function loadData() {
    candidates = JSON.parse(localStorage.getItem('candidates')) || [];
    voters = JSON.parse(localStorage.getItem('voters')) || [];
    votes = JSON.parse(localStorage.getItem('votes')) || [];
    
    // Listen for data changes from other devices/tabs
    window.addEventListener('storage', function(e) {
        if (e.key === 'syncData' && e.newValue) {
            try {
                const syncData = JSON.parse(e.newValue);
                if (syncData.timestamp > (localStorage.getItem('lastSync') || 0)) {
                    candidates = syncData.candidates || candidates;
                    voters = syncData.voters || voters;
                    votes = syncData.votes || votes;
                    
                    localStorage.setItem('lastSync', syncData.timestamp);
                    
                    // Update displays
                    updateResults();
                    updateVotersTable();
                    updateCandidatesDisplay();
                    
                    showToast('Data telah disinkronkan dari device lain', 'success');
                }
            } catch (error) {
                console.error('Error syncing data:', error);
            }
        }
    });
    
    updateCandidatesDisplay();
    updateVotersTable();
}

// Save data to localStorage and sync across devices
function saveData() {
    localStorage.setItem('candidates', JSON.stringify(candidates));
    localStorage.setItem('voters', JSON.stringify(voters));
    localStorage.setItem('votes', JSON.stringify(votes));
    
    // Sync data across devices using localStorage events
    const dataToSync = {
        candidates: candidates,
        voters: voters,
        votes: votes,
        timestamp: Date.now()
    };
    
    // Store sync data
    localStorage.setItem('syncData', JSON.stringify(dataToSync));
    
    // Trigger storage event for other tabs/devices
    window.dispatchEvent(new StorageEvent('storage', {
        key: 'syncData',
        newValue: JSON.stringify(dataToSync),
        url: window.location.href
    }));
}

// Setup event listeners
function setupEventListeners() {
    // Voter form submission
    document.getElementById('voterForm').addEventListener('submit', handleVoterSubmission);
    
    // Vote submission
    document.getElementById('submitVote').addEventListener('click', handleVoteSubmission);
    
    // Reset vote
    document.getElementById('resetVote').addEventListener('click', resetVote);
    
    // Export data
    document.getElementById('exportData').addEventListener('click', exportVotersData);
    
    // Export results
    document.getElementById('exportResults').addEventListener('click', exportResults);
    
    // Search functionality
    document.getElementById('searchVoters').addEventListener('input', filterVoters);
    
    // Modal events
    document.getElementById('modalCancel').addEventListener('click', hideModal);
    document.getElementById('modalConfirm').addEventListener('click', confirmModalAction);
}

// Handle voter form submission
function handleVoterSubmission(e) {
    e.preventDefault();
    
    const studentName = document.getElementById('studentName').value.trim();
    const studentClass = document.getElementById('studentClass').value.trim();
    
    if (!studentName) {
        showToast('Nama harus diisi!', 'warning');
        return;
    }
    
    if (!studentClass) {
        showToast('Kelas harus diisi!', 'warning');
        return;
    }
    
    // Check if student already voted (by name and class)
    const existingVoter = voters.find(voter => 
        voter.studentName.toLowerCase() === studentName.toLowerCase() && 
        voter.studentClass.toLowerCase() === studentClass.toLowerCase()
    );
    if (existingVoter) {
        showToast('Anda sudah memilih sebelumnya!', 'error');
        return;
    }
    
    // Store voter info
    currentVoter = {
        studentName,
        studentClass,
        timestamp: new Date().toISOString()
    };
    
    // Show candidates section
    document.getElementById('candidatesSection').style.display = 'block';
    document.getElementById('voterForm').style.display = 'none';
    
    showToast('Silakan pilih paslon Anda', 'success');
}

// Initialize voting session
function initializeVoting() {
    updateCandidatesDisplay();
}

// Update candidates display
function updateCandidatesDisplay() {
    const candidatesGrid = document.getElementById('candidatesGrid');
    candidatesGrid.innerHTML = '';
    
    // Group candidates by paslon
    const paslonGroups = {};
    candidates.forEach(candidate => {
        if (!paslonGroups[candidate.paslon]) {
            paslonGroups[candidate.paslon] = [];
        }
        paslonGroups[candidate.paslon].push(candidate);
    });
    
    // Create paslon cards
    Object.keys(paslonGroups).sort((a, b) => parseInt(a) - parseInt(b)).forEach(paslonNumber => {
        const paslonCandidates = paslonGroups[paslonNumber];
        const chairman = paslonCandidates.find(c => c.position === 'chairman');
        const viceChairman = paslonCandidates.find(c => c.position === 'vice_chairman');
        
        if (chairman && viceChairman) {
            const paslonCard = createPaslonCard(paslonNumber, chairman, viceChairman);
            candidatesGrid.appendChild(paslonCard);
        }
    });
}

// Create paslon card
function createPaslonCard(paslonNumber, chairman, viceChairman) {
    const card = document.createElement('div');
    card.className = 'paslon-card';
    card.dataset.paslon = paslonNumber;
    
    card.innerHTML = `
        <div class="paslon-header">
            <div class="paslon-number">Paslon ${paslonNumber}</div>
        </div>
        <div class="paslon-photo">
            <img src="${chairman.photo}" alt="Paslon ${paslonNumber}" class="candidate-photo">
        </div>
        <div class="paslon-info">
            <div class="candidate-pair">
                <div class="candidate-item">
                    <h4>Ketua OSIS</h4>
                    <h3>${chairman.name}</h3>
                    <p>${chairman.class}</p>
                </div>
                <div class="candidate-item">
                    <h4>Wakil Ketua OSIS</h4>
                    <h3>${viceChairman.name}</h3>
                    <p>${viceChairman.class}</p>
                </div>
            </div>
        </div>
        <div class="paslon-actions">
            <button class="btn btn-primary select-paslon" data-paslon="${paslonNumber}">
                <i class="fas fa-vote-yea"></i> Pilih Paslon ${paslonNumber}
            </button>
        </div>
    `;
    
    // Add click event to select paslon
    const selectButton = card.querySelector('.select-paslon');
    selectButton.addEventListener('click', () => selectPaslon(parseInt(paslonNumber)));
    
    return card;
}

// Select paslon
function selectPaslon(paslonNumber) {
    // Remove previous selection
    document.querySelectorAll('.paslon-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    // Add selection to clicked card
    document.querySelector(`[data-paslon="${paslonNumber}"]`).classList.add('selected');
    
    // Store selection
    selectedPaslon = paslonNumber;
    
    // Enable submit button
    const submitButton = document.getElementById('submitVote');
    submitButton.disabled = false;
    
    showToast(`Paslon ${paslonNumber} dipilih!`, 'success');
}

// Handle vote submission
function handleVoteSubmission() {
    if (!selectedPaslon) {
        showToast('Silakan pilih salah satu paslon!', 'warning');
        return;
    }
    
    // Record the vote
    const vote = {
        id: Date.now(),
        voter: currentVoter,
        paslon: selectedPaslon,
        timestamp: new Date().toISOString()
    };
    
    votes.push(vote);
    voters.push(currentVoter);
    
    // Update candidate vote counts
    candidates.forEach(candidate => {
        if (candidate.paslon === selectedPaslon) {
            candidate.votes = (candidate.votes || 0) + 1;
        }
    });
    
    saveData();
    updateResults();
    updateVotersTable();
    
    showToast(`Suara ${currentVoter.studentName} berhasil dikirim!`, 'success');
    
    // Reset for next voter
    resetVote();
    document.getElementById('voterForm').style.display = 'block';
    document.getElementById('candidatesSection').style.display = 'none';
    document.getElementById('voterForm').reset();
    currentVoter = null;
}

// Reset vote
function resetVote() {
    selectedPaslon = null;
    
    document.querySelectorAll('.paslon-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    document.getElementById('submitVote').disabled = true;
}

// Update results
function updateResults() {
    updateStats();
    updateCharts();
    updateResultsTable();
}

// Initialize charts
function initializeCharts() {
    initializePaslonChart();
}

// Initialize Paslon Chart (Pie Chart)
function initializePaslonChart() {
    const ctx = document.getElementById('paslonChart').getContext('2d');
    
    paslonChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Paslon 1', 'Paslon 2', 'Paslon 3'],
            datasets: [{
                data: [0, 0, 0],
                backgroundColor: [
                    'rgba(99, 102, 241, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(245, 158, 11, 0.8)'
                ],
                borderColor: [
                    'rgba(99, 102, 241, 1)',
                    'rgba(16, 185, 129, 1)',
                    'rgba(245, 158, 11, 1)'
                ],
                borderWidth: 3,
                hoverOffset: 10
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


// Update charts with real-time data
function updateCharts() {
    updatePaslonChart();
}

// Update Paslon Chart
function updatePaslonChart() {
    if (!paslonChart) return;
    
    const paslonVotes = [0, 0, 0];
    
    votes.forEach(vote => {
        if (vote.paslon >= 1 && vote.paslon <= 3) {
            paslonVotes[vote.paslon - 1]++;
        }
    });
    
    paslonChart.data.datasets[0].data = paslonVotes;
    paslonChart.update('active');
}


// Update statistics
function updateStats() {
    const totalVoters = voters.length;
    const totalVotes = votes.length;
    const participationRate = totalVoters > 0 ? ((totalVotes / totalVoters) * 100).toFixed(1) : 0;
    
    document.getElementById('totalVoters').textContent = totalVoters;
    document.getElementById('totalVotes').textContent = totalVotes;
    document.getElementById('participationRate').textContent = participationRate + '%';
}

// Update charts (legacy function - replaced by new chart system)
function updateCharts() {
    // This function is now handled by the new chart system
    // updatePaslonChart() and updateTimelineChart() are called instead
}

// Update individual chart
function updateChart(canvasId, position) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext('2d');
    
    // Destroy existing chart if it exists
    if (window[canvasId + 'Chart']) {
        window[canvasId + 'Chart'].destroy();
    }
    
    const positionCandidates = candidates.filter(c => c.position === position);
    const labels = positionCandidates.map(c => c.name);
    const data = positionCandidates.map(c => c.votes || 0);
    const colors = [
        '#667eea',
        '#764ba2',
        '#56ab2f',
        '#ff416c',
        '#ffc107',
        '#17a2b8'
    ];
    
    window[canvasId + 'Chart'] = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors.slice(0, labels.length),
                borderWidth: 2,
                borderColor: '#fff'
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
                        usePointStyle: true
                    }
                }
            }
        }
    });
}

// Update results table
function updateResultsTable() {
    const tbody = document.getElementById('resultsTableBody');
    tbody.innerHTML = '';
    
    candidates.forEach(candidate => {
        const totalVotes = votes.length;
        const percentage = totalVotes > 0 ? ((candidate.votes || 0) / totalVotes * 100).toFixed(1) : 0;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${candidate.position === 'chairman' ? 'Ketua OSIS' : 'Wakil Ketua OSIS'}</td>
            <td>${candidate.name}</td>
            <td>${candidate.votes || 0}</td>
            <td>${percentage}%</td>
        `;
        tbody.appendChild(row);
    });
}

// Update voters table
function updateVotersTable() {
    const tbody = document.getElementById('votersTableBody');
    tbody.innerHTML = '';
    
    voters.forEach((voter, index) => {
        const vote = votes.find(v => v.voter.studentName === voter.studentName && v.voter.studentClass === voter.studentClass);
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
function filterVoters() {
    const searchTerm = document.getElementById('searchVoters').value.toLowerCase();
    
    const rows = document.querySelectorAll('#votersTableBody tr');
    
    rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        const name = cells[1].textContent.toLowerCase();
        const className = cells[2].textContent.toLowerCase();
        
        const matchesSearch = name.includes(searchTerm) || className.includes(searchTerm);
        
        row.style.display = matchesSearch ? '' : 'none';
    });
}


// Export voters data
function exportVotersData() {
    const csvContent = generateVotersCSV();
    downloadCSV(csvContent, 'data_pemilih.csv');
    showToast('Data pemilih berhasil diekspor!', 'success');
}

// Generate voters CSV
function generateVotersCSV() {
    const headers = ['No', 'Nama', 'Kelas', 'Waktu Memilih', 'Pilihan Paslon'];
    const rows = [headers.join(',')];
    
    voters.forEach((voter, index) => {
        const vote = votes.find(v => v.voter.studentName === voter.studentName && v.voter.studentClass === voter.studentClass);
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

// Export results
function exportResults() {
    const csvContent = generateResultsCSV();
    downloadCSV(csvContent, 'hasil_pemilihan.csv');
    showToast('Hasil pemilihan berhasil diekspor!', 'success');
}

// Generate results CSV
function generateResultsCSV() {
    const headers = ['Posisi', 'Nama Kandidat', 'Kelas', 'Jumlah Suara', 'Persentase'];
    const rows = [headers.join(',')];
    
    const totalVotes = votes.length;
    
    candidates.forEach(candidate => {
        const percentage = totalVotes > 0 ? ((candidate.votes || 0) / totalVotes * 100).toFixed(1) : 0;
        
        const row = [
            candidate.position === 'chairman' ? 'Ketua OSIS' : 'Wakil Ketua OSIS',
            `"${candidate.name}"`,
            `"${candidate.class}"`,
            candidate.votes || 0,
            percentage + '%'
        ];
        rows.push(row.join(','));
    });
    
    return rows.join('\n');
}

// Download CSV
function downloadCSV(content, filename) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}


// Show modal
function showModal(title, message, onConfirm) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalMessage').textContent = message;
    document.getElementById('modal').style.display = 'block';
    
    // Store confirm action
    window.modalConfirmAction = onConfirm;
}

// Hide modal
function hideModal() {
    document.getElementById('modal').style.display = 'none';
    window.modalConfirmAction = null;
}

// Confirm modal action
function confirmModalAction() {
    if (window.modalConfirmAction) {
        window.modalConfirmAction();
    }
    hideModal();
}

// Show toast notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Tab switching
function showTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all nav tabs
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    
    // Add active class to clicked nav tab
    event.target.classList.add('active');
    
    // Update data when switching to certain tabs
    if (tabName === 'results') {
        updateResults();
    } else if (tabName === 'data') {
        updateVotersTable();
    }
}

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    const modal = document.getElementById('modal');
    if (event.target === modal) {
        hideModal();
    }
});

