import React, { useState, FormEvent, useRef, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI, Type } from '@google/genai';
import './index.css';

// Lista de países para el campo de nacionalidad
const countries = [
  "Afganistán", "Albania", "Alemania", "Andorra", "Angola", "Antigua y Barbuda", "Arabia Saudita", "Argelia", "Argentina", "Armenia", "Australia", "Austria", "Azerbaiyán",
  "Bahamas", "Bangladés", "Barbados", "Baréin", "Bélgica", "Belice", "Benín", "Bielorrusia", "Birmania", "Bolivia", "Bosnia y Herzegovina", "Botsuana", "Brasil", "Brunéi", "Bulgaria", "Burkina Faso", "Burundi",
  "Bután", "Cabo Verde", "Camboya", "Camerún", "Canadá", "Catar", "Chad", "Chile", "China", "Chipre", "Ciudad del Vaticano", "Colombia", "Comoras", "Corea del Norte", "Corea del Sur", "Costa de Marfil", "Costa Rica", "Croacia", "Cuba",
  "Dinamarca", "Dominica", "Ecuador", "Egipto", "El Salvador", "Emiratos Árabes Unidos", "Eritrea", "Eslovaquia", "Eslovenia", "España", "Estados Unidos", "Estonia", "Etiopía",
  "Filipinas", "Finlandia", "Fiyi", "Francia", "Gabón", "Gambia", "Georgia", "Ghana", "Granada", "Grecia", "Guatemala", "Guyana", "Guinea", "Guinea ecuatorial", "Guinea-Bisáu",
  "Haití", "Honduras", "Hungría", "India", "Indonesia", "Irak", "Irán", "Irlanda", "Islandia", "Islas Marshall", "Islas Salomón", "Israel", "Italia",
  "Jamaica", "Japón", "Jordania", "Kazajistán", "Kenia", "Kirguistán", "Kiribati", "Kuwait",
  "Laos", "Lesoto", "Letonia", "Líbano", "Liberia", "Libia", "Liechtenstein", "Lituania", "Luxemburgo",
  "Macedonia del Norte", "Madagascar", "Malasia", "Malaui", "Maldivas", "Malí", "Malta", "Marruecos", "Mauricio", "Mauritania", "México", "Micronesia", "Moldavia", "Mónaco", "Mongolia", "Montenegro", "Mozambique",
  "Namibia", "Nauru", "Nepal", "Nicaragua", "Níger", "Nigeria", "Noruega", "Nueva Zelanda",
  "Omán", "Países Bajos", "Pakistán", "Palaos", "Panamá", "Papúa Nueva Guinea", "Paraguay", "Perú", "Polonia", "Portugal",
  "Reino Unido", "República Centroafricana", "República Checa", "República del Congo", "República Democrática del Congo", "República Dominicana", "Ruanda", "Rumanía", "Rusia",
  "Samoa", "San Cristóbal y Nieves", "San Marino", "San Vicente y las Granadinad", "Santa Lucía", "Santo Tomé y Príncipe", "Senegal", "Serbia", "Seychelles", "Sierra Leona", "Singapur", "Siria", "Somalia", "Sri Lanka", "Suazilandia", "Sudáfrica", "Sudán", "Sudán del Sur", "Suecia", "Suiza", "Surinam",
  "Tailandia", "Tanzania", "Tayikistán", "Timor Oriental", "Togo", "Tonga", "Trinidad y Tobago", "Túnez", "Turkmenistán", "Turquía", "Tuvalu",
  "Ucrania", "Uganda", "Uruguay", "Uzbekistán", "Vanuatu", "Venezuela", "Vietnam",
  "Yemen", "Yibuti", "Zambia", "Zimbabué"
];

const userPositions = ["Capacitación", "Asesor", "Promotor", "Supervisor", "Supervisor líder", "Asistente"];


interface User {
    username: string;
    password: string;
    fullName: string;
    age?: number;
    dob?: string;
    phone?: string;
    nationality?: string;
    role: string;
    profilePicture?: string | null;
    coverPicture?: string | null;
    ineOrCurp?: string;
    currentPosition?: string;
    assignedSupervisor?: string;
    description?: string;
    status: 'pending' | 'approved';
}

interface CurrentUser extends User {
    email: string;
}

interface Folio {
    id: string;
    registrationDate: string;
    clientName: string;
    contactCell: string;
    email: string;
    siacFolioNumber: string;
    clientType: string;
    serviceType: string;
    requestedService: string;
    solicitedPackage: string;
    registeredBy: string;
    status?: string;
    ordenDeServicio?: string;
    numDeCliente?: string;
    zona?: string;
    fechaDePosteo?: string;
    estatusPisa?: string;
    pagado?: string;
    documents: {
        folioSiac?: string | null;
        idFront?: string | null;
        idBack?: string | null;
        curp?: string | null;
        proofOfAddress?: string | null;
        portabilityAnnex1?: string | null;
        portabilityAnnex2?: string | null;
    };
}

interface Announcement {
    id: string;
    author: string;
    authorPic?: string | null;
    date: string;
    text: string;
    image?: string | null;
}

interface PayrollDocument {
    libroDePago?: File;
    comprobante?: File;
}

interface Post {
    id: string;
    authorEmail: string;
    text: string;
    image?: string | null;
    date: string;
}

interface Message {
    id: string;
    senderEmail: string;
    receiverEmail: string;
    text: string;
    timestamp: number;
    read: boolean;
}

interface ActivityLogEntry {
    id: string;
    timestamp: number;
    userEmail: string;
    userName: string;
    action: 'login' | 'logout' | 'profile_update' | 'folio_registration';
    details?: string;
}

interface Notification {
    id: string;
    recipientEmail: string;
    type: 'message' | 'announcement' | 'approval' | 'folio';
    message: string;
    link: string; // The view to navigate to
    timestamp: number;
    read: boolean;
}


// Simple in-memory storage for users. In a real app, this would be a database.
const storedUsers: { [key: string]: User } = {
    'admin@example.com': { username: 'admin', password: 'adminpassword', fullName: 'Admin User', age: 30, dob: '1994-01-01', phone: '1234567890', nationality: 'N/A', role: 'admin', status: 'approved', coverPicture: null },
    'edgarlovera@heavenlydreams.com.mx': { 
        username: 'EdgarLovera', 
        password: 'Elovera9984', 
        fullName: 'Edgar Lovera (Creador)', 
        age: 27, 
        dob: '1997-01-19', 
        phone: '6621538398', 
        nationality: 'N/A', 
        role: 'admin', 
        status: 'approved',
        description: "Genio, millonario, playboy, filántropo, dueño y fundador de Heavenly Dreams",
        coverPicture: null
    }
};

