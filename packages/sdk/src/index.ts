interface FlagKitOptions {
  apiKey: string;
  baseUrl?: string;
}

interface FlagContext {
  userId: string;
  attrs?: Record<string, string>;
}

interface FlagResult {
  enabled: boolean;
  variant: string | null;
}

interface VariantResult {
  variant: string | null;
}

export class FlagKit {
  private apiKey: string;
  private baseUrl: string;

  constructor(opts: FlagKitOptions) {
    this.apiKey = opts.apiKey;
    this.baseUrl = opts.baseUrl ?? "https://api.flagkit.dev";
  }

  async isEnabled(key: string, ctx: FlagContext): Promise<FlagResult> {
    void [this.apiKey, this.baseUrl, key, ctx];
    return { enabled: false, variant: null };
  }

  async getVariant(key: string, ctx: FlagContext): Promise<VariantResult> {
    void [this.apiKey, this.baseUrl, key, ctx];
    return { variant: null };
  }
}
