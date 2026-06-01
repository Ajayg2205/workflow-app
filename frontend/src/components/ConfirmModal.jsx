// src/components/ConfirmModal.jsx
const ConfirmModal = ({ show, title, message, onConfirm, onCancel, confirmText = 'Confirm', confirmVariant = 'primary' }) => {
  if (!show) return null;

  return (
    <>
      <div className="modal show d-block" tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content shadow-lg border-0">
            <div className="modal-header border-0 pb-0">
              <h5 className="modal-title fw-bold">{title}</h5>
              <button type="button" className="btn-close" onClick={onCancel} />
            </div>
            <div className="modal-body">
              <p className="text-muted mb-0">{message}</p>
            </div>
            <div className="modal-footer border-0 pt-0">
              <button className="btn btn-light" onClick={onCancel}>Cancel</button>
              <button className={`btn btn-${confirmVariant}`} onClick={onConfirm}>{confirmText}</button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show" onClick={onCancel} />
    </>
  );
};

export default ConfirmModal;