// --- HELPER FUNCTIONS ---
const formatRelativeTime = (timestamp: number) => {
    const now = new Date();
    const seconds = Math.floor((now.getTime() - timestamp) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + "y ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + "mo ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + "d ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + "h ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + "m ago";
    return Math.floor(seconds) + "s ago";
};

const renderPositionWithStars = (position: string) => {
    const match = position.match(/(\d+)\s*estrellas?$/);
    if (!match) {
        return <span>{position}</span>;
    }
    const starCount = parseInt(match[1], 10);
    const positionName = position.replace(match[0], '').trim();
    const stars = Array.from({ length: 5 }, (_, i) => (
        <i key={i} className={`fas fa-star ${i < starCount ? 'filled' : ''}`}></i>
    ));

    return (
        <div className="position-display">
            <span>{positionName}</span>
            <div className="position-stars">{stars}</div>
        </div>
    );
};


// --- UI COMPONENTS ---
const Logo = ({ className = "" }: { className?: string }) => (
    <div className={`logo-container ${className}`}>
        <svg viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'>
            <circle cx='50' cy='50' r='48' fill='black' stroke='white' stroke-width='4' />
            <text x='50' y='56' fontFamily='-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif' font-size='45' fill='white' textAnchor='middle' dominantBaseline='middle' fontWeight='900' letter-spacing='-10'>HD</text>
        </svg>
        <span className="logo-text">HDreamsAPP</span>
    </div>
);

const FileUploadConfirmationModal = ({ fileName, onConfirm, onCancel }: { fileName: string, onConfirm: () => void, onCancel: () => void }) => (
    <div className="confirmation-modal">
        <div className="confirmation-modal-content">
            <h3>Confirmar Subida</h3>
            <p>
                ¿Estás seguro de que quieres subir el archivo <strong>{fileName}</strong>?
            </p>
            <div className="button-group">
                <button type="button" className="secondary-button" onClick={onCancel}>Cancelar</button>
                <button type="button" onClick={onConfirm}>Confirmar y Subir</button>
            </div>
        </div>
    </div>
);


// --- DASHBOARD VIEW COMPONENTS ---

const ProfileView = ({ user, folios, onLogout, onEdit, followers, likes, posts, onAddPost, onUpdateUser, users, onToggleFollow, onIncrementLike, messages, onSendMessage }: { user: CurrentUser, folios: Folio[], onLogout: () => void, onEdit: () => void, followers: { [key: string]: string[] }, likes: { [key: string]: number }, posts: Post[], onAddPost: (text: string, image: string | null) => void, onUpdateUser: (updatedData: Partial<User>, email: string) => void, users: { [key: string]: User }, onToggleFollow: (targetEmail: string) => void, onIncrementLike: (targetEmail: string) => void, messages: Message[], onSendMessage: (receiverEmail: string, text: string) => void }) => {
    const userFolios = folios.filter(f => f.registeredBy === user.fullName);

    const isCreator = user.email === 'edgarlovera@heavenlydreams.com.mx';
    const userFollowersCount = isCreator ? 10000000 : (followers[user.email] || []).length;
    const userLikesCount = isCreator ? 10000000 : (likes[user.email] || 0);

    const [postText, setPostText] = useState('');
    const [postImage, setPostImage] = useState<string | null>(null);
    const postFileInputRef = useRef<HTMLInputElement>(null);
    const coverFileInputRef = useRef<HTMLInputElement>(null);
    
    const [showFollowersModal, setShowFollowersModal] = useState(false);
    const [showFoliosModal, setShowFoliosModal] = useState(false);
    
    const [pendingFile, setPendingFile] = useState<{file: File, action: () => void} | null>(null);

    const followerList = followers[user.email] || [];
    
    const [activeTab, setActiveTab] = useState('posts');

    // --- State and logic from ChatView ---
    const [selectedChat, setSelectedChat] = useState<string | null>(null);
    const [messageText, setMessageText] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const otherUsers = Object.entries(users).filter(([email]) => email !== user.email);
    const [isChatViewActive, setIsChatViewActive] = useState(false);

    const userConversations = useMemo(() => {
        const conversations: { [key: string]: { lastMessage: Message, unreadCount: number } } = {};
        messages.forEach(msg => {
            const otherUser = msg.senderEmail === user.email ? msg.receiverEmail : msg.senderEmail;
            if (!conversations[otherUser] || msg.timestamp > conversations[otherUser].lastMessage.timestamp) {
                conversations[otherUser] = { ...conversations[otherUser], lastMessage: msg };
            }
            if (msg.receiverEmail === user.email && !msg.read) {
                conversations[otherUser] = { ...conversations[otherUser], unreadCount: (conversations[otherUser]?.unreadCount || 0) + 1 };
            }
        });
        return Object.entries(conversations).sort((a, b) => b[1].lastMessage.timestamp - a[1].lastMessage.timestamp).map(([email]) => email);
    }, [messages, user.email]);
    const chatListUsers = [...new Set([...userConversations, ...otherUsers.map(([email]) => email)])];
    const selectedUserMessages = useMemo(() => {
        if (!selectedChat) return [];
        return messages.filter(msg => (msg.senderEmail === user.email && msg.receiverEmail === selectedChat) || (msg.senderEmail === selectedChat && msg.receiverEmail === user.email)).sort((a, b) => a.timestamp - b.timestamp);
    }, [messages, selectedChat, user.email]);
     useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [selectedUserMessages]);
    const handleSendMessage = (e: FormEvent) => {
        e.preventDefault();
        if (!messageText.trim() || !selectedChat) return;
        onSendMessage(selectedChat, messageText);
        setMessageText('');
    };
    // --- End logic from ChatView ---
    
    const unreadMessagesCount = messages.filter(m => m.receiverEmail === user.email && !m.read).length;

    const userPosts = posts.filter(p => p.authorEmail === user.email);

    const handlePostSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!postText.trim() && !postImage) {
            alert('La publicación no puede estar vacía.');
            return;
        }
        onAddPost(postText, postImage);
        setPostText('');
        setPostImage(null);
        if (postFileInputRef.current) {
            postFileInputRef.current.value = '';
        }
    };

    const handlePostImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const action = () => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setPostImage(reader.result as string);
                };
                reader.readAsDataURL(file);
            };
            setPendingFile({ file, action });
            e.target.value = '';
        }
    };
    
    const handleCoverImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const action = () => {
                 const reader = new FileReader();
                reader.onloadend = () => {
                    onUpdateUser({ coverPicture: reader.result as string }, user.email);
                };
                reader.readAsDataURL(file);
            };
            setPendingFile({ file, action });
            e.target.value = '';
        }
    };
    
    const isPlaceholderEmail = (email: string) => email.endsWith('@hdreams.local');

    const renderTabContent = () => {
        switch (activeTab) {
            case 'community':
                return (
                    <>
                        <div className="community-section">
                            <h3><i className="fas fa-users"></i> Social</h3>
                            <p>Conecta con otros usuarios en la plataforma.</p>
                            <div className="socials-grid">
                                {otherUsers.map(([email, u]) => {
                                    const isFollowing = (followers[user.email] || []).includes(email);
                                    const userLikes = likes[email] || 0;
                                    return (
                                        <div key={email} className="user-social-card">
                                            <img src={u.profilePicture || 'https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/placeholder.237f3412.png'} alt={u.fullName} className="user-social-pic" />
                                            <h4>{u.fullName}</h4>
                                             <div className="user-social-stats">
                                                <div className="stat-item">
                                                    <strong>{(followers[email] || []).length}</strong>
                                                    <span>Seguidores</span>
                                                </div>
                                                <div className="stat-item">
                                                    <strong>{userLikes}</strong>
                                                    <span>Likes</span>
                                                </div>
                                            </div>
                                            <div className="user-social-actions">
                                                <button
                                                    onClick={() => onToggleFollow(email)}
                                                    className={`follow-button ${isFollowing ? 'following' : ''}`}
                                                >
                                                    {isFollowing ? 'Siguiendo' : 'Seguir'}
                                                </button>
                                                <button className="like-button" onClick={() => onIncrementLike(email)}>
                                                    <i className="fas fa-heart"></i>
                                                </button>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                        <div className="community-section">
                            <h3><i className="fas fa-comments"></i> Chat</h3>
                             <div className={`profile-chat-wrapper ${isChatViewActive ? 'mobile-chat-active' : ''}`}>
                                <div className="chat-container">
                                    <aside className="chat-sidebar">
                                        <ul className="chat-user-list">
                                            {chatListUsers.map(email => {
                                                const u = users[email];
                                                if (!u) return null;
                                                const unreadCount = messages.filter(m => m.senderEmail === email && m.receiverEmail === user.email && !m.read).length;
                                                return (
                                                    <li key={email} className={`chat-user-item ${selectedChat === email ? 'active' : ''}`}>
                                                        <button onClick={() => { setSelectedChat(email); setIsChatViewActive(true); }}>
                                                            <img src={u.profilePicture || 'https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/placeholder.237f3412.png'} alt={u.fullName} className="chat-user-pic" />
                                                            <span>{u.fullName}</span>
                                                             {unreadCount > 0 && <span className="unread-indicator"></span>}
                                                        </button>
                                                    </li>
                                                )
                                            })}
                                        </ul>
                                    </aside>
                                    <main className="chat-main">
                                        {selectedChat ? (
                                            <>
                                                <header className="chat-header">
                                                    <button className="chat-back-btn" onClick={() => setIsChatViewActive(false)}>
                                                        <i className="fas fa-arrow-left"></i>
                                                    </button>
                                                    Conversando con {users[selectedChat].fullName}
                                                </header>
                                                <div className="chat-messages">
                                                    {selectedUserMessages.map(msg => (
                                                        <div key={msg.id} className={`message-bubble ${msg.senderEmail === user.email ? 'sent' : 'received'}`}>
                                                            {msg.text}
                                                             <span className="message-timestamp">
                                                                {new Date(msg.timestamp).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                        </div>
                                                    ))}
                                                    <div ref={messagesEndRef} />
                                                </div>
                                                <form className="chat-input-form" onSubmit={handleSendMessage}>
                                                    <textarea 
                                                        value={messageText}
                                                        onChange={e => setMessageText(e.target.value)}
                                                        placeholder="Escribe un mensaje..."
                                                        rows={1}
                                                    />
                                                    <button type="submit"><i className="fas fa-paper-plane"></i></button>
                                                </form>
                                            </>
                                        ) : (
                                            <div className="no-chat-selected">
                                                <i className="fas fa-comments"></i>
                                                <h3>Selecciona un chat</h3>
                                                <p>Elige a un usuario de la lista para comenzar a chatear.</p>
                                            </div>
                                        )}
                                    </main>
                                </div>
                            </div>
                        </div>
                    </>
                );
            case 'posts':
            default:
                return (
                    <div className="profile-feed">
                        {userPosts.length > 0 ? (
                            userPosts.map(post => (
                                <div key={post.id} className="post-card">
                                    {post.image && <img src={post.image} alt="Imagen de la publicación" className="post-card-image" />}
                                    <div className="post-card-content">
                                        {post.text && <p className="post-card-text">{post.text}</p>}
                                        <p className="post-card-date">{post.date}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                             <p className="no-results">No has compartido nada todavía.</p>
                        )}
                    </div>
                );
        }
    };

    return (
        <div className="view-container profile-view">
            {pendingFile && (
                <FileUploadConfirmationModal
                    fileName={pendingFile.file.name}
                    onConfirm={() => {
                        pendingFile.action();
                        setPendingFile(null);
                    }}
                    onCancel={() => setPendingFile(null)}
                />
            )}
            {showFollowersModal && (
                <div className="stats-modal" onClick={() => setShowFollowersModal(false)}>
                    <div className="stats-modal-content" onClick={e => e.stopPropagation()}>
                        <div className="stats-modal-header">
                            <h3>Seguidores</h3>
                            <button className="stats-modal-close-btn" onClick={() => setShowFollowersModal(false)}>&times;</button>
                        </div>
                        <div className="stats-modal-body">
                            {followerList.length > 0 ? (
                                <ul className="stats-modal-list">
                                    {followerList.map(email => {
                                        const followerUser = Object.values(users).find(u => u.username.toLowerCase() === email.split('@')[0]);
                                        const followerDetails = users[email];
                                        if (!followerDetails) return null;
                                        return (
                                            <li key={email} className="stats-modal-list-item">
                                                <img src={followerDetails.profilePicture || 'https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/placeholder.237f3412.png'} alt={followerDetails.fullName} />
                                                <div className="stats-modal-list-item-info">
                                                    <strong>{followerDetails.fullName}</strong>
                                                    <span>@{followerDetails.username}</span>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            ) : (
                                <p className="no-results">Aún no tienes seguidores.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
            
             {showFoliosModal && (
                <div className="stats-modal" onClick={() => setShowFoliosModal(false)}>
                    <div className="stats-modal-content" onClick={e => e.stopPropagation()}>
                        <div className="stats-modal-header">
                            <h3>Folios Registrados</h3>
                            <button className="stats-modal-close-btn" onClick={() => setShowFoliosModal(false)}>&times;</button>
                        </div>
                        <div className="stats-modal-body">
                            {userFolios.length > 0 ? (
                                <ul className="stats-modal-list">
                                    {userFolios.map(folio => (
                                        <li key={folio.id} className="stats-modal-list-item">
                                             <div className="stats-modal-list-item-info">
                                                <strong>{folio.clientName}</strong>
                                                <span>{folio.registrationDate} - {folio.siacFolioNumber}</span>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="no-results">No has registrado ningún folio.</p>
                            )}
                        </div>
                    </div>
                </div>
            )}


            <div className="profile-card">
                <div 
                    className="profile-header"
                    style={{
                        backgroundImage: user.coverPicture
                            ? `url(${user.coverPicture})`
                            : 'linear-gradient(135deg, var(--primary-color), #f0ad4e)',
                    }}
                >
                     <input
                        type="file"
                        ref={coverFileInputRef}
                        onChange={handleCoverImageUpload}
                        style={{ display: 'none' }}
                        accept="image/*"
                    />
                    <button className="cover-upload-trigger" onClick={() => coverFileInputRef.current?.click()}>
                        <i className="fas fa-camera"></i> Cambiar Portada
                    </button>
                </div>
                <div className="profile-picture-container">
                    <img
                        src={user.profilePicture || 'https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/placeholder.237f3412.png'}
                        alt="Foto de perfil"
                        className="profile-picture-display"
                    />
                </div>
                <div className="profile-main-info">
                    <h2>{user.fullName}</h2>
                    <p className="username">@{user.username}</p>
                    <div className="profile-badges">
                         <span className={`status-badge ${user.status}`}>{user.status === 'approved' ? 'Aprobado' : 'Pendiente'}</span>
                         <span className={`role-badge ${user.role}`}>{user.role === 'admin' ? 'Administrador' : 'Usuario'}</span>
                    </div>
                </div>
                
                <div className="profile-description">
                    <p>{user.description || 'Este usuario todavía no ha añadido una descripción.'}</p>
                </div>

                <div className="profile-stats">
                    <button className="stat-item clickable" onClick={() => setShowFoliosModal(true)}>
                        <strong>{userFolios.length}</strong>
                        <span>Folios Registrados</span>
                    </button>
                    <button className="stat-item clickable" onClick={() => setShowFollowersModal(true)}>
                        <strong>{userFollowersCount.toLocaleString('es-ES')}</strong>
                        <span>Seguidores</span>
                    </button>
                    <div className="stat-item">
                        <strong>{userLikesCount.toLocaleString('es-ES')}</strong>
                        <span>Likes</span>
                    </div>
                </div>

                <div className="profile-info-section">
                    <div className="profile-info-card">
                        <h3><i className="fas fa-address-card"></i> Información de Contacto</h3>
                        <ul>
                            <li><i className="fas fa-envelope"></i><span>{isPlaceholderEmail(user.email) ? 'No especificado' : user.email}</span></li>
                            <li><i className="fas fa-phone"></i><span>{user.phone || 'No especificado'}</span></li>
                            <li><i className="fas fa-calendar-alt"></i><span>{user.dob ? new Date(user.dob).toLocaleDateString('es-ES', { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' }) : 'No especificado'}</span></li>
                            <li><i className="fas fa-id-card"></i><span>{user.ineOrCurp || 'No especificado'}</span></li>
                        </ul>
                    </div>
                    {(user.currentPosition || user.assignedSupervisor) && (
                        <div className="profile-info-card">
                            <h3><i className="fas fa-briefcase"></i> Información de Empleo</h3>
                            <ul>
                                {user.currentPosition && <li><i className="fas fa-user-tie"></i>{renderPositionWithStars(user.currentPosition)}</li>}
                                {user.assignedSupervisor && <li><i className="fas fa-user-shield"></i><span>{user.assignedSupervisor}</span></li>}
                            </ul>
                        </div>
                    )}
                </div>

                <div className="profile-actions">
                    <button onClick={onEdit} className="secondary-button">Editar Perfil</button>
                    <button onClick={onLogout} className="logout-button">Cerrar sesión</button>
                </div>
            </div>

            <div className="create-post-card">
                <h3>Crear Publicación</h3>
                <form onSubmit={handlePostSubmit} className="create-post-form">
                    <textarea
                        value={postText}
                        onChange={(e) => setPostText(e.target.value)}
                        placeholder={`¿Qué estás pensando, ${user.fullName.split(' ')[0]}?`}
                    ></textarea>
                    {postImage && (
                        <div className="image-preview small-preview" style={{ marginBottom: '1rem' }}>
                            <img src={postImage} alt="Vista previa de la publicación" />
                        </div>
                    )}
                    <div className="button-group">
                         <input
                            type="file"
                            ref={postFileInputRef}
                            onChange={handlePostImageUpload}
                            style={{ display: 'none' }}
                            accept="image/*"
                        />
                        <button type="button" className="secondary-button" onClick={() => postFileInputRef.current?.click()}>
                            <i className="fas fa-camera"></i> {postImage ? 'Cambiar Foto' : 'Añadir Foto'}
                        </button>
                        <button type="submit">Compartir</button>
                    </div>
                </form>
            </div>

            <div className="profile-content-tabs">
                <button
                    className={`profile-tab-btn ${activeTab === 'posts' ? 'active' : ''}`}
                    onClick={() => setActiveTab('posts')}
                >
                    <i className="fas fa-th-large"></i> Publicaciones
                </button>
                <button
                    className={`profile-tab-btn ${activeTab === 'community' ? 'active' : ''}`}
                    onClick={() => setActiveTab('community')}
                >
                    <i className="fas fa-users"></i> Comunidad
                    {unreadMessagesCount > 0 && <span className="notification-badge">{unreadMessagesCount}</span>}
                </button>
            </div>
            
            <div className="profile-tab-content">
                {renderTabContent()}
            </div>
        </div>
    );
};

const EditProfileView = ({ user, onUpdateUser, onCancel, openCamera }: { user: CurrentUser, onUpdateUser: (updatedData: Partial<User>, email: string) => void, onCancel: () => void, openCamera: (cb: (dataUrl: string) => void) => void }) => {
    const [fullName, setFullName] = useState(user.fullName);
    const [age, setAge] = useState(user.age?.toString() || '');
    const [dob, setDob] = useState(user.dob || '');
    const [phone, setPhone] = useState(user.phone || '');
    const [nationality, setNationality] = useState(user.nationality || '');
    const [profilePicture, setProfilePicture] = useState<string | null>(user.profilePicture || null);
    const [coverPicture, setCoverPicture] = useState<string | null>(user.coverPicture || null);
    const [ineOrCurp, setIneOrCurp] = useState(user.ineOrCurp || '');
    const [description, setDescription] = useState(user.description || '');
    const profileFileInputRef = useRef<HTMLInputElement>(null);
    const coverFileInputRef = useRef<HTMLInputElement>(null);
    const [pendingFile, setPendingFile] = useState<{file: File, action: () => void} | null>(null);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        const updatedData: Partial<User> = {
            fullName,
            age: age ? Number(age) : undefined,
            dob,
            phone,
            nationality,
            profilePicture,
            coverPicture,
            ineOrCurp,
            description,
        };
        onUpdateUser(updatedData, user.email);
    };

    const handleProfileImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const action = () => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setProfilePicture(reader.result as string);
                };
                reader.readAsDataURL(file);
            };
            setPendingFile({ file, action });
            e.target.value = '';
        }
    };
    
    const handleCoverImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
             const action = () => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setCoverPicture(reader.result as string);
                };
                reader.readAsDataURL(file);
            };
            setPendingFile({ file, action });
            e.target.value = '';
        }
    };

    return (
        <div className="view-container">
             {pendingFile && (
                <FileUploadConfirmationModal
                    fileName={pendingFile.file.name}
                    onConfirm={() => {
                        pendingFile.action();
                        setPendingFile(null);
                    }}
                    onCancel={() => setPendingFile(null)}
                />
            )}
            <h2><i className="fas fa-user-edit"></i> Editar Perfil</h2>
            <form onSubmit={handleSubmit}>
                <fieldset>
                    <legend>Imágenes de Perfil</legend>
                    <div className="form-grid-2-col">
                        <div className="form-group">
                            <label>Foto de Portada</label>
                            <div className="cover-picture-preview" style={{ backgroundImage: coverPicture ? `url(${coverPicture})` : 'none' }}>
                                {!coverPicture && <span>Sube una foto de portada</span>}
                            </div>
                            <input type="file" ref={coverFileInputRef} onChange={handleCoverImageUpload} style={{ display: 'none' }} accept="image/*" />
                            <div className="button-group centered" style={{ marginTop: '0.5rem' }}>
                                 <button type="button" className="secondary-button" onClick={() => coverFileInputRef.current?.click()} data-tooltip="Subir desde galería">
                                    <i className="fas fa-image"></i> Galería
                                </button>
                                <button type="button" className="secondary-button" onClick={() => openCamera(setCoverPicture)} data-tooltip="Usar la cámara">
                                    <i className="fas fa-camera"></i> Cámara
                                </button>
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Foto de Perfil</label>
                            <div className="profile-picture-section">
                                <div className="profile-picture-preview">
                                    <img src={profilePicture || 'https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/placeholder.237f3412.png'} alt="Vista previa" />
                                </div>
                                <input type="file" ref={profileFileInputRef} onChange={handleProfileImageUpload} style={{ display: 'none' }} accept="image/*" />
                                <div className="button-group centered" style={{ marginTop: '0.5rem' }}>
                                    <button type="button" className="secondary-button" onClick={() => profileFileInputRef.current?.click()} data-tooltip="Subir desde galería">
                                        <i className="fas fa-image"></i> Galería
                                    </button>
                                    <button type="button" className="secondary-button" onClick={() => openCamera(setProfilePicture)} data-tooltip="Usar la cámara">
                                        <i className="fas fa-camera"></i> Cámara
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </fieldset>

                <fieldset>
                    <legend>Información Principal</legend>
                    <div className="form-group">
                        <label>Nombre Completo</label>
                        <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label>Descripción</label>
                        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Habla un poco sobre ti..." rows={4}></textarea>
                    </div>
                </fieldset>

                <fieldset>
                    <legend>Datos Personales</legend>
                    <div className="form-grid-2-col">
                         <div className="form-group">
                            <label>Edad</label>
                            <input type="number" value={age} onChange={(e) => setAge(e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label>Fecha de Nacimiento</label>
                            <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Teléfono</label>
                        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label>Nacionalidad</label>
                        <select value={nationality} onChange={(e) => setNationality(e.target.value)} >
                            <option value="">Seleccione un país...</option>
                            {countries.map(country => <option key={country} value={country}>{country}</option>)}
                        </select>
                    </div>
                    <div className="form-group" data-tooltip="Ingresa tu Clave Única de Registro de Población o el identificador de tu credencial para votar.">
                        <label>INE o CURP</label>
                        <input type="text" value={ineOrCurp} onChange={(e) => setIneOrCurp(e.target.value)} />
                    </div>
                </fieldset>

                <div className="button-group">
                    <button type="button" onClick={onCancel} className="secondary-button">Cancelar</button>
                    <button type="submit">Guardar Cambios</button>
                </div>
            </form>
        </div>
    );
};


const FoliosView = ({ user, folios, onAddFolio, users, onUploadPayrollDocs }: { user: User, folios: Folio[], onAddFolio: (folio: Folio) => void, users: { [key: string]: User }, onUploadPayrollDocs: (key: string, docs: PayrollDocument) => void }) => {
    const [clientName, setClientName] = useState('');
    const [contactCell, setContactCell] = useState('');
    const [email, setEmail] = useState('');
    const [siacFolioNumber, setSiacFolioNumber] = useState('');
    const [isLoadingOcr, setIsLoadingOcr] = useState(false);
    const [ocrError, setOcrError] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [siacFolioError, setSiacFolioError] = useState('');
    const [pendingFile, setPendingFile] = useState<{file: File, action: () => void} | null>(null);
    
    const [clientType, setClientType] = useState('residencial');
    const [serviceType, setServiceType] = useState('servicioNuevo');
    const [requestedService, setRequestedService] = useState('doblePlay');
    const [solicitedPackage, setSolicitedPackage] = useState('');
    
    const [idType, setIdType] = useState('ine');
    const [documents, setDocuments] = useState<Folio['documents']>({});
    
    const [selectedUser, setSelectedUser] = useState('');
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedWeek, setSelectedWeek] = useState(1);
    const [libroFile, setLibroFile] = useState<File | null>(null);
    const [comprobanteFile, setComprobanteFile] = useState<File | null>(null);
    const docLibroInputRef = useRef<HTMLInputElement>(null);
    const docComprobanteInputRef = useRef<HTMLInputElement>(null);

    const years = Array.from({ length: 2050 - 2020 + 1 }, (_, i) => 2020 + i).reverse();
    const weeks = Array.from({ length: 52 }, (_, i) => i + 1);

    const today = new Date();
    const formattedDate = today.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
    
    const recentFolios = useMemo(() => {
        return folios
            .filter(f => f.registeredBy === user.fullName)
            .sort((a, b) => parseInt(b.id.split('-')[1]) - parseInt(a.id.split('-')[1]))
            .slice(0, 10);
    }, [folios, user.fullName]);

    const resetForm = () => {
        setClientName(''); setContactCell(''); setEmail(''); setSiacFolioNumber('');
        setOcrError(''); setSiacFolioError(''); setClientType('residencial');
        setServiceType('servicioNuevo'); setRequestedService('doblePlay');
        setSolicitedPackage(''); setIdType('ine'); setDocuments({});
        if(fileInputRef.current) fileInputRef.current.value = '';
    }

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (siacFolioNumber.trim()) {
            const existingFolio = folios.find(f => f.siacFolioNumber && f.siacFolioNumber.trim().toLowerCase() === siacFolioNumber.trim().toLowerCase());
            if (existingFolio) {
                setSiacFolioError(`Este Folio SIAC ya fue registrado por ${existingFolio.registeredBy} el ${existingFolio.registrationDate}.`);
                return;
            }
        }
        const newFolio: Folio = {
            id: `F-${Date.now()}`, registrationDate: new Date().toLocaleDateString('es-ES'),
            clientName, contactCell, email, siacFolioNumber, clientType, serviceType,
            requestedService: (serviceType === 'servicioNuevo' || serviceType === 'winback') ? requestedService : 'N/A',
            solicitedPackage, status: 'Registrado', registeredBy: user.fullName, documents: documents,
        };
        onAddFolio(newFolio);
        alert('Folio registrado con éxito!');
        resetForm();
    };
    
    const handlePayrollDocSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUser) { alert('Por favor, seleccione un usuario.'); return; }
        if (!libroFile && !comprobanteFile) { alert('Por favor, suba al menos un documento.'); return; }
        const key = `${selectedUser}-${selectedYear}-${selectedWeek}`;
        const docs: PayrollDocument = {};
        if (libroFile) docs.libroDePago = libroFile;
        if (comprobanteFile) docs.comprobante = comprobanteFile;
        onUploadPayrollDocs(key, docs);
        alert(`Documentos para ${users[selectedUser].fullName} (Semana ${selectedWeek}, ${selectedYear}) subidos con éxito.`);
        setSelectedUser(''); setLibroFile(null); setComprobanteFile(null);
        if(docLibroInputRef.current) docLibroInputRef.current.value = '';
        if(docComprobanteInputRef.current) docComprobanteInputRef.current.value = '';
    };

    const doblePlayPackages = ["Doble Play $ 389 – 80 megas", "Doble Play $ 435 – 100 megas", "Doble Play $ 499 – 150 megas", "Doble Play $ 599 – 250 megas", "Doble Play $ 649 – 350 megas", "Doble Play $ 725 – 500 megas", "Doble Play $ 1399 – 1000 megas"];
    const soloInternetPackages = ["Solo Internet $ 349 – 80 megas", "Solo Internet $ 399 – 100 megas", "Solo Internet $ 449 – 150 megas", "Solo Internet $ 549 – 350 megas", "Solo Internet $ 649 – 500 megas"];
    const doblePlayNegocioPackages = ["Doble Play Negocio $ 399 – 80 megas", "Doble Play Negocio $ 549 – 150 megas", "Doble Play Negocio $ 649 – 250 megas", "Doble Play Negocio $ 799 – 350 megas", "Doble Play Negocio $ 999 – 500 megas", "Doble Play Negocio $ 1499 – 750 megas (2 líneas telefónicas)", "Doble Play Negocio $ 1789 – 750 megas (4 líneas telefónicas)", "Doble Play Negocio $ 2289 – 1000 megas"];
    const soloInternetNegocioPackages = ["Solo Internet Negocio $ 349 – 80 megas", "Solo Internet Negocio $ 399 – 100 megas", "Solo Internet Negocio $ 449 – 150 megas", "Solo Internet Negocio $ 499 – 250 megas", "Solo Internet Negocio $ 549 – 350 megas", "Solo Internet Negocio $ 649 – 500 megas", "Solo Internet Negocio $ 899 – 750 megas"];

    const showDoblePlayPackages = clientType === 'residencial' && (serviceType === 'portabilidad' || ((serviceType === 'servicioNuevo' || serviceType === 'winback') && requestedService === 'doblePlay'));
    const showSoloInternetPackages = clientType === 'residencial' && (serviceType === 'servicioNuevo' || serviceType === 'winback') && requestedService === 'soloInternet';
    const showDoblePlayNegocioPackages = clientType === 'negocio' && (serviceType === 'portabilidad' || ((serviceType === 'servicioNuevo' || serviceType === 'winback') && requestedService === 'doblePlay'));
    const showSoloInternetNegocioPackages = clientType === 'negocio' && (serviceType === 'servicioNuevo' || serviceType === 'winback') && requestedService === 'soloInternet';

    useEffect(() => { setSolicitedPackage(''); }, [showDoblePlayPackages, showSoloInternetPackages, showDoblePlayNegocioPackages, showSoloInternetNegocioPackages]);

    const scanImageForDetails = async (imageDataUrl: string) => {
        setIsLoadingOcr(true); setOcrError(''); setClientName(''); setContactCell('');
        setEmail(''); setSiacFolioNumber(''); setSiacFolioError('');
        if (!process.env.API_KEY) {
            setOcrError("La clave API de Gemini no está configurada."); setIsLoadingOcr(false); return;
        }
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const base64Data = imageDataUrl.split(',')[1];
            const mimeType = imageDataUrl.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/)?.[1] || 'image/jpeg';
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: { parts: [{ inlineData: { mimeType, data: base64Data } }, { text: `From the image provided, extract the client's full name, contact phone number, email address, and SIAC folio number. Please provide the output as a JSON object with the keys "clientName", "contactCell", "email", and "siacFolioNumber". If any piece of information cannot be found, its corresponding value should be an empty string.` }] },
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            clientName: { type: Type.STRING }, contactCell: { type: Type.STRING },
                            email: { type: Type.STRING }, siacFolioNumber: { type: Type.STRING },
                        }
                    }
                }
            });
            const extractedData = JSON.parse(response.text);
            if (extractedData) {
                setClientName(extractedData.clientName || '');
                setContactCell(extractedData.contactCell || '');
                setEmail(extractedData.email || '');
                setSiacFolioNumber(extractedData.siacFolioNumber || '');
                if (!Object.values(extractedData).some(v => v)) {
                    setOcrError('No se pudo extraer información clave. Verifique la imagen o ingrese los datos manualmente.');
                }
            } else { setOcrError('No se pudieron extraer los datos. Por favor, ingréselos manualmente.'); }
        } catch (error) {
            console.error("Error during OCR process:", error);
            setOcrError('Ocurrió un error al procesar la imagen. Por favor, intente de nuevo o ingrese los datos manualmente.');
        } finally { setIsLoadingOcr(false); }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const action = () => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    const imageDataUrl = reader.result as string;
                    setDocuments(prev => ({...prev, folioSiac: imageDataUrl}));
                    scanImageForDetails(imageDataUrl);
                };
                reader.readAsDataURL(file);
            };
            setPendingFile({ file, action }); e.target.value = '';
        }
    };
    
    const handleGenericImageUpload = (e: React.ChangeEvent<HTMLInputElement>, docType: keyof Folio['documents']) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const action = () => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setDocuments(prev => ({ ...prev, [docType]: reader.result as string }));
                };
                reader.readAsDataURL(file);
            };
            setPendingFile({ file, action }); e.target.value = '';
        }
    };
    
    const handlePayrollFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'libro' | 'comprobante') => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const action = () => {
                if (type === 'libro') setLibroFile(file); else setComprobanteFile(file);
            };
            setPendingFile({ file, action }); e.target.value = '';
        }
    };

    return (
        <div className="view-container">
            {pendingFile && <FileUploadConfirmationModal fileName={pendingFile.file.name} onConfirm={() => { pendingFile.action(); setPendingFile(null); }} onCancel={() => setPendingFile(null)} />}
            <h2><i className="fas fa-file-alt"></i> Registro de Folios</h2>
            <div className="view-header-info"><p><strong>Usuario:</strong> {user.fullName}</p><p><strong>Fecha:</strong> {formattedDate}</p></div>
            <form onSubmit={handleSubmit}>
                <fieldset>
                    <legend>Captura de Folio SIAC</legend>
                    <div className="form-group">
                        <label htmlFor="folio-siac-upload">Subir Imagen del Folio</label>
                        <p className="form-hint">El sistema intentará rellenar los datos del cliente automáticamente.</p>
                        <div className="image-upload-container">
                            <input type="file" id="folio-siac-upload" ref={fileInputRef} onChange={handleImageUpload} style={{ display: 'none' }} accept="image/*" />
                            <button type="button" className="secondary-button" onClick={() => fileInputRef.current?.click()} disabled={isLoadingOcr} data-tooltip="Sube una foto del Folio SIAC para autocompletar los datos del cliente."><i className="fas fa-upload"></i> {documents.folioSiac ? 'Cambiar Imagen' : 'Subir Imagen'}</button>
                            {documents.folioSiac && <div className="image-preview"><img src={documents.folioSiac} alt="Vista previa del folio" /></div>}
                        </div>
                    </div>
                    {isLoadingOcr && <div className="loading-indicator"><i className="fas fa-spinner fa-spin"></i> Escaneando imagen...</div>}
                    {ocrError && <p className="error">{ocrError}</p>}
                </fieldset>

                <fieldset>
                    <legend>Datos del Cliente</legend>
                    <div className="form-grid-2-col">
                        <div className="form-group"><label>Nombre del Cliente</label><input type="text" value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Se autocompletará" required /></div>
                        <div className="form-group"><label>Cel Contacto</label><input type="tel" value={contactCell} onChange={e => setContactCell(e.target.value)} placeholder="Se autocompletará" required/></div>
                    </div>
                    <div className="form-group"><label>Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Se autocompletará" required/></div>
                    <div className="form-group"><label>Folio SIAC</label><input type="text" value={siacFolioNumber} onChange={e => { setSiacFolioNumber(e.target.value); setSiacFolioError(''); }} placeholder="Se autocompletará" className={siacFolioError ? 'input-error' : ''} />{siacFolioError && <p className="field-error">{siacFolioError}</p>}</div>
                </fieldset>

                <fieldset>
                    <legend>Detalles del Servicio</legend>
                    <div className="form-grid-2-col">
                        <div className="form-group"><label>Tipo de cliente</label><select value={clientType} onChange={e => setClientType(e.target.value)}><option value="residencial">Residencial</option><option value="negocio">Negocio</option></select></div>
                        <div className="form-group"><label>Tipo de servicio</label><select value={serviceType} onChange={e => setServiceType(e.target.value)}><option value="servicioNuevo">Servicio Nuevo</option><option value="portabilidad">Portabilidad</option><option value="winback">Winback</option></select></div>
                    </div>
                    {(serviceType === 'servicioNuevo' || serviceType === 'winback') && <div className="form-group"><label>Servicio solicitado</label><select value={requestedService} onChange={e => setRequestedService(e.target.value)}><option value="doblePlay">Doble Play</option><option value="soloInternet">Solo Internet</option></select></div>}
                    <div className="form-group">
                        <label>Paquete solicitado</label>
                        {showDoblePlayPackages ? <select value={solicitedPackage} onChange={e => setSolicitedPackage(e.target.value)}><option value="">Seleccione un paquete</option>{doblePlayPackages.map(pkg => <option key={pkg} value={pkg}>{pkg}</option>)}</select> :
                         showSoloInternetPackages ? <select value={solicitedPackage} onChange={e => setSolicitedPackage(e.target.value)}><option value="">Seleccione un paquete</option>{soloInternetPackages.map(pkg => <option key={pkg} value={pkg}>{pkg}</option>)}</select> :
                         showDoblePlayNegocioPackages ? <select value={solicitedPackage} onChange={e => setSolicitedPackage(e.target.value)}><option value="">Seleccione un paquete</option>{doblePlayNegocioPackages.map(pkg => <option key={pkg} value={pkg}>{pkg}</option>)}</select> :
                         showSoloInternetNegocioPackages ? <select value={solicitedPackage} onChange={e => setSolicitedPackage(e.target.value)}><option value="">Seleccione un paquete</option>{soloInternetNegocioPackages.map(pkg => <option key={pkg} value={pkg}>{pkg}</option>)}</select> :
                         <input type="text" value={solicitedPackage} onChange={e => setSolicitedPackage(e.target.value)} placeholder="Ej. 100 Megas, Paquete Básico"/>}
                    </div>
                </fieldset>
                
                <fieldset>
                    <legend>Documentación</legend>
                    <div className="form-group"><label>Identificación</label><div className="radio-group"><label><input type="radio" name="idType" value="ine" checked={idType === 'ine'} onChange={() => setIdType('ine')} /> INE</label><label><input type="radio" name="idType" value="curp" checked={idType === 'curp'} onChange={() => setIdType('curp')} /> CURP</label></div></div>
                    {idType === 'ine' && <div className="form-grid-2-col">
                        <div className="form-group"><label>INE (Frente)</label><div className="image-upload-container"><input type="file" id="id-front-upload" onChange={(e) => handleGenericImageUpload(e, 'idFront')} style={{ display: 'none' }} accept="image/*" /><button type="button" className="secondary-button" onClick={() => document.getElementById('id-front-upload')?.click()} data-tooltip="Subir parte frontal del INE"><i className="fas fa-upload"></i> {documents.idFront ? 'Cambiar' : 'Subir'}</button>{documents.idFront && <div className="image-preview small-preview"><img src={documents.idFront} alt="Vista previa" /></div>}</div></div>
                        <div className="form-group"><label>INE (Atrás)</label><div className="image-upload-container"><input type="file" id="id-back-upload" onChange={(e) => handleGenericImageUpload(e, 'idBack')} style={{ display: 'none' }} accept="image/*" /><button type="button" className="secondary-button" onClick={() => document.getElementById('id-back-upload')?.click()} data-tooltip="Subir parte trasera del INE"><i className="fas fa-upload"></i> {documents.idBack ? 'Cambiar' : 'Subir'}</button>{documents.idBack && <div className="image-preview small-preview"><img src={documents.idBack} alt="Vista previa" /></div>}</div></div>
                    </div>}
                    {idType === 'curp' && <div className="form-group"><label>CURP</label><div className="image-upload-container"><input type="file" id="curp-upload" onChange={(e) => handleGenericImageUpload(e, 'curp')} style={{ display: 'none' }} accept="image/*" /><button type="button" className="secondary-button" onClick={() => document.getElementById('curp-upload')?.click()} data-tooltip="Subir imagen del CURP"><i className="fas fa-upload"></i> {documents.curp ? 'Cambiar' : 'Subir'}</button>{documents.curp && <div className="image-preview small-preview"><img src={documents.curp} alt="Vista previa" /></div>}</div></div>}
                    <div className="form-group"><label>Comprobante de Domicilio (Opcional)</label><div className="image-upload-container"><input type="file" id="address-proof-upload" onChange={(e) => handleGenericImageUpload(e, 'proofOfAddress')} style={{ display: 'none' }} accept="image/*" /><button type="button" className="secondary-button" onClick={() => document.getElementById('address-proof-upload')?.click()} data-tooltip="Subir recibo de luz, agua, etc."><i className="fas fa-upload"></i> {documents.proofOfAddress ? 'Cambiar' : 'Subir'}</button>{documents.proofOfAddress && <div className="image-preview small-preview"><img src={documents.proofOfAddress} alt="Vista previa" /></div>}</div></div>
                    {serviceType === 'portabilidad' && <><h4>Anexo de Portabilidad</h4><div className="form-grid-2-col">
                        <div className="form-group"><label>Anexo 1</label><div className="image-upload-container"><input type="file" id="portability-1-upload" onChange={(e) => handleGenericImageUpload(e, 'portabilityAnnex1')} style={{ display: 'none' }} accept="image/*" /><button type="button" className="secondary-button" onClick={() => document.getElementById('portability-1-upload')?.click()}><i className="fas fa-upload"></i> {documents.portabilityAnnex1 ? 'Cambiar' : 'Subir'}</button>{documents.portabilityAnnex1 && <div className="image-preview small-preview"><img src={documents.portabilityAnnex1} alt="Vista previa" /></div>}</div></div>
                        <div className="form-group"><label>Anexo 2</label><div className="image-upload-container"><input type="file" id="portability-2-upload" onChange={(e) => handleGenericImageUpload(e, 'portabilityAnnex2')} style={{ display: 'none' }} accept="image/*" /><button type="button" className="secondary-button" onClick={() => document.getElementById('portability-2-upload')?.click()}><i className="fas fa-upload"></i> {documents.portabilityAnnex2 ? 'Cambiar' : 'Subir'}</button>{documents.portabilityAnnex2 && <div className="image-preview small-preview"><img src={documents.portabilityAnnex2} alt="Vista previa" /></div>}</div></div>
                    </div></>}
                </fieldset>
                <div className="button-group"><button type="submit" disabled={isLoadingOcr}>Registrar Folio</button></div>
            </form>

            <div className="recent-folios-section">
                <h3><i className="fas fa-history"></i> Últimos 10 Folios Registrados</h3>
                {recentFolios.length > 0 ? (
                    <div className="table-container">
                        <table className="folios-table">
                            <thead><tr><th>Fecha</th><th>Nombre Cliente</th><th>Folio SIAC</th></tr></thead>
                            <tbody>{recentFolios.map(folio => (<tr key={folio.id}><td data-label="Fecha">{folio.registrationDate}</td><td data-label="Nombre Cliente">{folio.clientName}</td><td data-label="Folio SIAC">{folio.siacFolioNumber}</td></tr>))}</tbody>
                        </table>
                    </div>
                ) : <p className="no-results">Aún no has registrado ningún folio.</p>}
            </div>
            
            {user.role === 'admin' && (
            <div className="cp-section" style={{ marginTop: '2.5rem' }}>
                 <h3>Administración de Nóminas</h3>
                 <p>Suba el 'Libro de Pago' y/o el 'Comprobante de Transferencia' para un usuario, año y semana específicos.</p>
                 <form onSubmit={handlePayrollDocSubmit} className="payroll-doc-form">
                     <fieldset>
                        <legend>Selección de Período</legend>
                        <div className="form-group"><label>Usuario</label><select value={selectedUser} onChange={e => setSelectedUser(e.target.value)} required><option value="">Seleccione un usuario...</option>{Object.entries(users).map(([email, user]: [string, User]) => (user.role === 'user' && <option key={email} value={email}>{user.fullName}</option>))}</select></div>
                        <div className="form-grid-2-col"><div className="form-group"><label>Año</label><select value={selectedYear} onChange={e => setSelectedYear(Number(e.target.value))}>{years.map(y => <option key={y} value={y}>{y}</option>)}</select></div><div className="form-group"><label>Semana</label><select value={selectedWeek} onChange={e => setSelectedWeek(Number(e.target.value))}>{weeks.map(w => <option key={w} value={w}>{w}</option>)}</select></div></div>
                     </fieldset>
                     <fieldset>
                         <legend>Carga de Documentos</legend>
                         <div className="form-grid-2-col"><div className="form-group"><label>Libro de Pago</label><div className="file-input-wrapper"><input type="file" id="doc-libro-upload" ref={docLibroInputRef} onChange={e => handlePayrollFileUpload(e, 'libro')} style={{display: 'none'}} /><button type="button" className="secondary-button" onClick={() => docLibroInputRef.current?.click()}>Seleccionar</button>{libroFile && <span className="file-name-display">{libroFile.name}</span>}</div></div><div className="form-group"><label>Comprobante</label><div className="file-input-wrapper"><input type="file" id="doc-comprobante-upload" ref={docComprobanteInputRef} onChange={e => handlePayrollFileUpload(e, 'comprobante')} style={{display: 'none'}} /><button type="button" className="secondary-button" onClick={() => docComprobanteInputRef.current?.click()}>Seleccionar</button>{comprobanteFile && <span className="file-name-display">{comprobanteFile.name}</span>}</div></div></div>
                     </fieldset>
                     <button type="submit">Subir Documentos</button>
                 </form>
             </div>
            )}
        </div>
    );
};

