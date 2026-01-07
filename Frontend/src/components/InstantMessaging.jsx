import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import { HiPaperAirplane, HiX, HiUser, HiClock, HiPlus, HiAcademicCap } from "react-icons/hi";
import { messagingService } from "../services/messagingService";
import UserAvatar from "./UserAvatar";
import "./InstantMessaging.css";

const InstantMessaging = forwardRef(({ user, onContactAdmin }, ref) => {
  const [conversations, setConversations] = useState([]);
  const [filteredConversations, setFilteredConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showNewConversation, setShowNewConversation] = useState(false);
  const [teachers, setTeachers] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef(null);
  const messageInputRef = useRef(null);
  const messagesContainerRef = useRef(null);

  const isStudent = user?.role === 'etudiant' || user?.role === 'étudiant' || user?.role === 'student';

  // Charger les conversations
  useEffect(() => {
    loadConversations();
    // Rafraîchir toutes les 10 secondes
    const interval = setInterval(loadConversations, 10000);
    return () => clearInterval(interval);
  }, []);

  // Charger les messages quand une conversation est sélectionnée
  useEffect(() => {
    if (selectedConversation && selectedConversation.id) {
      loadMessages(selectedConversation.id);
      // Rafraîchir les messages toutes les 3 secondes
      const interval = setInterval(() => {
        if (selectedConversation && selectedConversation.id) {
          loadMessages(selectedConversation.id);
        }
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [selectedConversation]);

  // Désactivé: Pas de scroll automatique
  useEffect(() => {
    // Ne rien faire - scroll désactivé
  }, [messages]);

  const scrollToBottom = () => {
    // Fonction désactivée
  };

  const isUserNearBottom = () => {
    if (!messagesContainerRef.current) return true;
    const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
    const threshold = 150; // pixels from bottom
    return scrollHeight - scrollTop - clientHeight < threshold;
  };

  const handleScroll = () => {
    // Ne rien faire - laisser l'utilisateur contrôler le scroll
    // Le scroll automatique ne se fera que lors de l'envoi d'un nouveau message
  };

  const loadConversations = async () => {
    try {
      const data = await messagingService.getConversations();
      setConversations(data);
      // Réappliquer les filtres après le rechargement
      applyFiltersAfterLoad(data);
    } catch (err) {
      console.error("Erreur chargement conversations:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour réappliquer les filtres après le rechargement des données
  const applyFiltersAfterLoad = (newConversations) => {
    let filtered = [...newConversations];

    // Appliquer le filtre de recherche si actif
    if (searchQuery && searchQuery.trim()) {
      const searchTerm = searchQuery.toLowerCase();
      filtered = filtered.filter(conv => {
        const fullName = `${conv.first_name} ${conv.last_name}`.toLowerCase();
        const email = (conv.email || '').toLowerCase();
        const lastMessage = (conv.last_message || '').toLowerCase();

        return fullName.includes(searchTerm) || 
               email.includes(searchTerm) || 
               lastMessage.includes(searchTerm);
      });
    }

    setFilteredConversations(filtered);
  };

  // Charger les enseignants pour les étudiants
  const loadTeachers = async () => {
    if (!isStudent) return;
    setLoadingTeachers(true);
    try {
      const data = await messagingService.getMyTeachers();
      // Les enseignants sont déjà uniques grâce au GROUP BY côté backend
      // course_titles contient la liste des cours séparés par ', '
      setTeachers(data);
    } catch (err) {
      console.error("Erreur chargement enseignants:", err);
    } finally {
      setLoadingTeachers(false);
    }
  };

  const handleNewConversation = () => {
    setShowNewConversation(true);
    if (isStudent) {
      loadTeachers();
    }
  };

  const handleContactAdmin = async () => {
    try {
      console.log("🔄 Début - Ouverture conversation avec l'admin...");
      
      // D'abord, vérifier si une conversation avec l'admin existe déjà dans la liste
      const existingAdminConv = conversations.find(conv => 
        (conv.first_name === 'Admin' && conv.last_name === 'eduNova') ||
        conv.email === 'admin@edunova.com' ||
        conv.email === 'admin@edunova.tn' ||
        (conv.first_name === 'Admin' && conv.email && conv.email.includes('admin'))
      );

      if (existingAdminConv && existingAdminConv.id) {
        console.log("✅ Conversation admin existante trouvée dans la liste");
        setSelectedConversation(existingAdminConv);
        return;
      }

      console.log("🔍 Recherche conversation admin via API...");
      
      // Si pas de conversation existante, essayer de la récupérer depuis l'API
      const adminConversation = await messagingService.ensureAdminConversation();
      
      if (adminConversation && adminConversation.id) {
        console.log("✅ Conversation admin récupérée depuis l'API:", adminConversation);
        setSelectedConversation(adminConversation);
        // Recharger les conversations pour s'assurer qu'elle apparaît dans la liste
        console.log("🔄 Rechargement des conversations...");
        await loadConversations();
      } else {
        // Créer une nouvelle conversation avec l'admin
        console.log("🆕 Création nouvelle conversation admin...");
        const newAdminConv = await messagingService.createAdminConversation();
        
        if (newAdminConv && newAdminConv.id) {
          console.log("✅ Nouvelle conversation admin créée:", newAdminConv);
          setSelectedConversation(newAdminConv);
          // Recharger les conversations pour inclure la nouvelle
          console.log("🔄 Rechargement des conversations après création...");
          await loadConversations();
        } else {
          console.error("❌ Échec création conversation admin - pas d'ID");
          throw new Error("Impossible de créer la conversation admin - aucun ID retourné");
        }
      }
    } catch (error) {
      console.error("❌ Erreur lors du contact avec l'admin:", error);
      alert(`Erreur lors de l'ouverture de la conversation avec l'admin: ${error.message}`);
    }
  };

  // Fonction de recherche dans les conversations
  const searchConversations = (query) => {
    setSearchQuery(query);
    applyFilters(query, null);
  };

  // Fonction de filtrage par messages non lus
  const filterByUnread = (unreadOnly) => {
    applyFilters(null, unreadOnly);
  };

  // Fonction générale pour appliquer les filtres
  const applyFilters = (query = searchQuery, unreadOnly = null) => {
    let filtered = [...conversations];

    // Appliquer le filtre de recherche
    if (query && query.trim()) {
      const searchTerm = query.toLowerCase();
      filtered = filtered.filter(conv => {
        const fullName = `${conv.first_name} ${conv.last_name}`.toLowerCase();
        const email = (conv.email || '').toLowerCase();
        const lastMessage = (conv.last_message || '').toLowerCase();

        return fullName.includes(searchTerm) || 
               email.includes(searchTerm) || 
               lastMessage.includes(searchTerm);
      });
    }

    // Appliquer le filtre des messages non lus
    if (unreadOnly) {
      filtered = filtered.filter(conv => conv.unread_count > 0);
    }

    setFilteredConversations(filtered);
  };

  // Exposer les fonctions au composant parent
  useImperativeHandle(ref, () => ({
    contactAdmin: handleContactAdmin,
    searchConversations: searchConversations,
    filterByUnread: filterByUnread
  }));

  const startConversationWithTeacher = async (teacher) => {
    try {
      // Si une conversation existe déjà, la sélectionner
      if (teacher.conversation_id) {
        const existingConv = conversations.find(c => c.id === teacher.conversation_id);
        if (existingConv) {
          setSelectedConversation(existingConv);
          setShowNewConversation(false);
          return;
        }
      }
      
      // Créer une nouvelle conversation - prendre le premier course_id
      const courseId = teacher.course_ids ? teacher.course_ids.split(',')[0] : null;
      const newConv = await messagingService.createConversation(teacher.id, null, courseId);
      await loadConversations();
      setSelectedConversation({
        ...newConv,
        first_name: teacher.first_name,
        last_name: teacher.last_name,
        email: teacher.email,
        teacher_id: teacher.id
      });
      setShowNewConversation(false);
    } catch (err) {
      console.error("Erreur création conversation:", err);
      alert("Erreur lors de la création de la conversation");
    }
  };

  const loadMessages = async (conversationId) => {
    try {
      // Vérifier que l'ID de conversation est valide
      if (!conversationId || conversationId === null || conversationId === 'null') {
        console.log("⚠️ ID de conversation invalide:", conversationId);
        setMessages([]);
        return;
      }

      const data = await messagingService.getMessages(conversationId);
      setMessages(data);
      
      // Marquer comme lu
      await messagingService.markAsRead(conversationId);
      // Mettre à jour le compteur de non-lus
      setConversations(prev =>
        prev.map(c =>
          c.id === conversationId ? { ...c, unread_count: 0 } : c
        )
      );
    } catch (err) {
      console.error("Erreur chargement messages:", err);
      setMessages([]);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation || sending) return;

    setSending(true);
    
    try {
      // Déterminer le receiver_id selon le rôle
      let receiverId;
      if (isStudent) {
        receiverId = selectedConversation.teacher_id;
      } else {
        receiverId = selectedConversation.student_id;
      }
      
      const message = await messagingService.sendMessage(
        selectedConversation.id,
        receiverId,
        newMessage.trim()
      );
      
      setMessages(prev => [...prev, message]);
      setNewMessage("");
      messageInputRef.current?.focus();
      
      // Mettre à jour la conversation dans la liste
      setConversations(prev => {
        const updated = prev.map(c =>
          c.id === selectedConversation.id
            ? { ...c, last_message: newMessage.trim(), last_message_at: new Date() }
            : c
        );
        // Réappliquer les filtres après la mise à jour
        applyFiltersAfterLoad(updated);
        return updated;
      });
    } catch (err) {
      console.error("Erreur envoi message:", err);
      alert("Erreur lors de l'envoi du message");
    } finally {
      setSending(false);
    }
  };

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "À l'instant";
    if (diffMins < 60) return `Il y a ${diffMins} min`;
    if (diffHours < 24) return `Il y a ${diffHours}h`;
    if (diffDays === 1) return "Hier";
    if (diffDays < 7) return `Il y a ${diffDays} jours`;
    
    return date.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
    });
  };

  const formatMessageTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="messaging-container">
        <p className="text-center py-8 text-gray-500">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="messaging-container">
      <div className="messaging-layout">
        {/* Liste des conversations */}
        <div className="conversations-list">
          <div className="conversations-header">
            <h3>Messages</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="conversations-count">
                {searchQuery ? `${filteredConversations.length}/${conversations.length}` : conversations.length}
              </span>
              {isStudent && (
                <button 
                  className="new-conversation-btn"
                  onClick={handleNewConversation}
                  title="Nouvelle conversation"
                  style={{
                    background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '0.4rem 0.6rem',
                    color: 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    fontSize: '0.8rem'
                  }}
                >
                  <HiPlus />
                </button>
              )}
            </div>
          </div>
          
          {/* BOUTON CONTACTER ADMIN - Toujours visible */}
          <div style={{ 
            padding: '1rem', 
            borderBottom: '1px solid #e2e8f0',
            background: '#f8fafc'
          }}>
            <button
              onClick={onContactAdmin || handleContactAdmin}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1rem',
                background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                border: 'none',
                borderRadius: '12px',
                color: 'white',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '0.9rem',
                transition: 'all 0.2s',
                boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-1px)';
                e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 2px 8px rgba(16, 185, 129, 0.3)';
              }}
            >
              <HiUser />
              Contacter Admin
            </button>
          </div>
          
          {/* Panel nouvelle conversation pour étudiants */}
          {showNewConversation && isStudent && (
            <div className="new-conversation-panel" style={{
              padding: '1rem',
              background: '#f8fafc',
              borderBottom: '1px solid #e2e8f0'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: '600', color: '#1e293b' }}>
                  Contacter un enseignant
                </h4>
                <button 
                  onClick={() => setShowNewConversation(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
                >
                  <HiX />
                </button>
              </div>
              
              {loadingTeachers ? (
                <p style={{ fontSize: '0.85rem', color: '#64748b', textAlign: 'center' }}>Chargement...</p>
              ) : teachers.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: '#64748b', textAlign: 'center' }}>
                  Inscrivez-vous à des cours pour contacter des enseignants
                </p>
              ) : (
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '0.5rem',
                  maxHeight: '300px',
                  overflowY: 'auto',
                  paddingRight: '0.5rem'
                }}>
                  {teachers.map((teacher) => (
                    <div
                      key={teacher.id}
                      onClick={() => startConversationWithTeacher(teacher)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        padding: '0.75rem',
                        background: 'white',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        border: '1px solid #e2e8f0',
                        transition: 'all 0.2s'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.borderColor = '#7c3aed'}
                      onMouseOut={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
                    >
                      <UserAvatar
                        firstName={teacher.first_name}
                        lastName={teacher.last_name}
                        profileImage={teacher.profile_image}
                        size={40}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontWeight: '500', fontSize: '0.9rem', color: '#1e293b' }}>
                          {teacher.first_name} {teacher.last_name}
                        </p>
                        <p style={{ 
                          fontSize: '0.75rem', 
                          color: '#64748b', 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: '0.25rem',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          <HiAcademicCap style={{ flexShrink: 0 }} /> 
                          {teacher.course_titles || 'Aucun cours'}
                        </p>
                      </div>
                      {teacher.conversation_id && (
                        <span style={{
                          fontSize: '0.7rem',
                          background: '#ddd6fe',
                          color: '#7c3aed',
                          padding: '0.2rem 0.5rem',
                          borderRadius: '4px',
                          flexShrink: 0
                        }}>
                          Existante
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {conversations.length === 0 ? (
            <div className="empty-conversations">
              <HiUser className="empty-icon" />
              <p>Aucune conversation</p>
              {isStudent && (
                <button 
                  onClick={handleNewConversation}
                  style={{
                    marginTop: '0.75rem',
                    background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '0.5rem 1rem',
                    color: 'white',
                    cursor: 'pointer',
                    fontSize: '0.85rem'
                  }}
                >
                  Contacter un enseignant
                </button>
              )}
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="empty-conversations">
              <HiUser className="empty-icon" />
              <p>Aucun résultat</p>
              <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                Aucune conversation ne correspond à "{searchQuery}"
              </span>
            </div>
          ) : (
            <div className="conversations-items">
              {filteredConversations.map((conv) => (
                <div
                  key={conv.id}
                  className={`conversation-item ${
                    selectedConversation?.id === conv.id ? "active" : ""
                  }`}
                  onClick={() => setSelectedConversation(conv)}
                >
                  <UserAvatar
                    firstName={conv.first_name}
                    lastName={conv.last_name}
                    profileImage={conv.profile_image}
                    size={48}
                    className="conversation-avatar"
                  />
                  <div className="conversation-info">
                    <div className="conversation-header-row">
                      <span className="conversation-name">
                        {conv.first_name} {conv.last_name}
                      </span>
                      <span className="conversation-time">
                        {formatTime(conv.last_message_at)}
                      </span>
                    </div>
                    <div className="conversation-preview">
                      <span className={conv.unread_count > 0 ? "unread" : ""}>
                        {conv.last_message || "Aucun message"}
                      </span>
                      {conv.unread_count > 0 && (
                        <span className="unread-badge">{conv.unread_count}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Zone de messages */}
        <div className="messages-area">
          {!selectedConversation ? (
            <div className="no-conversation-selected">
              <HiUser className="empty-icon-large" />
              <p>Sélectionnez une conversation</p>
              <span>{isStudent ? "Choisissez un enseignant pour commencer à discuter" : "Choisissez un étudiant pour commencer à discuter"}</span>
            </div>
          ) : (
            <>
              {/* Header de la conversation */}
              <div className="messages-header">
                <div className="messages-header-info">
                  <UserAvatar
                    firstName={selectedConversation.first_name}
                    lastName={selectedConversation.last_name}
                    profileImage={selectedConversation.profile_image}
                    size={48}
                    className="messages-avatar"
                  />
                  <div>
                    <h4>
                      {selectedConversation.first_name}{" "}
                      {selectedConversation.last_name}
                    </h4>
                    <span className="messages-email">
                      {selectedConversation.email}
                    </span>
                  </div>
                </div>
                <button
                  className="close-conversation-btn"
                  onClick={() => setSelectedConversation(null)}
                >
                  <HiX />
                </button>
              </div>

              {/* Liste des messages */}
              <div className="messages-list" ref={messagesContainerRef}>
                {messages.length === 0 ? (
                  <div className="no-messages">
                    <p>Aucun message dans cette conversation</p>
                    <span>Envoyez le premier message !</span>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`message-item ${
                        msg.sender_id === user?.id ? "sent" : "received"
                      }`}
                    >
                      <div className="message-bubble">
                        <p className="message-text">{msg.message}</p>
                        <span className="message-time">
                          <HiClock className="time-icon" />
                          {formatMessageTime(msg.created_at)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Formulaire d'envoi */}
              <form className="message-input-form" onSubmit={handleSendMessage}>
                <input
                  ref={messageInputRef}
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Écrivez votre message..."
                  className="message-input"
                  disabled={sending}
                />
                <button
                  type="submit"
                  className="send-message-btn"
                  disabled={!newMessage.trim() || sending}
                >
                  <HiPaperAirplane />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
});

export default InstantMessaging;
