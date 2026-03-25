import { BurnRateInputs } from './burnRate';

export function encodeStateToURL(inputs: BurnRateInputs): string {
  if (typeof window === 'undefined') return '';
  const jsonStr = JSON.stringify(inputs);
  const base64 = typeof window !== 'undefined' ? window.btoa(encodeURIComponent(jsonStr)) : '';
  const url = new URL(window.location.href);
  url.searchParams.set('data', base64);
  return url.toString();
}

export function decodeStateFromURL(): BurnRateInputs | null {
  if (typeof window === 'undefined') return null;
  const url = new URL(window.location.href);
  const data = url.searchParams.get('data');
  if (!data) return null;
  try {
    const jsonStr = decodeURIComponent(window.atob(data));
    const parsed = JSON.parse(jsonStr);
    // Basic validation to confirm it looks like our state
    if (parsed && typeof parsed === 'object' && 'cashBalance' in parsed) {
      return parsed as BurnRateInputs;
    }
  } catch (e) {
    console.error('Failed to decode URL state', e);
  }
  return null;
}