const FolioStatusUpdateModal = ({ folio, onUpdate, onClose }: { folio: Folio, onUpdate: (newStatus: string) => void, onClose: () => void }) => {
    const [status, setStatus] = useState(folio.status || '');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        onUpdate(status);
    };

    return (
        <div className="confirmation-modal">
            <div className="confirmation-modal-content">
                <h3>Actualizar Estado del Folio</h3>
                <p><strong>Cliente:</strong> {folio.clientName}</p>
                <p><strong>Folio SIAC:</strong> {folio.siacFolioNumber}</p>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Nuevo Estado</label>
                        <input type="text" value={status} onChange={(e) => setStatus(e.target.value)} placeholder="Ej: Instalado, Cancelado" required />
                    </div>
                    <div className="button-group">
                        <button type="button" className="secondary-button" onClick={onClose}>Cancelar</button>
                        <button type="submit">Guardar</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const BuscarFoliosView = ({ folios, user, onUpdateFolioStatus }: { folios: Folio[], user: CurrentUser, onUpdateFolioStatus: (folioId: string, newStatus: string) => void }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [clientTypeFilter, setClientTypeFilter] = useState('all');
    const [serviceTypeFilter, setServiceTypeFilter] = useState('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [numDeClienteFilter, setNumDeClienteFilter] = useState('');
    const [ordenDeServicioFilter, setOrdenDeServicioFilter] = useState('');
    const [zonaFilter, setZonaFilter] = useState('');
    const [pagadoFilter, setPagadoFilter] = useState('');

    const [appliedFilters, setAppliedFilters] = useState({ 
        searchTerm: '', clientType: 'all', serviceType: 'all', start: '', end: '',
        numDeCliente: '', ordenDeServicio: '', zona: '', pagado: '',
    });

    const [folioToUpdate, setFolioToUpdate] = useState<Folio | null>(null);
    const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
    const [showMobileFilters, setShowMobileFilters] = useState(false);

    const handleSearch = () => {
        setAppliedFilters({
            searchTerm, clientType: clientTypeFilter, serviceType: serviceTypeFilter,
            start: startDate, end: endDate, numDeCliente: numDeClienteFilter,
            ordenDeServicio: ordenDeServicioFilter, zona: zonaFilter, pagado: pagadoFilter,
        });
        setShowMobileFilters(false);
    };

    const filteredFolios = useMemo(() => {
        return folios.filter(folio => {
            const lowerSearchTerm = appliedFilters.searchTerm.toLowerCase();
            const matchesSearchTerm = (!appliedFilters.searchTerm ||
                Object.values(folio).some(val => typeof val === 'string' && val.toLowerCase().includes(lowerSearchTerm)));
            const matchesClientType = appliedFilters.clientType === 'all' || folio.clientType === appliedFilters.clientType;
            const matchesServiceType = appliedFilters.serviceType === 'all' || folio.serviceType === appliedFilters.serviceType;
            const matchesNumDeCliente = !appliedFilters.numDeCliente || (folio.numDeCliente && folio.numDeCliente.toLowerCase().includes(appliedFilters.numDeCliente.toLowerCase()));
            const matchesOrdenDeServicio = !appliedFilters.ordenDeServicio || (folio.ordenDeServicio && folio.ordenDeServicio.toLowerCase().includes(appliedFilters.ordenDeServicio.toLowerCase()));
            const matchesZona = !appliedFilters.zona || (folio.zona && folio.zona.toLowerCase().includes(appliedFilters.zona.toLowerCase()));
            const matchesPagado = !appliedFilters.pagado || (folio.pagado && folio.pagado.toLowerCase().includes(appliedFilters.pagado.toLowerCase()));
            let matchesDate = true;
            if (appliedFilters.start || appliedFilters.end) {
                const [day, month, year] = folio.registrationDate.split('/').map(Number);
                if (day && month && year) {
                    const folioDate = new Date(Date.UTC(year, month - 1, day));
                    if (appliedFilters.start && folioDate < new Date(appliedFilters.start)) matchesDate = false;
                    if (appliedFilters.end && folioDate > new Date(appliedFilters.end)) matchesDate = false;
                } else matchesDate = false;
            }
            return matchesSearchTerm && matchesClientType && matchesServiceType && matchesDate && matchesNumDeCliente && matchesOrdenDeServicio && matchesZona && matchesPagado;
        });
    }, [folios, appliedFilters]);

    const handleUpdate = (newStatus: string) => {
        if (folioToUpdate) {
            onUpdateFolioStatus(folioToUpdate.id, newStatus);
            setFolioToUpdate(null);
        }
    };

    const handleExport = () => {
        if (filteredFolios.length === 0) { alert("No hay folios para exportar."); return; }
        const headers = ["Estatus", "Fecha", "Folio Siac", "Paquete Solicitado", "Tipo De Servicio", "Tipo De Cliente", "Fecha De Posteo", "Estatus Pisa", "Número de cliente", "Orden de Servicio", "Zona", "Pagado"];
        const csvContent = [
            headers.join(','),
            ...filteredFolios.map(f => [f.status, f.registrationDate, f.siacFolioNumber, f.solicitedPackage, f.serviceType, f.clientType, f.fechaDePosteo, f.estatusPisa, f.numDeCliente, f.ordenDeServicio, f.zona, f.pagado].map(v => `"${(v || '').toString().replace(/"/g, '""')}"`).join(','))
        ].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "folios_exportados.csv";
        link.click();
    };
    
    return (
        <div className="view-container">
            {folioToUpdate && <FolioStatusUpdateModal folio={folioToUpdate} onUpdate={handleUpdate} onClose={() => setFolioToUpdate(null)} />}
            <h2><i className="fas fa-search"></i> Buscar Folios</h2>
            <div className="search-export-container">
                 <div className="search-container" data-tooltip="Busca por cualquier dato del folio: nombre, # de folio, paquete, etc.">
                    <i className="fas fa-search input-icon"></i>
                    <input type="text" placeholder="Buscar por folio, paquete, etc..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="search-input" />
                </div>
                <div className="date-filter-group mobile-date-filters">
                    <div className="form-group"><label>Desde:</label><input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} /></div>
                    <div className="form-group"><label>Hasta:</label><input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} /></div>
                </div>
                <button onClick={() => setShowMobileFilters(!showMobileFilters)} className="mobile-filter-toggle">
                    <i className="fas fa-filter"></i> Filtros Avanzados <i className={`fas ${showMobileFilters ? 'fa-chevron-up' : 'fa-chevron-down'}`}></i>
                </button>
                <div className={`filter-controls ${showMobileFilters ? 'open' : ''}`}>
                    <input type="text" placeholder="No. de Cliente" value={numDeClienteFilter} onChange={e => setNumDeClienteFilter(e.target.value)} />
                    <input type="text" placeholder="Orden de Servicio" value={ordenDeServicioFilter} onChange={e => setOrdenDeServicioFilter(e.target.value)} />
                    <input type="text" placeholder="Zona" value={zonaFilter} onChange={e => setZonaFilter(e.target.value)} />
                    <input type="text" placeholder="Pagado" value={pagadoFilter} onChange={e => setPagadoFilter(e.target.value)} />
                    <select value={clientTypeFilter} onChange={e => setClientTypeFilter(e.target.value)}><option value="all">Todo Cliente</option><option value="residencial">Residencial</option><option value="negocio">Negocio</option></select>
                    <select value={serviceTypeFilter} onChange={e => setServiceTypeFilter(e.target.value)}><option value="all">Todo Servicio</option><option value="servicioNuevo">Servicio Nuevo</option><option value="portabilidad">Portabilidad</option><option value="winback">Winback</option></select>
                </div>
                <div className="search-actions">
                    <button onClick={handleSearch} className="search-button"><i className="fas fa-search"></i> Buscar</button>
                    <button onClick={handleExport} className="export-button" data-tooltip="Exporta los resultados de la búsqueda actual a un archivo CSV."><i className="fas fa-file-csv"></i> Exportar</button>
                </div>
            </div>

            <div className="table-container">
                <table className="folios-table">
                    <thead>
                        <tr>
                            <th>Estatus</th><th>Fecha</th><th>Folio Siac</th><th>Paquete Solicitado</th>
                            <th>Tipo De Servicio</th><th>Tipo De Cliente</th><th>Fecha De Posteo</th>
                            <th>Estatus Pisa</th><th>Número de cliente</th><th>Orden De Servicio</th>
                            <th>Zona</th><th>Pagado</th>
                            {user.role === 'admin' && <th>Acciones</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredFolios.length > 0 ? (
                            filteredFolios.map(folio => (
                                <React.Fragment key={folio.id}>
                                    <tr className="clickable-row" onClick={() => setExpandedRowId(expandedRowId === folio.id ? null : folio.id)}>
                                        <td data-label="Estatus">{folio.status || 'N/A'}</td>
                                        <td data-label="Fecha">{folio.registrationDate}</td>
                                        <td data-label="Folio Siac">{folio.siacFolioNumber}</td>
                                        <td data-label="Paquete Solicitado">{folio.solicitedPackage || 'N/A'}</td>
                                        <td data-label="Tipo De Servicio">{folio.serviceType}</td>
                                        <td data-label="Tipo De Cliente">{folio.clientType}</td>
                                        <td data-label="Fecha De Posteo">{folio.fechaDePosteo || 'N/A'}</td>
                                        <td data-label="Estatus Pisa">{folio.estatusPisa || 'N/A'}</td>
                                        <td data-label="Número de cliente">{folio.numDeCliente || 'N/A'}</td>
                                        <td data-label="Orden De Servicio">{folio.ordenDeServicio || 'N/A'}</td>
                                        <td data-label="Zona">{folio.zona || 'N/A'}</td>
                                        <td data-label="Pagado">{folio.pagado || 'N/A'}</td>
                                        {user.role === 'admin' && (
                                            <td data-label="Acciones" className="actions-cell">
                                                <button className="action-btn" onClick={(e) => { e.stopPropagation(); setFolioToUpdate(folio); }} data-tooltip="Actualizar estado del folio"><i className="fas fa-edit"></i> Actualizar</button>
                                            </td>
                                        )}
                                    </tr>
                                    {expandedRowId === folio.id && (
                                        <tr className="expanded-details-row"><td colSpan={user.role === 'admin' ? 13 : 12}>
                                            <div className="expanded-details-content">
                                                <div className="details-section"><h4>Detalles del Folio</h4><div className="details-grid">
                                                    {Object.entries(folio).filter(([k]) => k !== 'documents' && k !== 'id').map(([k,v]) => <div className="detail-item" key={k}><strong>{k.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</strong><span>{v || 'N/A'}</span></div>)}
                                                </div></div>
                                                <div className="details-section"><h4>Documentos Adjuntos</h4><div className="document-previews">
                                                    {Object.entries(folio.documents).map(([key, value]) => value && <div key={key} className="document-preview-item"><strong>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</strong><img src={value} alt={`Vista previa de ${key}`} /></div>)}
                                                    {Object.values(folio.documents).every(v => !v) && <p>No hay documentos adjuntos.</p>}
                                                </div></div>
                                            </div>
                                        </td></tr>
                                    )}
                                </React.Fragment>
                            ))
                        ) : ( <tr><td colSpan={user.role === 'admin' ? 13 : 12} className="no-results">No se encontraron folios.</td></tr> )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const AnnouncementsView = ({ user, announcements, users, onAddAnnouncement }: { user: CurrentUser, announcements: Announcement[], users: { [key: string]: User }, onAddAnnouncement: (text: string, image: string | null) => void }) => {
    const [text, setText] = useState('');
    const [image, setImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [pendingFile, setPendingFile] = useState<{file: File, action: () => void} | null>(null);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!text.trim()) { alert("El texto del anuncio no puede estar vacío."); return; }
        onAddAnnouncement(text, image);
        setText(''); setImage(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };
    
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const action = () => {
                const reader = new FileReader();
                reader.onloadend = () => setImage(reader.result as string);
                reader.readAsDataURL(file);
            };
            setPendingFile({ file, action }); e.target.value = '';
        }
    };
    
    const findAuthorPic = (authorFullName: string) => {
        return Object.values(users).find(u => u.fullName === authorFullName)?.profilePicture;
    };


    return (
        <div className="view-container">
            {pendingFile && <FileUploadConfirmationModal fileName={pendingFile.file.name} onConfirm={() => { pendingFile.action(); setPendingFile(null); }} onCancel={() => setPendingFile(null)} />}
            <h2><i className="fas fa-bullhorn"></i> Anuncios</h2>

            {user.role === 'admin' && (
                <div className="announcement-form cp-section">
                    <h3>Crear Nuevo Anuncio</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group"><label>Mensaje</label><textarea value={text} onChange={e => setText(e.target.value)} placeholder="Escribe tu anuncio aquí..." rows={4} required></textarea></div>
                        <div className="form-group"><label>Imagen (Opcional)</label><div className="image-upload-container"><input type="file" ref={fileInputRef} onChange={handleImageUpload} style={{ display: 'none' }} accept="image/*" /><button type="button" className="secondary-button" onClick={() => fileInputRef.current?.click()}><i className="fas fa-upload"></i> {image ? 'Cambiar Imagen' : 'Subir Imagen'}</button>{image && <div className="image-preview small-preview"><img src={image} alt="Vista previa del anuncio" /></div>}</div></div>
                        <button type="submit">Publicar Anuncio</button>
                    </form>
                </div>
            )}
            
            <div className="announcements-feed">
                {announcements.length > 0 ? (
                    announcements.map(announcement => (
                        <div key={announcement.id} className="announcement-card">
                             {announcement.image && <img src={announcement.image} alt="Imagen del anuncio" className="announcement-image" />}
                             <div className="announcement-content">
                                <div className="announcement-header"><img src={findAuthorPic(announcement.author) || 'https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/placeholder.237f3412.png'} alt={announcement.author} className="announcement-author-pic"/><div className="announcement-author-info"><strong>{announcement.author}</strong><span className="announcement-date">{announcement.date}</span></div></div>
                                <p>{announcement.text}</p>
                             </div>
                        </div>
                    ))
                ) : <p className="no-results">No hay anuncios para mostrar.</p>}
            </div>
        </div>
    );
};


const ControlPanelView = ({ user, users, onApproveUser, onDeleteUser, onUpdateUserPosition, folios, onUpdateFoliosFromFile, onExportAllFolios, onDownloadAllFolioImages, activityLog }: { user: CurrentUser, users: { [key: string]: User }, onApproveUser: (email: string) => void, onDeleteUser: (email: string) => void, onUpdateUserPosition: (email: string, newPosition: string) => void, folios: Folio[], onUpdateFoliosFromFile: (file: File) => void, onExportAllFolios: () => void, onDownloadAllFolioImages: () => void, activityLog: ActivityLogEntry[] }) => {
    const [activeTab, setActiveTab] = useState('requests');
    const [confirmation, setConfirmation] = useState<{ action: 'approve' | 'delete', email: string, name: string } | null>(null);
    const [uploadError, setUploadError] = useState('');
    const [uploadSuccess, setUploadSuccess] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [logSearchTerm, setLogSearchTerm] = useState('');
    const [pendingFile, setPendingFile] = useState<File | null>(null);

    const isEdgarLovera = user.email === 'edgarlovera@heavenlydreams.com.mx';

    const analytics = useMemo(() => {
        const totalUsers = Object.keys(users).length;
        const approvedUsersCount = Object.values(users).filter(u => u.status === 'approved').length;
        const pendingUsersCount = totalUsers - approvedUsersCount;
        const totalFolios = folios.length;
        const activityLast24h = activityLog.filter(log => (Date.now() - log.timestamp) < 24 * 60 * 60 * 1000).length;
        return { totalUsers, approvedUsersCount, pendingUsersCount, totalFolios, activityLast24h };
    }, [users, folios, activityLog]);

    const pendingUsers = Object.entries(users).filter(([email, user]) => user.status === 'pending' && user.role !== 'admin');
    const approvedUsers = Object.entries(users).filter(([email, user]) => user.status === 'approved' && user.role !== 'admin');

    const filteredLogs = activityLog.filter(log =>
        log.userName.toLowerCase().includes(logSearchTerm.toLowerCase()) ||
        log.userEmail.toLowerCase().includes(logSearchTerm.toLowerCase()) ||
        log.action.replace('_', ' ').toLowerCase().includes(logSearchTerm.toLowerCase())
    ).slice(0, 200);

    const formatAction = (action: ActivityLogEntry['action']) => {
        const map = { 'login': 'Inicio de Sesión', 'logout': 'Cierre de Sesión', 'profile_update': 'Actualización de Perfil', 'folio_registration': 'Registro de Folio' };
        return map[action] || action;
    };
    
    const isPlaceholderEmail = (email: string) => email.endsWith('@hdreams.local');

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setUploadError(''); setUploadSuccess(''); setPendingFile(file);
        }
        if (event.target) event.target.value = '';
    };

    const confirmAction = (email: string, name: string, action: 'approve' | 'delete') => {
        setConfirmation({ action, email, name });
    };

    const executeAction = () => {
        if (confirmation) {
            if (confirmation.action === 'approve') onApproveUser(confirmation.email);
            else if (confirmation.action === 'delete') onDeleteUser(confirmation.email);
            setConfirmation(null);
        }
    };

    return (
        <div className="view-container">
            {pendingFile && <FileUploadConfirmationModal fileName={pendingFile.name} onConfirm={() => { try { onUpdateFoliosFromFile(pendingFile); setUploadSuccess(`Archivo "${pendingFile.name}" procesado con éxito.`); } catch (error) { if (error instanceof Error) setUploadError(`Error: ${error.message}`); else setUploadError('Ocurrió un error desconocido.'); } setPendingFile(null); }} onCancel={() => setPendingFile(null)} />}
            <h2><i className="fas fa-cogs"></i> Panel de Control</h2>

            <div className="cp-section analytics-section">
                <h3><i className="fas fa-chart-bar"></i> Analíticas Rápidas</h3>
                <div className="analytics-grid">
                    <div className="analytics-card"><i className="fas fa-users"></i><div className="analytics-card-content"><h4>Total de Usuarios</h4><p className="analytics-value">{analytics.totalUsers}</p><span className="analytics-detail">{analytics.approvedUsersCount} Aprobados / {analytics.pendingUsersCount} Pendientes</span></div></div>
                    <div className="analytics-card"><i className="fas fa-file-alt"></i><div className="analytics-card-content"><h4>Total de Folios</h4><p className="analytics-value">{analytics.totalFolios}</p><span className="analytics-detail">Registrados en el sistema</span></div></div>
                    <div className="analytics-card"><i className="fas fa-chart-line"></i><div className="analytics-card-content"><h4>Actividad (Últimas 24h)</h4><p className="analytics-value">{analytics.activityLast24h}</p><span className="analytics-detail">Acciones registradas</span></div></div>
                </div>
            </div>

            <div className="cp-section">
                <h3><i className="fas fa-database"></i> Gestión de Datos de Folios</h3>
                <p>Realice cargas y descargas masivas de la información de los folios.</p>
                <div className="cp-actions-row data-management-actions">
                    <button type="button" onClick={onExportAllFolios} data-tooltip="Descarga un archivo CSV con la información de todos los folios registrados en el sistema."><i className="fas fa-file-csv"></i> Descargar Todos los Folios</button>
                    <button type="button" onClick={onDownloadAllFolioImages} data-tooltip="Descarga un archivo HTML que contiene todas las imágenes de los documentos de todos los folios."><i className="fas fa-images"></i> Descargar Todas las Imágenes</button>
                    <div className="file-upload-wrapper" data-tooltip="Actualiza o añade folios de forma masiva subiendo un archivo CSV con el formato correcto.">
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} accept=".csv" />
                        <button type="button" onClick={() => fileInputRef.current?.click()}><i className="fas fa-upload"></i> Subir CSV</button>
                    </div>
                </div>
                {uploadError && <p className="error" style={{ marginTop: '1rem' }}>{uploadError}</p>}
                {uploadSuccess && <p className="success" style={{ marginTop: '1rem' }}>{uploadSuccess}</p>}
            </div>

            <div className="cp-section">
                <h3><i className="fas fa-users-cog"></i> Gestión de Usuarios</h3>
                <div className="cp-tabs">
                    <button className={`cp-tab-btn ${activeTab === 'requests' ? 'active' : ''}`} onClick={() => setActiveTab('requests')}>Solicitudes ({pendingUsers.length})</button>
                    <button className={`cp-tab-btn ${activeTab === 'approved' ? 'active' : ''}`} onClick={() => setActiveTab('approved')}>Usuarios Aprobados</button>
                </div>
                <div className="cp-tab-content">
                    {activeTab === 'requests' && (
                        <div className="registration-requests-container">
                            {pendingUsers.length > 0 ? (
                                pendingUsers.map(([email, pUser]) => (
                                    <div key={email} className="registration-request-card">
                                        <div className="request-card-header"><img src={pUser.profilePicture || 'https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/placeholder.237f3412.png'} alt={pUser.fullName} /><div><h4>{pUser.fullName}</h4><span>@{pUser.username}</span></div></div>
                                        <div className="request-details-grid">
                                            <div className="detail-item"><strong>Email</strong><span>{isPlaceholderEmail(email) ? 'No especificado' : email}</span></div>
                                            <div className="detail-item"><strong>Teléfono</strong><span>{pUser.phone || 'No especificado'}</span></div>
                                            <div className="detail-item"><strong>Edad</strong><span>{pUser.age || 'No especificado'}</span></div>
                                            <div className="detail-item"><strong>F. Nacimiento</strong><span>{pUser.dob ? new Date(pUser.dob).toLocaleDateString('es-ES', { timeZone: 'UTC' }) : 'No especificado'}</span></div>
                                            <div className="detail-item"><strong>Supervisor</strong><span>{pUser.assignedSupervisor || 'No especificado'}</span></div>
                                            <div className="detail-item position-item"><strong>Puesto a desempeñar</strong>
                                                {isEdgarLovera ? <select value={pUser.currentPosition || ''} onChange={(e) => onUpdateUserPosition(email, e.target.value)} className="user-position-select" onClick={(e) => e.stopPropagation()} data-tooltip="Asignar y cambiar el puesto del usuario antes de aprobarlo."><option value="" disabled>Seleccione un puesto</option>{userPositions.map(pos => <option key={pos} value={pos}>{pos}</option>)}</select> : <span>{pUser.currentPosition}</span>}
                                            </div>
                                        </div>
                                        <div className="request-actions">
                                            <button className="action-btn approve" onClick={() => confirmAction(email, pUser.fullName, 'approve')}><i className="fas fa-check"></i> Aprobar</button>
                                            <button className="action-btn delete" onClick={() => confirmAction(email, pUser.fullName, 'delete')}><i className="fas fa-trash-alt"></i> Eliminar</button>
                                        </div>
                                    </div>
                                ))
                            ) : <p className="no-results">No hay solicitudes de registro pendientes.</p>}
                        </div>
                    )}
                    {activeTab === 'approved' && (
                        <div className="table-container">
                            <table className="user-management-table">
                                <thead><tr><th>Nombre</th><th>Email</th><th>Puesto</th><th>Acciones</th></tr></thead>
                                <tbody>
                                    {approvedUsers.length > 0 ? (
                                        approvedUsers.map(([email, aUser]) => (
                                            <tr key={email}>
                                                <td data-label="Nombre">{aUser.fullName}</td><td data-label="Email">{isPlaceholderEmail(email) ? 'No especificado' : email}</td>
                                                <td data-label="Puesto">{isEdgarLovera ? <select value={aUser.currentPosition || ''} onChange={(e) => onUpdateUserPosition(email, e.target.value)} className="user-position-select" data-tooltip="Cambia el puesto del usuario. El cambio se aplicará inmediatamente."><option value="" disabled>Seleccione un puesto</option>{userPositions.map(pos => <option key={pos} value={pos}>{pos}</option>)}</select> : <span>{aUser.currentPosition}</span>}</td>
                                                <td data-label="Acciones" className="actions-cell"><button className="action-btn delete" onClick={() => confirmAction(email, aUser.fullName, 'delete')}><i className="fas fa-trash-alt"></i> Eliminar</button></td>
                                            </tr>
                                        ))
                                    ) : <tr><td colSpan={4} className="no-results">No hay usuarios aprobados.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {confirmation && (
                <div className="confirmation-modal"><div className="confirmation-modal-content"><h3>Confirmar Acción</h3><p>¿Estás seguro de que quieres {confirmation.action === 'approve' ? 'aprobar' : 'eliminar'} al usuario <strong>{confirmation.name}</strong>?{confirmation.action === 'delete' && <span style={{ display: 'block', color: 'var(--error-color)', fontWeight: 'bold', marginTop: '0.5rem' }}>Esta acción no se puede deshacer.</span>}</p><div className="button-group"><button className="secondary-button" onClick={() => setConfirmation(null)}>Cancelar</button><button className={confirmation.action} onClick={executeAction}>{confirmation.action === 'approve' ? 'Aprobar' : 'Eliminar'}</button></div></div></div>
            )}

            <div className="cp-section">
                <h3><i className="fas fa-history"></i> Registro de Actividad de Usuarios</h3>
                <div className="search-container" style={{ marginBottom: '1rem' }}><i className="fas fa-search input-icon"></i><input type="text" placeholder="Buscar por usuario, email o acción..." value={logSearchTerm} onChange={e => setLogSearchTerm(e.target.value)} className="search-input" /></div>
                <div className="table-container" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                    <table className="user-management-table">
                        <thead><tr><th>Fecha y Hora</th><th>Usuario</th><th>Acción</th><th>Detalles</th></tr></thead>
                        <tbody>
                            {filteredLogs.length > 0 ? (
                                filteredLogs.map(log => (<tr key={log.id}><td data-label="Fecha y Hora">{new Date(log.timestamp).toLocaleString('es-ES')}</td><td data-label="Usuario">{log.userName}<br /><small style={{ color: '#6c757d' }}>{log.userEmail}</small></td><td data-label="Acción">{formatAction(log.action)}</td><td data-label="Detalles">{log.details || 'N/A'}</td></tr>))
                            ) : <tr><td colSpan={4} className="no-results">No se encontraron registros de actividad.</td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};


interface PayrollPeriod {
    year: number;
    week: number;
    folios: string[];
    grossTotal: number;
    discounts: number;
    netTotal: number;
    documents: {
        libro?: string;
        recibo?: string;
    };
    clientNames: string[];
}

const PayrollView = ({ user, folios, payrollDocs }: { user: CurrentUser, folios: Folio[], payrollDocs: { [key: string]: PayrollDocument } }) => {
    const [searchYear, setSearchYear] = useState(new Date().getFullYear());
    const [searchWeek, setSearchWeek] = useState(1);
    const [searchResults, setSearchResults] = useState<PayrollPeriod[]>([]);
    const [noResultsFound, setNoResultsFound] = useState(false);
    const [expandedRow, setExpandedRow] = useState<string | null>(null);
    const [sortConfig, setSortConfig] = useState<{ key: keyof PayrollPeriod; direction: 'ascending' | 'descending' } | null>(null);

    const years = Array.from({ length: new Date().getFullYear() - 2019 }, (_, i) => new Date().getFullYear() - i);
    const weeks = Array.from({ length: 52 }, (_, i) => i + 1);

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        setExpandedRow(null);
        const key = `${user.email}-${searchYear}-${searchWeek}`;
        const userFoliosThisPeriod = folios.filter(f => {
            const [day, month, year] = f.registrationDate.split('/').map(Number);
            const folioDate = new Date(year, month - 1, day);
            const firstDayOfYear = new Date(folioDate.getFullYear(), 0, 1);
            const pastDaysOfYear = (folioDate.getTime() - firstDayOfYear.getTime()) / 86400000;
            const folioWeek = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
            return f.registeredBy === user.fullName && folioDate.getFullYear() === searchYear && folioWeek === searchWeek;
        });
        const docs = payrollDocs[key];
        if (userFoliosThisPeriod.length > 0 || docs) {
            const grossTotal = userFoliosThisPeriod.length * 250;
            const result: PayrollPeriod = {
                year: searchYear, week: searchWeek, folios: userFoliosThisPeriod.map(f => f.siacFolioNumber),
                clientNames: userFoliosThisPeriod.map(f => f.clientName), grossTotal, discounts: 0, netTotal: grossTotal,
                documents: { libro: docs?.libroDePago ? URL.createObjectURL(docs.libroDePago) : undefined, recibo: docs?.comprobante ? URL.createObjectURL(docs.comprobante) : undefined, },
            };
            setSearchResults([result]); setNoResultsFound(false);
        } else { setSearchResults([]); setNoResultsFound(true); }
    };
    
    const sortedResults = useMemo(() => {
        let sortableItems = [...searchResults];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                let aValue = a[sortConfig.key], bValue = b[sortConfig.key];
                if (sortConfig.key === 'folios') { aValue = a.folios.length; bValue = b.folios.length; }
                if (aValue < bValue) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'ascending' ? 1 : -1;
                return 0;
            });
        }
        return sortableItems;
    }, [searchResults, sortConfig]);
    
    const requestSort = (key: keyof PayrollPeriod) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') direction = 'descending';
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key: keyof PayrollPeriod) => {
        if (!sortConfig || sortConfig.key !== key) return <i className="fas fa-sort"></i>;
        return sortConfig.direction === 'ascending' ? <i className="fas fa-sort-up"></i> : <i className="fas fa-sort-down"></i>;
    };
    
    const toggleRow = (periodKey: string) => setExpandedRow(expandedRow === periodKey ? null : periodKey);

    return (
        <div className="view-container payroll-dashboard">
            <div className="view-header"><h2><i className="fas fa-money-check-alt"></i> Consulta de Nóminas</h2><p>Busque sus registros de nómina por año y semana.</p></div>
            <div className="payroll-history-section">
                <h3>Buscar Período de Nómina</h3>
                <form onSubmit={handleSearch} className="payroll-filters">
                     <div className="form-group"><label>Año</label><select value={searchYear} onChange={e => setSearchYear(Number(e.target.value))}>{years.map(y => <option key={y} value={y}>{y}</option>)}</select></div>
                    <div className="form-group"><label>Semana</label><select value={searchWeek} onChange={e => setSearchWeek(Number(e.target.value))}>{weeks.map(w => <option key={w} value={w}>{w}</option>)}</select></div>
                    <button type="submit">Buscar</button>
                </form>

                {searchResults.length > 0 && <div className="table-container" style={{ marginTop: '2rem' }}>
                    <table className="payroll-history-table">
                        <thead><tr>
                            <th onClick={() => requestSort('year')} className="sortable-header">Período {getSortIcon('year')}</th>
                            <th onClick={() => requestSort('folios')} className="sortable-header">Folios {getSortIcon('folios')}</th>
                            <th onClick={() => requestSort('grossTotal')} className="sortable-header">Total Bruto {getSortIcon('grossTotal')}</th>
                            <th onClick={() => requestSort('discounts')} className="sortable-header">Descuentos {getSortIcon('discounts')}</th>
                            <th onClick={() => requestSort('netTotal')} className="sortable-header">Total Neto {getSortIcon('netTotal')}</th>
                            <th>Acciones</th>
                        </tr></thead>
                        <tbody>{sortedResults.map(period => {
                            const periodKey = `${period.year}-${period.week}`;
                            return (<React.Fragment key={periodKey}><tr className="clickable-row" onClick={() => toggleRow(periodKey)}>
                                <td data-label="Período">{period.year} - {String(period.week).padStart(2, '0')}</td>
                                <td data-label="Folios">{period.folios.length}</td>
                                <td data-label="Total Bruto">{period.grossTotal.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}</td>
                                <td data-label="Descuentos" className={period.discounts > 0 ? 'negative-value' : ''}>{period.discounts.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}</td>
                                <td data-label="Total Neto"><strong>{period.netTotal.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}</strong></td>
                                <td data-label="Acciones" className="actions-cell">
                                    <a href={period.documents.libro} download={`Libro_Pago_${user.username}_${period.year}_S${period.week}.pdf`} className={`action-btn download ${!period.documents.libro ? 'disabled' : ''}`} onClick={(e) => !period.documents.libro && e.preventDefault()} data-tooltip="Descargar Libro de Pago"><i className="fas fa-book"></i> Libro</a>
                                    <a href={period.documents.recibo} download={`Recibo_Pago_${user.username}_${period.year}_S${period.week}.pdf`} className={`action-btn download ${!period.documents.recibo ? 'disabled' : ''}`} onClick={(e) => !period.documents.recibo && e.preventDefault()} data-tooltip="Descargar Comprobante de Pago"><i className="fas fa-receipt"></i> Recibo</a>
                                </td>
                            </tr>{expandedRow === periodKey && <tr className="expanded-details-row"><td colSpan={6}><div className="expanded-details-content"><h5>Detalle de Folios ({period.folios.length}) para {periodKey}</h5>{period.clientNames.length > 0 ? <ul className="folio-client-list">{period.clientNames.map((name, index) => <li key={index}>{name}</li>)}</ul> : <p>No se registraron folios.</p>}</div></td></tr>}</React.Fragment>);
                        })}</tbody>
                    </table>
                </div>}
                {noResultsFound && <div className="no-results" style={{ marginTop: '2rem' }}>No se encontraron registros de nómina para el período seleccionado.</div>}
            </div>
            {searchResults.length === 0 && !noResultsFound && <div className="payroll-initial-state"><img src="https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/payroll-placeholder.4c3c3a41.svg" alt="Ilustración de búsqueda" /><h3>Listo para buscar</h3><p>Utilice los filtros de arriba para encontrar un período de pago específico.</p></div>}
        </div>
    );
};


