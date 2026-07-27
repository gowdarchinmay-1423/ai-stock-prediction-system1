/**
 * @file hooks/useApi.ts
 * Custom Hook for API calls with built-in loading, error, and refetch states.
 */

import { useState, useCallback } from 'react';

interface UseApiState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
}

export function useApi<T>(apiFunc: (...args: any[]) => Promise<T>) {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    isLoading: false,
    error: null,
  });

  const execute = useCallback(
    async (...args: any[]) => {
      setState({ data: null, isLoading: true, error: null });
      try {
        const result = await apiFunc(...args);
        setState({ data: result, isLoading: false, error: null });
        return result;
      } catch (err: any) {
        const errorMessage = err.message || 'An error occurred during API request';
        setState({ data: null, isLoading: false, error: errorMessage });
        throw err;
      }
    },
    [apiFunc]
  );

  return {
    ...state,
    execute,
  };
}

export default useApi;
