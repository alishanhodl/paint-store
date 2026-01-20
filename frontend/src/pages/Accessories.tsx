import { useState, useEffect, FormEvent } from 'react';
import { accessoryAPI } from '../services/api';
import { Accessory, AccessoryCreate, AccessoryUpdate } from '../types';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Trash2, X, AlertCircle, ShoppingCart, AlertTriangle } from 'lucide-react';
import { AxiosError } from 'axios';

interface FormData {
  name: string;
  description: string;
  price: string;
  quantity: string;
  low_stock_threshold: string;
}

const Accessories = () => {
  const { isAdmin } = useAuth();
  const [accessories, setAccessories] = useState<Accessory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<Accessory | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    description: '',
    price: '',
    quantity: '0',
    low_stock_threshold: '10',
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lowStockOnly, setLowStockOnly] = useState(false);

  useEffect(() => {
    fetchAccessories();
  }, [lowStockOnly]);

  const fetchAccessories = async () => {
    setLoading(true);
    try {
      const params = lowStockOnly ? { low_stock_only: true } : {};
      const response = await accessoryAPI.getAll(params);
      setAccessories(response.data);
    } catch (err) {
      setError('Failed to load accessories');
    } finally {
      setLoading(false);
    }
  };

  const openModal = (item: Accessory | null = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        name: item.name,
        description: item.description || '',
        price: item.price,
        quantity: item.quantity.toString(),
        low_stock_threshold: item.low_stock_threshold.toString(),
      });
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        description: '',
        price: '',
        quantity: '0',
        low_stock_threshold: '10',
      });
    }
    setFormError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingItem(null);
    setFormError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      if (editingItem) {
        const updateData: AccessoryUpdate = {
          name: formData.name,
          description: formData.description || undefined,
          price: parseFloat(formData.price),
          quantity: parseInt(formData.quantity),
          low_stock_threshold: parseInt(formData.low_stock_threshold),
        };
        await accessoryAPI.update(editingItem.id, updateData);
      } else {
        const createData: AccessoryCreate = {
          name: formData.name,
          description: formData.description || undefined,
          price: parseFloat(formData.price),
          quantity: parseInt(formData.quantity),
          low_stock_threshold: parseInt(formData.low_stock_threshold),
        };
        await accessoryAPI.create(createData);
      }
      closeModal();
      fetchAccessories();
    } catch (err) {
      const axiosError = err as AxiosError<{ detail: string }>;
      setFormError(axiosError.response?.data?.detail || 'An error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item: Accessory) => {
    if (!window.confirm(`Are you sure you want to delete "${item.name}"?`)) {
      return;
    }

    try {
      await accessoryAPI.delete(item.id);
      fetchAccessories();
    } catch (err) {
      const axiosError = err as AxiosError<{ detail: string }>;
      alert(axiosError.response?.data?.detail || 'Failed to delete accessory');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Accessories</h1>
          <p>Manage brushes, sandpaper, rollers, etc.</p>
        </div>
        {isAdmin() && (
          <button className="btn btn-primary" onClick={() => openModal()}>
            <Plus size={18} />
            Add Accessory
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <label className="checkbox-label">
          <input type="checkbox" checked={lowStockOnly} onChange={(e) => setLowStockOnly(e.target.checked)} />
          Low Stock Only
        </label>
      </div>

      {error && (
        <div className="error-banner">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {loading ? (
        <div className="page-loading">
          <div className="loading-spinner"></div>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Status</th>
                {isAdmin() && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {accessories.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin() ? 6 : 5} className="no-data">
                    <ShoppingCart size={48} />
                    <p>No accessories found</p>
                  </td>
                </tr>
              ) : (
                accessories.map((item) => (
                  <tr key={item.id}>
                    <td className="brand-name">{item.name}</td>
                    <td>{item.description || '-'}</td>
                    <td>₹{parseFloat(item.price).toFixed(2)}</td>
                    <td>{item.quantity}</td>
                    <td>
                      {item.is_low_stock ? (
                        <span className="status-badge low-stock">
                          <AlertTriangle size={14} />
                          Low Stock
                        </span>
                      ) : (
                        <span className="status-badge in-stock">In Stock</span>
                      )}
                    </td>
                    {isAdmin() && (
                      <td className="actions">
                        <button className="btn-icon edit" onClick={() => openModal(item)} title="Edit">
                          <Edit2 size={16} />
                        </button>
                        <button className="btn-icon delete" onClick={() => handleDelete(item)} title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingItem ? 'Edit Accessory' : 'Add Accessory'}</h2>
              <button className="btn-icon" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {formError && (
                <div className="form-error">
                  <AlertCircle size={16} />
                  {formError}
                </div>
              )}

              <div className="form-group">
                <label htmlFor="name">Name *</label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Paint Brush 2 inch"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Optional description"
                  rows={2}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="price">Price (₹) *</label>
                  <input
                    type="number"
                    id="price"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="quantity">Quantity *</label>
                  <input
                    type="number"
                    id="quantity"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    min="0"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="low_stock_threshold">Low Stock Threshold</label>
                <input
                  type="number"
                  id="low_stock_threshold"
                  value={formData.low_stock_threshold}
                  onChange={(e) => setFormData({ ...formData, low_stock_threshold: e.target.value })}
                  min="0"
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : editingItem ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Accessories;
