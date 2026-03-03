import { createContext, useContext, useState, useEffect } from "react";
import { FlagKit } from "@flagkit/js";

const FlagKitContext = createContext<FlagKit | null>(null);

export function FlagKitProvider({
  client,
  children,
}: {
  client: FlagKit;
  children: React.ReactNode;
}) {
  return <FlagKitContext.Provider value={client}>{children}</FlagKitContext.Provider>;
}

export function useFlag(key: string, ctx?: { userId: string; attrs?: Record<string, any> }) {
  const client = useContext(FlagKitContext);
  const [result, setResult] = useState<{ enabled: boolean; variant: string | null }>({
    enabled: false,
    variant: null,
  });

  useEffect(() => {
    if (!client) return;
    client.isEnabled(key, ctx).then(setResult);
  }, [key, client]);

  return result;
}
