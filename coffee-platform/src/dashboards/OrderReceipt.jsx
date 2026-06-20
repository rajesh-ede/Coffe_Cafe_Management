import React from 'react';
import { formatINR } from '../utils/currency';
import './OrderReceipt.css';

const OrderReceipt = ({ orderDetails, onClose }) => {
  const { 
    orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
    date = new Date().toLocaleString(),
    items = [],
    subtotal = 0,
    discount = 0,
    tax = 0,
    total = 0,
    cafeName = 'Modern Cafe'
  } = orderDetails;

  return (
    <div className="receipt-overlay">
      <div className="receipt-container">
        <div className="receipt-paper">
          <div className="receipt-header">
            <div className="cafe-brand">{cafeName}</div>
            <div className="receipt-status">Payment Successful</div>
            <div className="order-id">Order ID: {orderId}</div>
            <div className="order-date">{date}</div>
          </div>

          <div className="receipt-divider"></div>

          <div className="receipt-items">
            {items.map((item, index) => (
              <div key={index} className="receipt-item-row">
                <div className="item-info">
                  <span className="item-name">{item.name}</span>
                  {item.qty > 1 && <span className="item-qty">x{item.qty}</span>}
                </div>
                <div className="item-price">{formatINR(item.price * (item.qty || 1))}</div>
              </div>
            ))}
          </div>

          <div className="receipt-divider"></div>

          <div className="receipt-summary">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="summary-row discount">
                <span>Discount Applied</span>
                <span>- {formatINR(discount)}</span>
              </div>
            )}
            <div className="summary-row">
              <span>GST & Charges</span>
              <span>{formatINR(tax)}</span>
            </div>
            <div className="receipt-total-row">
              <span>Grand Total</span>
              <span>{formatINR(total)}</span>
            </div>
          </div>

          <div className="receipt-footer">
            <div className="thank-you">Thank you for your order!</div>
            <div className="footer-note">A copy of this receipt has been sent to your email.</div>
            <div className="receipt-qr">
              {/* Dummy QR placeholder */}
              <div className="qr-box"></div>
            </div>
          </div>
        </div>
        
        <button className="receipt-close-btn" onClick={onClose}>
          Done
        </button>
      </div>
    </div>
  );
};

export default OrderReceipt;
