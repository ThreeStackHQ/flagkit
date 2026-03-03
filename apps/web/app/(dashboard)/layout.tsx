export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r border-gray-800 bg-gray-900 p-4">
        <div className="mb-8 text-lg font-bold">FlagKit</div>
        <nav className="space-y-2">
          <a
            href="/dashboard"
            className="block rounded-md px-3 py-2 text-sm text-gray-300 hover:bg-gray-800"
          >
            Overview
          </a>
          <a
            href="/flags"
            className="block rounded-md px-3 py-2 text-sm text-gray-300 hover:bg-gray-800"
          >
            Flags
          </a>
          <a
            href="/settings"
            className="block rounded-md px-3 py-2 text-sm text-gray-300 hover:bg-gray-800"
          >
            Settings
          </a>
        </nav>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
