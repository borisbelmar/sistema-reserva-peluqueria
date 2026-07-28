export default function HomePage() {
  return (
    <>
      <div className="text-center mb-5">
        <h1 className="display-5 fw-bold">Estilo &amp; Corte</h1>
        <p className="lead text-muted">
          Reservá tu hora en línea. Elegí el servicio, el estilista y el
          horario que mejor te acomode.
        </p>
        <a href="/reservar" className="btn btn-primary btn-lg">
          Reservar Ahora
        </a>
      </div>

      <h2 className="mb-3">Nuestros Servicios</h2>
      <div className="row g-4">
        {[
          { name: "Corte de Cabello", duration: "30 min", price: "$12.000" },
          { name: "Coloración", duration: "90 min", price: "$35.000" },
          { name: "Tratamiento Capilar", duration: "45 min", price: "$20.000" },
        ].map((s) => (
          <div key={s.name} className="col-md-4">
            <div className="card h-100">
              <div className="card-body">
                <h5 className="card-title">{s.name}</h5>
                <p className="card-text text-muted">
                  {s.duration} — {s.price}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
