import { FALLBACK_MARKET } from '@cierra/domain';
import { useQuery } from '@tanstack/react-query';
import { getMarket } from './api';

/** Siempre devuelve valores utilizables: si la API no responde, los de respaldo. */
export function useMarket() {
  const query = useQuery({ queryKey: ['market'], queryFn: getMarket });
  return {
    ...(query.data ?? { ...FALLBACK_MARKET, source: 'fallback' as const, elapsedMs: undefined }),
    isLoading: query.isPending,
    apiDown: query.isError,
  };
}

export type Market = ReturnType<typeof useMarket>;
