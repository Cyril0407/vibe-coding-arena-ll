import Image from "next/image";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#0e1020] p-8 text-center text-slate-100">
      <h1 className="w-full max-w-md">
        <span className="sr-only">Flamel, les quêtes du savoir</span>
        <Image
          src="/worlds/branding/flamel-logo-on-dark.png"
          alt=""
          width={1536}
          height={1024}
          sizes="(max-width: 512px) calc(100vw - 64px), 448px"
          preload
          className="h-auto w-full rounded-xl"
        />
      </h1>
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
