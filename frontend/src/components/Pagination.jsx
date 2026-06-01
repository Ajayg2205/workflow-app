// src/components/Pagination.jsx
const Pagination = ({ pagination, onPageChange }) => {
  if (!pagination || pagination.pages <= 1) return null;
  const { page, pages } = pagination;

  const items = [];
  for (let i = 1; i <= pages; i++) {
    items.push(
      <li key={i} className={`page-item ${i === page ? 'active' : ''}`}>
        <button className="page-link" onClick={() => onPageChange(i)}>{i}</button>
      </li>
    );
  }

  return (
    <nav>
      <ul className="pagination pagination-sm mb-0">
        <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
          <button className="page-link" onClick={() => onPageChange(page - 1)}>
            <i className="bi bi-chevron-left" />
          </button>
        </li>
        {items}
        <li className={`page-item ${page === pages ? 'disabled' : ''}`}>
          <button className="page-link" onClick={() => onPageChange(page + 1)}>
            <i className="bi bi-chevron-right" />
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default Pagination;
