import { useState, useEffect } from 'react';
import { billingAPI, inventoryAPI, accessoryAPI } from '../services/api';
import { Bill, BillSummary, BillCreate, BillItemCreate, PaintInventory, Accessory, ItemType } from '../types';
import { Plus, Trash2, X, AlertCircle, Receipt, ShoppingCart, Package, Search } from 'lucide-react';
import { AxiosError } from 'axios';

interface CartItem {
  item_type: ItemType;
  reference_id: number;
  name: string;
  price: number;
  quantity: number;
  max_qty: number;
}

const Billing = () => {
  const [bills, setBills] = useState<BillSummary[]>([]);
  const [inventory, setInventory] = useState<PaintInventory[]>([]);
  const [accessories, setAccessories] = useState<Accessory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Bill creation state
  const [billItems, setBillItems] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [discount, setDiscount] = useState('0');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [billsRes, invRes, accRes] = await Promise.all([
        billingAPI.getAll(),
        inventoryAPI.getAll(),
        accessoryAPI.getAll(),
      ]);
      setBills(billsRes.data);
      setInventory(invRes.data);
      setAccessories(accRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setBillItems([]);
    setCustomerName('');
    setCustomerPhone('');
    setDiscount('0');
    setNotes('');
    setError('');
    setShowCreateModal(true);
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
  };

  const viewBill = async (billId: number) => {
    try {
      const response = await billingAPI.getById(billId);
      setSelectedBill(response.data);
      setShowViewModal(true);
    } catch (err) {
      alert('Failed to load bill details');
    }
  };

  const addPaintItem = (item: PaintInventory) => {
    const existing = billItems.find((bi) => bi.item_type === 'PAINT' && bi.reference_id === item.id);
    if (existing) {
      setBillItems(billItems.map((bi) => (bi === existing ? { ...bi, quantity: bi.quantity + 1 } : bi)));
    } else {
      setBillItems([
        ...billItems,
        {
          item_type: 'PAINT' as ItemType,
          reference_id: item.id,
          name: `${item.brand_name} - ${item.size_label}`,
          price: parseFloat(item.price),
          quantity: 1,
          max_qty: item.quantity,
        },
      ]);
    }
  };

  const addAccessoryItem = (item: Accessory) => {
    const existing = billItems.find((bi) => bi.item_type === 'ACCESSORY' && bi.reference_id === item.id);
    if (existing) {
      setBillItems(billItems.map((bi) => (bi === existing ? { ...bi, quantity: bi.quantity + 1 } : bi)));
    } else {
      setBillItems([
        ...billItems,
        {
          item_type: 'ACCESSORY' as ItemType,
          reference_id: item.id,
          name: item.name,
          price: parseFloat(item.price),
          quantity: 1,
          max_qty: item.quantity,
        },
      ]);
    }
  };

  const updateItemQuantity = (index: number, quantity: string) => {
    const newQty = parseInt(quantity) || 0;
    if (newQty <= 0) {
      removeItem(index);
    } else {
      setBillItems(
        billItems.map((item, i) => (i === index ? { ...item, quantity: Math.min(newQty, item.max_qty) } : item))
      );
    }
  };

  const removeItem = (index: number) => {
    setBillItems(billItems.filter((_, i) => i !== index));
  };

  const calculateTotal = (): number => {
    return billItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const calculateFinal = (): number => {
    return Math.max(0, calculateTotal() - (parseFloat(discount) || 0));
  };

  const handleCreateBill = async () => {
    if (billItems.length === 0) {
      setError('Please add at least one item');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const items: BillItemCreate[] = billItems.map((item) => ({
        item_type: item.item_type,
        reference_id: item.reference_id,
        quantity: item.quantity,
      }));

      const data: BillCreate = {
        customer_name: customerName || null,
        customer_phone: customerPhone || null,
        discount: parseFloat(discount) || 0,
        notes: notes || null,
        items,
      };

      await billingAPI.create(data);
      closeCreateModal();
      fetchData();
    } catch (err) {
      const axiosError = err as AxiosError<{ detail: string }>;
      setError(axiosError.response?.data?.detail || 'Failed to create bill');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Loading billing...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Billing</h1>
          <p>Create and manage bills</p>
        </div>
        <button className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={18} />
          Create Bill
        </button>
      </div>

      {/* Bills Table */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Bill Number</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bills.length === 0 ? (
              <tr>
                <td colSpan={6} className="no-data">
                  <Receipt size={48} />
                  <p>No bills found</p>
                </td>
              </tr>
            ) : (
              bills.map((bill) => (
                <tr key={bill.id}>
                  <td className="bill-number">{bill.bill_number}</td>
                  <td>{bill.customer_name || 'Walk-in'}</td>
                  <td>{bill.items_count} items</td>
                  <td className="amount">₹{parseFloat(bill.final_amount).toLocaleString()}</td>
                  <td>{new Date(bill.created_at).toLocaleDateString()}</td>
                  <td>
                    <button className="btn-small" onClick={() => viewBill(bill.id)}>
                      <Search size={14} />
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create Bill Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={closeCreateModal}>
          <div className="modal modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Bill</h2>
              <button className="btn-icon" onClick={closeCreateModal}>
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="form-error">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            <div className="billing-layout">
              {/* Left: Item Selection */}
              <div className="item-selection">
                <h4>
                  <Package size={18} />
                  Paint Items
                </h4>
                <div className="item-grid">
                  {inventory.map((item) => (
                    <button
                      key={`paint-${item.id}`}
                      className="item-btn"
                      onClick={() => addPaintItem(item)}
                      disabled={item.quantity === 0}
                    >
                      <span className="item-name">
                        {item.brand_name} - {item.size_label}
                      </span>
                      <span className="item-price">₹{item.price}</span>
                      <span className="item-stock">Stock: {item.quantity}</span>
                    </button>
                  ))}
                </div>

                <h4>
                  <ShoppingCart size={18} />
                  Accessories
                </h4>
                <div className="item-grid">
                  {accessories.map((item) => (
                    <button
                      key={`acc-${item.id}`}
                      className="item-btn"
                      onClick={() => addAccessoryItem(item)}
                      disabled={item.quantity === 0}
                    >
                      <span className="item-name">{item.name}</span>
                      <span className="item-price">₹{item.price}</span>
                      <span className="item-stock">Stock: {item.quantity}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right: Cart */}
              <div className="bill-cart">
                <h4>Bill Items</h4>

                {billItems.length === 0 ? (
                  <div className="empty-cart">
                    <ShoppingCart size={32} />
                    <p>No items added</p>
                  </div>
                ) : (
                  <div className="cart-items">
                    {billItems.map((item, index) => (
                      <div key={index} className="cart-item">
                        <div className="cart-item-info">
                          <span className="cart-item-name">{item.name}</span>
                          <span className="cart-item-price">
                            ₹{item.price} x {item.quantity} = ₹{(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                        <div className="cart-item-actions">
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => updateItemQuantity(index, e.target.value)}
                            min="1"
                            max={item.max_qty}
                          />
                          <button className="btn-icon delete" onClick={() => removeItem(index)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Customer Info */}
                <div className="customer-info">
                  <input
                    type="text"
                    placeholder="Customer Name (optional)"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Phone (optional)"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>

                {/* Totals */}
                <div className="bill-totals">
                  <div className="total-row">
                    <span>Subtotal:</span>
                    <span>₹{calculateTotal().toFixed(2)}</span>
                  </div>
                  <div className="total-row discount">
                    <span>Discount:</span>
                    <input
                      type="number"
                      value={discount}
                      onChange={(e) => setDiscount(e.target.value)}
                      min="0"
                      max={calculateTotal()}
                    />
                  </div>
                  <div className="total-row final">
                    <span>Total:</span>
                    <span>₹{calculateFinal().toFixed(2)}</span>
                  </div>
                </div>

                <textarea
                  placeholder="Notes (optional)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                />

                <button
                  className="btn btn-primary btn-full"
                  onClick={handleCreateBill}
                  disabled={submitting || billItems.length === 0}
                >
                  {submitting ? 'Creating...' : 'Create Bill'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Bill Modal */}
      {showViewModal && selectedBill && (
        <div className="modal-overlay" onClick={() => setShowViewModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Bill #{selectedBill.bill_number}</h2>
              <button className="btn-icon" onClick={() => setShowViewModal(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="bill-details">
              <div className="bill-meta">
                <p>
                  <strong>Customer:</strong> {selectedBill.customer_name || 'Walk-in'}
                </p>
                {selectedBill.customer_phone && (
                  <p>
                    <strong>Phone:</strong> {selectedBill.customer_phone}
                  </p>
                )}
                <p>
                  <strong>Date:</strong> {new Date(selectedBill.created_at).toLocaleString()}
                </p>
              </div>

              <table className="bill-items-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedBill.items.map((item, index) => (
                    <tr key={index}>
                      <td>{item.item_name}</td>
                      <td>{item.quantity}</td>
                      <td>₹{parseFloat(item.unit_price).toFixed(2)}</td>
                      <td>₹{parseFloat(item.total_price).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="bill-summary">
                <div className="summary-row">
                  <span>Subtotal:</span>
                  <span>₹{parseFloat(selectedBill.total_amount).toFixed(2)}</span>
                </div>
                <div className="summary-row">
                  <span>Discount:</span>
                  <span>-₹{parseFloat(selectedBill.discount).toFixed(2)}</span>
                </div>
                <div className="summary-row final">
                  <span>Total:</span>
                  <span>₹{parseFloat(selectedBill.final_amount).toFixed(2)}</span>
                </div>
              </div>

              {selectedBill.notes && (
                <div className="bill-notes">
                  <strong>Notes:</strong> {selectedBill.notes}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Billing;
