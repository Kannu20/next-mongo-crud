"use client";

import React, { useEffect, useState } from "react";

type Person = {
  _id: string;
  name: string;
};

export default function HomePage() {
  const [name, setName] = useState<string>("");
  const [people, setPeople] = useState<Person[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

const loadPeople = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/person");
      if (!res.ok) {
        const text = await res.text();
        console.error("GET /api/person error:", text);
        throw new Error("Failed to load people");
      }
      const data: Person[] = await res.json();
      setPeople(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPeople();
  }, []);

  const refreshPeople = async () => {
    try {
      const res = await fetch("/api/person");
      if (!res.ok) return;
      const data: Person[] = await res.json();
      setPeople(data);
    } catch (err) {
      console.error("Failed to refresh people", err);
    }
  };


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError(null);

    try {
      if (editingId) {
        // UPDATE
        const res = await fetch("/api/person", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id: editingId, name }),
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.message || "Failed to update");
        }

        setEditingId(null);
      } else {
        // CREATE
        const res = await fetch("/api/person", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name }),
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.message || "Failed to create");
        }
      }

      setName("");
      await refreshPeople();
    } catch (err: any) {
      console.error("Submit error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (person: Person) => {
    setEditingId(person._id);
    setName(person.name);
    setError(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this person?")) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/person", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to delete");
      }

      await refreshPeople();
    } catch (err: any) {
      console.error("Delete error:", err);
      setError(err.message || "Failed to delete.");
    } finally {
      setSubmitting(false);
    }
  };

  const isEditing = Boolean(editingId);


  return (
    <div
      style={{
        minHeight: "100vh",
        margin: 0,
        padding: "40px 16px",
        display: "flex",
        justifyContent: "center",
        background:
          "radial-gradient(circle at top left, #1e293b 0, #020617 45%, #000000 100%)",
        color: "#e5e7eb",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "720px",
          background:
            "linear-gradient(135deg, rgba(15,23,42,0.98), rgba(30,64,175,0.9))",
          borderRadius: 18,
          padding: 24,
          boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
          border: "1px solid rgba(148,163,184,0.35)",
        }}
      >
        
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 20,
          }}
        >
          <div>
            <h1
              style={{
                fontSize: 26,
                fontWeight: 700,
                letterSpacing: 0.3,
                margin: 0,
              }}
            >
              Person Manager
            </h1>
            <p
              style={{
                marginTop: 4,
                fontSize: 13,
                color: "#cbd5f5",
              }}
            >
              Add, edit & delete people. Data is stored in MongoDB Atlas.
            </p>
          </div>

          <div
            style={{
              padding: "4px 10px",
              borderRadius: 999,
              fontSize: 11,
              backgroundColor: "rgba(15,23,42,0.85)",
              border: "1px solid rgba(148,163,184,0.5)",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "999px",
                backgroundColor: "#22c55e",
              }}
            />
            <span>Next.js + MongoDB CRUD</span>
          </div>
        </header>

        
        <section
          style={{
            backgroundColor: "rgba(15,23,42,0.9)",
            borderRadius: 14,
            padding: 16,
            marginBottom: 18,
            border: "1px solid rgba(148,163,184,0.5)",
          }}
        >
          <form
            onSubmit={handleSubmit}
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              alignItems: "center",
            }}
          >
            <div style={{ flex: 1, minWidth: 180 }}>
              <label
                htmlFor="name"
                style={{ fontSize: 12, color: "#9ca3af", display: "block", marginBottom: 4 }}
              >
                {isEditing ? "Edit name" : "New person"}
              </label>
              <input
                id="name"
                type="text"
                placeholder="Enter person name..."
                value={name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setName(e.target.value)
                }
                style={{
                  width: "100%",
                  padding: "8px 10px",
                  borderRadius: 10,
                  border: "1px solid rgba(148,163,184,0.6)",
                  backgroundColor: "#020617",
                  color: "#e5e7eb",
                  fontSize: 14,
                  outline: "none",
                }}
              />
            </div>

            <div
              style={{
                display: "flex",
                gap: 8,
                alignItems: "flex-end",
              }}
            >
              <button
                type="submit"
                disabled={submitting}
                style={{
                  padding: "8px 16px",
                  borderRadius: 999,
                  border: "none",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: submitting ? "not-allowed" : "pointer",
                  background:
                    "linear-gradient(135deg, #4f46e5, #22c55e)",
                  color: "#f9fafb",
                  boxShadow: "0 12px 30px rgba(79,70,229,0.4)",
                  opacity: submitting ? 0.7 : 1,
                  transition: "transform 0.1s ease, box-shadow 0.1s ease",
                }}
              >
                {submitting
                  ? isEditing
                    ? "Updating..."
                    : "Adding..."
                  : isEditing
                  ? "Update"
                  : "Add"}
              </button>

              {isEditing && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setName("");
                    setError(null);
                  }}
                  style={{
                    padding: "8px 14px",
                    borderRadius: 999,
                    border: "1px solid rgba(148,163,184,0.8)",
                    backgroundColor: "transparent",
                    color: "#e5e7eb",
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {error && (
            <div
              style={{
                marginTop: 10,
                padding: "6px 10px",
                borderRadius: 8,
                backgroundColor: "rgba(220,38,38,0.12)",
                border: "1px solid rgba(248,113,113,0.6)",
                color: "#fecaca",
                fontSize: 12,
              }}
            >
              {error}
            </div>
          )}
        </section>

        {/* List */}
        <section>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 10,
              alignItems: "center",
            }}
          >
            <h2
              style={{
                fontSize: 16,
                fontWeight: 600,
                margin: 0,
              }}
            >
              People
            </h2>
            <span style={{ fontSize: 12, color: "#9ca3af" }}>
              {people.length} record{people.length === 1 ? "" : "s"}
            </span>
          </div>

          {loading ? (
            <p style={{ fontSize: 13, color: "#9ca3af" }}>Loading...</p>
          ) : people.length === 0 ? (
            <p style={{ fontSize: 13, color: "#9ca3af" }}>
              No people yet. Add your first person above.
            </p>
          ) : (
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: 8,
                maxHeight: 320,
                overflowY: "auto",
              }}
            >
              {people.map((person) => (
                <li
                  key={person._id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "8px 10px",
                    borderRadius: 10,
                    background:
                      "linear-gradient(135deg, rgba(15,23,42,0.95), rgba(30,64,175,0.8))",
                    border: "1px solid rgba(148,163,184,0.6)",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 500,
                        letterSpacing: 0.2,
                      }}
                    >
                      {person.name}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "#9ca3af",
                        marginTop: 2,
                      }}
                    >
                      id: {person._id.slice(0, 8)}…
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      onClick={() => handleEdit(person)}
                      style={{
                        padding: "5px 10px",
                        borderRadius: 999,
                        border: "1px solid rgba(129,140,248,0.9)",
                        backgroundColor: "rgba(15,23,42,0.9)",
                        color: "#e5e7eb",
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(person._id)}
                      style={{
                        padding: "5px 10px",
                        borderRadius: 999,
                        border: "1px solid rgba(248,113,113,0.9)",
                        backgroundColor: "rgba(127,29,29,0.9)",
                        color: "#fee2e2",
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                      disabled={submitting}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
