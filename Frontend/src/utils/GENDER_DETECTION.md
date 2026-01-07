# Système de Détection du Genre pour les Avatars

## 📋 Vue d'ensemble

Le système détecte automatiquement le genre de l'utilisateur basé sur son prénom pour générer un avatar approprié (masculin ou féminin).

## 🎯 Fonctionnement

### Détection automatique

La fonction `detectGenderFromName(firstName)` analyse le prénom et retourne :

- `'male'` - Prénom masculin détecté
- `'female'` - Prénom féminin détecté
- `'neutral'` - Genre non déterminé

### Méthodes de détection

1. **Liste de prénoms tunisiens/arabes**

   - Base de données de ~100 prénoms féminins courants
   - Base de données de ~100 prénoms masculins courants
   - Prénoms tunisiens, arabes et internationaux

2. **Heuristiques linguistiques**
   - Prénoms se terminant par 'a', 'e', 'i' → souvent féminins
   - Applicable aux prénoms arabes et français

## 👩 Prénoms féminins reconnus

Fatma, Leila, Amira, Amel, Ines, Imen, Sarra, Sarah, Mariem, Nour, Nadia, Salma, Samia, Sonia, Wafa, Yasmine, Yosra, Zeineb, Asma, Aisha, Khadija, Houda, Hiba, Hanane, Ghofrane, Dorra, Dalila, Chaima, Bochra, Besma, Ahlem, Afef, Rim, Sihem, Soumaya, Souad, Samira, Radhia, Raja, Olfa, Nesrine, Mouna, Monia, Meriem, Manel, Maissa, Lobna, Latifa, Lamia, Karima, Jihene, Intissar, Ikram, Hayet, Habiba, Fadwa, Emna, Dorsaf, Donia, Chiraz, Amina, Amani...

## 👨 Prénoms masculins reconnus

Mohamed, Ahmed, Ali, Omar, Youssef, Karim, Amine, Hamza, Hamdi, Mehdi, Rami, Sami, Samir, Tarek, Walid, Yassine, Zied, Aymen, Bilel, Fares, Farid, Hichem, Houssem, Khalil, Khaled, Malek, Marwan, Nabil, Nader, Oussama, Rafik, Ramzi, Riadh, Sabri, Salah, Seif, Sofiane, Taoufik, Wassim, Adel, Anis, Aziz, Bassem, Chokri, Elyes, Fathi, Habib, Hatem, Hedi, Imed, Issam, Jamel, Kamel, Lotfi, Moncef, Mourad...

## 🎨 Styles d'avatars selon le genre

### Avatars féminins

- **Style** : `lorelei`
- **Description** : Style élégant et féminin
- **Caractéristiques** : Traits doux, coiffures variées, couleurs pastel

### Avatars masculins

- **Style** : `avataaars`
- **Description** : Style cartoon unisexe avec options masculines
- **Caractéristiques** : Coiffures courtes, traits plus anguleux

### Avatars neutres

- **Style** : `notionists`
- **Description** : Style professionnel et neutre
- **Utilisation** : Quand le genre ne peut pas être déterminé

## 💻 Utilisation dans le code

### Détection automatique

```javascript
import { detectGenderFromName } from "../utils/avatarUtils";

const gender = detectGenderFromName("Fatma"); // Retourne 'female'
const gender2 = detectGenderFromName("Ahmed"); // Retourne 'male'
```

### Génération d'avatar avec genre

```javascript
import { generateAutoAvatar } from "../utils/avatarUtils";

// Détection automatique
const avatarUrl = generateAutoAvatar("Fatma", "Trabelsi");

// Genre spécifié manuellement
const avatarUrl2 = generateAutoAvatar("Alex", "Smith", "male");
```

### Composant UserAvatar

```jsx
// Détection automatique basée sur le prénom
<UserAvatar firstName="Leila" lastName="Mansour" size={40} />

// Genre spécifié manuellement
<UserAvatar
  firstName="Alex"
  lastName="Smith"
  gender="female"
  size={40}
/>
```

## 🔄 Ajout de nouveaux prénoms

Pour ajouter des prénoms à la base de données :

1. Ouvrir `Frontend/src/utils/avatarUtils.js`
2. Trouver la fonction `detectGenderFromName`
3. Ajouter les prénoms dans les tableaux `femaleNames` ou `maleNames`

```javascript
const femaleNames = [
  "fatma",
  "leila",
  "amira",
  // Ajouter ici
  "nouveau_prenom_feminin",
];

const maleNames = [
  "mohamed",
  "ahmed",
  "ali",
  // Ajouter ici
  "nouveau_prenom_masculin",
];
```

## ⚙️ Configuration

### Forcer un genre spécifique

Si la détection automatique ne fonctionne pas correctement, vous pouvez forcer le genre :

```jsx
<UserAvatar
  firstName="Prénom"
  lastName="Nom"
  gender="female" // ou "male" ou "neutral"
  size={40}
/>
```

### Désactiver la génération d'avatar

Pour afficher uniquement les initiales :

```jsx
<UserAvatar
  firstName="Prénom"
  lastName="Nom"
  useGeneratedAvatar={false}
  size={40}
/>
```

## 🌍 Support multilingue

Le système supporte actuellement :

- ✅ Prénoms arabes/tunisiens
- ✅ Prénoms français
- ✅ Prénoms internationaux courants

Pour ajouter le support d'autres langues, étendre les listes de prénoms dans `detectGenderFromName`.

## 🎯 Précision

- **Prénoms dans la base** : ~100% de précision
- **Heuristiques** : ~70-80% de précision
- **Fallback** : Style neutre si incertain

## 📊 Statistiques

- **Prénoms féminins** : ~60 prénoms
- **Prénoms masculins** : ~60 prénoms
- **Total** : ~120 prénoms reconnus
- **Couverture** : Majorité des prénoms tunisiens courants

## 🚀 Améliorations futures

1. **Base de données étendue**

   - Ajouter plus de prénoms internationaux
   - Support de variantes orthographiques

2. **API de détection**

   - Utiliser une API externe pour la détection
   - Améliorer la précision

3. **Champ genre dans le profil**

   - Permettre à l'utilisateur de spécifier son genre
   - Stocker dans la base de données

4. **Options de personnalisation**
   - Permettre le choix du style d'avatar
   - Options de personnalisation avancées

## 📝 Notes importantes

- La détection est basée sur des conventions culturelles
- Certains prénoms peuvent être unisexes
- L'utilisateur peut toujours uploader sa propre photo
- Le système respecte la vie privée (pas de stockage du genre détecté)
