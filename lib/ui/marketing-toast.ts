export type MarketingToastPayload = {
  title: string;
  body?: string;
};

type Listener = (payload: MarketingToastPayload) => void;

const listeners = new Set<Listener>();

export function subscribeMarketingToast(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function showMarketingToast(payload: MarketingToastPayload): void {
  for (const listener of listeners) {
    listener(payload);
  }
}