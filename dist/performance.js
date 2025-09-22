// Performance monitoring and optimization utilities
export class PerformanceMonitor {
    static instance;
    metrics = {
        renderTime: 0,
        updateCount: 0,
        memoryUsage: 0,
        lastUpdate: 0
    };
    renderStartTime = 0;
    updateThrottle = 100; // 100ms throttle
    lastThrottledUpdate = 0;
    constructor() {
        this.setupMemoryMonitoring();
    }
    static getInstance() {
        if (!PerformanceMonitor.instance) {
            PerformanceMonitor.instance = new PerformanceMonitor();
        }
        return PerformanceMonitor.instance;
    }
    // Start render timing
    startRender() {
        this.renderStartTime = performance.now();
    }
    // End render timing
    endRender() {
        if (this.renderStartTime > 0) {
            this.metrics.renderTime = performance.now() - this.renderStartTime;
            this.metrics.lastUpdate = Date.now();
            this.renderStartTime = 0;
        }
    }
    // Increment update count
    incrementUpdateCount() {
        this.metrics.updateCount++;
    }
    // Check if update should be throttled
    shouldThrottleUpdate() {
        const now = Date.now();
        if (now - this.lastThrottledUpdate < this.updateThrottle) {
            return true;
        }
        this.lastThrottledUpdate = now;
        return false;
    }
    // Get current metrics
    getMetrics() {
        return { ...this.metrics };
    }
    // Reset metrics
    resetMetrics() {
        this.metrics = {
            renderTime: 0,
            updateCount: 0,
            memoryUsage: 0,
            lastUpdate: 0
        };
    }
    // Setup memory monitoring
    setupMemoryMonitoring() {
        if ('memory' in performance) {
            setInterval(() => {
                const memory = performance.memory;
                if (memory) {
                    this.metrics.memoryUsage = memory.usedJSHeapSize / 1024 / 1024; // MB
                }
            }, 5000); // Check every 5 seconds
        }
    }
    // Log performance metrics
    logMetrics() {
        console.log('Performance Metrics:', {
            renderTime: `${this.metrics.renderTime.toFixed(2)}ms`,
            updateCount: this.metrics.updateCount,
            memoryUsage: `${this.metrics.memoryUsage.toFixed(2)}MB`,
            lastUpdate: new Date(this.metrics.lastUpdate).toLocaleTimeString()
        });
    }
    // Set update throttle interval
    setUpdateThrottle(interval) {
        this.updateThrottle = Math.max(50, interval); // Minimum 50ms
    }
    // Get update throttle interval
    getUpdateThrottle() {
        return this.updateThrottle;
    }
}
// Debounce utility
export function debounce(func, wait) {
    let timeout = null;
    return (...args) => {
        if (timeout !== null) {
            clearTimeout(timeout);
        }
        timeout = window.setTimeout(() => {
            func(...args);
        }, wait);
    };
}
// Throttle utility
export function throttle(func, limit) {
    let inThrottle = false;
    return (...args) => {
        if (!inThrottle) {
            func(...args);
            inThrottle = true;
            setTimeout(() => {
                inThrottle = false;
            }, limit);
        }
    };
}
// Request Animation Frame utility
export function requestAnimationFramePromise() {
    return new Promise(resolve => {
        requestAnimationFrame(resolve);
    });
}
// Batch DOM updates
export class DOMBatcher {
    updates = [];
    scheduled = false;
    add(update) {
        this.updates.push(update);
        this.schedule();
    }
    schedule() {
        if (!this.scheduled) {
            this.scheduled = true;
            requestAnimationFrame(() => {
                this.flush();
            });
        }
    }
    flush() {
        const updates = this.updates.splice(0);
        updates.forEach(update => update());
        this.scheduled = false;
    }
}
// Performance observer for monitoring
export class PerformanceObserver {
    observer = null;
    metrics = new Map();
    constructor() {
        if ('PerformanceObserver' in window) {
            this.observer = new window.PerformanceObserver((list) => {
                list.getEntries().forEach((entry) => {
                    this.recordMetric(entry.name, entry.duration);
                });
            });
            if (this.observer) {
                this.observer.observe({ entryTypes: ['measure', 'navigation'] });
            }
        }
    }
    recordMetric(name, value) {
        if (!this.metrics.has(name)) {
            this.metrics.set(name, []);
        }
        const values = this.metrics.get(name);
        values.push(value);
        // Keep only last 100 measurements
        if (values.length > 100) {
            values.splice(0, values.length - 100);
        }
    }
    getMetric(name) {
        return this.metrics.get(name) || [];
    }
    getAverageMetric(name) {
        const values = this.getMetric(name);
        if (values.length === 0)
            return 0;
        return values.reduce((sum, value) => sum + value, 0) / values.length;
    }
    destroy() {
        if (this.observer && typeof this.observer.disconnect === 'function') {
            this.observer.disconnect();
            this.observer = null;
        }
    }
}
//# sourceMappingURL=performance.js.map