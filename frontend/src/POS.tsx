import { useState, useEffect } from 'react';
import './Dashboard.css';

interface Product {
  id: number;
  name: string;
  sellingPrice: number;
  currentStock: number;
}

interface CartItem extends Product {
  quantity: number;
}

export default function POS() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState("Cash");

  const getToken = () => localStorage.getItem("token");

  useEffect(() => {
    fetch('http://localhost:5142/api/products', {
      headers: { 'Authorization': `Bearer ${getToken()}` } 
    })
      .then(res => {
        if (res.status === 401) window.location.href = "/login";
        return res.json();
      })
      .then(data => setProducts(data));
  }, []);

  const addToCart = (product: Product) => {
    if (product.currentStock <= 0) return alert("Out of stock!");
    
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const total = cart.reduce((sum, item) => sum + (item.sellingPrice * item.quantity), 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    
    try {
      const response = await fetch('http://localhost:5142/api/sales/checkout', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`  
        },
        body: JSON.stringify({
          paymentMethod,
          items: cart.map(item => ({
            productId: item.id,
            productName: item.name,
            quantity: item.quantity,
            unitPrice: item.sellingPrice
          }))
        })
      });

      if (response.ok) {
        alert("Sale Completed!");
        setCart([]);
        // Refresh products to show new stock levels
        fetch('http://localhost:5142/api/products', {
          headers: { 'Authorization': `Bearer ${getToken()}` }
        })
        .then(res => res.json())
        .then(data => setProducts(data));
      }
    } catch (error) {
      alert("Checkout failed");
    }
  };

  return (
    <div style={{ display: 'flex', flex: 1, backgroundColor: '#f8fafc', overflow: 'hidden' }}>
      {/* LEFT: PRODUCT GRID */}
      <div style={{ flex: 2, padding: '2rem', overflowY: 'auto' }}>
        <h2>Point of Sale</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
          {products.map(p => (
            <div 
              key={p.id} 
              onClick={() => addToCart(p)}
              className="widget-card" 
              style={{ cursor: p.currentStock > 0 ? 'pointer' : 'not-allowed', opacity: p.currentStock > 0 ? 1 : 0.5, textAlign: 'center', padding: '1rem' }}
            >
              <h4 style={{ margin: '0 0 0.5rem 0', color: '#0f172a' }}>{p.name}</h4>
              <p style={{ fontWeight: 'bold', color: '#3b82f6', margin: '0 0 0.5rem 0' }}>R {p.sellingPrice}</p>
              <small style={{ color: p.currentStock <= 5 ? '#ef4444' : '#64748b', fontWeight: 'bold' }}>Stock: {p.currentStock}</small>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT: CART */}
      <div style={{ flex: 1, backgroundColor: 'white', borderLeft: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid #e2e8f0' }}>
          <h2>Current Order</h2>
        </div>
        
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
          {cart.length === 0 ? <p style={{ color: '#94a3b8' }}>Tap a product to add it.</p> : null}
          {cart.map(item => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
              <div>
                <strong style={{ color: '#0f172a' }}>{item.name}</strong>
                <div style={{ fontSize: '0.875rem', color: '#64748b' }}>x{item.quantity} (R {item.sellingPrice})</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ fontWeight: '500' }}>R {item.sellingPrice * item.quantity}</span>
                <button onClick={() => removeFromCart(item.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '1.1rem' }}>✕</button>
              </div>
            </div>
          ))}
        </div>

        <div style={{ padding: '1.5rem', borderTop: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '1.25rem', fontWeight: 'bold', color: '#0f172a' }}>
            <span>Total:</span>
            <span>R {total.toFixed(2)}</span>
          </div>
          
          <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} style={{ width: '100%', padding: '0.75rem', marginBottom: '1rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: 'white' }}>
            <option value="Cash">Cash</option>
            <option value="Card">Card</option>
            <option value="Split">Split Payment</option>
          </select>

          <button onClick={handleCheckout} className="primary-btn" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', backgroundColor: '#10b981' }}>
            Checkout (R {total.toFixed(2)})
          </button>
        </div>
      </div>
    </div>
  );
}