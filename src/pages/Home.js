import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import InvoiceCard from '../components/InvoiceCard';
import { getInvoices, deleteInvoice } from '../services/api';
import './Home.css';

const Home = () => {
  const [invoices, setInvoices] = useState([]);
  const [filteredInvoices, setFilteredInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [sortBy, setSortBy] = useState('date');
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchInvoices();
  }, []);

  useEffect(() => {
    filterAndSortInvoices();
  }, [invoices, filterStatus, sortBy]);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const response = await getInvoices();
      setInvoices(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch invoices');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortInvoices = () => {
    let filtered = [...invoices];

    // Filter by status
    if (filterStatus !== 'All') {
      filtered = filtered.filter(invoice => invoice.status === filterStatus);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.date) - new Date(a.date);
        case 'amount':
          return b.amount - a.amount;
        case 'client':
          return a.client_name.localeCompare(b.client_name);
        default:
          return 0;
      }
    });

    setFilteredInvoices(filtered);
  };

  const handleEdit = (invoice) => {
    navigate(`/invoice/edit/${invoice.id}`, { state: { invoice } });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      try {
        await deleteInvoice(id);
        setInvoices(invoices.filter(invoice => invoice.id !== id));
        alert('Invoice deleted successfully');
      } catch (err) {
        alert('Failed to delete invoice');
        console.error(err);
      }
    }
  };

  const handleCreateNew = () => {
    navigate('/invoice/new');
  };

  if (loading) {
    return <div className="loading-container">Loading invoices...</div>;
  }

  return (
    <div className="home-container">
      <div className="home-header">
        <h1>My Invoices</h1>
        <button onClick={handleCreateNew} className="btn-create">
          + Create New Invoice
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="controls-container">
        <div className="filter-group">
          <label>Filter by Status:</label>
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="All">All</option>
            <option value="Paid">Paid</option>
            <option value="Unpaid">Unpaid</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Sort by:</label>
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="filter-select"
          >
            <option value="date">Date (Newest)</option>
            <option value="amount">Amount (Highest)</option>
            <option value="client">Client Name</option>
          </select>
        </div>
      </div>

      {filteredInvoices.length === 0 ? (
        <div className="empty-state">
          <p>No invoices found</p>
          <button onClick={handleCreateNew} className="btn-create">
            Create Your First Invoice
          </button>
        </div>
      ) : (
        <div className="invoices-grid">
          {filteredInvoices.map((invoice) => (
            <InvoiceCard
              key={invoice.id}
              invoice={invoice}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <div className="summary-section">
        <h3>Summary</h3>
        <div className="summary-stats">
          <div className="stat-card">
            <span className="stat-label">Total Invoices</span>
            <span className="stat-value">{invoices.length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Total Amount</span>
            <span className="stat-value">
              ${invoices.reduce((sum, inv) => sum + inv.amount, 0).toFixed(2)}
            </span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Paid</span>
            <span className="stat-value">
              {invoices.filter(inv => inv.status === 'Paid').length}
            </span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Unpaid</span>
            <span className="stat-value">
              {invoices.filter(inv => inv.status === 'Unpaid').length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;