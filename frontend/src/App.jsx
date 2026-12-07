
import React, { useEffect, useState } from "react";

import {
  LayoutDashboard,
  User,
  Award,
  PlusCircle,
  ShieldCheck,
  QrCode,
  Activity,
  Settings,
  Search,
  Bell,
  CheckCircle,
  Clock,
  FileCheck,
  TrendingUp,
  Menu,
  RefreshCw,
  Save,
  ArrowLeft,
  Pencil,
  Trash2
} from "lucide-react";

import API from "./api";
import "./App.css";

function App() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activePage, setActivePage] = useState("Overview");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Delete confirmation modal states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  const emptyForm = {
    developerName: "Sireesha",
    title: "",
    description: "",
    type: "SKILL",
    issuer: "SVCE",
    evidenceUrl: ""
  };

  const [formData, setFormData] = useState(emptyForm);

  // Fetch credentials from Spring Boot
  const fetchRecords = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/records");
      setRecords(response.data);

    } catch (err) {
      console.error("Error fetching credentials:", err);
      setError(
        "Unable to connect to the backend. Please check Spring Boot."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  // Sidebar menu
  const menuItems = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "My Profile", icon: User },
    { name: "Credentials", icon: Award },
    { name: "Add Credential", icon: PlusCircle },
    { name: "Blockchain Verification", icon: ShieldCheck },
    { name: "QR Verification", icon: QrCode },
    { name: "Activity History", icon: Activity },
    { name: "Settings", icon: Settings }
  ];

  // Dashboard statistics
  const verifiedCount = records.filter(
    record => record.blockchainStatus === "SUCCESS"
  ).length;

  const pendingCount = records.filter(
    record => record.blockchainStatus !== "SUCCESS"
  ).length;

  const stats = [
    {
      title: "Total Credentials",
      value: records.length,
      change: "Registered credentials",
      icon: Award
    },
    {
      title: "Blockchain Verified",
      value: verifiedCount,
      change: "Successfully stored on-chain",
      icon: CheckCircle
    },
    {
      title: "Not Blockchain Stored",
      value: pendingCount,
      change: "Requires blockchain processing",
      icon: Clock
    },
    {
      title: "Blockchain Records",
      value: verifiedCount,
      change: "Successful blockchain entries",
      icon: ShieldCheck
    }
  ];

  // Handle form input
  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData(previous => ({
      ...previous,
      [name]: value
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
  };

  // Open edit form with existing credential details
  const handleEdit = (record) => {
    setEditingId(record.id);

    setFormData({
      developerName: record.developerName || "",
      title: record.title || "",
      description: record.description || "",
      type: record.type || "SKILL",
      issuer: record.issuer || "",
      evidenceUrl: record.evidenceUrl || ""
    });

    setNotice("");
    setActivePage("Add Credential");
  };

  // Add or update credential
  const handleSaveCredential = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setNotice("");

      let response;

      if (editingId !== null) {
        response = await API.put(
          `/records/${editingId}`,
          formData
        );
      } else {
        response = await API.post(
          "/records",
          formData
        );
      }

      await fetchRecords();

      const wasEditing = editingId !== null;

      resetForm();

      setNotice(
        wasEditing
          ? "Credential updated successfully and its new hash was stored on the blockchain!"
          : response.data.blockchainStatus === "SUCCESS"
            ? "Credential added successfully and stored on the blockchain!"
            : "Credential submitted. Please check its blockchain status."
      );

    } catch (err) {
      console.error("Credential operation failed:", err);

      await fetchRecords();

      setNotice(
        err.response?.data?.message ||
        "Credential operation failed. Please check Spring Boot and Ganache."
      );

    } finally {
      setSubmitting(false);
    }
  };

  // Open professional delete confirmation modal
  const handleDelete = (record) => {
    setSelectedRecord(record);
    setShowDeleteModal(true);
  };

  // Confirm deletion
  const confirmDelete = async () => {
    if (!selectedRecord || deletingId !== null) {
      return;
    }

    const recordToDelete = selectedRecord;

    try {
      setDeletingId(recordToDelete.id);
      setNotice("");
      setError("");

      await API.delete(`/records/${recordToDelete.id}`);

      setShowDeleteModal(false);
      setSelectedRecord(null);

      await fetchRecords();

      setNotice(
        `Credential "${recordToDelete.title}" deleted successfully from the database. Its blockchain transaction remains permanent.`
      );

    } catch (err) {
      console.error("Error deleting credential:", err);

      setShowDeleteModal(false);
      setSelectedRecord(null);

      setNotice(
        err.response?.data?.message ||
        "Unable to delete credential. Please try again."
      );

    } finally {
      setDeletingId(null);
    }
  };

  // Close delete modal
  const closeDeleteModal = () => {
    if (deletingId !== null) return;

    setShowDeleteModal(false);
    setSelectedRecord(null);
  };

  // Display all credentials in a reusable table
  const renderCredentialsTable = () => (
    <div className="table-card">

      {loading ? (
        <p style={{ padding: "25px" }}>
          Loading credentials...
        </p>
      ) : error ? (
        <p style={{ padding: "25px", color: "red" }}>
          {error}
        </p>
      ) : records.length === 0 ? (
        <p style={{ padding: "25px" }}>
          No credentials found.
        </p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>CREDENTIAL NAME</th>
                <th>TYPE</th>
                <th>ISSUER</th>
                <th>BLOCKCHAIN STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {[...records]
                .sort((a, b) => b.id - a.id)
                .map(record => (
                  <tr key={record.id}>
                    <td>{record.id}</td>

                    <td className="credential-name">
                      <FileCheck size={19} />
                      {record.title}
                    </td>

                    <td>{record.type}</td>

                    <td>{record.issuer}</td>

                    <td>
                      {record.blockchainStatus === "SUCCESS" ? (
                        <span className="status-badge">
                          <CheckCircle size={14} />
                          Blockchain Stored
                        </span>
                      ) : (
                        <span
                          className="status-badge"
                          style={{
                            background: "#fff4e5",
                            color: "#b7791f"
                          }}
                        >
                          <Clock size={14} />
                          Not Stored
                        </span>
                      )}
                    </td>

                    <td>
                      <div style={actionContainerStyle}>
                        <button
                          type="button"
                          onClick={() => handleEdit(record)}
                          style={editButtonStyle}
                          title="Edit credential"
                          disabled={deletingId !== null}
                        >
                          <Pencil size={15} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(record)}
                          style={deleteButtonStyle}
                          title="Delete credential"
                          disabled={deletingId !== null}
                        >
                          <Trash2 size={15} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  // Display notification
  const renderNotice = () => (
    notice && (
      <div
        role="alert"
        style={{
          padding: "14px",
          marginBottom: "20px",
          borderRadius: "8px",
          background: notice.toLowerCase().includes("successfully")
            ? "#e6fffa"
            : "#fff4e5",
          color: notice.toLowerCase().includes("successfully")
            ? "#166534"
            : "#92400e"
        }}
      >
        {notice}
      </div>
    )
  );

  // Dashboard page
  const renderDashboard = () => (
    <>
      <div className="welcome-banner">
        <div>
          <span className="welcome-tag">
            DEVELOPER WORKSPACE
          </span>

          <h2>Welcome to DevVerify!</h2>

          <p>
            Manage, protect and verify your professional achievements
            through blockchain technology.
          </p>
        </div>

        <div className="banner-icon">
          <ShieldCheck size={75} />
        </div>
      </div>

      <div className="section-heading">
        <div>
          <h2>Platform Statistics</h2>
          <p>Live statistics from your database</p>
        </div>

        <button
          className="view-all-btn"
          onClick={fetchRecords}
        >
          <RefreshCw size={13} />
          Refresh
        </button>
      </div>

      <div className="stats-grid">
        {stats.map(stat => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className="stat-top">
                <div className="stat-icon">
                  <Icon size={22} />
                </div>

                <TrendingUp
                  size={18}
                  className="trend-icon"
                />
              </div>

              <h3>{loading ? "..." : stat.value}</h3>
              <h4>{stat.title}</h4>
              <p>{stat.change}</p>
            </div>
          );
        })}
      </div>

      <div className="section-heading recent-heading">
        <div>
          <h2>Recent Credentials</h2>
          <p>Your latest registered achievements</p>
        </div>

        <button
          className="view-all-btn"
          onClick={() => {
            setNotice("");
            setActivePage("Credentials");
          }}
        >
          View All
        </button>
      </div>

      {renderCredentialsTable()}

      <div className="bottom-grid">
        <div className="info-card">
          <div className="info-icon blue">
            <ShieldCheck size={24} />
          </div>

          <h3>Blockchain Security</h3>

          <p>
            SHA-256 hashes are stored on the blockchain
            to support credential tamper detection.
          </p>

          <span className="info-link">
            SHA-256 Protected
          </span>
        </div>

        <div className="info-card">
          <div className="info-icon green">
            <CheckCircle size={24} />
          </div>

          <h3>Database Connection</h3>

          <p>
            Your dashboard retrieves actual credential
            information from the Spring Boot API.
          </p>

          <span className="info-link green-text">
            {error
              ? "Connection Error"
              : loading
                ? "Connecting..."
                : "Connected"}
          </span>
        </div>
      </div>
    </>
  );

  // Add and Edit credential form
  const renderCredentialForm = () => (
    <div
      className="table-card"
      style={{ padding: "28px" }}
    >
      <div style={{ marginBottom: "24px" }}>
        <h2 style={{ marginBottom: "8px" }}>
          {editingId !== null
            ? `Edit Credential #${editingId}`
            : "Register New Credential"}
        </h2>

        <p style={{ color: "#718096", margin: 0 }}>
          {editingId !== null
            ? "Update your existing professional achievement."
            : "Enter your professional achievement details below."}
        </p>
      </div>

      {renderNotice()}

      <form onSubmit={handleSaveCredential}>
        <div style={formGridStyle}>

          <div style={fieldStyle}>
            <label style={labelStyle}>
              Developer Name *
            </label>

            <input
              style={inputStyle}
              name="developerName"
              value={formData.developerName}
              onChange={handleInputChange}
              required
              maxLength={100}
              placeholder="Enter developer name"
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>
              Credential Title *
            </label>

            <input
              style={inputStyle}
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              required
              maxLength={150}
              placeholder="Enter credential title"
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>
              Credential Type *
            </label>

            <select
              style={inputStyle}
              name="type"
              value={formData.type}
              onChange={handleInputChange}
              required
            >
              <option value="SKILL">Skill</option>
              <option value="PROJECT">Project</option>
              <option value="CERTIFICATE">Certificate</option>
              <option value="INTERNSHIP">Internship</option>
              <option value="ACHIEVEMENT">Achievement</option>
            </select>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>
              Issuing Organization *
            </label>

            <input
              style={inputStyle}
              name="issuer"
              value={formData.issuer}
              onChange={handleInputChange}
              required
              placeholder="Enter issuing organization"
            />
          </div>

          <div
            style={{
              ...fieldStyle,
              gridColumn: "1 / -1"
            }}
          >
            <label style={labelStyle}>
              Description *
            </label>

            <textarea
              style={{
                ...inputStyle,
                minHeight: "110px",
                resize: "vertical"
              }}
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              required
              maxLength={2000}
              placeholder="Describe your achievement..."
            />
          </div>

          <div
            style={{
              ...fieldStyle,
              gridColumn: "1 / -1"
            }}
          >
            <label style={labelStyle}>
              Evidence URL *
            </label>

            <input
              style={inputStyle}
              type="url"
              name="evidenceUrl"
              value={formData.evidenceUrl}
              onChange={handleInputChange}
              required
              placeholder="https://example.com/certificate"
            />

            <small style={{ color: "#718096" }}>
              Enter a link to your certificate or supporting evidence.
            </small>
          </div>

        </div>

        <div
          style={{
            display: "flex",
            gap: "12px",
            marginTop: "28px",
            flexWrap: "wrap"
          }}
        >
          <button
            type="submit"
            disabled={submitting}
            style={{
              ...primaryButtonStyle,
              opacity: submitting ? 0.7 : 1
            }}
          >
            <Save size={17} />

            {submitting
              ? "Processing..."
              : editingId !== null
                ? "Update Credential"
                : "Save Credential"}
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => {
              resetForm();
              setNotice("");
              setActivePage("Credentials");
            }}
            style={secondaryButtonStyle}
          >
            <ArrowLeft size={17} />
            Cancel
          </button>
        </div>
      </form>
    </div>
  );

  const pageTitles = {
    "Overview": "Dashboard Overview",
    "Credentials": "My Credentials",
    "Add Credential": editingId !== null
      ? "Edit Credential"
      : "Add New Credential",
    "My Profile": "My Profile",
    "Blockchain Verification": "Blockchain Verification",
    "QR Verification": "QR Verification",
    "Activity History": "Activity History",
    "Settings": "Settings"
  };

  return (
    <div className="app-container">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <ShieldCheck size={25} />
          </div>

          <div>
            <h2>DevVerify</h2>
            <span>TRUST MANAGEMENT</span>
          </div>
        </div>

        <div className="menu-label">
          MAIN MENU
        </div>

        <nav className="sidebar-menu">
          {menuItems.map(item => {
            const Icon = item.icon;

            return (
              <div
                key={item.name}
                className={`menu-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => {
                  if (submitting || deletingId !== null) return;

                  if (item.name !== "Add Credential") {
                    resetForm();
                  }

                  setNotice("");
                  setActivePage(item.name);
                }}
                style={{ cursor: "pointer" }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </div>
            );
          })}
        </nav>

        <div className="sidebar-bottom">

          <div className="security-card">
            <ShieldCheck size={24} />
            <h4>Secure Platform</h4>

            <p>
              Your credentials are protected with blockchain technology.
            </p>
          </div>

          <div className="sidebar-user">
            <div className="avatar">S</div>

            <div>
              <h4>Sireesha</h4>
              <span>Developer Account</span>
            </div>
          </div>

        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        <header className="topbar">

          <div className="page-heading">
            <button className="mobile-menu">
              <Menu size={22} />
            </button>

            <div>
              <h1>{pageTitles[activePage]}</h1>
              <p>
                Welcome back! Manage your developer credentials.
              </p>
            </div>
          </div>

          <div className="topbar-actions">

            <div className="search-box">
              <Search size={18} />
              <input placeholder="Search credentials..." />
            </div>

            <button className="notification-btn">
              <Bell size={20} />
              <span></span>
            </button>

            <div className="top-avatar">S</div>

          </div>
        </header>

        <section className="dashboard-body">

          {activePage === "Overview" && renderDashboard()}

          {activePage === "Credentials" && (
            <>
              <div className="section-heading">
                <div>
                  <h2>All Credentials</h2>
                  <p>
                    Manage your registered professional achievements.
                  </p>
                </div>

                <button
                  className="view-all-btn"
                  onClick={() => {
                    resetForm();
                    setNotice("");
                    setActivePage("Add Credential");
                  }}
                >
                  <PlusCircle size={15} />
                  Add Credential
                </button>
              </div>

              {renderNotice()}

              {renderCredentialsTable()}
            </>
          )}

          {activePage === "Add Credential" &&
            renderCredentialForm()}

          {activePage !== "Overview" &&
            activePage !== "Credentials" &&
            activePage !== "Add Credential" && (
              <div
                className="table-card"
                style={{ padding: "30px" }}
              >
                <h2>{pageTitles[activePage]}</h2>

                <p style={{ color: "#718096" }}>
                  This module will be implemented in the next development phase.
                </p>
              </div>
            )}

          <footer className="footer">
            © 2026 DevVerify. Blockchain-Based Developer Verification Platform.
          </footer>

        </section>
      </main>

      {/* Professional Delete Confirmation Modal */}
      {showDeleteModal && selectedRecord && (
        <div
          style={modalOverlayStyle}
          onClick={closeDeleteModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            style={modalContentStyle}
            onClick={event => event.stopPropagation()}
          >
            <div style={modalIconStyle}>
              <Trash2 size={27} />
            </div>

            <h2 id="delete-modal-title" style={modalTitleStyle}>
              Delete Credential?
            </h2>

            <p style={modalDescriptionStyle}>
              Are you sure you want to delete this credential?
            </p>

            <div style={credentialPreviewStyle}>
              <div style={{ fontWeight: "600", color: "#263449" }}>
                {selectedRecord.title}
              </div>

              <div
                style={{
                  color: "#718096",
                  fontSize: "13px",
                  marginTop: "6px"
                }}
              >
                ID: #{selectedRecord.id} · {selectedRecord.type}
              </div>
            </div>

            <div style={modalWarningStyle}>
              <ShieldCheck size={18} />

              <span>
                The database record will be deleted. Its existing blockchain
                transaction cannot be removed.
              </span>
            </div>

            <div style={modalActionsStyle}>
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deletingId !== null}
                style={modalCancelButtonStyle}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                disabled={deletingId !== null}
                style={{
                  ...modalDeleteButtonStyle,
                  opacity: deletingId !== null ? 0.7 : 1
                }}
              >
                <Trash2 size={16} />

                {deletingId !== null
                  ? "Deleting..."
                  : "Delete Credential"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// Form styles
const formGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  gap: "20px"
};

const fieldStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "8px"
};

const labelStyle = {
  fontWeight: "600",
  color: "#263449",
  fontSize: "14px"
};

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  border: "1px solid #dce3ec",
  borderRadius: "8px",
  outline: "none",
  background: "#fff",
  color: "#263449",
  fontSize: "14px"
};

const primaryButtonStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: "9px",
  padding: "12px 20px",
  border: "none",
  borderRadius: "8px",
  background: "#2563eb",
  color: "#fff",
  fontWeight: "600",
  cursor: "pointer"
};

const secondaryButtonStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: "9px",
  padding: "12px 20px",
  border: "1px solid #dce3ec",
  borderRadius: "8px",
  background: "#fff",
  color: "#334155",
  fontWeight: "600",
  cursor: "pointer"
};

const editButtonStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  padding: "7px 12px",
  border: "1px solid #bfdbfe",
  borderRadius: "6px",
  background: "#eff6ff",
  color: "#2563eb",
  fontWeight: "600",
  cursor: "pointer"
};

const deleteButtonStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  padding: "7px 12px",
  border: "1px solid #fecaca",
  borderRadius: "6px",
  background: "#fef2f2",
  color: "#dc2626",
  fontWeight: "600",
  cursor: "pointer"
};

const actionContainerStyle = {
  display: "flex",
  gap: "8px",
  alignItems: "center",
  flexWrap: "wrap"
};

// Delete modal styles
const modalOverlayStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(15, 23, 42, 0.65)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "20px",
  zIndex: 9999,
  backdropFilter: "blur(4px)"
};

const modalContentStyle = {
  width: "100%",
  maxWidth: "440px",
  background: "#ffffff",
  borderRadius: "16px",
  padding: "30px",
  boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
  textAlign: "center"
};

const modalIconStyle = {
  width: "60px",
  height: "60px",
  borderRadius: "50%",
  background: "#fef2f2",
  color: "#dc2626",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  margin: "0 auto 18px"
};

const modalTitleStyle = {
  fontSize: "22px",
  fontWeight: "700",
  color: "#1e293b",
  marginBottom: "10px"
};

const modalDescriptionStyle = {
  fontSize: "14px",
  color: "#64748b",
  marginBottom: "20px"
};

const credentialPreviewStyle = {
  textAlign: "left",
  padding: "15px",
  border: "1px solid #e2e8f0",
  background: "#f8fafc",
  borderRadius: "10px",
  marginBottom: "16px"
};

const modalWarningStyle = {
  display: "flex",
  alignItems: "flex-start",
  gap: "10px",
  textAlign: "left",
  padding: "13px",
  borderRadius: "9px",
  background: "#eff6ff",
  color: "#1d4ed8",
  fontSize: "12px",
  lineHeight: "1.6",
  marginBottom: "24px"
};

const modalActionsStyle = {
  display: "flex",
  gap: "12px",
  justifyContent: "flex-end",
  flexWrap: "wrap"
};

const modalCancelButtonStyle = {
  padding: "11px 18px",
  border: "1px solid #dce3ec",
  borderRadius: "8px",
  background: "#ffffff",
  color: "#334155",
  fontWeight: "600",
  cursor: "pointer"
};

const modalDeleteButtonStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "8px",
  padding: "11px 18px",
  border: "none",
  borderRadius: "8px",
  background: "#dc2626",
  color: "#ffffff",
  fontWeight: "600",
  cursor: "pointer"
};

export default App;
