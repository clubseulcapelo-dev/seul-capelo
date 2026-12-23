import Image from "next/image";

export default function Home() {
  return (
    <div className="flex flex-1 min-h-screen flex-col items-center justify-center bg-zinc-50 px-6 font-sans">
      <main className="flex w-full max-w-md flex-col items-center gap-6 rounded-2xl bg-white p-10 text-center shadow-sm">
        <Image
          src="/logo-seul.png"
          alt="Logo del Club Seul Capelo"
          width={200}
          height={200}
          priority
        />
        <h1 className="text-2xl font-semibold text-[#084E96]">
          Club Seul Capelo
        </h1>
        <p className="text-zinc-600">
          Taekwondo. Aplicación en construcción.
        </p>
        <div className="flex gap-2" aria-hidden="true">
          <span className="h-2 w-12 rounded-full bg-[#E20612]" />
          <span className="h-2 w-12 rounded-full bg-[#084E96]" />
          <span className="h-2 w-12 rounded-full bg-[#FFD109]" />
        </div>
      </main>
    </div>
  );
}
