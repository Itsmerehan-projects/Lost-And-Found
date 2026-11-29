import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../services/api";
import "../Styles/report-item.css";

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function isValidDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const [year, month, day] = date.split("-").map(Number);
  const parsedDate = new Date(year, month - 1, day);

  return (
    parsedDate.getFullYear() === year &&
    parsedDate.getMonth() === month - 1 &&
    parsedDate.getDate() === day
  );
}

function ReportItem() {
  const navigate = useNavigate();
  const location = useLocation();

  const prefillItem = location.state?.prefillItem;

  const [formData, setFormData] = useState({
    name: prefillItem?.name || "",
    description: prefillItem?.description || "",
    location: prefillItem?.location || "",
    date: prefillItem?.date || "",
    status: prefillItem?.status || "Lost",
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (prefillItem) {
      setFormData({
        name: prefillItem.name || "",
        description: prefillItem.description || "",
        location: prefillItem.location || "",
        date: prefillItem.date || "",
        status: prefillItem.status || "Found",
      });

      setMessage("");
      setError("");
    }
  }, [location.state]);

  useEffect(() => {
    if (!image) {
      setPreview("");
      return;
    }

    const imageUrl = URL.createObjectURL(image);
    setPreview(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [image]);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];

    setError("");
    setImage(null);

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Choose a JPG, PNG, or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      event.target.value = "";
      return;
    }

    setImage(file);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!formData.name.trim()) {
      setError("Please enter the item name.");
      return;
    }

    if (!formData.description.trim()) {
      setError("Please enter the item description.");
      return;
    }

    if (!formData.location.trim()) {
      setError("Please enter the location.");
      return;
    }

    if (!isValidDate(formData.date)) {
      setError("Please select a valid date.");
      return;
    }

    if (formData.date > getTodayDate()) {
      setError("Date cannot be in the future.");
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();

      data.append("name", formData.name.trim());
      data.append("description", formData.description.trim());
      data.append("location", formData.location.trim());
      data.append("date", formData.date);
      data.append("status", formData.status);

      if (image) {
        data.append("image", image);
      }

      const response = await api.post("/items/report", data);

      setMessage(
        response.data.message || "Report submitted successfully."
      );

      setFormData({
        name: "",
        description: "",
        location: "",
        date: "",
        status: "Lost",
      });

      setImage(null);

      const fileInput = document.getElementById("image");

      if (fileInput) {
        fileInput.value = "";
      }

    } catch (err) {
      if (err.response?.status === 401) {
        setError("Please log in before reporting an item.");
      } else {
        setError(
          err.response?.data?.message ||
          "Unable to submit your report. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="report-page">

      <div className="report-background-glow report-glow-one"></div>
      <div className="report-background-glow report-glow-two"></div>

      <div className="report-container">

        {/* PAGE HEADING */}
        <div className="report-heading">

          <span className="report-label">
            <span className="report-label-dot"></span>
            HELP YOUR COMMUNITY
          </span>

          <h1>
            {formData.status === "Lost"
              ? "Report Lost"
              : "Report Found"}
            <span> Item.</span>
          </h1>

          <p>
            Lost something or found something? Share the details
            to help reunite items with their owners.
          </p>

        </div>


        {/* REPORT FORM */}
        <form
          className="report-form"
          onSubmit={handleSubmit}
          encType="multipart/form-data"
        >

          <div className="report-form-header">
            <div>
              <span className="report-form-step">NEW REPORT</span>
              <h2>Item information</h2>
              <p>Fill in the details below to create your report.</p>
            </div>

            <div className="report-form-icon">
              ✦
            </div>
          </div>


          {/* REPORT TYPE */}
          <div className="report-field mb-4">

            <label htmlFor="status" className="form-label">
              What are you reporting?
            </label>

            <select
              id="status"
              name="status"
              className="form-select"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="Lost">I lost an item</option>
              <option value="Found">I found an item</option>
            </select>

          </div>


          {/* ITEM NAME */}
          <div className="report-field mb-4">

            <label htmlFor="name" className="form-label">
              Item Name
            </label>

            <input
              id="name"
              type="text"
              name="name"
              className="form-control"
              placeholder="e.g. Black wallet"
              value={formData.name}
              onChange={handleChange}
              required
              maxLength={100}
            />

          </div>


          {/* DESCRIPTION */}
          <div className="report-field mb-4">

            <label htmlFor="description" className="form-label">
              Description
            </label>

            <textarea
              id="description"
              name="description"
              className="form-control"
              placeholder="Describe the item and identifying details..."
              rows="4"
              value={formData.description}
              onChange={handleChange}
              required
              maxLength={1000}
            />

            <small className="report-helper">
              Include colour, brand, size or other identifying details.
            </small>

          </div>


          {/* LOCATION */}
          <div className="report-field mb-4">

            <label htmlFor="location" className="form-label">
              {formData.status === "Lost"
                ? "Where did you lose it?"
                : "Where did you find it?"}
            </label>

            <input
              id="location"
              type="text"
              name="location"
              className="form-control"
              placeholder="e.g. College library"
              value={formData.location}
              onChange={handleChange}
              required
              maxLength={200}
            />

          </div>


          {/* DATE */}
          <div className="report-field mb-4">

            <label htmlFor="date" className="form-label">
              Date
            </label>

            <input
              id="date"
              type="date"
              name="date"
              className="form-control"
              value={formData.date}
              onChange={handleChange}
              max={getTodayDate()}
              required
            />

            <small className="report-helper">
              Select the date when the item was lost or found.
            </small>

          </div>


          {/* IMAGE UPLOAD */}
          <div className="report-field mb-4">

            <label htmlFor="image" className="form-label">
              Item Image <span>(Optional)</span>
            </label>

            <div className="report-upload-area">

              <div className="upload-icon">
                <span>↑</span>
              </div>

              <div className="upload-text">
                <strong>Choose an image</strong>
                <p>Upload a photo of the lost or found item.</p>
              </div>

              <input
                id="image"
                type="file"
                name="image"
                className="form-control"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
              />

              <small className="report-helper">
                JPG, PNG or WEBP · Maximum 5 MB
              </small>

            </div>


            {preview && (
              <div className="report-preview">

                <div className="preview-heading">
                  <span>Image Preview</span>
                  <span className="preview-ready">Ready</span>
                </div>

                <img
                  src={preview}
                  alt="Preview of the selected item"
                  className="report-preview-image"
                />

                <button
                  type="button"
                  className="report-remove-image"
                  onClick={() => {
                    setImage(null);

                    const input = document.getElementById("image");

                    if (input) {
                      input.value = "";
                    }
                  }}
                >
                  Remove image
                </button>

              </div>
            )}

          </div>


          {/* SUCCESS MESSAGE */}
          {message && (
            <div className="alert alert-success report-alert" role="status">
              {message}
            </div>
          )}


          {/* ERROR MESSAGE */}
          {error && (
            <div className="alert alert-danger report-alert" role="alert">

              {error}

              {error.includes("log in") && (
                <button
                  type="button"
                  className="btn btn-link"
                  onClick={() => navigate("/login")}
                >
                  Go to Login
                </button>
              )}

            </div>
          )}


          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            className="report-submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="report-spinner"></span>
                Submitting Report...
              </>
            ) : (
              <>
                Submit Report
                <span>→</span>
              </>
            )}
          </button>


          <div className="report-note">
            <span>🛡️</span>
            Your report will be reviewed by an administrator
            before appearing publicly.
          </div>

        </form>

      </div>
    </div>
  );
}

export default ReportItem;