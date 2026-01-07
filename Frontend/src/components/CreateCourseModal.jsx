import { useState, useRef } from "react";
import { HiBookOpen, HiX, HiUpload, HiLink, HiTrash } from "react-icons/hi";
import { courseService } from "../services/courseService";

export default function CreateCourseModal({ isOpen, onClose, onCourseCreated }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [contents, setContents] = useState([]);
  const [saving, setSaving] = useState(false);
  
  const fileInputRef = useRef(null);
  const videoUrlRef = useRef(null);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setContents([]);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const addFileContent = (files) => {
    if (!files || files.length === 0) return;
    const newItems = Array.from(files).map((file) => ({
      type: file.type.includes("pdf") ? "pdf" : "file",
      name: file.name,
      file,
    }));
    setContents((prev) => [...prev, ...newItems]);
  };

  const addVideoUrl = () => {
    const url = videoUrlRef.current?.value.trim();
    if (!url) return alert("Colle un lien vidéo valide");
    setContents((prev) => [
      ...prev,
      {
        type: "video",
        name: url.includes("youtube") || url.includes("youtu.be") ? "Vidéo YouTube" : "Vidéo externe",
        url,
      },
    ]);
    videoUrlRef.current.value = "";
  };

  const removeContent = (index) => {
    setContents((prev) => prev.filter((_, i) => i !== index));
  };

  const saveCourse = async () => {
    if (!title.trim()) return alert("Le titre du cours est obligatoire");

    setSaving(true);
    try {
      await courseService.create({ title, description, contents });
      handleClose();
      if (onCourseCreated) {
        onCourseCreated();
      }
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la création du cours");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="course-modal-overlay"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
      onClick={handleClose}
    >
      <div 
        className="course-modal-content"
        style={{
          background: "#ffffff",
          borderRadius: "16px",
          padding: "2rem",
          maxWidth: "600px",
          width: "90%",
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "700", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <HiBookOpen style={{ color: "#7c3aed" }} /> Créer un nouveau cours
          </h2>
          <button 
            onClick={handleClose}
            style={{
              background: "none",
              border: "none",
              fontSize: "1.5rem",
              cursor: "pointer",
              color: "#94a3b8",
            }}
          >
            <HiX />
          </button>
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500", color: "#475569" }}>
            Titre du cours *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Introduction à React"
            style={{
              width: "100%",
              padding: "0.75rem",
              border: "2px solid #e2e8f0",
              borderRadius: "0.5rem",
              fontSize: "0.95rem",
            }}
          />
        </div>

        <div style={{ marginBottom: "1.5rem" }}>
          <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500", color: "#475569" }}>
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Décrivez votre cours..."
            style={{
              width: "100%",
              minHeight: "100px",
              padding: "0.75rem",
              border: "2px solid #e2e8f0",
              borderRadius: "0.5rem",
              fontSize: "0.95rem",
              resize: "vertical",
            }}
          />
        </div>

        <div style={{ marginBottom: "1.5rem" }}>
          <label style={{ display: "block", marginBottom: "0.75rem", fontWeight: "500", color: "#475569" }}>
            Contenus (optionnel)
          </label>
          <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
            <button
              onClick={() => fileInputRef.current?.click()}
              style={{
                flex: 1,
                padding: "0.75rem",
                background: "#f1f5f9",
                color: "#475569",
                border: "2px dashed #cbd5e1",
                borderRadius: "0.5rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
                fontSize: "0.9rem",
                fontWeight: "500",
              }}
            >
              <HiUpload /> Ajouter fichier
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              hidden
              onChange={(e) => addFileContent(e.target.files)}
            />
          </div>

          <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
            <input
              ref={videoUrlRef}
              type="url"
              placeholder="URL vidéo (YouTube, etc.)"
              style={{
                flex: 1,
                padding: "0.75rem",
                border: "2px solid #e2e8f0",
                borderRadius: "0.5rem",
                fontSize: "0.9rem",
              }}
            />
            <button
              onClick={addVideoUrl}
              style={{
                padding: "0.75rem 1rem",
                background: "#7c3aed",
                color: "white",
                border: "none",
                borderRadius: "0.5rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "0.9rem",
              }}
            >
              <HiLink /> Ajouter
            </button>
          </div>

          {contents.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {contents.map((content, index) => (
                <div
                  key={index}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0.75rem",
                    background: "#f8fafc",
                    borderRadius: "0.5rem",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <span style={{ fontSize: "0.9rem", color: "#475569" }}>
                    {content.name}
                  </span>
                  <button
                    onClick={() => removeContent(index)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#ef4444",
                      cursor: "pointer",
                      fontSize: "1.25rem",
                    }}
                  >
                    <HiTrash />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
          <button 
            onClick={handleClose}
            style={{
              padding: "0.75rem 1.5rem",
              background: "white",
              color: "#64748b",
              border: "2px solid #e2e8f0",
              borderRadius: "0.5rem",
              cursor: "pointer",
              fontSize: "0.95rem",
              fontWeight: "500",
            }}
          >
            Annuler
          </button>
          <button 
            onClick={saveCourse}
            disabled={!title.trim() || saving}
            style={{
              padding: "0.75rem 1.5rem",
              background: title.trim() && !saving ? "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)" : "#cbd5e1",
              color: "white",
              border: "none",
              borderRadius: "0.5rem",
              cursor: title.trim() && !saving ? "pointer" : "not-allowed",
              fontSize: "0.95rem",
              fontWeight: "500",
            }}
          >
            {saving ? "Création..." : "Créer le cours"}
          </button>
        </div>
      </div>
    </div>
  );
}
