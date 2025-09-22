export class RealtimeManager {
    static instance;
    updateInterval = 1000; // 1 second for real-time updates
    intervals = new Set();
    listeners = new Map();
    constructor() {
        this.setupVisibilityChangeHandler();
        this.setupPageUnloadHandler();
    }
    static getInstance() {
        if (!RealtimeManager.instance) {
            RealtimeManager.instance = new RealtimeManager();
        }
        return RealtimeManager.instance;
    }
    // Start real-time updates
    startRealtimeUpdates(getData) {
        this.stopRealtimeUpdates(); // Clear existing intervals
        const intervalId = window.setInterval(() => {
            if (document.visibilityState === 'visible') {
                const data = getData();
                this.broadcastUpdate({
                    type: 'all',
                    data,
                    timestamp: Date.now()
                });
            }
        }, this.updateInterval);
        this.intervals.add(intervalId);
        console.log('Real-time updates started');
    }
    // Stop real-time updates
    stopRealtimeUpdates() {
        this.intervals.forEach(intervalId => {
            clearInterval(intervalId);
        });
        this.intervals.clear();
        console.log('Real-time updates stopped');
    }
    // Subscribe to real-time updates
    subscribe(eventType, callback) {
        if (!this.listeners.has(eventType)) {
            this.listeners.set(eventType, new Set());
        }
        this.listeners.get(eventType).add(callback);
        // Return unsubscribe function
        return () => {
            const listeners = this.listeners.get(eventType);
            if (listeners) {
                listeners.delete(callback);
                if (listeners.size === 0) {
                    this.listeners.delete(eventType);
                }
            }
        };
    }
    // Broadcast update to all listeners
    broadcastUpdate(update) {
        // Broadcast to specific type listeners
        const typeListeners = this.listeners.get(update.type);
        if (typeListeners) {
            typeListeners.forEach(callback => {
                try {
                    callback(update);
                }
                catch (error) {
                    console.error('Error in real-time update callback:', error);
                }
            });
        }
        // Broadcast to 'all' listeners
        const allListeners = this.listeners.get('all');
        if (allListeners) {
            allListeners.forEach(callback => {
                try {
                    callback(update);
                }
                catch (error) {
                    console.error('Error in real-time update callback:', error);
                }
            });
        }
    }
    // Update specific data type
    updateVote(vote) {
        this.broadcastUpdate({
            type: 'vote',
            data: { votes: [vote] },
            timestamp: Date.now()
        });
    }
    updateVoter(voter) {
        this.broadcastUpdate({
            type: 'voter',
            data: { voters: [voter] },
            timestamp: Date.now()
        });
    }
    updateStats(stats) {
        this.broadcastUpdate({
            type: 'stats',
            data: { stats },
            timestamp: Date.now()
        });
    }
    // Handle page visibility changes
    setupVisibilityChangeHandler() {
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                console.log('Page became visible, resuming real-time updates');
                // Trigger immediate update when page becomes visible
                this.broadcastUpdate({
                    type: 'all',
                    data: {},
                    timestamp: Date.now()
                });
            }
            else {
                console.log('Page became hidden, pausing real-time updates');
            }
        });
    }
    // Handle page unload
    setupPageUnloadHandler() {
        window.addEventListener('beforeunload', () => {
            this.stopRealtimeUpdates();
        });
    }
    // Set update interval
    setUpdateInterval(interval) {
        this.updateInterval = Math.max(500, interval); // Minimum 500ms
        console.log(`Update interval set to ${this.updateInterval}ms`);
    }
    // Get current update interval
    getUpdateInterval() {
        return this.updateInterval;
    }
    // Check if real-time updates are active
    isActive() {
        return this.intervals.size > 0;
    }
    // Get listener count
    getListenerCount(eventType) {
        if (eventType) {
            return this.listeners.get(eventType)?.size || 0;
        }
        let total = 0;
        this.listeners.forEach(listeners => {
            total += listeners.size;
        });
        return total;
    }
    // Force immediate update
    forceUpdate(getData) {
        const data = getData();
        this.broadcastUpdate({
            type: 'all',
            data,
            timestamp: Date.now()
        });
    }
    // Cleanup
    destroy() {
        this.stopRealtimeUpdates();
        this.listeners.clear();
        console.log('RealtimeManager destroyed');
    }
}
//# sourceMappingURL=realtime.js.map