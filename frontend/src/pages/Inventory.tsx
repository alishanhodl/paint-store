import { useState, useEffect, FormEvent } from 'react';
import { inventoryAPI, brandAPI, bucketSizeAPI } from '../services/api';
import { PaintInventory, PaintInventoryCreate, PaintInventoryUpdate, Brand, BucketSize } from '../types';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Trash2, X, AlertCircle, Package, AlertTriangle } from 'lucide-react';
import { AxiosError } from 'axios';

interface FormData {
  brand_id: string;
  bucket_size_id: string;
  price: string;
  quantity: string;
  low_stock_threshold: string;
}

const Inventory = () => {
  const { isAdmin } = useAuth();
  const [inventory, setInventory] = useState<PaintInventory[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [bucketSizes, setBucketSizes] = useState<BucketSize[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showStockModal, setShowStockModal] = useState(false);
  const [editingItem, setEditingItem] = useState<PaintInventory | null>(null);
  const [stockItem, setStockItem] = useState<PaintInventory | null>(null);
  const [stockQuantity, setStockQuantity] = useState(0);
  const [formData, setFormData] = useState<FormData>({
    brand_id: '',
    bucket_size_id: '',
    price: '',
    quantity: '0',
    low_stock_threshold: '10',
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [filters, setFilters] = useState({
    brand_id: '',
    low_stock_only: false,
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [filters]);

  const fetchData = async () => {
    try {
      const [brandsRes, sizesRes] = await Promise.all([brandAPI.getAll(), bucketSizeAPI.getAll()]);
      setBrands(brandsRes.data);
      setBucketSizes(sizesRes.data);
    } catch (err) {
      setError('Failed to load data');
    }
  };

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const params: { brand_id?: number; low_stock_only?: boolean } = {};
      if (filters.brand_id) params.brand_id = parseInt(filters.brand_id);
      if (filters.low_stock_only) params.low_stock_only = true;

      const response = await inventoryAPI.getAll(params);
      setInventory(response.data);
    } catch (err) {
      setError('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  const openModal = (item: PaintInventory | null = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        brand_id: item.brand_id.toString(),
        bucket_size_id: item.bucket_size_id.toString(),
        price: item.price,
        quantity: item.quantity.toString(),
        low_stock_threshold: item.low_stock_threshold.toString(),
      });
    } else {
      setEditingItem(null);
      setFormData({
        brand_id: '',
        bucket_size_id: '',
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

  const openStockModal = (item: PaintInventory) => {
    setStockItem(item);
    setStockQuantity(0);
    setShowStockModal(true);
  };

  const closeStockModal = () => {
    setShowStockModal(false);
    setStockItem(null);
    setStockQuantity(0);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      if (editingItem) {
        const updateData: PaintInventoryUpdate = {
          price: parseFloat(formData.price),
          quantity: parseInt(formData.quantity),
          low_stock_threshold: parseInt(formData.low_stock_threshold),
        };
        await inventoryAPI.update(editingItem.id, updateData);
      } else {
        const createData: PaintInventoryCreate = {
          brand_id: parseInt(formData.brand_id),
          bucket_size_id: parseInt(formData.bucket_size_id),
          price: parseFloat(formData.price),
          quantity: parseInt(formData.quantity),
          low_stock_threshold: parseInt(formData.low_stock_threshold),
        };
        await inventoryAPI.create(createData);
      }
      closeModal();
      fetchInventory();
    } catch (err) {
      const axiosError = err as AxiosError<{ detail: string }>;
      setFormError(axiosError.response?.data?.detail || 'An error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStockUpdate = async () => {
    if (stockQuantity === 0 || !stockItem) return;
    setSubmitting(true);

    try {
      await inventoryAPI.updateStock(stockItem.id, stockQuantity);
      closeStockModal();
      fetchInventory();
    } catch (err) {
      const axiosError = err as AxiosError<{ detail: string }>;
      alert(axiosError.response?.data?.detail || 'Failed to update stock');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item: PaintInventory) => {
    if (!window.confirm(`Are you sure you want to delete "${item.brand_name} - ${item.size_label}"?`)) {
      return;
    }

    try {
      await inventoryAPI.delete(item.id);
      fetchInventory();
    } catch (err) {
      const axiosError = err as AxiosError<{ detail: string }>;
      alert(axiosError.response?.data?.detail || 'Failed to delete item');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Paint Inventory</h1>
          <p>Manage paint stock</p>
        </div>
        {isAdmin() && (
          <button className="btn btn-primary" onClick={() => openModal()}>
            <Plus size={18} />
            Add Item
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <select value={filters.brand_id} onChange={(e) => setFilters({ ...filters, brand_id: e.target.value })}>
          <option value="">All Brands</option>
          {brands.map((brand) => (
            <option key={brand.id} value={brand.id}>
              {brand.name}
            </option>
          ))}
        </select>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={filters.low_stock_only}
            onChange={(e) => setFilters({ ...filters, low_stock_only: e.target.checked })}
          />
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
                <th>Brand</th>
                <th>Size</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Status</th>
                {isAdmin() && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {inventory.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin() ? 6 : 5} className="no-data">
                    <Package size={48} />
                    <p>No inventory items found</p>
                  </td>
                </tr>
              ) : (
                inventory.map((item) => (
                  <tr key={item.id}>
                    <td className="brand-name">{item.brand_name}</td>
                    <td>{item.size_label}</td>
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
                        <button className="btn-small" onClick={() => openStockModal(item)} title="Update Stock">
                          Stock
                        </button>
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

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingItem ? 'Edit Item' : 'Add Item'}</h2>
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

              {!editingItem && (
                <>
                  <div className="form-group">
                    <label htmlFor="brand_id">Brand *</label>
                    <select
                      id="brand_id"
                      value={formData.brand_id}
                      onChange={(e) => setFormData({ ...formData, brand_id: e.target.value })}
                      required
                    >
                      <option value="">Select Brand</option>
                      {brands.map((brand) => (
                        <option key={brand.id} value={brand.id}>
                          {brand.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="bucket_size_id">Bucket Size *</label>
                    <select
                      id="bucket_size_id"
                      value={formData.bucket_size_id}
                      onChange={(e) => setFormData({ ...formData, bucket_size_id: e.target.value })}
                      required
                    >
                      <option value="">Select Size</option>
                      {bucketSizes.map((size) => (
                        <option key={size.id} value={size.id}>
                          {size.size_label}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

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

      {/* Stock Update Modal */}
      {showStockModal && stockItem && (
        <div className="modal-overlay" onClick={closeStockModal}>
          <div className="modal modal-small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Update Stock</h2>
              <button className="btn-icon" onClick={closeStockModal}>
                <X size={20} />
              </button>
            </div>

            <div className="stock-info">
              <p>
                <strong>{stockItem.brand_name}</strong> - {stockItem.size_label}
              </p>
              <p>Current Stock: {stockItem.quantity}</p>
            </div>

            <div className="form-group">
              <label>Quantity to Add/Remove</label>
              <input
                type="number"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(parseInt(e.target.value) || 0)}
                placeholder="Enter positive to add, negative to remove"
              />
              <small>New stock will be: {stockItem.quantity + stockQuantity}</small>
            </div>

            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={closeStockModal}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleStockUpdate}
                disabled={submitting || stockQuantity === 0}
              >
                {submitting ? 'Updating...' : 'Update Stock'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
