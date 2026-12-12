import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Header variant="light" />
      <main className="py-20">
        <div className="wrap max-w-2xl text-center space-y-5">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0b111b] text-amber-400 font-black text-xl">
            404
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950">
            Página no encontrada en Podcasters.live
          </h1>
          <p className="text-slate-600">
            Es posible que esta ruta haya sido consolidada durante nuestra reorganización editorial.
            Explora nuestras guías activas de micrófonos, interfaces y producción de podcast.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/" className="btn btn-amber">
              Volver al Inicio
            </Link>
            <Link href="/microfonos/" className="btn btn-dark">
              Ver Micrófonos para Podcast
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
