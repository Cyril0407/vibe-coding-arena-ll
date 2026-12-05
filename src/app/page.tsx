export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-950 p-8 text-center text-slate-100">
      <h1 className="text-6xl font-bold tracking-tight text-amber-300 sm:text-7xl">Flamel</h1>
      <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Les quêtes du savoir</p>
      <p className="max-w-2xl text-2xl font-semibold sm:text-3xl">
        Flamel cherchait à transformer le plomb en or. Nous transformons ton cours en aventure.
      </p>
      <p className="max-w-xl text-lg text-slate-300">
        Prends ta leçon en photo. Les habitants de la ville te l&apos;apprennent, les gardiens du
        donjon te la font réviser.
      </p>
      <p className="text-sm text-slate-500">Chantier en cours, la quête commence bientôt.</p>
    </main>
  );
}
