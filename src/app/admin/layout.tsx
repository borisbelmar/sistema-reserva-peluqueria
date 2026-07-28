export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="row">
      <nav className="col-md-3 col-lg-2 bg-light sidebar py-3">
        <ul className="nav flex-column">
          <li className="nav-item">
            <a className="nav-link" href="/admin">
              Agenda
            </a>
          </li>
          <li className="nav-item">
            <a className="nav-link" href="/admin/servicios">
              Servicios
            </a>
          </li>
          <li className="nav-item">
            <a className="nav-link" href="/admin/estilistas">
              Estilistas
            </a>
          </li>
        </ul>
      </nav>
      <div className="col-md-9 col-lg-10 py-3">{children}</div>
    </div>
  );
}
