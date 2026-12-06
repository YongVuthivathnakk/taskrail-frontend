const columns = [
  { name: "To Do", tasks: ["Design login page", "Set up CI"] },
  { name: "In Progress", tasks: ["User service auth"] },
  { name: "Done", tasks: ["Project brief"] },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl p-8">
      <header className="mb-8 flex items-center gap-3">
        <span className="inline-block h-3 w-8 rounded-full bg-accent" />
        <h1 className="text-2xl font-semibold tracking-tight">TaskRail</h1>
      </header>
      <section className="grid gap-4 md:grid-cols-3">
        {columns.map((col) => (
          <div key={col.name} className="rounded-lg border border-border bg-surface p-4">
            <h2 className="mb-3 text-sm font-medium text-muted">{col.name}</h2>
            <ul className="space-y-2">
              {col.tasks.map((t) => (
                <li key={t} className="rounded-lg border border-border bg-background p-3 text-sm">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </main>
  );
}
