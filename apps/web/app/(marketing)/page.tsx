export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="text-5xl font-extrabold tracking-tight">
        Feature flags for indie SaaS
      </h1>
      <p className="mt-4 max-w-lg text-lg text-gray-400">
        Ship features safely with simple, affordable feature flags. Starting at
        $9/mo — not $200+.
      </p>
      <div className="mt-8 flex gap-4">
        <a
          href="/login"
          className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
        >
          Get started
        </a>
        <a
          href="#features"
          className="rounded-lg border border-gray-700 px-6 py-3 font-medium text-gray-300 hover:bg-gray-800"
        >
          Learn more
        </a>
      </div>
    </div>
  );
}
