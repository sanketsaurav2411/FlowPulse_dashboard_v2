// Shared singleton tooltip manager ensuring only ONE tooltip/popover is visible at any given time.
// Hovering a new item instantly dismisses any previous tooltip.

type Listener = (activeId: string | null) => void;

class TooltipManager {
  private static instance: TooltipManager;
  private activeId: string | null = null;
  private listeners: Set<Listener> = new Set();
  private timers: Map<string, NodeJS.Timeout> = new Map();

  private constructor() {}

  public static getInstance(): TooltipManager {
    if (!TooltipManager.instance) {
      TooltipManager.instance = new TooltipManager();
    }
    return TooltipManager.instance;
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach(fn => fn(this.activeId));
  }

  /**
   * Instantly open a tooltip and immediately close any other active tooltip
   */
  public open(id: string) {
    // Clear all pending close timers
    this.timers.forEach(t => clearTimeout(t));
    this.timers.clear();

    if (this.activeId !== id) {
      this.activeId = id;
      this.notify();
    }
  }

  /**
   * Keep tooltip open while mouse is inside it (cancels scheduled close)
   */
  public cancelClose(id: string) {
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
  }

  /**
   * Schedule closure after delayMs (default 500ms tolerant hover window)
   */
  public close(id: string, delayMs = 500) {
    this.cancelClose(id);

    const timer = setTimeout(() => {
      if (this.activeId === id) {
        this.activeId = null;
        this.notify();
      }
      this.timers.delete(id);
    }, delayMs);

    this.timers.set(id, timer);
  }

  /**
   * Immediately close without delay
   */
  public closeImmediate(id?: string) {
    if (id) {
      this.cancelClose(id);
      if (this.activeId === id) {
        this.activeId = null;
        this.notify();
      }
    } else {
      this.timers.forEach(t => clearTimeout(t));
      this.timers.clear();
      this.activeId = null;
      this.notify();
    }
  }

  public getActiveId(): string | null {
    return this.activeId;
  }
}

export const tooltipManager = TooltipManager.getInstance();
