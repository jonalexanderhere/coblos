// Performance monitoring and optimization utilities

export interface PerformanceMetrics {
  renderTime: number;
  updateCount: number;
  memoryUsage: number;
  lastUpdate: number;
}

export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: PerformanceMetrics = {
    renderTime: 0,
    updateCount: 0,
    memoryUsage: 0,
    lastUpdate: 0
  };
  private renderStartTime: number = 0;
  private updateThrottle: number = 100; // 100ms throttle
  private lastThrottledUpdate: number = 0;

  private constructor() {
    this.setupMemoryMonitoring();
  }

  public static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  // Start render timing
  public startRender(): void {
    this.renderStartTime = performance.now();
  }

  // End render timing
  public endRender(): void {
    if (this.renderStartTime > 0) {
      this.metrics.renderTime = performance.now() - this.renderStartTime;
      this.metrics.lastUpdate = Date.now();
      this.renderStartTime = 0;
    }
  }

  // Increment update count
  public incrementUpdateCount(): void {
    this.metrics.updateCount++;
  }

  // Check if update should be throttled
  public shouldThrottleUpdate(): boolean {
    const now = Date.now();
    if (now - this.lastThrottledUpdate < this.updateThrottle) {
      return true;
    }
    this.lastThrottledUpdate = now;
    return false;
  }

  // Get current metrics
  public getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  // Reset metrics
  public resetMetrics(): void {
    this.metrics = {
      renderTime: 0,
      updateCount: 0,
      memoryUsage: 0,
      lastUpdate: 0
    };
  }

  // Setup memory monitoring
  private setupMemoryMonitoring(): void {
    if ('memory' in performance) {
      setInterval(() => {
        const memory = (performance as any).memory;
        if (memory) {
          this.metrics.memoryUsage = memory.usedJSHeapSize / 1024 / 1024; // MB
        }
      }, 5000); // Check every 5 seconds
    }
  }

  // Log performance metrics
  public logMetrics(): void {
    console.log('Performance Metrics:', {
      renderTime: `${this.metrics.renderTime.toFixed(2)}ms`,
      updateCount: this.metrics.updateCount,
      memoryUsage: `${this.metrics.memoryUsage.toFixed(2)}MB`,
      lastUpdate: new Date(this.metrics.lastUpdate).toLocaleTimeString()
    });
  }

  // Set update throttle interval
  public setUpdateThrottle(interval: number): void {
    this.updateThrottle = Math.max(50, interval); // Minimum 50ms
  }

  // Get update throttle interval
  public getUpdateThrottle(): number {
    return this.updateThrottle;
  }
}

// Debounce utility
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: number | null = null;
  
  return (...args: Parameters<T>) => {
    if (timeout !== null) {
      clearTimeout(timeout);
    }
    
    timeout = window.setTimeout(() => {
      func(...args);
    }, wait);
  };
}

// Throttle utility
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean = false;
  
  return (...args: Parameters<T>) => {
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
export function requestAnimationFramePromise(): Promise<number> {
  return new Promise(resolve => {
    requestAnimationFrame(resolve);
  });
}

// Batch DOM updates
export class DOMBatcher {
  private updates: (() => void)[] = [];
  private scheduled: boolean = false;

  public add(update: () => void): void {
    this.updates.push(update);
    this.schedule();
  }

  private schedule(): void {
    if (!this.scheduled) {
      this.scheduled = true;
      requestAnimationFrame(() => {
        this.flush();
      });
    }
  }

  private flush(): void {
    const updates = this.updates.splice(0);
    updates.forEach(update => update());
    this.scheduled = false;
  }
}

// Performance observer for monitoring
export class PerformanceObserver {
  private observer: any | null = null;
  private metrics: Map<string, number[]> = new Map();

  constructor() {
    if ('PerformanceObserver' in window) {
      this.observer = new (window as any).PerformanceObserver((list: any) => {
        list.getEntries().forEach((entry: any) => {
          this.recordMetric(entry.name, entry.duration);
        });
      });
      
      if (this.observer) {
        this.observer.observe({ entryTypes: ['measure', 'navigation'] });
      }
    }
  }

  private recordMetric(name: string, value: number): void {
    if (!this.metrics.has(name)) {
      this.metrics.set(name, []);
    }
    
    const values = this.metrics.get(name)!;
    values.push(value);
    
    // Keep only last 100 measurements
    if (values.length > 100) {
      values.splice(0, values.length - 100);
    }
  }

  public getMetric(name: string): number[] {
    return this.metrics.get(name) || [];
  }

  public getAverageMetric(name: string): number {
    const values = this.getMetric(name);
    if (values.length === 0) return 0;
    
    return values.reduce((sum, value) => sum + value, 0) / values.length;
  }

  public destroy(): void {
    if (this.observer && typeof this.observer.disconnect === 'function') {
      this.observer.disconnect();
      this.observer = null;
    }
  }
}
