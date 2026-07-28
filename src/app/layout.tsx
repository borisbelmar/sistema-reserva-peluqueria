import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Estilo & Corte — Reservas Online",
  description:
    "Reserva tu hora en Estilo & Corte. Catálogo de servicios, disponibilidad en tiempo real y confirmación instantánea.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
          <div className="container">
            <a className="navbar-brand" href="/">
              Estilo &amp; Corte
            </a>
            <div className="navbar-nav ms-auto">
              <a className="nav-link" href="/reservar">
                Reservar
              </a>
              <a className="nav-link" href="/mis-reservas">
                Mis Reservas
              </a>
            </div>
          </div>
        </nav>
        <main className="container py-4">{children}</main>
      </body>
    </html>
  );
}
