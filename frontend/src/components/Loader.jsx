// src/components/Loader.jsx
const Loader = ({ fullScreen = false, size = 'md' }) => {
  const spinner = (
    <div className="d-flex flex-column align-items-center justify-content-center gap-3">
      <div className={`spinner-border text-primary spinner-border-${size === 'sm' ? 'sm' : ''}`} role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
      {size !== 'sm' && <p className="text-muted mb-0 small">Loading...</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>
        {spinner}
      </div>
    );
  }

  return <div className="py-5">{spinner}</div>;
};

export default Loader;
