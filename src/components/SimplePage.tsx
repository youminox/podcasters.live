import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";

export default function SimplePage({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Header variant="light" />
      <main className="py-10">
        <div className="wrap max-w-3xl">
          <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: title }]} />
          <header className="mb-8 pb-6 border-b border-slate-200">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950 mb-3">{title}</h1>
            {subtitle && <p className="text-base text-slate-600 leading-relaxed">{subtitle}</p>}
          </header>
          <div className="article-prose">{children}</div>
        </div>
      </main>
      <Footer />
    </>
  );
}