// --- AUTHENTICATION COMPONENTS ---
interface LoginScreenProps { onLogin: (e: FormEvent) => void; onSwitchToRegister: () => void; onForgotPassword: () => void; onRememberMeChange: (e: React.ChangeEvent<HTMLInputElement>) => void; rememberMe: boolean; }

const LoginScreen = ({ onLogin, onSwitchToRegister, onForgotPassword, onRememberMeChange, rememberMe }: LoginScreenProps) => {
    const [showPassword, setShowPassword] = useState(false);
    return (
        <div className="container">
            <Logo /><h1>Iniciar Sesión</h1>
            <form onSubmit={onLogin}>
                <div className="form-group"><div className="input-icon-wrapper"><i className="fas fa-user input-icon"></i><input name="identifier" type="text" placeholder="Email, Usuario o Teléfono" required /></div></div>
                <div className="form-group" data-tooltip="La contraseña debe tener al menos 6 caracteres."><div className="input-icon-wrapper"><i className="fas fa-lock input-icon"></i><input name="password" type={showPassword ? "text" : "password"} placeholder="Contraseña" required /><button type="button" className="password-toggle-btn" onClick={() => setShowPassword(!showPassword)}><i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i></button></div></div>
                <div className="remember-me-group" data-tooltip="Mantén tu sesión iniciada en este dispositivo. No usar en equipos compartidos."><input type="checkbox" id="remember-me" checked={rememberMe} onChange={onRememberMeChange} /><label htmlFor="remember-me">Recordarme</label></div>
                <div className="forgot-password-link"><button type="button" onClick={onForgotPassword}>¿Olvidaste tu contraseña?</button></div>
                <div className="button-group-stacked"><button type="submit">Iniciar Sesión</button><button type="button" className="secondary-button" onClick={onSwitchToRegister}>Solicitar Registro</button></div>
            </form>
        </div>
    );
};

