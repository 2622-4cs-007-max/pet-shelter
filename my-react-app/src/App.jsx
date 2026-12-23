
import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api/pets";
const API = "https://pet-shelter-pet-shelter-backend-pra-eta.vercel.app/api/pets";
function App() {
  const [pets, setPets] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    adopted: 0,
  });

  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    species: "Cat",
    age: "",
    arrivalDate: "",
    status: "Available",
    notes: "",
  });

  // GET: Fetch pets with optional species filter
  const fetchPets = async () => {
    try {
      setLoading(true);
      setError("");

      const query =
        filter === "All" ? "" : `?species=${filter}`;

      const response = await fetch(`${API}${query}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch pets");
      }

      setPets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // GET: Fetch statistics
  const fetchStats = async () => {
    try {
      const response = await fetch(`${API}/stats`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch statistics");
      }

      setStats(data);
    } catch (err) {
      console.error("Statistics error:", err.message);
    }
  };

  // Load pets and statistics
  const loadData = async () => {
    await Promise.all([fetchPets(), fetchStats()]);
  };

  useEffect(() => {
    loadData();
  }, [filter]);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Reset form
  const resetForm = () => {
    setEditId(null);

    setFormData({
      name: "",
      species: "Cat",
      age: "",
      arrivalDate: "",
      status: "Available",
      notes: "",
    });
  };

  // POST: Add pet / PATCH: Update pet
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url = editId ? `${API}/${editId}` : API;
      const method = editId ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          age: formData.age === "" ? null : Number(formData.age),
          arrivalDate: formData.arrivalDate || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Operation failed");
      }

      alert(editId ? "Pet updated successfully!" : "Pet added successfully!");

      resetForm();
      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Edit pet
  const handleEdit = (pet) => {
    setEditId(pet.id);

    setFormData({
      name: pet.name || "",
      species: pet.species || "Cat",
      age: pet.age ?? "",
      arrivalDate: pet.arrivalDate || "",
      status: pet.status || "Available",
      notes: pet.notes || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // DELETE: Delete pet
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this pet?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete pet");
      }

      alert("Pet deleted successfully!");

      if (editId === id) {
        resetForm();
      }

      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  // PATCH: Adopt pet
  const handleAdopt = async (id) => {
    const confirmAdopt = window.confirm(
      "Are you sure you want to mark this pet as Adopted?"
    );

    if (!confirmAdopt) return;

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "Adopted",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to adopt pet");
      }

      alert("Pet marked as Adopted!");

      await loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="container mt-4 mb-5">

      <h1 className="text-center mb-4">
        Pet Shelter Management
      </h1>

      {/* STATISTICS */}
      <div className="row mb-4">

        <div className="col-md-4 mb-3">
          <div className="card bg-primary text-white p-3 text-center">
            <h4>Total Pets</h4>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card bg-success text-white p-3 text-center">
            <h4>Available Pets</h4>
            <h2>{stats.available}</h2>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card bg-warning text-dark p-3 text-center">
            <h4>Adopted Pets</h4>
            <h2>{stats.adopted}</h2>
          </div>
        </div>

      </div>

      {/* ADD / EDIT FORM */}
      <div className="card p-4 mb-4">

        <h3 className="mb-3">
          {editId ? "Edit Pet" : "Add New Pet"}
        </h3>

        <form onSubmit={handleSubmit}>

          <div className="mb-3">
            <label className="form-label">Pet Name</label>
            <input
              className="form-control"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Species</label>
            <select
              className="form-select"
              name="species"
              value={formData.species}
              onChange={handleChange}
            >
              <option>Cat</option>
              <option>Dog</option>
              <option>Rabbit</option>
              <option>Bird</option>
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">Age</label>
            <input
              className="form-control"
              type="number"
              name="age"
              min="0"
              max="30"
              value={formData.age}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Arrival Date</label>
            <input
              className="form-control"
              type="date"
              name="arrivalDate"
              value={formData.arrivalDate}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Status</label>
            <select
              className="form-select"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option>Available</option>
              <option>Adopted</option>
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">Notes</label>
            <textarea
              className="form-control"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
            />
          </div>

          <button className="btn btn-primary me-2" type="submit">
            {editId ? "Update Pet" : "Add Pet"}
          </button>

          {editId && (
            <button
              className="btn btn-secondary"
              type="button"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}

        </form>
      </div>

      {/* FILTERS */}
      <div className="d-flex flex-wrap align-items-center gap-2 mb-3">

        <h3 className="me-3">All Pets</h3>

        {["All", "Cat", "Dog", "Rabbit", "Bird"].map((item) => (
          <button
            key={item}
            className={`btn ${
              filter === item
                ? "btn-primary"
                : "btn-outline-primary"
            }`}
            onClick={() => setFilter(item)}
          >
            {item}
          </button>
        ))}

      </div>

      {/* PET LIST */}
      {loading && <p>Loading pets...</p>}

      {error && <p className="text-danger">{error}</p>}

      {!loading && !error && pets.length === 0 && (
        <p>No pets found.</p>
      )}

      <div className="row">

        {!loading && !error && pets.map((pet) => (

          <div className="col-md-4 mb-3" key={pet.id}>

            <div className="card p-3 h-100">

              <h4>{pet.name}</h4>

              <p><strong>Species:</strong> {pet.species}</p>

              <p><strong>Age:</strong> {pet.age ?? "Not specified"}</p>

              <p>
                <strong>Arrival Date:</strong>{" "}
                {pet.arrivalDate || "Not specified"}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                <span
                  className={`badge ${
                    pet.status === "Adopted"
                      ? "bg-warning text-dark"
                      : "bg-success"
                  }`}
                >
                  {pet.status}
                </span>
              </p>

              <p><strong>Notes:</strong> {pet.notes || "None"}</p>

              <div className="mt-auto d-flex flex-wrap gap-2">

                <button
                  className="btn btn-warning"
                  onClick={() => handleEdit(pet)}
                >
                  Edit
                </button>

                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(pet.id)}
                >
                  Delete
                </button>

                {pet.status === "Available" && (
                  <button
                    className="btn btn-success"
                    onClick={() => handleAdopt(pet.id)}
                  >
                    Adopt
                  </button>
                )}

              </div>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}

export default App;



