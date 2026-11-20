import React from 'react';

const ErrorMessage = ({ message, type = 'danger', onClose }) => {
  if (!message) return null;

  return (
    <div className={`alert alert-${type}`}>
      <span>{message}</span>
      {onClose && (
        <button onClick={onClose} className="alert-close" aria-label="Close">
          ×
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