const RegistrationSuccessScreen = ({ onBackToLogin }: { onBackToLogin: () => void }) => (
    <div className="container"><i className="fas fa-check-circle success-icon"></i><h2>¡Solicitud Enviada!</h2><p>Tu solicitud de registro ha sido enviada.</p><p>Un administrador revisará tu información y recibirás una notificación una vez que tu cuenta sea aprobada.</p><div className="button-group-stacked"><button type="button" onClick={onBackToLogin}>Volver a Iniciar Sesión</button></div></div>
);

const RegistrationScreen = ({ users, onRegister, onSwitchToLogin, openCamera }: { users: { [key: string]: User }, onRegister: (user: User, email: string) => void, onSwitchToLogin: () => void, openCamera: (cb: (dataUrl: string) => void) => void }) => {
    const [fullName, setFullName] = useState('');
    const [username, setUsername] = useState('');
    const [age, setAge] = useState('');
    const [dob, setDob] = useState('');
    const [phone, setPhone] = useState('');
    const [nationalityType, setNationalityType] = useState('mexican');
    const [nationality, setNationality] = useState('México');
    const [ineOrCurp, setIneOrCurp] = useState('');
    const [currentPosition, setCurrentPosition] = useState('');
    const [assignedSupervisor, setAssignedSupervisor] = useState('');
    const [profilePicture, setProfilePicture] = useState<string | null>(null);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const profileFileInputRef = useRef<HTMLInputElement>(null);
    const [pendingFile, setPendingFile] = useState<{file: File, action: () => void} | null>(null);

    const validate = () => {
        const newErrors: { [key: string]: string } = {};
        if (!fullName.trim()) newErrors.fullName = 'El nombre completo es obligatorio.';
        if (!username.trim()) newErrors.username = 'El nombre de usuario es obligatorio.';
        if (!email.trim()) newErrors.email = 'El email es obligatorio.';
        else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'El formato del email no es válido.';
        if (!password) newErrors.password = 'La contraseña es obligatoria.';
        else if (password.length < 6) newErrors.password = 'La contraseña debe tener al menos 6 caracteres.';
        if (password !== confirmPassword) newErrors.confirmPassword = 'Las contraseñas no coinciden.';
        if (nationalityType === 'mexican' && !ineOrCurp.trim()) newErrors.ineOrCurp = 'El INE o CURP es obligatorio para mexicanos.';
        if (!currentPosition) newErrors.currentPosition = 'Debe seleccionar un puesto.';
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        const newUser: User = {
            username,
            password,
            fullName,
            age: age ? Number(age) : undefined,
            dob,
            phone: phone || undefined,
            nationality: nationalityType === 'mexican' ? 'Mexicano' : nationality,
            ineOrCurp: nationalityType === 'mexican' ? ineOrCurp : undefined,
            currentPosition,
            assignedSupervisor: assignedSupervisor || undefined,
            profilePicture,
            role: 'user',
            status: 'pending'
        };
        onRegister(newUser, email);
    };
    
    const handleProfileImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const action = () => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setProfilePicture(reader.result as string);
                };
                reader.readAsDataURL(file);
            };
            setPendingFile({ file, action });
            if (e.target) e.target.value = '';
        }
    };

    return (
        <div className="container registration-container">
            {pendingFile && (
                <FileUploadConfirmationModal
                    fileName={pendingFile.file.name}
                    onConfirm={() => {
                        pendingFile.action();
                        setPendingFile(null);
                    }}
                    onCancel={() => setPendingFile(null)}
                />
            )}
            <Logo />
            <h1>Solicitar Registro</h1>
            <p className="form-hint" style={{textAlign: 'center', marginTop: '-1rem'}}>Completa tus datos para crear una solicitud. Un administrador la aprobará.</p>
            <form onSubmit={handleSubmit}>
                 <fieldset>
                    <legend>Foto de Perfil</legend>
                    <div className="form-grid-profile">
                        <div className="profile-picture-section">
                            <div className="profile-picture-preview">
                                <img src={profilePicture || 'https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/placeholder.237f3412.png'} alt="Vista previa de perfil" />
                            </div>
                            <input type="file" ref={profileFileInputRef} onChange={handleProfileImageUpload} style={{ display: 'none' }} accept="image/*" />
                            <div className="button-group centered">
                                <button type="button" className="secondary-button" onClick={() => profileFileInputRef.current?.click()} data-tooltip="Subir una foto desde tu dispositivo">
                                    <i className="fas fa-image"></i> Galería
                                </button>
                                <button type="button" className="secondary-button" onClick={() => openCamera(setProfilePicture)} data-tooltip="Tomar una foto con la cámara">
                                    <i className="fas fa-camera"></i> Cámara
                                </button>
                            </div>
                        </div>
                    </div>
                </fieldset>
                
                <fieldset>
                    <legend>Información de la Cuenta</legend>
                    <div className="form-grid-2-col">
                        <div className="form-group" data-tooltip="Escribe tu nombre y apellidos."><label>Nombre Completo</label><input type="text" value={fullName} onChange={e => setFullName(e.target.value)} required />{errors.fullName && <p className="field-error">{errors.fullName}</p>}</div>
                        <div className="form-group" data-tooltip="Elige un nombre único que te identificará en la plataforma."><label>Nombre de Usuario</label><input type="text" value={username} onChange={e => setUsername(e.target.value)} required />{errors.username && <p className="field-error">{errors.username}</p>}</div>
                    </div>
                    <div className="form-group" data-tooltip="Usaremos este email para comunicarnos contigo y para iniciar sesión."><label>Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} required />{errors.email && <p className="field-error">{errors.email}</p>}</div>
                     <div className="form-grid-2-col">
                        <div className="form-group" data-tooltip="La contraseña debe tener al menos 6 caracteres."><label>Contraseña</label><div className="input-icon-wrapper"><input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required /><button type="button" className="password-toggle-btn" onClick={() => setShowPassword(!showPassword)}><i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i></button></div>{errors.password && <p className="field-error">{errors.password}</p>}</div>
                        <div className="form-group" data-tooltip="Vuelve a escribir tu contraseña para asegurarte de que coincide."><label>Confirmar Contraseña</label><div className="input-icon-wrapper"><input type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required /><button type="button" className="password-toggle-btn" onClick={() => setShowConfirmPassword(!showConfirmPassword)}><i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i></button></div>{errors.confirmPassword && <p className="field-error">{errors.confirmPassword}</p>}</div>
                    </div>
                </fieldset>

                <fieldset>
                    <legend>Datos Personales</legend>
                    <div className="form-grid-2-col">
                        <div className="form-group"><label>Edad</label><input type="number" value={age} onChange={e => setAge(e.target.value)} /></div>
                        <div className="form-group"><label>Fecha de Nacimiento</label><input type="date" value={dob} onChange={e => setDob(e.target.value)} /></div>
                    </div>
                    <div className="form-group">
                        <label>Número de Celular</label>
                        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Ej. 6621234567" />
                    </div>
                    <div className="form-group">
                        <label>Nacionalidad</label>
                        <div className="radio-group">
                            <label><input type="radio" name="nationalityType" value="mexican" checked={nationalityType === 'mexican'} onChange={() => { setNationalityType('mexican'); setNationality('México'); }} /> Mexicano</label>
                            <label><input type="radio" name="nationalityType" value="foreigner" checked={nationalityType === 'foreigner'} onChange={() => { setNationalityType('foreigner'); setNationality(''); }} /> Extranjero</label>
                        </div>
                    </div>
                    {nationalityType === 'mexican' && <div className="form-group" data-tooltip="Ingresa tu Clave Única de Registro de Población o el identificador de tu credencial para votar."><label>INE o CURP</label><input type="text" value={ineOrCurp} onChange={e => setIneOrCurp(e.target.value)} required />{errors.ineOrCurp && <p className="field-error">{errors.ineOrCurp}</p>}</div>}
                    {nationalityType === 'foreigner' && <div className="form-group"><label>País</label><select value={nationality} onChange={e => setNationality(e.target.value)} required><option value="">Seleccione un país...</option>{countries.map(country => <option key={country} value={country}>{country}</option>)}</select></div>}
                </fieldset>

                <fieldset>
                    <legend>Información de Empleo</legend>
                    <div className="form-group" data-tooltip="Elige el puesto que ocuparás en la empresa.">
                        <label>Puesto a desempeñar</label>
                        <select value={currentPosition} onChange={e => setCurrentPosition(e.target.value)} required>
                            <option value="" disabled>Seleccione un puesto...</option>
                            {userPositions.map(pos => <option key={pos} value={pos}>{pos}</option>)}
                        </select>
                        {errors.currentPosition && <p className="field-error">{errors.currentPosition}</p>}
                    </div>
                    <div className="form-group" data-tooltip="Escribe el nombre del supervisor que te fue asignado.">
                        <label>Supervisor Asignado (Opcional)</label>
                        <input
                            type="text"
                            value={assignedSupervisor}
                            onChange={e => setAssignedSupervisor(e.target.value)}
                            placeholder="Nombre del supervisor"
                        />
                    </div>
                </fieldset>

                <div className="button-group-stacked">
                    <button type="submit" data-tooltip="Envía tu solicitud para que sea revisada por un administrador.">Solicitar Registro</button>
                    <button type="button" className="link-button" onClick={onSwitchToLogin}>¿Ya tienes cuenta? Inicia Sesión</button>
                </div>
            </form>
        </div>
    );
};


