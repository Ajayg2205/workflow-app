// src/components/DashboardCard.jsx
const DashboardCard = ({ title, value, icon, color = 'primary', subtitle }) => (
  <div className="col">
    <div className={`card border-0 shadow-sm h-100 border-start border-${color} border-4`}>
      <div className="card-body p-4">
        <div className="d-flex align-items-center justify-content-between">
          <div>
            <p className="text-muted small fw-semibold text-uppercase mb-1">{title}</p>
            <h2 className="fw-bold mb-0">{value ?? '—'}</h2>
            {subtitle && <p className="text-muted small mt-1 mb-0">{subtitle}</p>}
          </div>
          <div className={`bg-${color} bg-opacity-10 rounded-3 p-3`}>
            <i className={`bi bi-${icon} text-${color} fs-3`} />
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default DashboardCard;
