import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-8 px-6 py-16">
      <header className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">BelleProj</h1>
        <p className="max-w-md text-zinc-600 dark:text-zinc-400">
          Manage a local list of clients and find the ones within a given radius
          of a NSW location.
        </p>
      </header>
      <nav className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/clients"
          className="rounded-md bg-zinc-900 px-5 py-3 text-center text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
        >
          Manage clients
        </Link>
        <Link
          href="/search"
          className="rounded-md border border-zinc-300 px-5 py-3 text-center text-sm font-medium dark:border-zinc-700"
        >
          Radius search
        </Link>
      </nav>
      <p className="text-xs text-zinc-500">
        Geocoding by Nominatim · © OpenStreetMap contributors
      </p>
    </main>
  );
}
