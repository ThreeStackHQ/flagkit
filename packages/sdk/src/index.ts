interface FlagKitOptions {
  apiKey: string;
  baseUrl?: string;
}

interface FlagContext {
  userId: string;
  attrs?: Record<string, any>;
}

interface FlagResult {
  enabled: boolean;
  variant: string | null;
}

export class FlagKit {
  private apiKey: string;
  private baseUrl: string;
  private cache: Map<string, { result: FlagResult; expiresAt: number }> = new Map();
  private eventSource: any = null;
  private context: FlagContext | null = null;
  private cacheTtl = 30_000;

  constructor({ apiKey, baseUrl = "https://flagkit.threestack.io" }: FlagKitOptions) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  identify(userId: string, attrs?: Record<string, any>) {
    this.context = { userId, attrs };
    this.startSSE();
  }

  private startSSE() {
    if (typeof EventSource === "undefined") return;
    if (this.eventSource) this.eventSource.close();

    let reconnectAttempts = 0;

    const connect = () => {
      this.eventSource = new EventSource(
        `${this.baseUrl}/api/v1/stream`,
        { headers: { "x-api-key": this.apiKey } } as any
      );

      this.eventSource.onmessage = (e: any) => {
        try {
          const msg = JSON.parse(e.data);
          if (msg.type === "flag_update") {
            this.cache.delete(msg.key);
          }
        } catch {}
      };

      this.eventSource.onerror = () => {
        this.eventSource.close();
        setTimeout(connect, Math.min(1000 * (2 ** reconnectAttempts++), 30_000));
      };
    };

    connect();
  }

  async isEnabled(key: string, ctx?: FlagContext): Promise<FlagResult> {
    const effectiveCtx = ctx ?? this.context ?? { userId: "anonymous" };
    const cacheKey = `${key}:${effectiveCtx.userId}`;
    const cached = this.cache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) return cached.result;

    const params = new URLSearchParams({
      userId: effectiveCtx.userId,
      ...(effectiveCtx.attrs ? { attrs: JSON.stringify(effectiveCtx.attrs) } : {}),
    });

    const res = await fetch(`${this.baseUrl}/api/v1/evaluate/${key}?${params}`, {
      headers: { "x-api-key": this.apiKey },
    });

    if (!res.ok) return { enabled: false, variant: null };
    const result = (await res.json()) as FlagResult;

    this.cache.set(cacheKey, { result, expiresAt: Date.now() + this.cacheTtl });
    return result;
  }

  async getVariant(key: string, ctx?: FlagContext): Promise<string | null> {
    const result = await this.isEnabled(key, ctx);
    return result.variant;
  }
}

export default FlagKit;
