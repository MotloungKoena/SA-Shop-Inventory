import { useState, useEffect } from 'react';
import './Dashboard.css';  

interface Product {
  id: number;
  name: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
  currentStock: number; 
  reorderPoint: number;
}

export default function Inventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    costPrice: '',
    sellingPrice: '',
  });
  
  const [adjustingId, setAdjustingId] = useState<number | null>(null);
  const [adjustAmount, setAdjustAmount] = useState("");

  const getToken = () => localStorage.getItem("token");

  const fetchProducts = () => {
    fetch('http://localhost:5142/api/products', {
      headers: { 
        'Authorization': `Bearer ${getToken()}`  
      }
    })
      .then(res => {
        if (res.status === 401) {
          localStorage.removeItem("token");
          window.location.href = "/login";  
        }
        return res.json();
      })
      .then(data => setProducts(data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5142/api/products', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`  
        },
        body: JSON.stringify({
          name: formData.name,
          category: formData.category,
          costPrice: parseFloat(formData.costPrice),
          sellingPrice: parseFloat(formData.sellingPrice)
        })
      });
      
      if (response.ok) {
        fetchProducts();  
        setFormData({ name: '', category: '', costPrice: '', sellingPrice: '' }); 
      }
    } catch (error) {
      alert("Error saving product");
    }
  };

  const handleAdjustStock = async (productId: number) => {
    if (!adjustAmount) return;
    try {
      const response = await fetch(`http://localhost:5142/api/products/${productId}/adjust-stock`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}` 
        },
        body: JSON.stringify({
          quantityDelta: parseInt(adjustAmount),
          reason: "Manual Adjustment / Delivery"
        })
      });
      
      if (response.ok) {
        setAdjustingId(null);
        setAdjustAmount("");
        fetchProducts(); 
      }
    } catch (error) {
      alert("Error adjusting stock");
    }
  };

  return (
    <>
      <header className="topbar">
        <h1>Inventory Management</h1>
        <div className="user-profile">👤 Owner</div>
      </header>

      <div style={{ padding: '2rem' }}>
        
        <div className="widget-card" style={{ marginBottom: '2rem' }}>
          <h3>Add New Product</h3>
          <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <input type="text" placeholder="Product Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required style={{ padding: '0.5rem' }}/>
            <input type="text" placeholder="Category" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} style={{ padding: '0.5rem' }}/>
            <input type="number" placeholder="Cost Price" value={formData.costPrice} onChange={e => setFormData({...formData, costPrice: e.target.value})} required style={{ padding: '0.5rem' }}/>
            <input type="number" placeholder="Selling Price" value={formData.sellingPrice} onChange={e => setFormData({...formData, sellingPrice: e.target.value})} required style={{ padding: '0.5rem' }}/>
            <button type="submit" className="primary-btn" style={{ margin: 0 }}>Save Product</button>
          </form>
        </div>

        <div className="widget-card">
          <h3>Product List</h3>
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ padding: '0.5rem' }}>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr><td colSpan={5} style={{ padding: '1rem', textAlign: 'center' }}>No products added yet.</td></tr>
              ) : (
                products.map(p => (
                  <tr key={p.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                    <td style={{ padding: '0.5rem', fontWeight: 'bold' }}>{p.name}</td>
                    <td>{p.category}</td>
                    <td>R {p.sellingPrice}</td>
                    <td style={{ color: p.currentStock <= p.reorderPoint ? 'red' : 'inherit', fontWeight: p.currentStock <= p.reorderPoint ? 'bold' : 'normal' }}>
                      {p.currentStock} {p.currentStock <= p.reorderPoint && " (Low)"}
                    </td>
                    <td>
                      {adjustingId === p.id ? (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <input type="number" placeholder="+/- Qty" value={adjustAmount} onChange={e => setAdjustAmount(e.target.value)} style={{ width: '80px', padding: '0.2rem' }}/>
                          <button onClick={() => handleAdjustStock(p.id)} style={{ cursor: 'pointer', background: '#10b981', color: 'white', border: 'none', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>Save</button>
                          <button onClick={() => setAdjustingId(null)} style={{ cursor: 'pointer', background: '#ef4444', color: 'white', border: 'none', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>X</button>
                        </div>
                      ) : (
                        <button onClick={() => setAdjustingId(p.id)} style={{ cursor: 'pointer', background: '#3b82f6', color: 'white', border: 'none', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>Adjust Stock</button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}