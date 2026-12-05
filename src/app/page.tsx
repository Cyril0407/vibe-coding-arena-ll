import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-[#0e1020] p-8 text-center text-slate-100">
      <h1 className="w-full max-w-md">
        <Image
          src="/worlds/branding/flamel-logo-on-dark.png"
          alt="Flamel, les quêtes du savoir"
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
      <Link
        href="/demo"
        className="rounded-xl bg-[#f2c14e] px-8 py-4 text-lg font-bold text-[#0e1020] transition hover:bg-[#ffd877] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#f2c14e]"
      >
        Commencer l&apos;aventure
      </Link>
    </main>
  );
}
