import React from 'react';
import './InvoiceCard.css';

const InvoiceCard = ({ invoice, onEdit, onDelete }) => {
  const getStatusClass = (status) => {
    switch (status) {
      case 'Paid':
        return 'status-paid';
      case 'Unpaid':
        return 'status-unpaid';
      case 'Pending':
        return 'status-pending';
      default:
        return '';
    }
  };

  return (
    <div className="invoice-card">
      <div className="invoice-card-header">
        <h3>#{invoice.invoice_number}</h3>
        <span className={`status-badge ${getStatusClass(invoice.status)}`}>
          {invoice.status}
        </span>
      </div>
      
      <div className="invoice-card-body">
        <div className="invoice-detail">
          <span className="detail-label">Client:</span>
          <span className="detail-value">{invoice.client_name}</span>
        </div>
        
        <div className="invoice-detail">
          <span className="detail-label">Date:</span>
          <span className="detail-value">{new Date(invoice.date).toLocaleDateString()}</span>
        </div>
        
        <div className="invoice-detail">
          <span className="detail-label">Amount:</span>
          <span className="detail-value amount">${invoice.amount.toFixed(2)}</span>
        </div>
      </div>
      
      <div className="invoice-card-actions">
        <button onClick={() => onEdit(invoice)} className="btn-edit">
          Edit
        </button>
        <button onClick={() => onDelete(invoice.id)} className="btn-delete">
          Delete
        </button>
      </div>
    </div>
  );
};

export default InvoiceCard;