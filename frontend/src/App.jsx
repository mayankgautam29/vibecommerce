import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const formatPrice = (p) => `₹${p.toFixed(2)}`;

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState({ name: "", email: "" });
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [prodRes, cartRes] = await Promise.all([
        axios.get(`${API}/api/products`),
        axios.get(`${API}/api/cart`),
      ]);
      setProducts(prodRes.data);
      setCart(cartRes.data);
    } catch (e) {
      console.error(e);
    }
  }

  async function addToCart(p) {
    await axios.post(`${API}/api/cart`, { productId: p._id, qty: 1 });
    setOpen(true);
    loadData();
  }

  async function updateQty(item, change) {
    const qty = item.qty + change;
    await axios.delete(`${API}/api/cart/${item._id}`);
    if (qty > 0)
      await axios.post(`${API}/api/cart`, { productId: item.product._id, qty });
    loadData();
  }

  async function checkout(e) {
    e.preventDefault();
    const payload = {
      name: info.name,
      email: info.email,
      cartItems: cart.items.map((it) => ({
        productId: it.product._id,
        qty: it.qty,
      })),
    };
    const res = await axios.post(`${API}/api/checkout`, payload);
    setReceipt(res.data.receipt);
    setInfo({ name: "", email: "" });
    loadData();
  }

  return (
    <div className="app">
      <header className="hero">
        <h1>🛍️ Nexora Ecom</h1>
        <button className="cart-btn" onClick={() => setOpen(true)}>
          🛒 View Cart ({cart.items.length})
        </button>
      </header>
      <main className="container">
        {products.map((p) => (
          <div key={p._id} className="card">
            <div className="img-wrap">
              <img
                src={p.image}
                alt={p.name}
              />
            </div>
            <h3>{p.name}</h3>
            <p className="desc">{p.description}</p>
            <div className="card-foot">
              <strong>{formatPrice(p.price)}</strong>
              <button className="add-btn" onClick={() => addToCart(p)}>
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </main>

      {open && (
        <aside className="cart">
          <div className="cart-head">
            <h2>Your Cart</h2>
            <button className="close-btn" onClick={() => setOpen(false)}>
              ✕
            </button>
          </div>
          {cart.items.length === 0 ? (
            <p className="empty">Cart is empty</p>
          ) : (
            cart.items.map((it) => (
              <div key={it._id} className="cart-item">
                <span>{it.product.name}</span>
                <span>
                  {formatPrice(it.product.price)} × {it.qty}
                </span>
                <div className="qty-controls">
                  <button onClick={() => updateQty(it, -1)}>-</button>
                  <button onClick={() => updateQty(it, 1)}>+</button>
                </div>
              </div>
            ))
          )}

          <div className="cart-footer">
            <p>
              Total: <strong>{formatPrice(cart.total)}</strong>
            </p>
            <form onSubmit={checkout}>
              <input
                required
                placeholder="Name"
                value={info.name}
                onChange={(e) => setInfo({ ...info, name: e.target.value })}
              />
              <input
                required
                placeholder="Email"
                value={info.email}
                onChange={(e) => setInfo({ ...info, email: e.target.value })}
              />
              <button type="submit" className="checkout-btn">
                💳 Checkout
              </button>
            </form>
            {receipt && (
              <div className="receipt">
                <h4>Receipt</h4>
                <p>ID: {receipt.id}</p>
                <p>Total: {formatPrice(receipt.total)}</p>
                <p>{new Date(receipt.createdAt).toLocaleString()}</p>
              </div>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
