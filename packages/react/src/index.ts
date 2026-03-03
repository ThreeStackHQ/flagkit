"use client";

import { createContext, useContext, createElement, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { FlagKit } from "@flagkit/js";

interface FlagKitContextValue {
  client: FlagKit | null;
}

const FlagKitContext = createContext<FlagKitContextValue>({ client: null });

interface FlagKitProviderProps {
  apiKey: string;
  baseUrl?: string;
  children: ReactNode;
}

export function FlagKitProvider({ apiKey, baseUrl, children }: FlagKitProviderProps): ReactNode {
  const [client] = useState(() => new FlagKit({ apiKey, baseUrl }));

  return createElement(
    FlagKitContext.Provider,
    { value: { client } },
    children,
  );
}

interface UseFlagResult {
  enabled: boolean;
  variant: string | null;
  loading: boolean;
}

export function useFlag(key: string, userId: string): UseFlagResult {
  const { client } = useContext(FlagKitContext);
  const [result, setResult] = useState<UseFlagResult>({
    enabled: false,
    variant: null,
    loading: true,
  });

  useEffect(() => {
    if (!client) {
      setResult({ enabled: false, variant: null, loading: false });
      return;
    }

    let cancelled = false;

    client.isEnabled(key, { userId }).then((res) => {
      if (!cancelled) {
        setResult({ enabled: res.enabled, variant: res.variant, loading: false });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [client, key, userId]);

  return result;
}
