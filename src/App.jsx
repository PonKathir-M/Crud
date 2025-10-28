// src/App.js
import React, { useEffect, useState } from "react";

/*
 Simple CRUD demo
 - Model (default): { id, name, description }
 - Uses local state + localStorage by default (fast for lab/demo)
 - To use a real REST API: set useApi = true and set API_BASE below.
   Change RESOURCE_NAME or the JSON field mapping if API returns different fields.
*/

const useApi = false; // <-- CHANGE to true to enable API calls instead of localStorage
const API_BASE = "https://example.com/api"; // <-- CHANGE to your API base URL when useApi=true
const RESOURCE_PATH = "items"; // <-- CHANGE to resource path, e.g., 'users', 'products', 'posts'

function App() {
  const [items, setItems] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: "", description: "" });
  const STORAGE_KEY = "crud_demo_items_v1";

  // ------------------- Helper: map server <-> UI -------------------
  // If your API uses different property names, change mapFromServer and mapToServer.
  const mapFromServer = (obj) => ({
    id: obj.id ?? obj._id ?? Math.random().toString(36).slice(2, 9),
    name: obj.name ?? obj.title ?? "",
    description: obj.description ?? obj.body ?? "",
  });
  const mapToServer = (obj) => ({
    // customize if server expects different shape
    id: obj.id,
    name: obj.name,
    description: obj.description,
  });

  // ------------------- CRUD operations (local or API) -------------------
  useEffect(() => {
    if (useApi) {
      apiFetchItems();
    } else {
      const raw = localStorage.getItem(STORAGE_KEY);
      setItems(raw ? JSON.parse(raw) : []);
    }
    // eslint-disable-next-line
  }, []);

  const saveLocal = (nextItems) => {
    setItems(nextItems);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
  };

  // API helpers
  const endpoint = (id = "") =>
    `${API_BASE.replace(/\/$/, "")}/${RESOURCE_PATH}${id ? `/${id}`: ""}`;

  async function apiFetchItems() {
    try {
      const res = await fetch(endpoint());
      const data = await res.json();
      setItems(Array.isArray(data) ? data.map(mapFromServer) : []);
    } catch (err) {
      console.error("Fetch items failed:", err);
      setItems([]);
    }
  }

  async function apiCreate(item) {
    const res = await fetch(endpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mapToServer(item)),
    });
    return mapFromServer(await res.json());
  }

  async function apiUpdate(id, item) {
    const res = await fetch(endpoint(id), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mapToServer(item)),
    });
    return mapFromServer(await res.json());
  }

  async function apiDelete(id) {
    await fetch(endpoint(id), { method: "DELETE" });
  }

  // CREATE
  const handleCreate = async (e) => {
    e.preventDefault();
    const newItem = { id: Math.random().toString(36).slice(2, 9), ...form };
    if (useApi) {
      try {
        const saved = await apiCreate(newItem);
        setItems((s) => [...s, saved]);
      } catch (err) {
        console.error(err);
        alert("Create failed (check console).");
      }
    } else {
      saveLocal([...items, newItem]);
    }
    setForm({ name: "", description: "" });
  };

  // READ: done by items state

  // START EDIT
  const startEdit = (it) => {
    setEditingId(it.id);
    setForm({ name: it.name, description: it.description });
  };

  // UPDATE
  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingId) return;
    const updated = { id: editingId, ...form };
    if (useApi) {
      try {
        const saved = await apiUpdate(editingId, updated);
        setItems((s) => s.map((x) => (x.id === editingId ? saved : x)));
      } catch (err) {
        console.error(err);
        alert("Update failed (check console).");
      }
    } else {
      saveLocal(items.map((x) => (x.id === editingId ? updated : x)));
    }
    setEditingId(null);
    setForm({ name: "", description: "" });
  };

  // DELETE
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this item?")) return;
    if (useApi) {
      try {
        await apiDelete(id);
        setItems((s) => s.filter((x) => x.id !== id));
      } catch (err) {
        console.error(err);
        alert("Delete failed (check console).");
      }
    } else {
      saveLocal(items.filter((x) => x.id !== id));
    }
  };

  return (
    <div style={{ fontFamily: "Arial", padding: 20, maxWidth: 800, margin: "auto" }}>
      <h1>Simple CRUD Demo</h1>
      <p>
        Mode: <strong>{useApi ? "API (remote)" : "Local (localStorage/state)"}</strong>
      </p>

      <form onSubmit={editingId ? handleUpdate : handleCreate} style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 8 }}>
          <label>
            Name: <br />
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              style={{ width: "100%", padding: 8 }}
            />
          </label>
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>
            Description: <br />
            <textarea
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              style={{ width: "100%", padding: 8 }}
            />
          </label>
        </div>
        <div>
          <button type="submit" style={{ padding: "8px 16px", marginRight: 8 }}>
            {editingId ? "Update" : "Create"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({ name: "", description: "" });
              }}
              style={{ padding: "8px 16px" }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <hr />

      <h2>Items ({items.length})</h2>
      {items.length === 0 ? (
        <p>No items yet.</p>
      ) : (
        <ul style={{ paddingLeft: 0, listStyle: "none" }}>
          {items.map((it) => (
            <li
              key={it.id}
              style={{
                border: "1px solid #ddd",
                padding: 12,
                marginBottom: 8,
                borderRadius: 6,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <strong>{it.name}</strong>
                  <p style={{ margin: "6px 0" }}>{it.description}</p>
                  <small>ID: {it.id}</small>
                </div>
                <div style={{ marginLeft: 12 }}>
                  <button onClick={() => startEdit(it)} style={{ marginRight: 8 }}>
                    Edit
                  </button>
                  <button onClick={() => handleDelete(it.id)}>Delete</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;