export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-6 py-10">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <header className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/20">
          <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">AI Agent Workflow Builder</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Workflow engine starter</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
            Minimal Next.js scaffold with controllers, services, and models ready for the workflow assignment.
          </p>
        </header>

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
            <p className="text-sm text-slate-400">Controllers</p>
            <p className="mt-2 text-lg font-medium">API orchestration layer</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
            <p className="text-sm text-slate-400">Services</p>
            <p className="mt-2 text-lg font-medium">Workflow business logic</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
            <p className="text-sm text-slate-400">Models</p>
            <p className="mt-2 text-lg font-medium">Users, workflows, runs</p>
          </div>
        </section>
      </div>
    </main>
  );
}
