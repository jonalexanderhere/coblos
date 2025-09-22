export interface PerformanceMetrics {
    renderTime: number;
    updateCount: number;
    memoryUsage: number;
    lastUpdate: number;
}
export declare class PerformanceMonitor {
    private static instance;
    private metrics;
    private renderStartTime;
    private updateThrottle;
    private lastThrottledUpdate;
    private constructor();
    static getInstance(): PerformanceMonitor;
    startRender(): void;
    endRender(): void;
    incrementUpdateCount(): void;
    shouldThrottleUpdate(): boolean;
    getMetrics(): PerformanceMetrics;
    resetMetrics(): void;
    private setupMemoryMonitoring;
    logMetrics(): void;
    setUpdateThrottle(interval: number): void;
    getUpdateThrottle(): number;
}
export declare function debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void;
export declare function throttle<T extends (...args: any[]) => any>(func: T, limit: number): (...args: Parameters<T>) => void;
export declare function requestAnimationFramePromise(): Promise<number>;
export declare class DOMBatcher {
    private updates;
    private scheduled;
    add(update: () => void): void;
    private schedule;
    private flush;
}
export declare class PerformanceObserver {
    private observer;
    private metrics;
    constructor();
    private recordMetric;
    getMetric(name: string): number[];
    getAverageMetric(name: string): number;
    destroy(): void;
}
//# sourceMappingURL=performance.d.ts.map