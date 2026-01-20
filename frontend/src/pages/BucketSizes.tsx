import { useState, useEffect, FormEvent } from 'react';
import { bucketSizeAPI } from '../services/api';
import { BucketSize, BucketSizeCreate, BucketSizeUpdate } from '../types';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Trash2, X, AlertCircle, Ruler } from 'lucide-react';
import { AxiosError } from 'axios';

const BucketSizes = () => {
  const { isAdmin } = useAuth();
  const [sizes, setSizes] = useState<BucketSize[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingSize, setEditingSize] = useState<BucketSize | null>(null);
  const [formData, setFormData] = useState<BucketSizeCreate>({ size_label: '', size_in_grams: 0 });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchSizes();
  }, []);

  const fetchSizes = async () => {
    try {
      const response = await bucketSizeAPI.getAll();
      setSizes(response.data);
    } catch (err) {
      setError('Failed to load bucket sizes');
    } finally {
      setLoading(false);
    }
  };

  const openModal = (size: BucketSize | null = null) => {
    if (size) {
      setEditingSize(size);
      setFormData({ size_label: size.size_label, size_in_grams: size.size_in_grams });
    } else {
      setEditingSize(null);
      setFormData({ size_label: '', size_in_grams: 0 });
    }
    setFormError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingSize(null);
    setFormData({ size_label: '', size_in_grams: 0 });
    setFormError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      if (editingSize) {
        const updateData: BucketSizeUpdate = {
          size_label: formData.size_label,
          size_in_grams: formData.size_in_grams,
        };
        await bucketSizeAPI.update(editingSize.id, updateData);
      } else {
        await bucketSizeAPI.create(formData);
      }
      closeModal();
      fetchSizes();
    } catch (err) {
      const axiosError = err as AxiosError<{ detail: string }>;
      setFormError(axiosError.response?.data?.detail || 'An error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (size: BucketSize) => {
    if (!window.confirm(`Are you sure you want to delete "${size.size_label}"?`)) {
      return;
    }

    try {
      await bucketSizeAPI.delete(size.id);
      fetchSizes();
    } catch (err) {
      const axiosError = err as AxiosError<{ detail: string }>;
      alert(axiosError.response?.data?.detail || 'Failed to delete bucket size');
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Loading bucket sizes...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Bucket Sizes</h1>
          <p>Manage paint bucket sizes</p>
        </div>
        {isAdmin() && (
          <button className="btn btn-primary" onClick={() => openModal()}>
            <Plus size={18} />
            Add Size
          </button>
        )}
      </div>

      {error && (
        <div className="error-banner">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Size Label</th>
              <th>Size (grams)</th>
              <th>Created At</th>
              {isAdmin() && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {sizes.length === 0 ? (
              <tr>
                <td colSpan={isAdmin() ? 5 : 4} className="no-data">
                  <Ruler size={48} />
                  <p>No bucket sizes found</p>
                </td>
              </tr>
            ) : (
              sizes.map((size) => (
                <tr key={size.id}>
                  <td>{size.id}</td>
                  <td className="brand-name">{size.size_label}</td>
                  <td>{size.size_in_grams.toLocaleString()}g</td>
                  <td>{new Date(size.created_at).toLocaleDateString()}</td>
                  {isAdmin() && (
                    <td className="actions">
                      <button className="btn-icon edit" onClick={() => openModal(size)} title="Edit">
                        <Edit2 size={16} />
                      </button>
                      <button className="btn-icon delete" onClick={() => handleDelete(size)} title="Delete">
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

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingSize ? 'Edit Bucket Size' : 'Add Bucket Size'}</h2>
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
                <label htmlFor="size_label">Size Label *</label>
                <input
                  type="text"
                  id="size_label"
                  value={formData.size_label}
                  onChange={(e) => setFormData({ ...formData, size_label: e.target.value })}
                  placeholder="e.g., 500g, 1kg, 4L"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="size_in_grams">Size in Grams *</label>
                <input
                  type="number"
                  id="size_in_grams"
                  value={formData.size_in_grams || ''}
                  onChange={(e) => setFormData({ ...formData, size_in_grams: parseInt(e.target.value) || 0 })}
                  placeholder="e.g., 500, 1000, 4000"
                  min="1"
                  required
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : editingSize ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BucketSizes;
