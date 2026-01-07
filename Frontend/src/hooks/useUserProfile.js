import { useState, useEffect } from "react";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api";

/**
 * Hook personnalisé pour charger et gérer le profil utilisateur
 * Charge les données depuis localStorage et l'API pour obtenir profile_image
 */
export const useUserProfile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        // Charger depuis localStorage d'abord
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          try {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
          } catch (err) {
            console.error("Erreur parsing user:", err);
          }
        }

        // Charger le profil complet depuis l'API pour obtenir profile_image
        const token = localStorage.getItem("token");
        if (token) {
          const response = await fetch(`${API_BASE_URL}/profile/me`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (response.ok) {
            const profileData = await response.json();
            // Mettre à jour l'utilisateur avec les données du profil
            setUser((prevUser) => ({
              ...prevUser,
              ...profileData,
              profile_image: profileData.profile_image,
            }));
          }
        }
      } catch (error) {
        console.error("Erreur chargement profil:", error);
      } finally {
        setLoading(false);
      }
    };

    loadUserProfile();
  }, []);

  return { user, setUser, loading };
};

export default useUserProfile;
