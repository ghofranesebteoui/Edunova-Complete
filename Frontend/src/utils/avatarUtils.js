/**
 * Génère une couleur d'avatar basée sur le nom de l'utilisateur
 * @param {string} name - Nom complet de l'utilisateur
 * @returns {string} - Couleur hexadécimale
 */
export const generateAvatarColor = (name) => {
  if (!name) return "#6366f1"; // Couleur par défaut

  // Palette de couleurs harmonieuses
  const colors = [
    "#6366f1", // Indigo
    "#8b5cf6", // Violet
    "#ec4899", // Rose
    "#f59e0b", // Ambre
    "#10b981", // Émeraude
    "#3b82f6", // Bleu
    "#ef4444", // Rouge
    "#14b8a6", // Teal
    "#f97316", // Orange
    "#06b6d4", // Cyan
    "#84cc16", // Lime
    "#a855f7", // Pourpre
  ];

  // Générer un index basé sur le nom
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

/**
 * Génère les initiales à partir du prénom et nom
 * @param {string} firstName - Prénom
 * @param {string} lastName - Nom
 * @returns {string} - Initiales (ex: "AB")
 */
export const getInitials = (firstName = "", lastName = "") => {
  const first = firstName.trim().charAt(0).toUpperCase();
  const last = lastName.trim().charAt(0).toUpperCase();
  return `${first}${last}` || "ET";
};

/**
 * Détecte le genre probable basé sur le prénom (liste de prénoms tunisiens/arabes)
 * @param {string} firstName - Prénom
 * @returns {string} - 'male', 'female', ou 'neutral'
 */
export const detectGenderFromName = (firstName = "") => {
  const name = firstName.toLowerCase().trim();

  // Prénoms féminins tunisiens/arabes courants
  const femaleNames = [
    "fatma",
    "fatima",
    "leila",
    "layla",
    "amira",
    "amel",
    "ines",
    "imen",
    "sarra",
    "sarah",
    "mariem",
    "mariam",
    "maryam",
    "nour",
    "nadia",
    "naima",
    "salma",
    "samia",
    "sonia",
    "wafa",
    "widad",
    "yasmine",
    "yosra",
    "zeineb",
    "zeyneb",
    "zainab",
    "asma",
    "aisha",
    "aicha",
    "khadija",
    "khadidja",
    "houda",
    "hiba",
    "hanane",
    "hanen",
    "ghofrane",
    "dorra",
    "dalila",
    "chaima",
    "chaimaa",
    "bochra",
    "besma",
    "ahlem",
    "afef",
    "rim",
    "rym",
    "sihem",
    "soumaya",
    "souad",
    "samira",
    "radhia",
    "raja",
    "olfa",
    "nesrine",
    "mouna",
    "monia",
    "meriem",
    "manel",
    "maissa",
    "lobna",
    "latifa",
    "lamia",
    "karima",
    "jihene",
    "jihen",
    "intissar",
    "ikram",
    "hayet",
    "habiba",
    "fadwa",
    "emna",
    "dorsaf",
    "donia",
    "chiraz",
    "amina",
    "amani",
  ];

  // Prénoms masculins tunisiens/arabes courants
  const maleNames = [
    "mohamed",
    "mohammed",
    "muhammad",
    "ahmed",
    "ahmad",
    "ali",
    "omar",
    "umar",
    "youssef",
    "yusuf",
    "joseph",
    "karim",
    "amine",
    "amin",
    "hamza",
    "hamdi",
    "mehdi",
    "mahdi",
    "rami",
    "ramy",
    "sami",
    "samir",
    "tarek",
    "tariq",
    "walid",
    "waleed",
    "yassine",
    "yasin",
    "zied",
    "ziad",
    "aymen",
    "ayman",
    "bilel",
    "bilal",
    "fares",
    "farid",
    "hichem",
    "hisham",
    "houssem",
    "hussam",
    "khalil",
    "khaled",
    "malek",
    "malik",
    "marwan",
    "nabil",
    "nader",
    "nadir",
    "oussama",
    "osama",
    "rafik",
    "ramzi",
    "riadh",
    "ridha",
    "sabri",
    "salah",
    "seif",
    "sofiane",
    "sufyan",
    "taoufik",
    "wassim",
    "wissam",
    "adel",
    "anis",
    "aziz",
    "bassem",
    "chokri",
    "elyes",
    "fathi",
    "fethi",
    "habib",
    "hatem",
    "hedi",
    "imed",
    "issam",
    "jamel",
    "kamel",
    "lotfi",
    "moncef",
    "mourad",
  ];

  // Vérifier si le prénom est dans les listes
  if (femaleNames.includes(name)) return "female";
  if (maleNames.includes(name)) return "male";

  // Heuristiques pour les prénoms arabes
  // Beaucoup de prénoms féminins se terminent par 'a', 'e', 'i'
  if (name.endsWith("a") || name.endsWith("e") || name.endsWith("i")) {
    return "female";
  }

  return "neutral";
};

/**
 * Génère une URL d'avatar de personne basée sur le nom et le genre
 * Utilise DiceBear API pour générer des avatars de personnes
 * @param {string} firstName - Prénom
 * @param {string} lastName - Nom
 * @param {string} gender - Genre ('male', 'female', 'neutral', ou auto-détection)
 * @param {string} style - Style d'avatar (optionnel, sera choisi selon le genre)
 * @returns {string} - URL de l'avatar
 */
export const generatePersonAvatar = (
  firstName = "",
  lastName = "",
  gender = null,
  style = null
) => {
  const seed = `${firstName}-${lastName}`.toLowerCase().trim() || "default";

  // Détecter le genre si non fourni
  const detectedGender = gender || detectGenderFromName(firstName);

  // Choisir le style selon le genre
  let selectedStyle = style;
  if (!selectedStyle) {
    if (detectedGender === "female") {
      // Styles féminins
      selectedStyle = "lorelei"; // Style élégant et féminin
    } else if (detectedGender === "male") {
      // Styles masculins
      selectedStyle = "avataaars"; // Style cartoon unisexe mais plus masculin
    } else {
      // Style neutre
      selectedStyle = "notionists"; // Style professionnel neutre
    }
  }

  // Options spécifiques selon le genre pour avataaars
  let genderOptions = "";
  if (selectedStyle === "avataaars") {
    // Pour lorelei, pas besoin d'options car c'est déjà féminin
    // Pour avataaars, on peut ajouter des options
    if (detectedGender === "female") {
      genderOptions = "&hairStyle=long,curly,wavy&accessories=glasses";
    } else if (detectedGender === "male") {
      genderOptions = "&hairStyle=short,fade&accessories=sunglasses";
    }
  }

  // DiceBear API - Avatars de personnes gratuits
  return `https://api.dicebear.com/7.x/${selectedStyle}/svg?seed=${encodeURIComponent(
    seed
  )}&backgroundColor=b6e3f4,c0aede,d1d4f9${genderOptions}`;
};

/**
 * Génère une URL d'avatar de personne avec style adapté au genre
 * @param {string} firstName - Prénom
 * @param {string} lastName - Nom
 * @param {string} gender - Genre ('male', 'female', 'neutral', ou null pour auto-détection)
 * @returns {string} - URL de l'avatar
 */
export const generateAutoAvatar = (
  firstName = "",
  lastName = "",
  gender = null
) => {
  // Détecter le genre si non fourni
  const detectedGender = gender || detectGenderFromName(firstName);

  return generatePersonAvatar(firstName, lastName, detectedGender);
};

/**
 * Génère un avatar SVG avec initiales et couleur
 * @param {string} firstName - Prénom
 * @param {string} lastName - Nom
 * @param {number} size - Taille de l'avatar en pixels
 * @returns {string} - Data URL de l'avatar SVG
 */
export const generateAvatarSVG = (
  firstName = "",
  lastName = "",
  size = 100
) => {
  const initials = getInitials(firstName, lastName);
  const fullName = `${firstName} ${lastName}`.trim();
  const color = generateAvatarColor(fullName);

  const svg = `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${size}" height="${size}" fill="${color}" rx="${size / 2}"/>
      <text
        x="50%"
        y="50%"
        dominant-baseline="central"
        text-anchor="middle"
        font-family="system-ui, -apple-system, sans-serif"
        font-size="${size * 0.4}"
        font-weight="600"
        fill="white"
      >${initials}</text>
    </svg>
  `;

  return `data:image/svg+xml;base64,${btoa(svg)}`;
};
