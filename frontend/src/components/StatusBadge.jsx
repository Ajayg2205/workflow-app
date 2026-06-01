// src/components/StatusBadge.jsx
export const StatusBadge = ({ status }) => {
  const map = {
    Submitted:             'primary',
    Approved:              'success',
    Rejected:              'danger',
    'Needs Clarification': 'warning',
    Closed:                'secondary',
    Reopened:              'info',
  };
  return (
    <span className={`badge bg-${map[status] || 'dark'} rounded-pill px-3 py-2`}>
      {status}
    </span>
  );
};

// src/components/PriorityBadge.jsx
export const PriorityBadge = ({ priority }) => {
  const map = { Low: 'success', Medium: 'info', High: 'warning', Critical: 'danger' };
  return (
    <span className={`badge bg-${map[priority] || 'secondary'} rounded-pill`}>
      {priority}
    </span>
  );
};
