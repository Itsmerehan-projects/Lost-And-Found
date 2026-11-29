import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import api from "../services/api";
import "../Styles/lost-items.css";

const BACKEND_URL = "http://localhost:5000";

// Get image URL from Cloudinary or old local uploads
function getImageUrl(image) {
  if (!image) return "";

  if (image.startsWith("http")) {
    return image;
  }

  return `${BACKEND_URL}/uploads/${encodeURIComponent(image)}`;
}

function formatDate(date) {
  if (!date) return "Date unavailable";

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return "Invalid date";
  }

  return value.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function FoundItems() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [claimMessages, setClaimMessages] = useState({});
  const [claimStatus, setClaimStatus] = useState({});

  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    fetchFoundItems();
  }, []);

  const fetchFoundItems = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/items/found");

      setItems(response.data.items || []);
    } catch (error) {
      console.error("Error fetching found items:", error);
      setError("Unable to load found items. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async (itemId) => {
    if (!user) {
      setClaimStatus((previous) => ({
        ...previous,
        [itemId]: "Please login to claim this item.",
      }));
      return;
    }

    const message = claimMessages[itemId]?.trim();

    if (!message) {
      setClaimStatus((previous) => ({
        ...previous,
        [itemId]: "Please enter a message before submitting.",
      }));
      return;
    }

    try {
      await api.post(`/items/${itemId}/claim`, {
        message,
      });

      setClaimStatus((previous) => ({
        ...previous,
        [itemId]: "Claim submitted successfully!",
      }));

      setClaimMessages((previous) => ({
        ...previous,
        [itemId]: "",
      }));
    } catch (error) {
      console.error("Error submitting claim:", error);

      setClaimStatus((previous) => ({
        ...previous,
        [itemId]:
          error.response?.data?.message ||
          "Unable to submit your claim. Please try again.",
      }));
    }
  };

  const handleDelete = async (itemId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this item?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/items/${itemId}`);

      setItems((previousItems) =>
        previousItems.filter((item) => item._id !== itemId)
      );
    } catch (error) {
      console.error("Error deleting item:", error);
      alert(error.response?.data?.message || "Unable to delete item.");
    }
  };

  if (loading) {
    return (
      <div className="items-page">
        <div className="items-state">
          <div className="items-spinner"></div>
          <h3>Loading found items...</h3>
          <p>Please wait while we fetch the latest reports.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="items-page">
        <div className="items-state">
          <div className="items-state-icon">!</div>
          <h3>Something went wrong</h3>
          <p>{error}</p>

          <button
            className="items-retry-button"
            onClick={fetchFoundItems}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="items-page">
      <div className="items-page-glow items-glow-one"></div>
      <div className="items-page-glow items-glow-two"></div>

      <div className="items-main-content">
        <div className="items-heading">
          <span className="items-eyebrow">
            <span className="items-eyebrow-dot"></span>
            MEWA COMMUNITY
          </span>

          <h1>
            Found <span>Items</span>
          </h1>

          <p>
            Browse items found by our community.
            If something belongs to you, submit a claim to reconnect with it.
          </p>

          <div className="items-heading-line"></div>
        </div>

        <div className="items-results-heading">
          <div>
            <h2>Recently Found</h2>
            <p>Explore the latest found item reports.</p>
          </div>

          <span className="items-count">
            {items.length} {items.length === 1 ? "Report" : "Reports"}
          </span>
        </div>

        {items.length === 0 ? (
          <div className="empty-items">
            <div className="empty-items-icon">🎒</div>
            <h3>No found items yet</h3>
            <p>
              There are no found item reports available right now.
              Check back later for new reports.
            </p>
          </div>
        ) : (
          <div className="items-container">
            {items.map((item) => {
              const isOwner =
                user &&
                (item.owner?._id === user.id ||
                  item.owner === user.id);

              return (
                <div className="item-card" key={item._id}>
                  <div className="item-image-wrapper">
                    {item.image ? (
                      <img
                        src={getImageUrl(item.image)}
                        alt={item.name}
                        className="item-image"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="item-no-image">
                        <span>📦</span>
                        <p>No image available</p>
                      </div>
                    )}

                    <span className="item-status-badge found-badge">
                      Found Item
                    </span>
                  </div>

                  <div className="item-content">
                    <h3>{item.name}</h3>

                    <p className="item-description">
                      {item.description}
                    </p>

                    <div className="item-details">
                      <div className="item-detail-row">
                        <span className="item-detail-icon">📍</span>
                        <div>
                          <small>Found at</small>
                          <p>{item.location}</p>
                        </div>
                      </div>

                      <div className="item-detail-row">
                        <span className="item-detail-icon">📅</span>
                        <div>
                          <small>Found date</small>
                          <p>{formatDate(item.date)}</p>
                        </div>
                      </div>
                    </div>

                    {!isOwner && user?.role !== "admin" && (
                      <div className="claim-section">
                        <h4>Is this your item?</h4>

                        <p className="claim-instruction">
                          Explain why this item belongs to you.
                        </p>

                        <textarea
                          placeholder="Describe identifying details to help verify your claim..."
                          value={claimMessages[item._id] || ""}
                          onChange={(e) => {
                            setClaimMessages((previous) => ({
                              ...previous,
                              [item._id]: e.target.value,
                            }));

                            setClaimStatus((previous) => ({
                              ...previous,
                              [item._id]: "",
                            }));
                          }}
                        />

                        <button
                          className="claim-submit-button"
                          onClick={() => handleClaim(item._id)}
                        >
                          Submit Claim
                          <span>→</span>
                        </button>

                        {claimStatus[item._id] && (
                          <p className="claim-feedback">
                            {claimStatus[item._id]}
                          </p>
                        )}
                      </div>
                    )}

                    {(isOwner || user?.role === "admin") && (
                      <div className="item-card-actions">
                        <button
                          className="item-delete-button"
                          onClick={() => handleDelete(item._id)}
                        >
                          Delete Report
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default FoundItems;