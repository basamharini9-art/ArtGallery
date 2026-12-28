import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000/api/artworks";

const initialForm = {
  artworkName: "",
  theme: "",
  description: "",
  materialsUsed: "",
  artType: "",
  dateCreated: "",
  timeTaken: "",
  mood: "",
  inspiration: "",
  difficulty: "",
  personalNotes: "",
  isFavorite: false,
};

function App() {
  const [artworks, setArtworks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [showFavorites, setShowFavorites] = useState(false);
  const [message, setMessage] = useState("");

  // FETCH ARTWORKS
  const fetchArtworks = async () => {
    try {
      const response = await fetch(API);

      if (!response.ok) {
        throw new Error("Unable to load artworks");
      }

      const data = await response.json();
      setArtworks(data);
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to the gallery server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArtworks();
  }, []);

  // HANDLE INPUT CHANGES
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // RESET FORM
  const resetForm = () => {
    setForm(initialForm);
    setImage(null);
    setEditingId(null);

    const fileInput = document.getElementById("artwork-image");

    if (fileInput) {
      fileInput.value = "";
    }
  };

  // UPLOAD OR UPDATE ARTWORK
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!editingId && !image) {
      alert("Please select an artwork image.");
      return;
    }

    setUploading(true);
    setMessage("");

    try {
      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        if (key !== "materialsUsed" && key !== "isFavorite") {
          formData.append(key, value);
        }
      });

      // Save materials as an array
      form.materialsUsed
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .forEach((item) => {
          formData.append("materialsUsed", item);
        });

      formData.append("isFavorite", String(form.isFavorite));

      if (image) {
        formData.append("image", image);
      }

      const url = editingId ? `${API}/${editingId}` : API;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Unable to save artwork");
      }

      await response.json();

      alert(
        editingId
          ? "Artwork updated successfully!"
          : "Artwork uploaded successfully!"
      );

      resetForm();
      await fetchArtworks();

    } catch (error) {
      console.error("Save error:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // DELETE ARTWORK
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this artwork?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Delete failed");
      }

      setArtworks((previous) =>
        previous.filter((art) => art._id !== id)
      );

      alert("Artwork deleted successfully!");

    } catch (error) {
      console.error(error);
      alert("Unable to delete artwork.");
    }
  };

  // EDIT ARTWORK
  const handleEdit = (art) => {
    setEditingId(art._id);

    setForm({
      artworkName: art.artworkName || "",
      theme: art.theme || "",
      description: art.description || "",
      materialsUsed: Array.isArray(art.materialsUsed)
        ? art.materialsUsed.join(", ")
        : art.materialsUsed || "",
      artType: art.artType || "",
      dateCreated: art.dateCreated
        ? String(art.dateCreated).slice(0, 10)
        : "",
      timeTaken: art.timeTaken || "",
      mood: art.mood || "",
      inspiration: art.inspiration || "",
      difficulty: art.difficulty || "",
      personalNotes: art.personalNotes || "",
      isFavorite: Boolean(art.isFavorite),
    });

    setImage(null);

    document.getElementById("upload")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  // FAVORITE ARTWORK
  const handleFavorite = async (art) => {
    try {
      const response = await fetch(`${API}/${art._id}/favorite`, {
        method: "PATCH",
      });

      if (!response.ok) {
        throw new Error("Favorite update failed");
      }

      const result = await response.json();

      setArtworks((previous) =>
        previous.map((item) =>
          item._id === art._id
            ? {
                ...item,
                isFavorite:
                  typeof result.isFavorite === "boolean"
                    ? result.isFavorite
                    : !item.isFavorite,
              }
            : item
        )
      );

    } catch (error) {
      console.error(error);
      alert("Unable to update favorite.");
    }
  };

  // SEARCH AND FILTER
  const filteredArtworks = artworks.filter((art) => {
    const matchesSearch = art.artworkName
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFavorite = showFavorites
      ? art.isFavorite
      : true;

    return matchesSearch && matchesFavorite;
  });

  return (
    <div className="gallery">

      {/* NAVIGATION */}
      <header className="navbar">
        <div className="logo">
         <img
           src="/Art-DP-Image.jpg"
           alt="My Art Gallery Logo"
           className="logo-image"
         />
         <span>My Art Gallery</span>
        </div>

        

        <nav>
          <a href="#home">Home</a>
          <a href="#upload">Add Artwork</a>
          <a href="#collection">My Collection</a>
          <a href="#about">About</a>
        </nav>

        <a href="#upload" className="nav-button">
          + Add New
        </a>
      </header>

      <main>

        {/* HERO SECTION */}
        <section className="hero" id="home">

          <div className="hero-content">

            <span className="eyebrow">
              A LITTLE WORLD OF CREATIVITY
            </span>

            <h1 className="main-heading">
              Every artwork
              <br />
              tells a story.
            </h1>

            <p>
              A personal space to collect my creations,
              preserve little memories and celebrate art.
            </p>

            <a href="#collection" className="hero-button">
              Explore My Art →
            </a>

            <div className="hero-note">
              Made with creativity, memories & love ♡
            </div>

          </div>

          <div className="hero-decoration">
            <div className="decor-circle"></div>

            <div className="decor-card">
              <span>💕</span>
              <p>Art is where<br />my heart lives.</p>
            </div>
          </div>

        </section>

        {/* STATISTICS */}
        <section className="statistics">

          <div className="stat-card">
            <strong>{artworks.length}</strong>
            <span>Total Artworks</span>
          </div>

          <div className="stat-card">
            <strong>
              {artworks.filter((art) => art.isFavorite).length}
            </strong>
            <span>Favourite Artworks</span>
          </div>

          <div className="stat-card">
            <strong>
              {new Set(artworks.map((art) => art.artType).filter(Boolean)).size}
            </strong>
            <span>Art Categories</span>
          </div>

        </section>

        {/* UPLOAD AND EDIT SECTION */}
        <section className="upload-section" id="upload">

          <span className="eyebrow">YOUR CREATIVE JOURNEY</span>

          <h2 className="main-heading">
            {editingId ? "Edit Your Artwork" : "Add New Artwork"}
          </h2>

          <p>
            Every creation deserves a special place.
          </p>

          <form onSubmit={handleSubmit}>

            <div className="form-grid">

              <div className="form-group">
                <label>Artwork Name *</label>
                <input
                  type="text"
                  name="artworkName"
                  value={form.artworkName}
                  onChange={handleChange}
                  placeholder="Enter artwork name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Upload Image {!editingId && "*"}</label>
                <input
                  id="artwork-image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImage(e.target.files[0] || null)}
                  required={!editingId}
                />
                {editingId && (
                  <small>Leave empty to keep the existing image.</small>
                )}
              </div>

              <div className="form-group">
                <label>Theme</label>
                <input
                  name="theme"
                  value={form.theme}
                  onChange={handleChange}
                  placeholder="Nature, Love, Abstract..."
                />
              </div>

              <div className="form-group">
                <label>Art Type</label>
                <select
                  name="artType"
                  value={form.artType}
                  onChange={handleChange}
                >
                  <option value="">Select Art Type</option>
                  <option>Drawing</option>
                  <option>Painting</option>
                  <option>Sketch</option>
                  <option>Digital Art</option>
                  <option>Craft</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Date Created</label>
                <input
                  type="date"
                  name="dateCreated"
                  value={form.dateCreated}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Time Taken</label>
                <input
                  name="timeTaken"
                  value={form.timeTaken}
                  onChange={handleChange}
                  placeholder="Example: 3 hours"
                />
              </div>

              <div className="form-group">
                <label>Mood</label>
                <input
                  name="mood"
                  value={form.mood}
                  onChange={handleChange}
                  placeholder="Happy, Peaceful..."
                />
              </div>

              <div className="form-group">
                <label>Difficulty</label>
                <select
                  name="difficulty"
                  value={form.difficulty}
                  onChange={handleChange}
                >
                  <option value="">Select Difficulty</option>
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </div>

              <div className="form-group full-width">
                <label>Materials Used</label>
                <input
                  name="materialsUsed"
                  value={form.materialsUsed}
                  onChange={handleChange}
                  placeholder="Pencil, Watercolor, Canvas..."
                />
                <small>Separate materials using commas.</small>
              </div>

              <div className="form-group full-width">
                <label>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe your artwork..."
                />
              </div>

              <div className="form-group full-width">
                <label>Inspiration</label>
                <textarea
                  name="inspiration"
                  value={form.inspiration}
                  onChange={handleChange}
                  placeholder="What inspired this artwork?"
                />
              </div>

              <div className="form-group full-width">
                <label>Personal Notes</label>
                <textarea
                  name="personalNotes"
                  value={form.personalNotes}
                  onChange={handleChange}
                  placeholder="Write your memories..."
                />
              </div>

            </div>

            <label className="favorite-label">
              <input
                type="checkbox"
                name="isFavorite"
                checked={form.isFavorite}
                onChange={handleChange}
              />
              Add to Favorites ❤️
            </label>

            <div className="form-buttons">

              <button
                type="submit"
                className="primary-button"
                disabled={uploading}
              >
                {uploading
                  ? "Please wait..."
                  : editingId
                    ? "Save Changes"
                    : "+ Upload Artwork"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-button"
                  onClick={resetForm}
                >
                  Cancel Edit
                </button>
              )}

            </div>

          </form>

        </section>

        {/* COLLECTION */}
        <section className="collection" id="collection">

          <div className="section-heading">

            <div>
              <span className="eyebrow">MY CREATIVE JOURNEY</span>

              <h2 className="main-heading">
                Little pieces of art
              </h2>

              <p>Every piece has a memory behind it.</p>
            </div>

            <div className="art-count">
              <strong>{artworks.length}</strong>
              <span>ARTWORKS</span>
            </div>

          </div>

          {/* SEARCH AND FILTER */}
          <div className="gallery-toolbar">

            <input
              type="text"
              placeholder="Search your artworks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button
              className={showFavorites ? "filter-active" : "filter-button"}
              onClick={() => setShowFavorites(!showFavorites)}
            >
              ❤️ {showFavorites ? "Show All" : "Favorites"}
            </button>

          </div>

          {/* ARTWORK CARDS */}
          {loading ? (

            <div className="empty-state">
              Loading your beautiful artworks...
            </div>

          ) : filteredArtworks.length === 0 ? (

            <div className="empty-state">
              <span>♡</span>

              <h3>
                {showFavorites
                  ? "No favourite artworks yet!"
                  : artworks.length === 0
                    ? "Your gallery is waiting!"
                    : "No artworks found"}
              </h3>

              <p>
                Add your first artwork to begin your creative journey.
              </p>

            </div>

          ) : (

            <div className="art-grid">

              {filteredArtworks.map((art) => (

                <article className="art-card" key={art._id}>

                  <div className="art-image">

                    <img
                      src={`http://localhost:5000${art.image}`}
                      alt={art.artworkName}
                    />

                    <span className="art-theme">
                      {art.theme || "My Art"}
                    </span>

                  </div>

                  <div className="art-info">

                    <div className="card-title-row">
                      <h3>{art.artworkName}</h3>

                      <button
                        className="heart-button"
                        onClick={() => handleFavorite(art)}
                        title="Toggle favorite"
                      >
                        {art.isFavorite ? "❤️" : "🤍"}
                      </button>
                    </div>

                    <p>{art.description || "A beautiful creation."}</p>

                    <div className="art-meta">
                      <span>✿ {art.artType || "Artwork"}</span>
                      <span>♡ {art.mood || "Creative"}</span>
                    </div>

                    <div className="card-buttons">

                      <button
                        className="details-button"
                        onClick={() =>
                          setExpandedId(
                            expandedId === art._id ? null : art._id
                          )
                        }
                      >
                        {expandedId === art._id
                          ? "Hide Details"
                          : "View Details"}
                      </button>

                      <button
                        className="edit-button"
                        onClick={() => handleEdit(art)}
                      >
                        ✏️ Edit
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => handleDelete(art._id)}
                      >
                        🗑 Delete
                      </button>

                    </div>

                    {/* COMPLETE DETAILS */}
                    {expandedId === art._id && (

                      <div className="art-details">

                        <p><strong>Theme:</strong> {art.theme || "Not added"}</p>

                        <p>
                          <strong>Materials:</strong>{" "}
                          {Array.isArray(art.materialsUsed)
                            ? art.materialsUsed.join(", ")
                            : art.materialsUsed || "Not added"}
                        </p>

                        <p><strong>Date:</strong> {art.dateCreated ? String(art.dateCreated).slice(0, 10) : "Not added"}</p>

                        <p><strong>Time Taken:</strong> {art.timeTaken || "Not added"}</p>

                        <p><strong>Inspiration:</strong> {art.inspiration || "Not added"}</p>

                        <p><strong>Difficulty:</strong> {art.difficulty || "Not added"}</p>

                        <p><strong>Personal Notes:</strong> {art.personalNotes || "Not added"}</p>

                      </div>

                    )}

                  </div>

                </article>

              ))}

            </div>

          )}

        </section>

        {/* ABOUT */}
        <section className="about" id="about">

          <span>✿ A SPACE MADE WITH LOVE ✿</span>

          <h2 className="main-heading">
            Creativity has no limits.
          </h2>

          <p>
            This is more than a gallery. It is a collection of ideas,
            feelings, experiments and memories captured through art.
          </p>

        </section>

      </main>

      {/* FOOTER */}
      <footer>
        <div>✿ My Art Gallery</div>
        <p>Created with creativity & love ♡</p>
      </footer>

    </div>
  );
}
<a
  href="https://www.instagram.com/harinibasam_71911/"
  target="_blank"
  rel="noopener noreferrer"
  className="instagram-link"
>
  <img
    src="https://upload.wikimedia.org/wikipedia/commons/a/a5/Instagram_icon.png"
    alt="Instagram"
    className="instagram-icon"
  />
  <span>Follow Me on Instagram</span>
</a>
export default App;