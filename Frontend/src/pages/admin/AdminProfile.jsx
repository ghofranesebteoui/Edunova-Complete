import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiUser, HiMail, HiPhone, HiLocationMarker, HiCalendar,
  HiCamera, HiTrash, HiPencil, HiX, HiCheck,
  HiExclamationCircle, HiLockClosed, HiShieldCheck, HiCheckCircle,
  HiAcademicCap
} from "react-icons/hi";
import AdminLayout from "../../components/AdminLayout";
import UserAvatar from "../../components/UserAvatar";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import "./StudentProfile.css";

export default function AdminProfile({ handleLogout = () => {} }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [activeTab, setActiveTab] = useState("personal");
  
  const [formData, setFormData] = useState({
    first_name: "", 
    last_name: "", 
    email: "", 
    phone: "", 
    address: "",
    profile_image: null
  });

  const [errors, setErrors] = useState({});
  const [passwordData, setPasswordData] = useState({
    current_password: "", 
    new_password: "", 
    new_password_confirmation: "",
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false
  });

  // --- CHARGEMENT DU PROFIL ---
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/login");
          return;
        }

        const storedUser = localStorage.getItem("user");
        let localUserData = null;
        if (storedUser) {
          try {
            localUserData = JSON.parse(storedUser);
          } catch (e) {
            console.error("Erreur parsing localStorage user:", e);
          }
        }

        const res = await fetch("http://localhost:5000/api/profile/me", {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        });

        const data = await res.json();

        if (!res.ok) {
          console.error("Erreur serveur :", data);
          if (localUserData) {
            setUser(localUserData);
            setFormData({
              first_name: localUserData.first_name || "",
              last_name: localUserData.last_name || "",
              email: localUserData.email || "",
              phone: localUserData.phone || "",
              address: localUserData.address || "",
              profile_image: localUserData.profile_image || null
            });
          }
          return;
        }

        const mergedData = {
          ...data,
          first_name: data.first_name || localUserData?.first_name || "",
          last_name: data.last_name || localUserData?.last_name || "",
        };

        setUser(mergedData);
        setProfileImage(mergedData.profile_image);
        setFormData({
          first_name: mergedData.first_name || "",
          last_name: mergedData.last_name || "",
          email: mergedData.email || "",
          phone: mergedData.phone || "",
          address: mergedData.address || "",
          profile_image: mergedData.profile_image || null
        });

      } catch (error) {
        console.error("Erreur fetch profil:", error);
        alert("Erreur de connexion au serveur");
      }
    };

    fetchProfile();
  }, [navigate]);

  // --- GESTION DE L'IMAGE ---
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.size > 5 * 1024 * 1024) {
      alert("L'image ne doit pas dépasser 5 Mo");
      return;
    }
    
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result;
      setProfileImage(base64);
      
      // Sauvegarder immédiatement l'image
      try {
        const token = localStorage.getItem("token");
        await fetch("http://localhost:5000/api/profile/me/avatar", {
          method: "POST",
          headers: { 
            "Authorization": `Bearer ${token}`, 
            "Content-Type": "application/json" 
          },
          body: JSON.stringify({ profile_image: base64 })
        });
      } catch (error) {
        console.error("Erreur upload image:", error);
        alert("Erreur lors de l'upload de la photo");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = async (e) => {
    e.stopPropagation();
    setProfileImage(null);
    
    try {
      const token = localStorage.getItem("token");
      await fetch("http://localhost:5000/api/profile/me", {
        method: "PUT",
        headers: { 
          "Authorization": `Bearer ${token}`, 
          "Content-Type": "application/json" 
        },
        body: JSON.stringify({ profile_image: null })
      });
    } catch (error) {
      console.error("Erreur suppression image:", error);
    }
    
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // --- SAUVEGARDE DU PROFIL ---
  const handleSaveProfile = async () => {
    setErrors({});
    setIsLoading(true);

    try {
      const token = localStorage.getItem("token");
      
      // Préparer les données à envoyer (incluant l'image si elle existe)
      const dataToSave = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        phone: formData.phone || "",
        address: formData.address || "",
        profile_image: profileImage // Inclure l'image base64
      };

      const res = await fetch("http://localhost:5000/api/profile/me", {
        method: "PUT",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(dataToSave)
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.errors) {
          const errObj = {};
          data.errors.forEach(err => {
            errObj[err.param] = err.msg;
          });
          setErrors(errObj);
        } else {
          alert(data.error || data.msg || "Erreur lors de la mise à jour");
        }
        setIsLoading(false);
        return;
      }

      const updatedUser = data.user || data;
      
      // Mettre à jour l'état avec les données du serveur
      const newUserData = {
        first_name: updatedUser.first_name || formData.first_name || "",
        last_name: updatedUser.last_name || formData.last_name || "",
        email: updatedUser.email || formData.email || "",
        phone: updatedUser.phone || formData.phone || "",
        address: updatedUser.address || formData.address || "",
        profile_image: updatedUser.profile_image || profileImage
      };
      
      setUser(newUserData);
      setFormData(newUserData);
      
      // Conserver l'image de profil
      if (updatedUser.profile_image) {
        setProfileImage(updatedUser.profile_image);
      }
      
      // Mettre à jour localStorage
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem("user", JSON.stringify({
        ...storedUser,
        ...newUserData
      }));

      setIsEditing(false);
      setErrors({});
      alert("Profil mis à jour avec succès !");

    } catch (error) {
      console.error("Erreur update profil:", error);
      alert("Erreur de connexion au serveur");
    } finally {
      setIsLoading(false);
    }
  };

  // --- CHANGEMENT DE MOT DE PASSE ---
  const handleChangePassword = async () => {
    setPasswordErrors({});
    setPasswordSuccess(false);

    // Validations
    const newErrors = {};
    if (!passwordData.current_password) {
      newErrors.current_password = "Mot de passe actuel requis";
    }
    if (!passwordData.new_password) {
      newErrors.new_password = "Nouveau mot de passe requis";
    } else if (passwordData.new_password.length < 8) {
      newErrors.new_password = "Minimum 8 caractères";
    }
    if (passwordData.new_password !== passwordData.new_password_confirmation) {
      newErrors.new_password_confirmation = "Les mots de passe ne correspondent pas";
    }

    if (Object.keys(newErrors).length > 0) {
      setPasswordErrors(newErrors);
      return;
    }

    setIsLoading(true);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/profile/me/password", {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          current_password: passwordData.current_password,
          new_password: passwordData.new_password
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setPasswordErrors({ general: data.error || "Erreur lors du changement de mot de passe" });
        setIsLoading(false);
        return;
      }

      setPasswordSuccess(true);
      setPasswordData({
        current_password: "",
        new_password: "",
        new_password_confirmation: ""
      });
      setPasswordErrors({});
      alert("Mot de passe changé avec succès !");

      setTimeout(() => setPasswordSuccess(false), 5000);

    } catch (error) {
      console.error("Erreur changement mot de passe:", error);
      setPasswordErrors({ general: "Erreur de connexion au serveur" });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <AdminLayout handleLogout={handleLogout}>
        <div className="loading-profile">
          <HiAcademicCap className="spinner" />
          <p>Chargement du profil...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout handleLogout={handleLogout}>
      <div className="student-profile-content">
        {/* HERO SECTION */}
        <div className="profile-hero-section">
          <div className="profile-avatar-container" onClick={() => isEditing && fileInputRef.current?.click()}>
            {profileImage ? (
              <img src={profileImage} alt="Profil" className="profile-avatar-img" />
            ) : (
              <div className="profile-avatar-default"><HiUser /></div>
            )}
            {isEditing && (
              <>
                <div className="avatar-overlay">
                  <HiCamera /><span>Changer</span>
                </div>
                {profileImage && (
                  <button className="delete-avatar-btn" onClick={handleRemoveImage}>
                    <HiTrash />
                  </button>
                )}
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: "none" }}
            />
          </div>

          <div className="profile-info-header">
            <h1>{user.first_name} {user.last_name}</h1>
            <p className="role-badge">
              <HiShieldCheck /> Administrateur
            </p>
            <div className="quick-stats">
              <div className="stat-item">
                <HiMail />
                <span>{user.email}</span>
              </div>
            </div>
          </div>
        </div>

        {/* TABS */}
        <div className="tabs-container">
          <button
            className={`tab-button ${activeTab === "personal" ? "active" : ""}`}
            onClick={() => setActiveTab("personal")}
          >
            <HiUser className="tab-icon" /> Informations personnelles
          </button>
          <button
            className={`tab-button ${activeTab === "security" ? "active" : ""}`}
            onClick={() => setActiveTab("security")}
          >
            <HiLockClosed className="tab-icon" /> Sécurité
          </button>
        </div>

        {/* CONTENU DES TABS */}
        <div className="profile-content">
          {activeTab === "personal" && (
            <div className="profile-card">
              <div className="card-header">
                <h2>Informations personnelles</h2>
                {isEditing ? (
                  <div className="edit-actions">
                    <button className="btn-cancel" onClick={() => setIsEditing(false)}>
                      <HiX /> Annuler
                    </button>
                    <button className="btn-save" onClick={handleSaveProfile} disabled={isLoading}>
                      <HiCheck /> {isLoading ? "Enregistrement..." : "Enregistrer"}
                    </button>
                  </div>
                ) : (
                  <button className="btn-edit" onClick={() => setIsEditing(true)}>
                    <HiPencil /> Modifier
                  </button>
                )}
              </div>
              
              <div className="info-grid">
                {/* Prénom */}
                <div className="info-row">
                  <div className="info-label">
                    <HiUser /> Prénom
                  </div>
                  <div className="info-value">
                    {isEditing ? (
                      <div className="input-wrapper">
                        <input
                          type="text"
                          value={formData.first_name}
                          onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                          className={errors.first_name ? "error" : ""}
                          placeholder="Entrez votre prénom"
                        />
                        {errors.first_name && (
                          <span className="error-msg">
                            <HiExclamationCircle /> {errors.first_name}
                          </span>
                        )}
                      </div>
                    ) : (formData.first_name || <span style={{ color: "#9ca3af", fontStyle: "italic" }}>À remplir</span>)}
                  </div>
                </div>

                {/* Nom */}
                <div className="info-row">
                  <div className="info-label">
                    <HiUser /> Nom
                  </div>
                  <div className="info-value">
                    {isEditing ? (
                      <div className="input-wrapper">
                        <input
                          type="text"
                          value={formData.last_name}
                          onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                          className={errors.last_name ? "error" : ""}
                          placeholder="Entrez votre nom"
                        />
                        {errors.last_name && (
                          <span className="error-msg">
                            <HiExclamationCircle /> {errors.last_name}
                          </span>
                        )}
                      </div>
                    ) : (formData.last_name || <span style={{ color: "#9ca3af", fontStyle: "italic" }}>À remplir</span>)}
                  </div>
                </div>

                {/* Email */}
                <div className="info-row">
                  <div className="info-label">
                    <HiMail /> Email
                  </div>
                  <div className="info-value verified">
                    {user.email}
                    <span className="verified-badge">
                      <HiCheckCircle /> Vérifié
                    </span>
                  </div>
                </div>

                {/* Téléphone */}
                <div className="info-row">
                  <div className="info-label">
                    <HiPhone /> Téléphone
                  </div>
                  <div className="info-value">
                    {isEditing ? (
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+216 22 345 678"
                      />
                    ) : (formData.phone || "Non renseigné")}
                  </div>
                </div>

                {/* Adresse */}
                <div className="info-row full">
                  <div className="info-label">
                    <HiLocationMarker /> Adresse
                  </div>
                  <div className="info-value">
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        placeholder="Tunis, Tunisie"
                      />
                    ) : (formData.address || "Non renseignée")}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="profile-card">
              <div className="card-header">
                <h2>Changer le mot de passe</h2>
              </div>
              
              {passwordSuccess && (
                <div className="success-message">
                  <HiCheck /> Mot de passe changé avec succès !
                </div>
              )}

              {passwordErrors.general && (
                <div className="error-message">
                  <HiExclamationCircle /> {passwordErrors.general}
                </div>
              )}

              <div className="password-section">
                <div className="password-field">
                  <label>Mot de passe actuel</label>
                  <div className="input-with-icon">
                    <input
                      type={showPassword.current ? "text" : "password"}
                      value={passwordData.current_password}
                      onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                      className={passwordErrors.current_password ? "error" : ""}
                      placeholder="Entrez votre mot de passe actuel"
                    />
                    <button
                      type="button"
                      className="toggle-visibility"
                      onClick={() => setShowPassword({ ...showPassword, current: !showPassword.current })}
                    >
                      {showPassword.current ? "👁️" : "👁️‍🗨️"}
                    </button>
                  </div>
                  {passwordErrors.current_password && (
                    <span className="error-msg">
                      <HiExclamationCircle /> {passwordErrors.current_password}
                    </span>
                  )}
                </div>

                <div className="password-field">
                  <label>Nouveau mot de passe</label>
                  <div className="input-with-icon">
                    <input
                      type={showPassword.new ? "text" : "password"}
                      value={passwordData.new_password}
                      onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                      className={passwordErrors.new_password ? "error" : ""}
                      placeholder="Minimum 6 caractères"
                    />
                    <button
                      type="button"
                      className="toggle-visibility"
                      onClick={() => setShowPassword({ ...showPassword, new: !showPassword.new })}
                    >
                      {showPassword.new ? "👁️" : "👁️‍🗨️"}
                    </button>
                  </div>
                  {passwordErrors.new_password && (
                    <span className="error-msg">
                      <HiExclamationCircle /> {passwordErrors.new_password}
                    </span>
                  )}
                </div>

                <div className="password-field">
                  <label>Confirmer le nouveau mot de passe</label>
                  <div className="input-with-icon">
                    <input
                      type={showPassword.confirm ? "text" : "password"}
                      value={passwordData.new_password_confirmation}
                      onChange={(e) => setPasswordData({ ...passwordData, new_password_confirmation: e.target.value })}
                      className={passwordErrors.new_password_confirmation ? "error" : ""}
                      placeholder="Confirmez votre nouveau mot de passe"
                    />
                    <button
                      type="button"
                      className="toggle-visibility"
                      onClick={() => setShowPassword({ ...showPassword, confirm: !showPassword.confirm })}
                    >
                      {showPassword.confirm ? "👁️" : "👁️‍🗨️"}
                    </button>
                  </div>
                  {passwordErrors.new_password_confirmation && (
                    <span className="error-msg">
                      <HiExclamationCircle /> {passwordErrors.new_password_confirmation}
                    </span>
                  )}
                </div>

                <button 
                  type="button" 
                  className="btn-save" 
                  onClick={handleChangePassword} 
                  disabled={isLoading}
                  style={{ width: '100%', marginTop: '1rem' }}
                >
                  <HiLockClosed /> {isLoading ? "Changement en cours..." : "Changer le mot de passe"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* AI Assistant Bubble */}
      <AIAssistantBubble />
    </AdminLayout>
  );
}
