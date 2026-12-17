export function getApiUrl(path: string) {
  const configuredApiBase = (
    import.meta.env.VITE_API_BASE_URL as string | undefined
  )?.trim();
  const apiBase = configuredApiBase ? configuredApiBase.replace(/\/$/, '') : '';
  return `${apiBase}${path.startsWith('/') ? path : `/${path}`}`;
}

export function getMarketWebSocketUrl() {
  const configuredApiBase = (
    import.meta.env.VITE_API_BASE_URL as string | undefined
  )?.trim();

  if (configuredApiBase) {
    const url = new URL(configuredApiBase);
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    url.pathname = '/ws/market-data';
    url.search = '';
    url.hash = '';
    return url.toString();
  }

  if (import.meta.env.DEV) {
    return 'ws://localhost:3001/ws/market-data';
  }

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws/market-data`;
}
