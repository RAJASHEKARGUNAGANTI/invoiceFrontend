import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { createInvoice, updateInvoice } from '../services/api';
import './InvoiceForm.css';

const InvoiceForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    invoice_number: '',
    client_name: '',
    date: '',
    amount: '',
    status: 'Pending',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (isEditMode && location.state?.invoice) {
      const invoice = location.state.invoice;
      setFormData({
        invoice_number: invoice.invoice_number,
        client_name: invoice.client_name,
        date: invoice.date,
        amount: invoice.amount,
        status: invoice.status,
      });
    }
  }, [isEditMode, location.state]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    // Clear error for this field
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      });
    }
    setSubmitError('');
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.invoice_number.trim()) {
      newErrors.invoice_number = 'Invoice number is required';
    }

    if (!formData.client_name.trim()) {
      newErrors.client_name = 'Client name is required';
    }

    if (!formData.date) {
      newErrors.date = 'Date is required';
    }

    if (!formData.amount) {
      newErrors.amount = 'Amount is required';
    } else if (parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }

    if (!formData.status) {
      newErrors.status = 'Status is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setSubmitError('');

    try {
      const invoiceData = {
        ...formData,
        amount: parseFloat(formData.amount),
      };

      if (isEditMode) {
        await updateInvoice(id, invoiceData);
        alert('Invoice updated successfully!');
      } else {
        await createInvoice(invoiceData);
        alert('Invoice created successfully!');
      }

      navigate('/');
    } catch (err) {
      setSubmitError(
        err.response?.data?.error || 
        `Failed to ${isEditMode ? 'update' : 'create'} invoice`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/');
  };

  return (
    <div className="form-container">
      <div className="form-card">
        <h2>{isEditMode ? 'Edit Invoice' : 'Create New Invoice'}</h2>

        {submitError && <div className="error-message">{submitError}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Invoice Number *</label>
            <input
              type="text"
              name="invoice_number"
              value={formData.invoice_number}
              onChange={handleChange}
              placeholder="e.g., INV-001"
              disabled={loading}
              className={errors.invoice_number ? 'input-error' : ''}
            />
            {errors.invoice_number && (
              <span className="field-error">{errors.invoice_number}</span>
            )}
          </div>

          <div className="form-group">
            <label>Client Name *</label>
            <input
              type="text"
              name="client_name"
              value={formData.client_name}
              onChange={handleChange}
              placeholder="Enter client name"
              disabled={loading}
              className={errors.client_name ? 'input-error' : ''}
            />
            {errors.client_name && (
              <span className="field-error">{errors.client_name}</span>
            )}
          </div>

          <div className="form-group">
            <label>Date *</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              disabled={loading}
              className={errors.date ? 'input-error' : ''}
            />
            {errors.date && (
              <span className="field-error">{errors.date}</span>
            )}
          </div>

          <div className="form-group">
            <label>Amount ($) *</label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              min="0"
              disabled={loading}
              className={errors.amount ? 'input-error' : ''}
            />
            {errors.amount && (
              <span className="field-error">{errors.amount}</span>
            )}
          </div>

          <div className="form-group">
            <label>Status *</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              disabled={loading}
              className={errors.status ? 'input-error' : ''}
            >
              <option value="Pending">Pending</option>
              <option value="Paid">Paid</option>
              <option value="Unpaid">Unpaid</option>
            </select>
            {errors.status && (
              <span className="field-error">{errors.status}</span>
            )}
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={handleCancel}
              className="btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
            >
              {loading 
                ? (isEditMode ? 'Updating...' : 'Creating...') 
                : (isEditMode ? 'Update Invoice' : 'Create Invoice')
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InvoiceForm;