const ForgotPasswordScreen = ({ users, onPasswordUpdated, onBackToLogin }: { users: { [key: string]: User }, onPasswordUpdated: (email: string, newPass: string) => void, onBackToLogin: () => void }) => {
    const [stage, setStage] = useState<'email' | 'code' | 'success'>('email');
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [simulatedCode, setSimulatedCode] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleEmailSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (Object.keys(users).find(key => key.toLowerCase() === email.toLowerCase())) {
            setError('');
            const randomCode = Math.floor(100000 + Math.random() * 900000).toString();
            setSimulatedCode(randomCode);
            alert(`Tu código de recuperación es: ${randomCode}`);
            setStage('code');
        } else { setError('No se encontró ninguna cuenta con ese correo electrónico.'); }
    };

    const handleCodeSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (code !== simulatedCode) { setError('El código de recuperación es incorrecto.'); return; }
        if (newPassword.length < 6) { setError('La nueva contraseña debe tener al menos 6 caracteres.'); return; }
        if (newPassword !== confirmPassword) { setError('Las contraseñas no coinciden.'); return; }
        setError('');
        onPasswordUpdated(email, newPassword);
        setStage('success');
    };

    const renderContent = () => {
        switch (stage) {
            case 'email':
                return (<form onSubmit={handleEmailSubmit}>
                    <p>Ingresa tu correo electrónico y te enviaremos un código para restablecer tu contraseña.</p>
                    <div className="form-group"><div className="input-icon-wrapper"><i className="fas fa-envelope input-icon"></i><input type="email" placeholder="tu@email.com" value={email} onChange={e => setEmail(e.target.value)} required/></div></div>
                    {error && <p className="error">{error}</p>}
                    <div className="button-group-stacked"><button type="submit">Enviar Código</button><button type="button" className="secondary-button" onClick={onBackToLogin}>Volver</button></div>
                </form>);
            case 'code':
                 return (<form onSubmit={handleCodeSubmit}>
                    <p>Ingresa el código enviado a <strong>{email}</strong> y tu nueva contraseña.</p>
                    <div className="form-group"><label>Código</label><input type="text" value={code} onChange={e => setCode(e.target.value)} required /></div>
                    <div className="form-group"><label>Nueva Contraseña</label><div className="input-icon-wrapper"><input type={showNewPassword ? 'text' : 'password'} value={newPassword} onChange={e => setNewPassword(e.target.value)} required /><button type="button" className="password-toggle-btn" onClick={() => setShowNewPassword(!showNewPassword)}><i className={`fas ${showNewPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i></button></div></div>
                    <div className="form-group"><label>Confirmar Nueva Contraseña</label><div className="input-icon-wrapper"><input type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required /><button type="button" className="password-toggle-btn" onClick={() => setShowConfirmPassword(!showConfirmPassword)}><i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i></button></div></div>
                    {error && <p className="error">{error}</p>}
                    <div className="button-group-stacked"><button type="submit">Restablecer</button></div>
                </form>);
            case 'success':
                return (<div className="text-center"><i className="fas fa-check-circle success-icon"></i><p>Tu contraseña ha sido actualizada.</p><div className="button-group-stacked"><button type="button" onClick={onBackToLogin}>Ir a Iniciar Sesión</button></div></div>);
        }
    };

    return (<div className="container"><Logo /><h1>Restablecer Contraseña</h1>{renderContent()}</div>);
};

const NotificationPanel = ({ user, notifications, onNotificationClick, onMarkAllRead, onClose }: { user: CurrentUser, notifications: Notification[], onNotificationClick: (notification: Notification) => void, onMarkAllRead: () => void, onClose: () => void }) => {
    const userNotifications = notifications.filter(n => n.recipientEmail === user.email).sort((a, b) => b.timestamp - a.timestamp);
    const getIcon = (type: Notification['type']) => ({ message: 'fa-comment-dots', announcement: 'fa-bullhorn', approval: 'fa-user-check', folio: 'fa-file-alt' }[type] || 'fa-info-circle');
    return (
        <div className="notifications-panel">
            <div className="notifications-panel-header"><h3>Notificaciones</h3><button onClick={onMarkAllRead} className="mark-all-read-btn">Marcar todas como leídas</button></div>
            <div className="notifications-panel-body">
                {userNotifications.length > 0 ? (
                    userNotifications.map(notif => (
                        <div key={notif.id} className={`notification-item ${!notif.read ? 'unread' : ''}`} onClick={() => onNotificationClick(notif)}>
                            <i className={`fas ${getIcon(notif.type)} notification-icon`}></i>
                            <div className="notification-content"><p>{notif.message}</p><span className="notification-timestamp">{formatRelativeTime(notif.timestamp)}</span></div>
                        </div>
                    ))
                ) : <div className="no-notifications"><p>No tienes notificaciones nuevas.</p></div>}
            </div>
        </div>
    );
};


// --- DASHBOARD COMPONENT ---
const Dashboard = ({ user, onLogout, users, onUpdateUser, onApproveUser, onDeleteUser, onUpdateUserPosition, folios, onAddFolio, onUpdateFoliosFromFile, onUpdateFolioStatus, onExportAllFolios, onDownloadAllFolioImages, openCamera, announcements, onAddAnnouncement, onUploadPayrollDocs, payrollDocs, followers, likes, posts, onAddPost, onToggleFollow, onIncrementLike, messages, onSendMessage, activityLog, notifications, onMarkNotificationRead, onMarkAllNotificationsRead }) => {
    const [activeView, setActiveView] = useState('profile');
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [isNavOpen, setIsNavOpen] = useState(false);
    const notificationsRef = useRef<HTMLDivElement>(null);
    const unreadNotificationsCount = notifications.filter(n => n.recipientEmail === user.email && !n.read).length;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => { if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) setIsNotificationsOpen(false); };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleNotificationClick = (notification: Notification) => {
        onMarkNotificationRead(notification.id);
        setActiveView(notification.link);
        setIsNotificationsOpen(false);
    };

    const handleNavClick = (view: string) => { setActiveView(view); setIsNavOpen(false); };

    useEffect(() => { document.body.classList.toggle('nav-open', isNavOpen); }, [isNavOpen]);

    const renderView = () => {
        switch (activeView) {
            case 'editProfile': return <EditProfileView user={user} onUpdateUser={onUpdateUser} onCancel={() => setActiveView('profile')} openCamera={openCamera} />;
            case 'folios': return <FoliosView user={user} folios={folios} onAddFolio={onAddFolio} users={users} onUploadPayrollDocs={onUploadPayrollDocs} />;
            case 'buscarFolios': return <BuscarFoliosView folios={folios} user={user} onUpdateFolioStatus={onUpdateFolioStatus} />;
            case 'announcements': return <AnnouncementsView user={user} announcements={announcements} users={users} onAddAnnouncement={onAddAnnouncement} />;
            case 'payroll': return <PayrollView user={user} folios={folios} payrollDocs={payrollDocs} />;
            case 'controlPanel': return user.role === 'admin' ? <ControlPanelView user={user} users={users} onApproveUser={onApproveUser} onDeleteUser={onDeleteUser} onUpdateUserPosition={onUpdateUserPosition} folios={folios} onUpdateFoliosFromFile={onUpdateFoliosFromFile} onExportAllFolios={onExportAllFolios} onDownloadAllFolioImages={onDownloadAllFolioImages} activityLog={activityLog} /> : null;
            case 'profile':
            default:
                return <ProfileView user={user} folios={folios} onLogout={onLogout} onEdit={() => setActiveView('editProfile')} followers={followers} likes={likes} posts={posts} onAddPost={onAddPost} onUpdateUser={onUpdateUser} users={users} onToggleFollow={onToggleFollow} onIncrementLike={onIncrementLike} messages={messages} onSendMessage={onSendMessage} />;
        }
    };

    return (
        <div className="dashboard-container">
            {isNavOpen && <div className="nav-overlay" onClick={() => setIsNavOpen(false)}></div>}
            <header className="app-header">
                <button className="mobile-nav-toggle" onClick={() => setIsNavOpen(!isNavOpen)}><i className={`fas ${isNavOpen ? 'fa-times' : 'fa-bars'}`}></i></button>
                <div className="sidebar-header"><Logo /></div>
                <nav className={`main-nav ${isNavOpen ? 'open' : ''}`}>
                    <div className="mobile-nav-header"><Logo /></div>
                    <ul>
                        <li className={activeView === 'profile' || activeView === 'editProfile' ? 'active' : ''}><button onClick={() => handleNavClick('profile')}><i className="fas fa-user-circle"></i> Mi Perfil</button></li>
                        <li className={activeView === 'folios' ? 'active' : ''}><button onClick={() => handleNavClick('folios')}><i className="fas fa-file-alt"></i> Registro de Folios</button></li>
                        <li className={activeView === 'buscarFolios' ? 'active' : ''}><button onClick={() => handleNavClick('buscarFolios')}><i className="fas fa-search"></i> Buscar Folios</button></li>
                        <li className={activeView === 'payroll' ? 'active' : ''}><button onClick={() => handleNavClick('payroll')}><i className="fas fa-money-check-alt"></i> Nóminas</button></li>
                        <li className={activeView === 'announcements' ? 'active' : ''}><button onClick={() => handleNavClick('announcements')}><i className="fas fa-bullhorn"></i> Anuncios</button></li>
                        {user.role === 'admin' && <li className={activeView === 'controlPanel' ? 'active' : ''}><button onClick={() => handleNavClick('controlPanel')}><i className="fas fa-cogs"></i> Panel de Control</button></li>}
                    </ul>
                </nav>
                <div className="header-actions">
                    <div ref={notificationsRef} className="notifications-wrapper">
                        <button className="notifications-bell" onClick={() => setIsNotificationsOpen(prev => !prev)}>{unreadNotificationsCount > 0 && <span className="notification-badge">{unreadNotificationsCount}</span>}<i className="fas fa-bell"></i></button>
                        {isNotificationsOpen && <NotificationPanel user={user} notifications={notifications} onNotificationClick={handleNotificationClick} onMarkAllRead={onMarkAllNotificationsRead} onClose={() => setIsNotificationsOpen(false)} />}
                    </div>
                </div>
            </header>
            <main className="dashboard-content">{renderView()}</main>
        </div>
    );
};

// --- CAMERA COMPONENT ---
const CameraComponent = ({ onCapture, onClose }: { onCapture: (dataUrl: string) => void, onClose: () => void }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        let stream: MediaStream | null = null;
        const startCamera = async () => {
            try {
                stream = await navigator.mediaDevices.getUserMedia({ video: true });
                if (videoRef.current) videoRef.current.srcObject = stream;
            } catch (err) { console.error("Error accessing camera:", err); alert("No se pudo acceder a la cámara."); onClose(); }
        };
        startCamera();
        return () => { if (stream) stream.getTracks().forEach(track => track.stop()); };
    }, [onClose]);

    const handleCapture = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current, canvas = canvasRef.current;
            canvas.width = video.videoWidth; canvas.height = video.videoHeight;
            const context = canvas.getContext('2d');
            if (context) {
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                onCapture(canvas.toDataURL('image/png'));
                onClose();
            }
        }
    };

    return (
        <div className="camera-modal">
            <div className="camera-container">
                <video ref={videoRef} autoPlay playsInline muted></video>
                <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>
                <div className="button-group"><button type="button" className="secondary-button" onClick={onClose}>Cancelar</button><button onClick={handleCapture}>Tomar Foto</button></div>
            </div>
        </div>
    );
};


// --- MAIN APP COMPONENT ---
const App = () => {
    const [users, setUsers] = useState<{ [key: string]: User }>(() => {
        const savedUsersJson = localStorage.getItem('users');
        if (savedUsersJson) {
            try {
                const parsedUsers = JSON.parse(savedUsersJson);
                if (Object.keys(parsedUsers).length > 0) {
                    return parsedUsers;
                }
            } catch (e) {
                console.error("Failed to parse users from localStorage, falling back to default.", e);
            }
        }
        // If nothing in storage, it's an empty object, or fails to parse, use default
        return storedUsers;
    });
    const [currentUser, setCurrentUser] = useState<CurrentUser | null>(() => {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            const parsedUser = JSON.parse(savedUser);
            if (users[parsedUser.email]) return { ...users[parsedUser.email], email: parsedUser.email };
        }
        return null;
    });
    const [folios, setFolios] = useState<Folio[]>(() => JSON.parse(localStorage.getItem('folios') || '[]'));
    const [announcements, setAnnouncements] = useState<Announcement[]>(() => JSON.parse(localStorage.getItem('announcements') || '[{"id":"a-1","author":"Edgar Lovera (Creador)","date":"25/7/2024","text":"¡Bienvenidos a la nueva plataforma! Espero que la disfruten."}]'));
    const [payrollDocs, setPayrollDocs] = useState<{ [key: string]: PayrollDocument }>(() => JSON.parse(sessionStorage.getItem('payrollDocs') || '{}'));
    const [followers, setFollowers] = useState<{ [key: string]: string[] }>(() => JSON.parse(localStorage.getItem('followers') || '{}'));
    const [likes, setLikes] = useState<{ [key: string]: number }>(() => JSON.parse(localStorage.getItem('likes') || '{}'));
    const [posts, setPosts] = useState<Post[]>(() => JSON.parse(localStorage.getItem('posts') || '[]'));
    const [messages, setMessages] = useState<Message[]>(() => JSON.parse(localStorage.getItem('messages') || '[]'));
    const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>(() => JSON.parse(localStorage.getItem('activityLog') || '[]'));
    const [notifications, setNotifications] = useState<Notification[]>(() => JSON.parse(localStorage.getItem('notifications') || '[]'));
    const [rememberMe, setRememberMe] = useState(() => localStorage.getItem('rememberMe') === 'true');
    const [authView, setAuthView] = useState<'login' | 'register' | 'forgotPassword' | 'success'>('login');
    const [loginError, setLoginError] = useState('');
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [cameraCallback, setCameraCallback] = useState<(dataUrl: string) => void>(() => () => {});

    useEffect(() => { localStorage.setItem('users', JSON.stringify(users)); }, [users]);
    useEffect(() => { localStorage.setItem('folios', JSON.stringify(folios)); }, [folios]);
    useEffect(() => { localStorage.setItem('announcements', JSON.stringify(announcements)); }, [announcements]);
    useEffect(() => { sessionStorage.setItem('payrollDocs', JSON.stringify(payrollDocs)); }, [payrollDocs]);
    useEffect(() => { localStorage.setItem('followers', JSON.stringify(followers)); }, [followers]);
    useEffect(() => { localStorage.setItem('likes', JSON.stringify(likes)); }, [likes]);
    useEffect(() => { localStorage.setItem('posts', JSON.stringify(posts)); }, [posts]);
    useEffect(() => { localStorage.setItem('messages', JSON.stringify(messages)); }, [messages]);
    useEffect(() => { localStorage.setItem('activityLog', JSON.stringify(activityLog)); }, [activityLog]);
    useEffect(() => { localStorage.setItem('notifications', JSON.stringify(notifications)); }, [notifications]);
    
    useEffect(() => {
        localStorage.setItem('rememberMe', rememberMe.toString());
        if (!currentUser) { localStorage.removeItem('currentUser'); return; }
        if (rememberMe) { localStorage.setItem('currentUser', JSON.stringify(currentUser)); } 
        else { localStorage.removeItem('currentUser'); }
    }, [currentUser, rememberMe]);
    
    const addLogEntry = (user: {email: string, fullName: string}, action: ActivityLogEntry['action'], details?: string) => setActivityLog(prev => [{ id: `log-${Date.now()}`, timestamp: Date.now(), userEmail: user.email, userName: user.fullName, action, details }, ...prev]);
    const addNotification = (recipients: string[], type: Notification['type'], message: string, link: string) => setNotifications(prev => [...recipients.map(email => ({ id: `notif-${Date.now()}-${Math.random()}`, recipientEmail: email, type, message, link, timestamp: Date.now(), read: false })), ...prev]);
    const handleMarkNotificationRead = (id: string) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    const handleMarkAllNotificationsRead = () => { if (currentUser) setNotifications(prev => prev.map(n => (n.recipientEmail === currentUser.email ? { ...n, read: true } : n))); };

    const handleLogin = (e: FormEvent) => {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        const identifier = (formData.get('identifier') as string).toLowerCase();
        const password = formData.get('password') as string;
        // FIX: Refactored to use a more type-safe method for finding the user.
        const userEmail = Object.keys(users).find(email => {
            const user = users[email];
            return user && (email.toLowerCase() === identifier || user.username.toLowerCase() === identifier || user.phone === identifier);
        });
        
        if (userEmail) {
            const user = users[userEmail];
            if (user.password === password) {
                if (user.status === 'approved') {
                    const loggedInUser = { ...user, email: userEmail };
                    setCurrentUser(loggedInUser);
                    addLogEntry(loggedInUser, 'login');
                    setLoginError('');
                } else {
                    setLoginError('Tu cuenta está pendiente de aprobación.');
                }
            } else {
                setLoginError('Identificador o contraseña incorrectos.');
            }
        } else {
            setLoginError('Identificador o contraseña incorrectos.');
        }
    };

    const handleLogout = () => { if (currentUser) addLogEntry(currentUser, 'logout'); setCurrentUser(null); };
    
    const handleRegister = (newUser: User, email: string) => {
        const userKey = email.trim().toLowerCase();
        if (!userKey) { alert('Se requiere un email.'); return; }
        if (users[userKey]) { alert('Este email ya está registrado.'); return; }
        setUsers(prev => ({ ...prev, [userKey]: newUser }));
        setAuthView('success');
    };
    
    const handlePasswordReset = (email: string, newPass: string) => {
        const userEmailKey = Object.keys(users).find(key => key.toLowerCase() === email.toLowerCase());
        if (userEmailKey) setUsers(prev => ({ ...prev, [userEmailKey]: { ...prev[userEmailKey], password: newPass } }));
    };
    
    const handleUpdateUser = (updatedData: Partial<User>, email: string) => {
        if (users[email]) {
            setUsers(prev => ({ ...prev, [email]: { ...prev[email], ...updatedData } }));
            if (currentUser?.email === email) setCurrentUser(prev => prev ? { ...prev, ...updatedData } : null);
            if (Object.keys(updatedData).length > 1) {
                addLogEntry({ email, fullName: users[email].fullName }, 'profile_update');
                alert('Perfil actualizado con éxito!');
            }
        }
    };

    const handleUpdateUserPosition = (email: string, newPosition: string) => setUsers(prev => ({ ...prev, [email]: { ...prev[email], currentPosition: newPosition } }));
    const handleApproveUser = (email: string) => { setUsers(prev => ({ ...prev, [email]: { ...prev[email], status: 'approved' } })); addNotification([email], 'approval', '¡Felicidades! Tu cuenta ha sido aprobada.', 'profile'); };
    const handleDeleteUser = (email: string) => setUsers(prev => { const newUsers = { ...prev }; delete newUsers[email]; return newUsers; });
    const handleAddFolio = (folio: Folio) => { setFolios(prev => [...prev, folio]); if (currentUser) addLogEntry(currentUser, 'folio_registration', `Cliente: ${folio.clientName}`); };

    const handleUpdateFolioStatus = (folioId: string, newStatus: string) => {
        let recipientEmail = '';
        const updatedFolios = folios.map(f => {
            if (f.id === folioId) {
                const registeredByUser = Object.entries(users).find(([, user]: [string, User]) => user.fullName === f.registeredBy);
                if (registeredByUser) recipientEmail = registeredByUser[0];
                return { ...f, status: newStatus };
            } return f;
        });
        setFolios(updatedFolios);
        const targetFolio = updatedFolios.find(f => f.id === folioId);
        if (targetFolio && recipientEmail) addNotification([recipientEmail], 'folio', `El estado del folio para "${targetFolio.clientName}" se actualizó a: ${newStatus}`, 'buscarFolios');
    };
    
    const handleUpdateFoliosFromFile = (file: File) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const text = event.target?.result as string;
                const rows = text.split('\n').slice(1);
                // FIX: Used a type guard to filter for valid Folio objects, preventing spread errors on non-object values from localStorage.
                const updatedFoliosMap = new Map(folios.filter((f): f is Folio => f && typeof f === 'object').map(f => [f.id, { ...f }]));
                rows.forEach(row => {
                    if (!row.trim()) return;
                    const values = row.split(',').map(v => v.trim().replace(/"/g, ''));
                    const [id, ...rest] = values;
                    if (!id) return;

                    const csvDataRaw = { registrationDate: rest[0], clientName: rest[1], contactCell: rest[2], email: rest[3], siacFolioNumber: rest[4], clientType: rest[5], serviceType: rest[6], requestedService: rest[7], solicitedPackage: rest[8], registeredBy: rest[9] };
                    const csvData: Partial<Folio> = Object.fromEntries(Object.entries(csvDataRaw).filter(([, v]) => v !== undefined && v !== null));
                    
                    const existingFolio = updatedFoliosMap.get(id);
                    if (existingFolio) {
                        // FIX: Add explicit check to ensure existingFolio is an object before spreading.
                        if (typeof existingFolio === 'object' && existingFolio !== null) {
                            updatedFoliosMap.set(id, { ...existingFolio, ...csvData });
                        }
                    } else {
                        const newFolio: Folio = {
                            id,
                            registrationDate: csvData.registrationDate || '',
                            clientName: csvData.clientName || '',
                            contactCell: csvData.contactCell || '',
                            email: csvData.email || '',
                            siacFolioNumber: csvData.siacFolioNumber || '',
                            clientType: csvData.clientType || '',
                            serviceType: csvData.serviceType || '',
                            requestedService: csvData.requestedService || '',
                            solicitedPackage: csvData.solicitedPackage || '',
                            registeredBy: csvData.registeredBy || '',
                            documents: {},
                            status: 'Registrado'
                        };
                        updatedFoliosMap.set(id, newFolio);
                    }
                });
                setFolios(Array.from(updatedFoliosMap.values()));
            } catch (e) { console.error("Error al procesar el archivo.", e); }
        };
        reader.readAsText(file);
    };

    const handleAddAnnouncement = (text: string, image: string | null) => {
        if (!currentUser) return;
        const newAnnouncement: Announcement = { id: `a-${Date.now()}`, author: currentUser.fullName, date: new Date().toLocaleDateString('es-ES'), text, image, };
        setAnnouncements(prev => [newAnnouncement, ...prev]);
        const recipients = Object.keys(users).filter(email => users[email].role !== 'admin' && email !== currentUser.email);
        addNotification(recipients, 'announcement', 'Se ha publicado un nuevo anuncio.', 'announcements');
    };
    
    const handleUploadPayrollDocs = (key: string, docs: PayrollDocument) => setPayrollDocs(prev => ({ ...prev, [key]: { ...prev[key], ...docs } }));
    const handleToggleFollow = (targetEmail: string) => { if (currentUser) setFollowers(prev => ({ ...prev, [currentUser.email]: (prev[currentUser.email] || []).includes(targetEmail) ? (prev[currentUser.email] || []).filter(e => e !== targetEmail) : [...(prev[currentUser.email] || []), targetEmail] })); };
    const handleIncrementLike = (targetEmail: string) => setLikes(prev => ({ ...prev, [targetEmail]: (prev[targetEmail] || 0) + 1 }));
    const handleAddPost = (text: string, image: string | null) => { if (currentUser) setPosts(prev => [{ id: `p-${Date.now()}`, authorEmail: currentUser.email, text, image, date: new Date().toLocaleString('es-ES') }, ...prev]); };
    const handleSendMessage = (receiverEmail: string, text: string) => { if (currentUser) { const newMessage: Message = { id: `m-${Date.now()}`, senderEmail: currentUser.email, receiverEmail, text, timestamp: Date.now(), read: false }; setMessages(prev => [...prev, newMessage]); addNotification([receiverEmail], 'message', `Nuevo mensaje de ${currentUser.fullName}`, 'profile'); } };

    const handleExportAllFolios = () => {
        if (folios.length === 0) { alert("No hay folios para exportar."); return; }
        const headers = Object.keys(folios[0]).filter(key => key !== 'documents');
        const csvContent = [ headers.join(','), ...folios.map(f => headers.map(h => `"${((f as any)[h] || '').toString().replace(/"/g, '""')}"`).join(',')) ].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob); link.download = "todos_los_folios.csv";
        link.click();
    };
    
    const handleDownloadAllFolioImages = () => {
        let imageCount = 0;
        const folioSections = folios.map(folio => {
            const imagesHtml = Object.entries(folio.documents).filter(([, v]) => v).map(([key, value]) => { imageCount++; return `<div class="document"><h4>${key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</h4><img src="${value}"></div>`; }).join('');
            if (!imagesHtml) return '';
            return `<div class="folio-section"><h2>Cliente: ${folio.clientName} | SIAC: ${folio.siacFolioNumber}</h2><div class="documents-container">${imagesHtml}</div></div>`;
        }).join('');
        if (imageCount === 0) { alert("No se encontraron imágenes en los folios."); return; }
        const htmlContent = `<!DOCTYPE html><html lang="es"><head><title>Reporte de Imágenes</title><style>body{font-family:sans-serif;}.folio-section{margin-bottom:20px;padding:10px;border:1px solid #ccc;}.documents-container{display:flex;flex-wrap:wrap;gap:10px;}img{max-width:300px;}</style></head><body><h1>Reporte de Imágenes</h1>${folioSections}</body></html>`;
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob); link.download = "reporte_imagenes_folios.html";
        link.click();
    };
    
    const openCamera = (callback: (dataUrl: string) => void) => { setCameraCallback(() => callback); setIsCameraOpen(true); };
    useEffect(() => { document.body.classList.toggle('auth-page', !currentUser); }, [currentUser]);

    if (!currentUser) {
        switch(authView) {
            case 'register': return <RegistrationScreen users={users} onRegister={handleRegister} onSwitchToLogin={() => setAuthView('login')} openCamera={openCamera} />;
            case 'success': return <RegistrationSuccessScreen onBackToLogin={() => setAuthView('login')} />;
            case 'forgotPassword': return <ForgotPasswordScreen users={users} onPasswordUpdated={handlePasswordReset} onBackToLogin={() => setAuthView('login')} />;
            default: return (<><LoginScreen onLogin={handleLogin} onSwitchToRegister={() => setAuthView('register')} onForgotPassword={() => setAuthView('forgotPassword')} onRememberMeChange={(e) => setRememberMe(e.target.checked)} rememberMe={rememberMe} />{loginError && <p className="error">{loginError}</p>}</>);
        }
    }

    return (
        <>
            <Dashboard user={currentUser} onLogout={handleLogout} users={users} onUpdateUser={handleUpdateUser} onApproveUser={handleApproveUser} onDeleteUser={handleDeleteUser} onUpdateUserPosition={handleUpdateUserPosition} folios={folios} onAddFolio={handleAddFolio} onUpdateFoliosFromFile={handleUpdateFoliosFromFile} onUpdateFolioStatus={handleUpdateFolioStatus} onExportAllFolios={handleExportAllFolios} onDownloadAllFolioImages={handleDownloadAllFolioImages} openCamera={openCamera} announcements={announcements} onAddAnnouncement={handleAddAnnouncement} onUploadPayrollDocs={handleUploadPayrollDocs} payrollDocs={payrollDocs} followers={followers} likes={likes} posts={posts} onAddPost={handleAddPost} onToggleFollow={handleToggleFollow} onIncrementLike={handleIncrementLike} messages={messages} onSendMessage={handleSendMessage} activityLog={activityLog} notifications={notifications} onMarkNotificationRead={handleMarkNotificationRead} onMarkAllNotificationsRead={handleMarkAllNotificationsRead} />
            {isCameraOpen && <CameraComponent onCapture={cameraCallback} onClose={() => setIsCameraOpen(false)} />}
        </>
    );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);