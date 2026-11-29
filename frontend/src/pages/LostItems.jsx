import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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

function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function LostItems() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    fetchLostItems();
  }, []);

  const fetchLostItems = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/items/lost");

      setItems(response.data.items || []);
    } catch (error) {
      console.error("Error fetching lost items:", error);
      setError("Unable to load lost items. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Share lost item details through WhatsApp
  const handleShareWhatsApp = async (item) => {
  const message = [
    "🔍 MEWA - LOST ITEM ALERT",
    "",
    `Item: ${item.name}`,
    `Location: ${item.location}`,
    `Lost Date: ${formatDate(item.date)}`,
    `Description: ${item.description}`,
    "",
    "⚠️ If anyone has found this item, please report it on MEWA.",
    "",
    "Please share this with your college groups. Your help can make a difference!",
  ].join("\n");

  // If the item has an image, try sharing the actual image file
  if (item.image && item.image.startsWith("http") && navigator.share) {
    try {
      const response = await fetch(item.image);

      if (!response.ok) {
        throw new Error("Unable to fetch item image");
      }

      const blob = await response.blob();

      const extension = blob.type.split("/")[1] || "jpg";

      const imageFile = new File(
        [blob],
        `${item.name.replace(/[^a-z0-9]/gi, "-")}.${extension}`,
        { type: blob.type || "image/jpeg" }
      );

      if (navigator.canShare && navigator.canShare({ files: [imageFile] })) {
        await navigator.share({
          files: [imageFile],
          title: "MEWA Lost Item Alert",
          text: message,
        });

        return;
      }
    } catch (error) {
      if (error.name === "AbortError") {
        return;
      }

      console.error("Image sharing failed:", error);
    }
  }

  // Fallback: share item details and Cloudinary image link
  const fallbackMessage = [
    message,
    "",
    item.image || "",
  ].filter(Boolean).join("\n");

  const whatsappURL = `https://wa.me/?text=${encodeURIComponent(fallbackMessage)}`;

  window.open(whatsappURL, "_blank", "noopener,noreferrer");
};
  const handleFoundItem = (item) => {
    if (!user) {
      navigate("/login");
      return;
    }

    navigate("/report", {
      state: {
        prefillItem: {
          name: item.name,
          description: item.description,
          location: item.location,
          date: getTodayDate(),
          status: "Found",
        },
      },
    });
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
          <h3>Loading lost items...</h3>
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
            onClick={fetchLostItems}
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
            Lost <span>Items</span>
          </h1>

          <p>
            Browse items reported lost by our community.
            Help someone reconnect with something important.
          </p>

          <div className="items-heading-line"></div>
        </div>

        <div className="items-results-heading">
          <div>
            <h2>Recently Reported</h2>
            <p>Explore the latest lost item reports.</p>
          </div>

          <span className="items-count">
            {items.length} {items.length === 1 ? "Report" : "Reports"}
          </span>
        </div>

        {items.length === 0 ? (
          <div className="empty-items">
            <div className="empty-items-icon">🔎</div>
            <h3>No lost items yet</h3>
            <p>
              There are no lost item reports available right now.
              Check back later or report an item yourself.
            </p>

            <button
              className="items-empty-button"
              onClick={() => navigate("/report")}
            >
              Report an Item
            </button>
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

                    <span className="item-status-badge">
                      Lost Item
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
                          <small>Last seen at</small>
                          <p>{item.location}</p>
                        </div>
                      </div>

                      <div className="item-detail-row">
                        <span className="item-detail-icon">📅</span>
                        <div>
                          <small>Lost date</small>
                          <p>{formatDate(item.date)}</p>
                        </div>
                      </div>
                    </div>

                    <div className="item-card-actions">

                      {/* WhatsApp sharing is available to everyone */}
                      <button
                        className="item-whatsapp-button"
                        onClick={() => handleShareWhatsApp(item)}
                      >
                        <span>●</span>
                        Share in WhatsApp Group
                      </button>

                      {!isOwner && user?.role !== "admin" && (
                        <button
                          className="item-found-button"
                          onClick={() => handleFoundItem(item)}
                        >
                          I Found This Item
                          <span>→</span>
                        </button>
                      )}

                      {(isOwner || user?.role === "admin") && (
                        <button
                          className="item-delete-button"
                          onClick={() => handleDelete(item._id)}
                        >
                          Delete Report
                        </button>
                      )}
                    </div>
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

export default LostItems;