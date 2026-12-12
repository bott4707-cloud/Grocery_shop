export type MarketplaceEventType =
  | 'order:created'
  | 'order:status_changed'
  | 'inventory:updated'
  | 'notification:created'
  | 'agreement:accepted';

type Listener<T = unknown> = (payload: T) => void;

class MockEventBus {
  private listeners = new Map<MarketplaceEventType, Set<Listener>>();

  subscribe<T = unknown>(event: MarketplaceEventType, fn: Listener<T>): () => void {
    const set = this.listeners.get(event) || new Set<Listener>();
    set.add(fn as Listener);
    this.listeners.set(event, set);
    return () => {
      set.delete(fn as Listener);
    };
  }

  emit<T = unknown>(event: MarketplaceEventType, payload: T): void {
    const set = this.listeners.get(event);
    if (!set) return;
    set.forEach((fn) => fn(payload));
  }
}

export const eventBus = new MockEventBus();
