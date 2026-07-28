export default function MisReservasPage() {
  return (
    <>
      <h1 className="mb-4">Mis Reservas</h1>
      <p className="text-muted">
        Ingresá tu email y código de reserva para consultar o cancelar.
      </p>
      <form>
        <div className="mb-3">
          <label htmlFor="email" className="form-label">
            Email
          </label>
          <input type="email" className="form-control" id="email" required />
        </div>
        <div className="mb-3">
          <label htmlFor="code" className="form-label">
            Código de reserva
          </label>
          <input type="text" className="form-control" id="code" required />
        </div>
        <button type="submit" className="btn btn-primary">
          Consultar
        </button>
      </form>
    </>
  );
}
