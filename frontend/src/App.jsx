import { useState, useEffect } from 'react'

export default function App() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [form, setForm] = useState({ name: '', description: '' })
  const [submitting, setSubmitting] = useState(false)

  async function fetchItems() {
    try {
      setError(null)
      const res = await fetch('/api/items')
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setItems(await res.json())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchItems() }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.description.trim()) return
    setSubmitting(true)
    try {
      const res = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const created = await res.json()
      setItems(prev => [...prev, created])
      setForm({ name: '', description: '' })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id) {
    try {
      const res = await fetch(`/api/items/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setItems(prev => prev.filter(i => i.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="container">
      <header>
        <h1>Microservices Platform</h1>
        <p className="subtitle">React + FastAPI on Kubernetes</p>
      </header>

      <section className="card">
        <h2>Add Item</h2>
        <form onSubmit={handleSubmit} className="form">
          <input
            type="text"
            placeholder="Name"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            required
          />
          <input
            type="text"
            placeholder="Description"
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            required
          />
          <button type="submit" disabled={submitting}>
            {submitting ? 'Adding…' : 'Add Item'}
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Items</h2>
        {loading && <p className="status">Loading…</p>}
        {error && <p className="status error">Error: {error}</p>}
        {!loading && !error && items.length === 0 && (
          <p className="status">No items yet. Add one above.</p>
        )}
        <ul className="item-list">
          {items.map(item => (
            <li key={item.id} className="item">
              <div>
                <strong>{item.name}</strong>
                <span>{item.description}</span>
              </div>
              <button
                className="delete-btn"
                onClick={() => handleDelete(item.id)}
                aria-label={`Delete ${item.name}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
