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
  "Yemen", "Yibuti", "Zambia", "Zimbabue"
];

interface User {
    username: string;
    password: string;
    fullName: string;
    age: number;
    dob: string;
    phone: string;
    nationality: string;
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
            <circle cx='50' cy='50' r='50' fill='black' />
            <text x='50' y='55' fontFamily='Arial, sans-serif' fontSize='50' fill='white' textAnchor='middle' dominantBaseline='middle' fontWeight='bold'>HD</text>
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
    
    const isPlaceholderEmail = user.email.endsWith('@hdreams.local');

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
                            <li><i className="fas fa-envelope"></i><span>{isPlaceholderEmail ? 'No especificado' : user.email}</span></li>
                            <li><i className="fas fa-phone"></i><span>{user.phone}</span></li>
                            <li><i className="fas fa-calendar-alt"></i><span>{new Date(user.dob).toLocaleDateString('es-ES', { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' })}</span></li>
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
    const [age, setAge] = useState(user.age.toString());
    const [dob, setDob] = useState(user.dob);
    const [phone, setPhone] = useState(user.phone);
    const [nationality, setNationality] = useState(user.nationality);
    const [profilePicture, setProfilePicture] = useState<string | null>(user.profilePicture || null);
    const [coverPicture, setCoverPicture] = useState<string | null>(user.coverPicture || null);
    const [ineOrCurp, setIneOrCurp] = useState(user.ineOrCurp || '');
    const [description, setDescription] = useState(user.description || '');
    const profileFileInputRef = useRef<HTMLInputElement>(null);
    const coverFileInputRef = useRef<HTMLInputElement>(null);
    const [pendingFile, setPendingFile] = useState<{file: File, action: () => void} | null>(null);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!fullName.trim() || !age || !dob || !phone.trim()) {
            alert('Por favor, rellene todos los campos obligatorios.');
            return;
        }
        const updatedData: Partial<User> = {
            fullName,
            age: Number(age),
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
                 <div className="form-group">
                    <label>Foto de Portada</label>
                    <div className="cover-picture-preview" style={{ backgroundImage: coverPicture ? `url(${coverPicture})` : 'none' }}>
                        {!coverPicture && <span>Sube una foto de portada</span>}
                    </div>
                    <input
                        type="file"
                        ref={coverFileInputRef}
                        onChange={handleCoverImageUpload}
                        style={{ display: 'none' }}
                        accept="image/*"
                    />
                    <div className="button-group centered" style={{ marginTop: '0.5rem' }}>
                         <button type="button" className="secondary-button" onClick={() => coverFileInputRef.current?.click()}>
                            <i className="fas fa-image"></i> Subir de Galería
                        </button>
                        <button type="button" className="secondary-button" onClick={() => openCamera(setCoverPicture)}>
                            <i className="fas fa-camera"></i> Tomar Foto
                        </button>
                    </div>
                </div>

                <div className="form-group">
                    <label>Foto de Perfil</label>
                    <div className="profile-picture-section">
                        <div className="profile-picture-preview">
                            <img src={profilePicture || 'https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/placeholder.237f3412.png'} alt="Vista previa" />
                        </div>
                        <input
                            type="file"
                            ref={profileFileInputRef}
                            onChange={handleProfileImageUpload}
                            style={{ display: 'none' }}
                            accept="image/*"
                        />
                        <div className="button-group centered" style={{ marginTop: '0.5rem' }}>
                            <button type="button" className="secondary-button" onClick={() => profileFileInputRef.current?.click()}>
                                <i className="fas fa-image"></i> Subir de Galería
                            </button>
                            <button type="button" className="secondary-button" onClick={() => openCamera(setProfilePicture)}>
                                <i className="fas fa-camera"></i> Tomar Foto
                            </button>
                        </div>
                    </div>
                </div>

                <div className="form-group">
                    <label>Nombre Completo</label>
                    <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </div>
                <div className="form-group">
                    <label>Descripción</label>
                    <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Habla un poco sobre ti..." rows={4}></textarea>
                </div>
                 <div className="form-group">
                    <label>Edad</label>
                    <input type="number" value={age} onChange={(e) => setAge(e.target.value)} required />
                </div>
                <div className="form-group">
                    <label>Fecha de Nacimiento</label>
                    <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} required />
                </div>
                <div className="form-group">
                    <label>Teléfono</label>
                    <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                </div>
                <div className="form-group">
                    <label>Nacionalidad</label>
                    <select value={nationality} onChange={(e) => setNationality(e.target.value)} >
                        {countries.map(country => <option key={country} value={country}>{country}</option>)}
                    </select>
                </div>
                <div className="form-group">
                    <label>INE o CURP</label>
                    <input type="text" value={ineOrCurp} onChange={(e) => setIneOrCurp(e.target.value)} />
                </div>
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
    
    // New state for dynamic form fields
    const [clientType, setClientType] = useState('residencial');
    const [serviceType, setServiceType] = useState('servicioNuevo');
    const [requestedService, setRequestedService] = useState('doblePlay');
    const [solicitedPackage, setSolicitedPackage] = useState('');
    
    // State for document uploads
    const [idType, setIdType] = useState('ine'); // 'ine' or 'curp'
    const [documents, setDocuments] = useState<Folio['documents']>({});
    
    // State for payroll document upload (Admin only)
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
    const formattedDate = today.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    const recentFolios = useMemo(() => {
        return folios
            .filter(f => f.registeredBy === user.fullName)
            .sort((a, b) => parseInt(b.id.split('-')[1]) - parseInt(a.id.split('-')[1]))
            .slice(0, 10);
    }, [folios, user.fullName]);

    const resetForm = () => {
        setClientName('');
        setContactCell('');
        setEmail('');
        setSiacFolioNumber('');
        setOcrError('');
        setSiacFolioError('');
        setClientType('residencial');
        setServiceType('servicioNuevo');
        setRequestedService('doblePlay');
        setSolicitedPackage('');
        setIdType('ine');
        setDocuments({});
        if(fileInputRef.current) fileInputRef.current.value = '';
    }

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();

        if (siacFolioNumber.trim()) {
            const existingFolio = folios.find(
                f => f.siacFolioNumber && f.siacFolioNumber.trim().toLowerCase() === siacFolioNumber.trim().toLowerCase()
            );
            if (existingFolio) {
                const errorMessage = `Este Folio SIAC ya fue registrado por ${existingFolio.registeredBy} el ${existingFolio.registrationDate}. No se puede registrar de nuevo.`;
                setSiacFolioError(errorMessage);
                return;
            }
        }

        const newFolio: Folio = {
            id: `F-${Date.now()}`,
            registrationDate: new Date().toLocaleDateString('es-ES'),
            clientName,
            contactCell,
            email,
            siacFolioNumber,
            clientType,
            serviceType,
            requestedService: (serviceType === 'servicioNuevo' || serviceType === 'winback') ? requestedService : 'N/A',
            solicitedPackage,
            status: 'Registrado',
            registeredBy: user.fullName,
            documents: documents,
        };
        onAddFolio(newFolio);
        alert('Folio registrado con éxito!');
        resetForm();
    };
    
    const handlePayrollDocSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUser) {
            alert('Por favor, seleccione un usuario.');
            return;
        }
        if (!libroFile && !comprobanteFile) {
            alert('Por favor, suba al menos un documento.');
            return;
        }
        const key = `${selectedUser}-${selectedYear}-${selectedWeek}`;
        const docs: PayrollDocument = {};
        if (libroFile) docs.libroDePago = libroFile;
        if (comprobanteFile) docs.comprobante = comprobanteFile;

        onUploadPayrollDocs(key, docs);

        alert(`Documentos para ${users[selectedUser].fullName} (Semana ${selectedWeek}, ${selectedYear}) subidos con éxito.`);
        // Reset form
        setSelectedUser('');
        setLibroFile(null);
        setComprobanteFile(null);
        if(docLibroInputRef.current) docLibroInputRef.current.value = '';
        if(docComprobanteInputRef.current) docComprobanteInputRef.current.value = '';
    };

    const doblePlayPackages = [
      "Doble Play $ 389 – 80 megas",
      "Doble Play $ 435 – 100 megas",
      "Doble Play $ 499 – 150 megas",
      "Doble Play $ 599 – 250 megas",
      "Doble Play $ 649 – 350 megas",
      "Doble Play $ 725 – 500 megas",
      "Doble Play $ 1399 – 1000 megas"
    ];

    const soloInternetPackages = [
      "Solo Internet $ 349 – 80 megas",
      "Solo Internet $ 399 – 100 megas",
      "Solo Internet $ 449 – 150 megas",
      "Solo Internet $ 549 – 350 megas",
      "Solo Internet $ 649 – 500 megas",
    ];
    
    const doblePlayNegocioPackages = [
      "Doble Play Negocio $ 399 – 80 megas",
      "Doble Play Negocio $ 549 – 150 megas",
      "Doble Play Negocio $ 649 – 250 megas",
      "Doble Play Negocio $ 799 – 350 megas",
      "Doble Play Negocio $ 999 – 500 megas",
      "Doble Play Negocio $ 1499 – 750 megas (2 líneas telefónicas)",
      "Doble Play Negocio $ 1789 – 750 megas (4 líneas telefónicas)",
      "Doble Play Negocio $ 2289 – 1000 megas"
    ];

    const soloInternetNegocioPackages = [
        "Solo Internet Negocio $ 349 – 80 megas",
        "Solo Internet Negocio $ 399 – 100 megas",
        "Solo Internet Negocio $ 449 – 150 megas",
        "Solo Internet Negocio $ 499 – 250 megas",
        "Solo Internet Negocio $ 549 – 350 megas",
        "Solo Internet Negocio $ 649 – 500 megas",
        "Solo Internet Negocio $ 899 – 750 megas"
    ];

    const showDoblePlayPackages = 
        clientType === 'residencial' && 
        (
            serviceType === 'portabilidad' || 
            ((serviceType === 'servicioNuevo' || serviceType === 'winback') && requestedService === 'doblePlay')
        );
    
    const showSoloInternetPackages =
        clientType === 'residencial' &&
        (serviceType === 'servicioNuevo' || serviceType === 'winback') &&
        requestedService === 'soloInternet';

    const showDoblePlayNegocioPackages =
        clientType === 'negocio' &&
        (
            serviceType === 'portabilidad' ||
            ((serviceType === 'servicioNuevo' || serviceType === 'winback') && requestedService === 'doblePlay')
        );

    const showSoloInternetNegocioPackages =
        clientType === 'negocio' &&
        (serviceType === 'servicioNuevo' || serviceType === 'winback') &&
        requestedService === 'soloInternet';


    useEffect(() => {
        // Reset package selection if the input type changes to avoid invalid state
        setSolicitedPackage('');
    }, [showDoblePlayPackages, showSoloInternetPackages, showDoblePlayNegocioPackages, showSoloInternetNegocioPackages]);


    const scanImageForDetails = async (imageDataUrl: string) => {
        setIsLoadingOcr(true);
        setOcrError('');
        setClientName('');
        setContactCell('');
        setEmail('');
        setSiacFolioNumber('');
        setSiacFolioError('');

        if (!process.env.API_KEY) {
            setOcrError("La clave API de Gemini no está configurada.");
            setIsLoadingOcr(false);
            return;
        }

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const base64Data = imageDataUrl.split(',')[1];
            const mimeType = imageDataUrl.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/)?.[1] || 'image/jpeg';
            
            const imagePart = {
                inlineData: {
                    mimeType,
                    data: base64Data,
                },
            };

            const textPart = {
                text: `From the image provided, extract the client's full name, contact phone number, email address, and SIAC folio number. Please provide the output as a JSON object with the keys "clientName", "contactCell", "email", and "siacFolioNumber". If any piece of information cannot be found, its corresponding value should be an empty string.`,
            };

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: { parts: [imagePart, textPart] },
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            clientName: { type: Type.STRING, description: "The full name of the client." },
                            contactCell: { type: Type.STRING, description: "The contact phone number." },
                            email: { type: Type.STRING, description: "The contact email address." },
                            siacFolioNumber: { type: Type.STRING, description: "The SIAC folio number." },
                        }
                    }
                }
            });

            const jsonString = response.text;
            const extractedData = JSON.parse(jsonString);

            if (extractedData) {
                setClientName(extractedData.clientName || '');
                setContactCell(extractedData.contactCell || '');
                setEmail(extractedData.email || '');
                setSiacFolioNumber(extractedData.siacFolioNumber || '');

                if (!extractedData.clientName && !extractedData.contactCell && !extractedData.email && !extractedData.siacFolioNumber) {
                    setOcrError('No se pudo extraer información clave. Verifique la imagen o ingrese los datos manualmente.');
                }
            } else {
                 setOcrError('No se pudieron extraer los datos. Por favor, ingréselos manually.');
            }
        } catch (error) {
            console.error("Error during OCR process:", error);
            setOcrError('Ocurrió un error al procesar la imagen. Por favor, intente de nuevo o ingrese los datos manualmente.');
        } finally {
            setIsLoadingOcr(false);
        }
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
            setPendingFile({ file, action });
            e.target.value = '';
        }
    };
    
    const handleGenericImageUpload = (
        e: React.ChangeEvent<HTMLInputElement>,
        docType: keyof Folio['documents']
    ) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const action = () => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setDocuments(prev => ({ ...prev, [docType]: reader.result as string }));
                };
                reader.readAsDataURL(file);
            };
            setPendingFile({ file, action });
            e.target.value = '';
        }
    };
    
    const handlePayrollFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'libro' | 'comprobante') => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const action = () => {
                if (type === 'libro') {
                    setLibroFile(file);
                } else {
                    setComprobanteFile(file);
                }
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
            <h2><i className="fas fa-file-alt"></i> Registro de Folios</h2>
            <div className="view-header-info">
                <p><strong>Usuario:</strong> {user.fullName}</p>
                <p><strong>Fecha:</strong> {formattedDate}</p>
            </div>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="folio-siac-upload">Captura de Folio SIAC</label>
                    <p className="form-hint">Suba una imagen del folio. El sistema intentará rellenar los datos del cliente automáticamente.</p>
                    <div className="image-upload-container">
                        <input
                            type="file"
                            id="folio-siac-upload"
                            ref={fileInputRef}
                            onChange={handleImageUpload}
                            style={{ display: 'none' }}
                            accept="image/*"
                            aria-label="Subir imagen de folio SIAC"
                        />
                        <button type="button" className="secondary-button" onClick={() => fileInputRef.current?.click()} disabled={isLoadingOcr}>
                            <i className="fas fa-upload"></i> {documents.folioSiac ? 'Cambiar Imagen' : 'Subir Imagen'}
                        </button>
                        {documents.folioSiac && (
                            <div className="image-preview">
                                <img src={documents.folioSiac} alt="Vista previa del folio" />
                            </div>
                        )}
                    </div>
                </div>

                {isLoadingOcr && (
                    <div className="loading-indicator">
                        <i className="fas fa-spinner fa-spin"></i> Escaneando imagen, por favor espere...
                    </div>
                )}
                {ocrError && <p className="error">{ocrError}</p>}
                
                <div className="form-group">
                    <label htmlFor="folio-client-name">Nombre del Cliente</label>
                    <input id="folio-client-name" type="text" value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Se autocompletará al escanear" required />
                </div>
                 <div className="form-group">
                    <label htmlFor="folio-contact-cell">Cel Contacto</label>
                    <input id="folio-contact-cell" type="tel" value={contactCell} onChange={e => setContactCell(e.target.value)} placeholder="Se autocompletará al escanear" required/>
                </div>
                 <div className="form-group">
                    <label htmlFor="folio-email">Email</label>
                    <input id="folio-email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Se autocompletará al escanear" required/>
                </div>
                <div className="form-group">
                    <label htmlFor="folio-siac-number">Folio SIAC (escaneado)</label>
                    <input 
                        id="folio-siac-number" 
                        type="text" 
                        value={siacFolioNumber} 
                        onChange={e => {
                            setSiacFolioNumber(e.target.value);
                            setSiacFolioError('');
                        }} 
                        placeholder="Se autocompletará al escanear"
                        className={siacFolioError ? 'input-error' : ''}
                    />
                    {siacFolioError && <p className="field-error">{siacFolioError}</p>}
                </div>

                <div className="form-group">
                    <label htmlFor="folio-client-type">Tipo de cliente</label>
                    <select id="folio-client-type" value={clientType} onChange={e => setClientType(e.target.value)}>
                        <option value="residencial">Residencial</option>
                        <option value="negocio">Negocio</option>
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="folio-service-type">Tipo de servicio</label>
                    <select id="folio-service-type" value={serviceType} onChange={e => setServiceType(e.target.value)}>
                        <option value="servicioNuevo">Servicio Nuevo</option>
                        <option value="portabilidad">Portabilidad</option>
                        <option value="winback">Winback</option>
                    </select>
                </div>
                
                { (serviceType === 'servicioNuevo' || serviceType === 'winback') && (
                    <div className="form-group">
                        <label htmlFor="folio-requested-service">Servicio solicitado</label>
                        <select id="folio-requested-service" value={requestedService} onChange={e => setRequestedService(e.target.value)}>
                            <option value="doblePlay">Doble Play</option>
                            <option value="soloInternet">Solo Internet</option>
                        </select>
                    </div>
                )}
                
                <div className="form-group">
                    <label htmlFor="folio-solicited-package">Paquete solicitado</label>
                    {showDoblePlayPackages ? (
                        <select
                            id="folio-solicited-package"
                            value={solicitedPackage}
                            onChange={e => setSolicitedPackage(e.target.value)}
                        >
                            <option value="">Seleccione un paquete</option>
                            {doblePlayPackages.map(pkg => (
                                <option key={pkg} value={pkg}>{pkg}</option>
                            ))}
                        </select>
                    ) : showSoloInternetPackages ? (
                        <select
                            id="folio-solicited-package"
                            value={solicitedPackage}
                            onChange={e => setSolicitedPackage(e.target.value)}
                        >
                            <option value="">Seleccione un paquete</option>
                            {soloInternetPackages.map(pkg => (
                                <option key={pkg} value={pkg}>{pkg}</option>
                            ))}
                        </select>
                    ) : showDoblePlayNegocioPackages ? (
                         <select
                            id="folio-solicited-package"
                            value={solicitedPackage}
                            onChange={e => setSolicitedPackage(e.target.value)}
                        >
                            <option value="">Seleccione un paquete</option>
                            {doblePlayNegocioPackages.map(pkg => (
                                <option key={pkg} value={pkg}>{pkg}</option>
                            ))}
                        </select>
                    ) : showSoloInternetNegocioPackages ? (
                        <select
                           id="folio-solicited-package"
                           value={solicitedPackage}
                           onChange={e => setSolicitedPackage(e.target.value)}
                       >
                           <option value="">Seleccione un paquete</option>
                           {soloInternetNegocioPackages.map(pkg => (
                               <option key={pkg} value={pkg}>{pkg}</option>
                           ))}
                       </select>
                   ) : (
                        <input 
                            id="folio-solicited-package" 
                            type="text" 
                            value={solicitedPackage} 
                            onChange={e => setSolicitedPackage(e.target.value)} 
                            placeholder="Ej. 100 Megas, Paquete Básico"
                        />
                    )}
                </div>

                <h3 style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', marginTop: '1.5rem' }}>Documentación</h3>
                <div className="form-group">
                    <label>Identificación</label>
                    <div className="radio-group">
                        <label>
                            <input type="radio" name="idType" value="ine" checked={idType === 'ine'} onChange={() => setIdType('ine')} /> INE
                        </label>
                        <label>
                            <input type="radio" name="idType" value="curp" checked={idType === 'curp'} onChange={() => setIdType('curp')} /> CURP
                        </label>
                    </div>
                </div>

                {idType === 'ine' && (
                    <>
                        <div className="form-group">
                            <label htmlFor="id-front-upload">INE (Frente)</label>
                            <div className="image-upload-container">
                                 <input
                                    type="file"
                                    id="id-front-upload"
                                    onChange={(e) => handleGenericImageUpload(e, 'idFront')}
                                    style={{ display: 'none' }}
                                    accept="image/*"
                                />
                                <button type="button" className="secondary-button" onClick={() => document.getElementById('id-front-upload')?.click()}>
                                    <i className="fas fa-upload"></i> {documents.idFront ? 'Cambiar Imagen' : 'Subir Imagen'}
                                </button>
                                 {documents.idFront && (
                                    <div className="image-preview small-preview">
                                        <img src={documents.idFront} alt="Vista previa INE Frente" />
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="form-group">
                            <label htmlFor="id-back-upload">INE (Atrás)</label>
                            <div className="image-upload-container">
                                 <input
                                    type="file"
                                    id="id-back-upload"
                                    onChange={(e) => handleGenericImageUpload(e, 'idBack')}
                                    style={{ display: 'none' }}
                                    accept="image/*"
                                />
                                <button type="button" className="secondary-button" onClick={() => document.getElementById('id-back-upload')?.click()}>
                                    <i className="fas fa-upload"></i> {documents.idBack ? 'Cambiar Imagen' : 'Subir Imagen'}
                                </button>
                                 {documents.idBack && (
                                    <div className="image-preview small-preview">
                                        <img src={documents.idBack} alt="Vista previa INE Atrás" />
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}

                {idType === 'curp' && (
                    <div className="form-group">
                        <label htmlFor="curp-upload">CURP</label>
                        <div className="image-upload-container">
                             <input
                                type="file"
                                id="curp-upload"
                                onChange={(e) => handleGenericImageUpload(e, 'curp')}
                                style={{ display: 'none' }}
                                accept="image/*"
                            />
                            <button type="button" className="secondary-button" onClick={() => document.getElementById('curp-upload')?.click()}>
                                <i className="fas fa-upload"></i> {documents.curp ? 'Cambiar Imagen' : 'Subir Imagen'}
                            </button>
                             {documents.curp && (
                                <div className="image-preview small-preview">
                                    <img src={documents.curp} alt="Vista previa CURP" />
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="form-group">
                    <label htmlFor="address-proof-upload">Comprobante de Domicilio (Opcional)</label>
                     <div className="image-upload-container">
                         <input
                            type="file"
                            id="address-proof-upload"
                            onChange={(e) => handleGenericImageUpload(e, 'proofOfAddress')}
                            style={{ display: 'none' }}
                            accept="image/*"
                        />
                        <button type="button" className="secondary-button" onClick={() => document.getElementById('address-proof-upload')?.click()}>
                            <i className="fas fa-upload"></i> {documents.proofOfAddress ? 'Cambiar Imagen' : 'Subir Imagen'}
                        </button>
                         {documents.proofOfAddress && (
                            <div className="image-preview small-preview">
                                <img src={documents.proofOfAddress} alt="Vista previa Comprobante de Domicilio" />
                            </div>
                        )}
                    </div>
                </div>


                {serviceType === 'portabilidad' && (
                    <>
                        <h4>Anexo de Portabilidad</h4>
                        <div className="form-group">
                            <label htmlFor="portability-1-upload">Anexo 1</label>
                             <div className="image-upload-container">
                                 <input
                                    type="file"
                                    id="portability-1-upload"
                                    onChange={(e) => handleGenericImageUpload(e, 'portabilityAnnex1')}
                                    style={{ display: 'none' }}
                                    accept="image/*"
                                />
                                <button type="button" className="secondary-button" onClick={() => document.getElementById('portability-1-upload')?.click()}>
                                    <i className="fas fa-upload"></i> {documents.portabilityAnnex1 ? 'Cambiar Imagen' : 'Subir Imagen'}
                                </button>
                                 {documents.portabilityAnnex1 && (
                                    <div className="image-preview small-preview">
                                        <img src={documents.portabilityAnnex1} alt="Vista previa Anexo 1" />
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="form-group">
                            <label htmlFor="portability-2-upload">Anexo 2</label>
                             <div className="image-upload-container">
                                 <input
                                    type="file"
                                    id="portability-2-upload"
                                    onChange={(e) => handleGenericImageUpload(e, 'portabilityAnnex2')}
                                    style={{ display: 'none' }}
                                    accept="image/*"
                                />
                                <button type="button" className="secondary-button" onClick={() => document.getElementById('portability-2-upload')?.click()}>
                                    <i className="fas fa-upload"></i> {documents.portabilityAnnex2 ? 'Cambiar Imagen' : 'Subir Imagen'}
                                </button>
                                 {documents.portabilityAnnex2 && (
                                    <div className="image-preview small-preview">
                                        <img src={documents.portabilityAnnex2} alt="Vista previa Anexo 2" />
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}
                
                <div className="button-group">
                     <button type="submit" disabled={isLoadingOcr}>Registrar Folio</button>
                </div>
            </form>

            <div className="recent-folios-section">
                <h3><i className="fas fa-history"></i> Últimos 10 Folios Registrados</h3>
                {recentFolios.length > 0 ? (
                    <div className="table-container">
                        <table className="folios-table">
                            <thead>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Nombre Cliente</th>
                                    <th>Folio SIAC</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentFolios.map(folio => (
                                    <tr key={folio.id}>
                                        <td data-label="Fecha">{folio.registrationDate}</td>
                                        <td data-label="Nombre Cliente">{folio.clientName}</td>
                                        <td data-label="Folio SIAC">{folio.siacFolioNumber}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="no-results">Aún no has registrado ningún folio.</p>
                )}
            </div>
            
            {user.role === 'admin' && (
            <div className="cp-section" style={{ marginTop: '2.5rem', background: '#fff' }}>
                 <h3>Administración de Nóminas</h3>
                 <p>Suba el 'Libro de Pago' y/o el 'Comprobante de Transferencia' para un usuario, año y semana específicos.</p>
                 <form onSubmit={handlePayrollDocSubmit} className="payroll-doc-form">
                     <div className="form-group">
                         <label htmlFor="doc-user-select">Usuario</label>
                         <select id="doc-user-select" value={selectedUser} onChange={e => setSelectedUser(e.target.value)} required>
                             <option value="">Seleccione un usuario...</option>
                             {Object.entries(users).map(([email, user]: [string, User]) => (
                                user.role === 'user' && <option key={email} value={email}>{user.fullName}</option>
                             ))}
                         </select>
                     </div>
                     <div className="form-group-row">
                         <div className="form-group">
                             <label htmlFor="doc-year-select">Año</label>
                             <select id="doc-year-select" value={selectedYear} onChange={e => setSelectedYear(Number(e.target.value))}>
                                 {years.map(y => <option key={y} value={y}>{y}</option>)}
                             </select>
                         </div>
                         <div className="form-group">
                             <label htmlFor="doc-week-select">Semana</label>
                             <select id="doc-week-select" value={selectedWeek} onChange={e => setSelectedWeek(Number(e.target.value))}>
                                 {weeks.map(w => <option key={w} value={w}>{w}</option>)}
                             </select>
                         </div>
                     </div>
                      <div className="form-group-row">
                         <div className="form-group">
                            <label htmlFor="doc-libro-upload">Libro de Pago</label>
                            <div className="file-input-wrapper">
                                <input type="file" id="doc-libro-upload" ref={docLibroInputRef} onChange={e => handlePayrollFileUpload(e, 'libro')} style={{display: 'none'}} />
                                <button type="button" className="secondary-button" onClick={() => docLibroInputRef.current?.click()}>Seleccionar Archivo</button>
                                {libroFile && <span className="file-name-display">{libroFile.name}</span>}
                            </div>
                         </div>
                         <div className="form-group">
                             <label htmlFor="doc-comprobante-upload">Comprobante de Transferencia</label>
                             <div className="file-input-wrapper">
                                <input type="file" id="doc-comprobante-upload" ref={docComprobanteInputRef} onChange={e => handlePayrollFileUpload(e, 'comprobante')} style={{display: 'none'}} />
                                <button type="button" className="secondary-button" onClick={() => docComprobanteInputRef.current?.click()}>Seleccionar Archivo</button>
                                {comprobanteFile && <span className="file-name-display">{comprobanteFile.name}</span>}
                            </div>
                         </div>
                     </div>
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
                        <label htmlFor="folio-status-input">Nuevo Estado</label>
                        <input
                            id="folio-status-input"
                            type="text"
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            placeholder="Ej: Instalado, Cancelado"
                            required
                        />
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
    // State for the filter input fields, updated on every change
    const [searchTerm, setSearchTerm] = useState('');
    const [clientTypeFilter, setClientTypeFilter] = useState('all');
    const [serviceTypeFilter, setServiceTypeFilter] = useState('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    // State for the filters that are actually applied to the table.
    // This state is only updated when the user clicks the "Buscar" button.
    const [appliedFilters, setAppliedFilters] = useState({ 
        searchTerm: '', 
        clientType: 'all', 
        serviceType: 'all', 
        start: '', 
        end: '' 
    });

    // Other UI-related state
    const [folioToUpdate, setFolioToUpdate] = useState<Folio | null>(null);
    const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

    // Handler for the search button click
    const handleSearch = () => {
        setAppliedFilters({
            searchTerm: searchTerm,
            clientType: clientTypeFilter,
            serviceType: serviceTypeFilter,
            start: startDate,
            end: endDate
        });
    };

    // The filtering logic runs only when `folios` or `appliedFilters` change.
    const filteredFolios = useMemo(() => {
        return folios.filter(folio => {
            const lowerSearchTerm = appliedFilters.searchTerm.toLowerCase();
            const matchesSearchTerm = (
                folio.clientName.toLowerCase().includes(lowerSearchTerm) ||
                folio.siacFolioNumber.toLowerCase().includes(lowerSearchTerm) ||
                folio.registrationDate.toLowerCase().includes(lowerSearchTerm) ||
                (folio.solicitedPackage && folio.solicitedPackage.toLowerCase().includes(lowerSearchTerm)) ||
                (folio.serviceType && folio.serviceType.toLowerCase().includes(lowerSearchTerm)) ||
                (folio.clientType && folio.clientType.toLowerCase().includes(lowerSearchTerm)) ||
                (folio.status && folio.status.toLowerCase().includes(lowerSearchTerm)) ||
                (folio.ordenDeServicio && folio.ordenDeServicio.toLowerCase().includes(lowerSearchTerm)) ||
                (folio.numDeCliente && folio.numDeCliente.toLowerCase().includes(lowerSearchTerm)) ||
                (folio.zona && folio.zona.toLowerCase().includes(lowerSearchTerm)) ||
                (folio.estatusPisa && folio.estatusPisa.toLowerCase().includes(lowerSearchTerm)) ||
                (folio.pagado && folio.pagado.toLowerCase().includes(lowerSearchTerm))
            );
            const matchesClientType = appliedFilters.clientType === 'all' || folio.clientType === appliedFilters.clientType;
            const matchesServiceType = appliedFilters.serviceType === 'all' || folio.serviceType === appliedFilters.serviceType;
    
            let matchesDate = true;
            if (appliedFilters.start || appliedFilters.end) {
                const dateParts = folio.registrationDate.split('/');
                if (dateParts.length === 3) {
                    const folioDate = new Date(Date.UTC(Number(dateParts[2]), Number(dateParts[1]) - 1, Number(dateParts[0])));
    
                    if (appliedFilters.start) {
                        const startParts = appliedFilters.start.split('-');
                        const startDateUTC = new Date(Date.UTC(Number(startParts[0]), Number(startParts[1]) - 1, Number(startParts[2])));
                        if (folioDate < startDateUTC) matchesDate = false;
                    }
                    if (appliedFilters.end) {
                        const endParts = appliedFilters.end.split('-');
                        const endDateUTC = new Date(Date.UTC(Number(endParts[0]), Number(endParts[1]) - 1, Number(endParts[2])));
                        if (folioDate > endDateUTC) matchesDate = false;
                    }
                } else {
                    matchesDate = false;
                }
            }
    
            return matchesSearchTerm && matchesClientType && matchesServiceType && matchesDate;
        });
    }, [folios, appliedFilters]);

    const handleUpdate = (newStatus: string) => {
        if (folioToUpdate) {
            onUpdateFolioStatus(folioToUpdate.id, newStatus);
            setFolioToUpdate(null);
        }
    };

    const handleExport = () => {
        if (filteredFolios.length === 0) {
            alert("No hay folios para exportar.");
            return;
        }

        const headers = ["Estatus", "Fecha", "Folio Siac", "Paquete Solicitado", "Tipo De Servicio", "Tipo De Cliente", "Fecha De Posteo", "Estatus Pisa", "Número de cliente", "Orden de Servicio", "Zona", "Pagado"];
        
        const csvRows = [
            headers.join(','),
            ...filteredFolios.map(folio => {
                const values = [
                    folio.status,
                    folio.registrationDate,
                    folio.siacFolioNumber,
                    folio.solicitedPackage,
                    folio.serviceType,
                    folio.clientType,
                    folio.fechaDePosteo,
                    folio.estatusPisa,
                    folio.numDeCliente,
                    folio.ordenDeServicio,
                    folio.zona,
                    folio.pagado,
                ];
                return values.map(v => `"${(v || '').toString().replace(/"/g, '""')}"`).join(',');
            })
        ];

        const csvContent = csvRows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", "folios_exportados.csv");
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };
    
    return (
        <div className="view-container">
            {folioToUpdate && <FolioStatusUpdateModal folio={folioToUpdate} onUpdate={handleUpdate} onClose={() => setFolioToUpdate(null)} />}
            <h2><i className="fas fa-search"></i> Buscar Folios</h2>
            <div className="search-export-container">
                 <div className="search-container">
                    <i className="fas fa-search input-icon"></i>
                    <input
                        type="text"
                        placeholder="Buscar por folio, paquete, servicio, etc..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>
                <div className="filter-controls">
                     <div className="date-filter-group">
                        <label htmlFor="start-date">Desde:</label>
                        <input id="start-date" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                        <label htmlFor="end-date">Hasta:</label>
                        <input id="end-date" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
                    </div>
                    <select value={clientTypeFilter} onChange={e => setClientTypeFilter(e.target.value)}>
                        <option value="all">Todo Cliente</option>
                        <option value="residencial">Residencial</option>
                        <option value="negocio">Negocio</option>
                    </select>
                    <select value={serviceTypeFilter} onChange={e => setServiceTypeFilter(e.target.value)}>
                        <option value="all">Todo Servicio</option>
                        <option value="servicioNuevo">Servicio Nuevo</option>
                        <option value="portabilidad">Portabilidad</option>
                        <option value="winback">Winback</option>
                    </select>
                     <button onClick={handleSearch} className="search-button">
                        <i className="fas fa-search"></i> Buscar
                    </button>
                </div>
                <button onClick={handleExport} className="export-button">
                    <i className="fas fa-file-csv"></i> Exportar
                </button>
            </div>

            <div className="table-container">
                <table className="folios-table">
                    <thead>
                        <tr>
                            <th>Estatus</th>
                            <th>Fecha</th>
                            <th>Folio Siac</th>
                            <th>Paquete Solicitado</th>
                            <th>Tipo De Servicio</th>
                            <th>Tipo De Cliente</th>
                            <th>Fecha De Posteo</th>
                            <th>Estatus Pisa</th>
                            <th>Número de cliente</th>
                            <th>Orden De Servicio</th>
                            <th>Zona</th>
                            <th>Pagado</th>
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
                                                <button className="action-btn" onClick={(e) => { e.stopPropagation(); setFolioToUpdate(folio); }}>
                                                    <i className="fas fa-edit"></i> Actualizar
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                    {expandedRowId === folio.id && (
                                        <tr className="expanded-details-row">
                                            <td colSpan={user.role === 'admin' ? 13 : 12}>
                                                <div className="expanded-details-content">
                                                    <div className="details-section">
                                                        <h4>Detalles del Folio</h4>
                                                        <div className="details-grid">
                                                            <div className="detail-item"><strong>Estatus</strong><span>{folio.status || 'N/A'}</span></div>
                                                            <div className="detail-item"><strong>Fecha</strong><span>{folio.registrationDate}</span></div>
                                                            <div className="detail-item"><strong>Folio Siac</strong><span>{folio.siacFolioNumber}</span></div>
                                                            <div className="detail-item"><strong>Paquete Solicitado</strong><span>{folio.solicitedPackage || 'N/A'}</span></div>
                                                            <div className="detail-item"><strong>Tipo de Servicio</strong><span>{folio.serviceType}</span></div>
                                                            <div className="detail-item"><strong>Tipo de Cliente</strong><span>{folio.clientType}</span></div>
                                                            <div className="detail-item"><strong>Fecha de Posteo</strong><span>{folio.fechaDePosteo || 'N/A'}</span></div>
                                                            <div className="detail-item"><strong>Estatus Pisa</strong><span>{folio.estatusPisa || 'N/A'}</span></div>
                                                            <div className="detail-item"><strong>Número de Cliente</strong><span>{folio.numDeCliente || 'N/A'}</span></div>
                                                            <div className="detail-item"><strong>Orden de Servicio</strong><span>{folio.ordenDeServicio || 'N/A'}</span></div>
                                                            <div className="detail-item"><strong>Zona</strong><span>{folio.zona || 'N/A'}</span></div>
                                                            <div className="detail-item"><strong>Pagado</strong><span>{folio.pagado || 'N/A'}</span></div>
                                                        </div>
                                                    </div>
                                                    <div className="details-section">
                                                        <h4>Documentos Adjuntos</h4>
                                                        <div className="document-previews">
                                                            {Object.entries(folio.documents).map(([key, value]) => value && (
                                                                <div key={key} className="document-preview-item">
                                                                    <strong>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</strong>
                                                                    <img src={value} alt={`Vista previa de ${key}`} />
                                                                </div>
                                                            ))}
                                                            {Object.values(folio.documents).every(v => !v) && <p>No hay documentos adjuntos.</p>}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={user.role === 'admin' ? 13 : 12} className="no-results">No se encontraron folios.</td>
                            </tr>
                        )}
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
        if (!text.trim()) {
            alert("El texto del anuncio no puede estar vacío.");
            return;
        }
        onAddAnnouncement(text, image);
        setText('');
        setImage(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };
    
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const action = () => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setImage(reader.result as string);
                };
                reader.readAsDataURL(file);
            };
            setPendingFile({ file, action });
            e.target.value = '';
        }
    };
    
    // Find the profile picture of the author
    const findAuthorPic = (authorFullName: string) => {
        const authorEntry = Object.values(users).find(u => u.fullName === authorFullName);
        return authorEntry?.profilePicture;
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
            <h2><i className="fas fa-bullhorn"></i> Anuncios</h2>

            {user.role === 'admin' && (
                <div className="announcement-form cp-section">
                    <h3>Crear Nuevo Anuncio</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="announcement-text">Mensaje</label>
                            <textarea
                                id="announcement-text"
                                value={text}
                                onChange={e => setText(e.target.value)}
                                placeholder="Escribe tu anuncio aquí..."
                                rows={4}
                                required
                            ></textarea>
                        </div>
                        <div className="form-group">
                             <label>Imagen (Opcional)</label>
                             <div className="image-upload-container">
                                 <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleImageUpload}
                                    style={{ display: 'none' }}
                                    accept="image/*"
                                />
                                <button type="button" className="secondary-button" onClick={() => fileInputRef.current?.click()}>
                                    <i className="fas fa-upload"></i> {image ? 'Cambiar Imagen' : 'Subir Imagen'}
                                </button>
                                {image && (
                                    <div className="image-preview small-preview">
                                        <img src={image} alt="Vista previa del anuncio" />
                                    </div>
                                )}
                             </div>
                        </div>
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
                                <div className="announcement-header">
                                    <img 
                                        src={findAuthorPic(announcement.author) || 'https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/placeholder.237f3412.png'} 
                                        alt={announcement.author} 
                                        className="announcement-author-pic"
                                    />
                                    <div className="announcement-author-info">
                                        <strong>{announcement.author}</strong>
                                        <span className="announcement-date">{announcement.date}</span>
                                    </div>
                                </div>
                                <p>{announcement.text}</p>
                             </div>
                        </div>
                    ))
                ) : (
                    <p className="no-results">No hay anuncios para mostrar.</p>
                )}
            </div>
        </div>
    );
};


const ControlPanelView = ({ user, users, onApproveUser, onDeleteUser, onUpdateUserPosition, folios, onUpdateFoliosFromFile, activityLog }: { user: CurrentUser, users: { [key: string]: User }, onApproveUser: (email: string) => void, onDeleteUser: (email: string) => void, onUpdateUserPosition: (email: string, newPosition: string) => void, folios: Folio[], onUpdateFoliosFromFile: (file: File) => void, activityLog: ActivityLogEntry[] }) => {
    const [activeTab, setActiveTab] = useState('requests');
    const [confirmation, setConfirmation] = useState<{ action: 'approve' | 'delete', email: string, name: string } | null>(null);
    const [uploadError, setUploadError] = useState('');
    const [uploadSuccess, setUploadSuccess] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [logSearchTerm, setLogSearchTerm] = useState('');
    const [pendingFile, setPendingFile] = useState<File | null>(null);

    const isEdgarLovera = user.email === 'edgarlovera@heavenlydreams.com.mx';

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
            {pendingFile && (
                <FileUploadConfirmationModal
                    fileName={pendingFile.name}
                    onConfirm={() => {
                        try {
                            onUpdateFoliosFromFile(pendingFile);
                            setUploadSuccess(`Archivo "${pendingFile.name}" procesado con éxito.`);
                        } catch (error) {
                            if (error instanceof Error) setUploadError(`Error al procesar el archivo: ${error.message}`);
                            else setUploadError('Ocurrió un error desconocido al procesar el archivo.');
                        }
                        setPendingFile(null);
                    }}
                    onCancel={() => setPendingFile(null)}
                />
            )}
            <h2><i className="fas fa-cogs"></i> Panel de Control</h2>

            <div className="cp-section">
                <h3><i className="fas fa-upload"></i> Actualización Masiva de Folios</h3>
                <div className="cp-actions-row">
                    <div className="file-upload-wrapper">
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} accept=".csv" />
                        <button type="button" onClick={() => fileInputRef.current?.click()}><i className="fas fa-file-csv"></i> Subir CSV</button>
                    </div>
                </div>
                {uploadError && <p className="error" style={{ marginTop: '1rem' }}>{uploadError}</p>}
                {uploadSuccess && <p className="success" style={{ marginTop: '1rem' }}>{uploadSuccess}</p>}
            </div>

            <div className="cp-section">
                <h3><i className="fas fa-users-cog"></i> Gestión de Usuarios</h3>
                <div className="cp-tabs">
                    <button className={`cp-tab-btn ${activeTab === 'requests' ? 'active' : ''}`} onClick={() => setActiveTab('requests')}>
                        Solicitudes de Registro ({pendingUsers.length})
                    </button>
                    <button className={`cp-tab-btn ${activeTab === 'approved' ? 'active' : ''}`} onClick={() => setActiveTab('approved')}>
                        Gestionar Usuarios Aprobados
                    </button>
                </div>
                <div className="cp-tab-content">
                    {activeTab === 'requests' && (
                        <div className="registration-requests-container">
                            {pendingUsers.length > 0 ? (
                                pendingUsers.map(([email, pUser]) => (
                                    <div key={email} className="registration-request-card">
                                        <div className="request-card-header">
                                            <img src={pUser.profilePicture || 'https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/placeholder.237f3412.png'} alt={pUser.fullName} />
                                            <div>
                                                <h4>{pUser.fullName}</h4>
                                                <span>@{pUser.username}</span>
                                            </div>
                                        </div>
                                        <div className="request-details-grid">
                                            <div className="detail-item"><strong>Email</strong><span>{isPlaceholderEmail(email) ? 'No especificado' : email}</span></div>
                                            <div className="detail-item"><strong>Teléfono</strong><span>{pUser.phone}</span></div>
                                            <div className="detail-item"><strong>Edad</strong><span>{pUser.age}</span></div>
                                            <div className="detail-item"><strong>F. Nacimiento</strong><span>{new Date(pUser.dob).toLocaleDateString('es-ES', { timeZone: 'UTC' })}</span></div>
                                            <div className="detail-item"><strong>Nacionalidad</strong><span>{pUser.nationality}</span></div>
                                            <div className="detail-item"><strong>Supervisor</strong><span>{pUser.assignedSupervisor}</span></div>
                                            <div className="detail-item position-item"><strong>Puesto a desempeñar</strong>
                                                {isEdgarLovera ? (
                                                    <select
                                                        value={pUser.currentPosition || ''}
                                                        onChange={(e) => onUpdateUserPosition(email, e.target.value)}
                                                        className="user-position-select"
                                                        onClick={(e) => e.stopPropagation()}
                                                    >
                                                        <option value="Capacitación">Capacitación</option>
                                                        <option value="Asesor">Asesor</option>
                                                        <option value="Supervisor">Supervisor</option>
                                                        <option value="Supervisor líder">Supervisor líder</option>
                                                        <option value="Asistente">Asistente</option>
                                                    </select>
                                                ) : (
                                                    <span>{pUser.currentPosition}</span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="request-actions">
                                            <button className="action-btn approve" onClick={() => confirmAction(email, pUser.fullName, 'approve')}><i className="fas fa-check"></i> Aprobar</button>
                                            <button className="action-btn delete" onClick={() => confirmAction(email, pUser.fullName, 'delete')}><i className="fas fa-trash-alt"></i> Eliminar</button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="no-results">No hay solicitudes de registro pendientes.</p>
                            )}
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
                                                <td data-label="Nombre">{aUser.fullName}</td>
                                                <td data-label="Email">{isPlaceholderEmail(email) ? 'No especificado' : email}</td>
                                                <td data-label="Puesto">
                                                    {isEdgarLovera ? (
                                                        <select
                                                            value={aUser.currentPosition || ''}
                                                            onChange={(e) => onUpdateUserPosition(email, e.target.value)}
                                                            className="user-position-select"
                                                        >
                                                            <option value="Capacitación">Capacitación</option>
                                                            <option value="Asesor">Asesor</option>
                                                            <option value="Supervisor">Supervisor</option>
                                                            <option value="Supervisor líder">Supervisor líder</option>
                                                            <option value="Asistente">Asistente</option>
                                                        </select>
                                                    ) : (
                                                        <span>{aUser.currentPosition}</span>
                                                    )}
                                                </td>
                                                <td data-label="Acciones" className="actions-cell">
                                                    <button className="action-btn delete" onClick={() => confirmAction(email, aUser.fullName, 'delete')}><i className="fas fa-trash-alt"></i> Eliminar</button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr><td colSpan={4} className="no-results">No hay usuarios aprobados.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {confirmation && (
                <div className="confirmation-modal">
                    <div className="confirmation-modal-content">
                        <h3>Confirmar Acción</h3>
                        <p>
                            ¿Estás seguro de que quieres {confirmation.action === 'approve' ? 'aprobar' : 'eliminar'} al usuario <strong>{confirmation.name}</strong>?
                            {confirmation.action === 'delete' && <span style={{ display: 'block', color: 'var(--error-color)', fontWeight: 'bold', marginTop: '0.5rem' }}>Esta acción no se puede deshacer.</span>}
                        </p>
                        <div className="button-group">
                            <button className="secondary-button" onClick={() => setConfirmation(null)}>Cancelar</button>
                            <button className={confirmation.action} onClick={executeAction}>{confirmation.action === 'approve' ? 'Aprobar' : 'Eliminar'}</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="cp-section">
                <h3><i className="fas fa-history"></i> Registro de Actividad de Usuarios</h3>
                <div className="search-container" style={{ marginBottom: '1rem' }}>
                    <i className="fas fa-search input-icon"></i>
                    <input type="text" placeholder="Buscar por usuario, email o acción..." value={logSearchTerm} onChange={e => setLogSearchTerm(e.target.value)} className="search-input" />
                </div>
                <div className="table-container" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                    <table className="user-management-table">
                        <thead><tr><th>Fecha y Hora</th><th>Usuario</th><th>Acción</th><th>Detalles</th></tr></thead>
                        <tbody>
                            {filteredLogs.length > 0 ? (
                                filteredLogs.map(log => (
                                    <tr key={log.id}>
                                        <td data-label="Fecha y Hora">{new Date(log.timestamp).toLocaleString('es-ES')}</td>
                                        <td data-label="Usuario">{log.userName}<br /><small style={{ color: '#6c757d' }}>{log.userEmail}</small></td>
                                        <td data-label="Acción">{formatAction(log.action)}</td>
                                        <td data-label="Detalles">{log.details || 'N/A'}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr><td colSpan={4} className="no-results">No se encontraron registros de actividad.</td></tr>
                            )}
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
        setExpandedRow(null); // Reset expanded row on new search
        const key = `${user.email}-${searchYear}-${searchWeek}`;
        const userFoliosThisPeriod = folios.filter(f => {
            const [day, month, year] = f.registrationDate.split('/').map(Number);
            const folioDate = new Date(year, month - 1, day);
            
            // Calculate week number for the folioDate
            const firstDayOfYear = new Date(folioDate.getFullYear(), 0, 1);
            const pastDaysOfYear = (folioDate.getTime() - firstDayOfYear.getTime()) / 86400000;
            const folioWeek = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);

            return f.registeredBy === user.fullName &&
                   folioDate.getFullYear() === searchYear &&
                   folioWeek === searchWeek;
        });

        const docs = payrollDocs[key];
        
        if (userFoliosThisPeriod.length > 0 || docs) {
            const grossTotal = userFoliosThisPeriod.length * 250; // Example calculation
            const discounts = 0; // Example calculation
            const netTotal = grossTotal - discounts;

            const result: PayrollPeriod = {
                year: searchYear,
                week: searchWeek,
                folios: userFoliosThisPeriod.map(f => f.siacFolioNumber),
                clientNames: userFoliosThisPeriod.map(f => f.clientName),
                grossTotal,
                discounts,
                netTotal,
                documents: {
                    libro: docs?.libroDePago ? URL.createObjectURL(docs.libroDePago) : undefined,
                    recibo: docs?.comprobante ? URL.createObjectURL(docs.comprobante) : undefined,
                },
            };
            setSearchResults([result]);
            setNoResultsFound(false);
        } else {
            setSearchResults([]);
            setNoResultsFound(true);
        }
    };
    
    const sortedResults = useMemo(() => {
        let sortableItems = [...searchResults];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                let aValue = a[sortConfig.key];
                let bValue = b[sortConfig.key];
                
                if (sortConfig.key === 'folios') {
                    aValue = a.folios.length;
                    bValue = b.folios.length;
                }

                if (aValue < bValue) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (aValue > bValue) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [searchResults, sortConfig]);
    
    const requestSort = (key: keyof PayrollPeriod) => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key: keyof PayrollPeriod) => {
        if (!sortConfig || sortConfig.key !== key) {
            return <i className="fas fa-sort"></i>;
        }
        if (sortConfig.direction === 'ascending') {
            return <i className="fas fa-sort-up"></i>;
        }
        return <i className="fas fa-sort-down"></i>;
    };
    
    const toggleRow = (periodKey: string) => {
        setExpandedRow(expandedRow === periodKey ? null : periodKey);
    };

    return (
        <div className="view-container payroll-dashboard">
            <div className="view-header">
                <h2><i className="fas fa-money-check-alt"></i> Consulta de Nóminas</h2>
                <p>Busque sus registros de nómina por año y semana.</p>
            </div>
            
             <div className="payroll-history-section">
                <h3>Buscar Período de Nómina</h3>
                <form onSubmit={handleSearch} className="payroll-filters">
                     <div className="form-group">
                        <label htmlFor="payroll-year">Año</label>
                        <select id="payroll-year" value={searchYear} onChange={e => setSearchYear(Number(e.target.value))}>
                            {years.map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <label htmlFor="payroll-week">Semana</label>
                        <select id="payroll-week" value={searchWeek} onChange={e => setSearchWeek(Number(e.target.value))}>
                            {weeks.map(w => <option key={w} value={w}>{w}</option>)}
                        </select>
                    </div>
                    <button type="submit">Buscar</button>
                </form>

                {searchResults.length > 0 && (
                    <div className="table-container" style={{ marginTop: '2rem' }}>
                         <table className="payroll-history-table">
                            <thead>
                                <tr>
                                    <th onClick={() => requestSort('year')} className="sortable-header">
                                        Período {getSortIcon('year')}
                                    </th>
                                     <th onClick={() => requestSort('folios')} className="sortable-header">
                                        Folios {getSortIcon('folios')}
                                    </th>
                                    <th onClick={() => requestSort('grossTotal')} className="sortable-header">
                                        Total Bruto {getSortIcon('grossTotal')}
                                    </th>
                                    <th onClick={() => requestSort('discounts')} className="sortable-header">
                                        Descuentos {getSortIcon('discounts')}
                                    </th>
                                    <th onClick={() => requestSort('netTotal')} className="sortable-header">
                                        Total Neto {getSortIcon('netTotal')}
                                    </th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sortedResults.map(period => {
                                     const periodKey = `${period.year}-${period.week}`;
                                     const isExpanded = expandedRow === periodKey;
                                     return (
                                        <React.Fragment key={periodKey}>
                                            <tr className="clickable-row" onClick={() => toggleRow(periodKey)}>
                                                <td data-label="Período">{period.year} - {String(period.week).padStart(2, '0')}</td>
                                                <td data-label="Folios">{period.folios.length}</td>
                                                <td data-label="Total Bruto">{period.grossTotal.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}</td>
                                                <td data-label="Descuentos" className={period.discounts > 0 ? 'negative-value' : ''}>
                                                    {period.discounts.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}
                                                </td>
                                                <td data-label="Total Neto"><strong>{period.netTotal.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })}</strong></td>
                                                <td data-label="Acciones" className="actions-cell">
                                                    <a
                                                        href={period.documents.libro}
                                                        download={`Libro_Pago_${user.username}_${period.year}_S${period.week}.pdf`}
                                                        className={`action-btn download ${!period.documents.libro ? 'disabled' : ''}`}
                                                        onClick={(e) => !period.documents.libro && e.preventDefault()}
                                                        aria-disabled={!period.documents.libro}
                                                    >
                                                        <i className="fas fa-book"></i> Libro
                                                    </a>
                                                    <a
                                                        href={period.documents.recibo}
                                                        download={`Recibo_Pago_${user.username}_${period.year}_S${period.week}.pdf`}
                                                        className={`action-btn download ${!period.documents.recibo ? 'disabled' : ''}`}
                                                        onClick={(e) => !period.documents.recibo && e.preventDefault()}
                                                        aria-disabled={!period.documents.recibo}
                                                    >
                                                        <i className="fas fa-receipt"></i> Recibo
                                                    </a>
                                                </td>
                                            </tr>
                                            {isExpanded && (
                                                <tr className="expanded-details-row">
                                                    <td colSpan={6}>
                                                        <div className="expanded-details-content">
                                                            <h5>Detalle de Folios ({period.folios.length}) para el Período {periodKey}</h5>
                                                            {period.clientNames.length > 0 ? (
                                                                <ul className="folio-client-list">
                                                                    {period.clientNames.map((name, index) => (
                                                                        <li key={index}>{name}</li>
                                                                    ))}
                                                                </ul>
                                                            ) : (
                                                                <p>No se registraron folios en este período.</p>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                     );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
                 {noResultsFound && (
                    <div className="no-results" style={{ marginTop: '2rem' }}>
                        No se encontraron registros de nómina para el período seleccionado.
                    </div>
                )}
            </div>

            {searchResults.length === 0 && !noResultsFound && (
                <div className="payroll-initial-state">
                     <img src="https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/payroll-placeholder.4c3c3a41.svg" alt="Ilustración de búsqueda" />
                    <h3>Listo para buscar</h3>
                    <p>Utilice los filtros de arriba para encontrar un período de pago específico y ver sus detalles y documentos.</p>
                </div>
            )}
        </div>
    );
};


// --- AUTHENTICATION COMPONENTS ---
interface LoginScreenProps {
    onLogin: (e: FormEvent) => void;
    onSwitchToRegister: () => void;
    onForgotPassword: () => void;
    onRememberMeChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    rememberMe: boolean;
}

const LoginScreen = ({ onLogin, onSwitchToRegister, onForgotPassword, onRememberMeChange, rememberMe }: LoginScreenProps) => {
    const [showPassword, setShowPassword] = useState(false);
    return (
        <div className="container">
            <Logo />
            <h1>Iniciar Sesión</h1>
            <form onSubmit={onLogin}>
                <div className="form-group">
                    <div className="input-icon-wrapper">
                        <i className="fas fa-user input-icon"></i>
                        <input name="identifier" type="text" placeholder="Email, Usuario o Teléfono" required />
                    </div>
                </div>
                <div className="form-group">
                    <div className="input-icon-wrapper">
                         <i className="fas fa-lock input-icon"></i>
                        <input name="password" type={showPassword ? "text" : "password"} placeholder="Contraseña" required />
                        <button type="button" className="password-toggle-btn" onClick={() => setShowPassword(!showPassword)}>
                            <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                        </button>
                    </div>
                </div>
                <div className="remember-me-group">
                    <input type="checkbox" id="remember-me" checked={rememberMe} onChange={onRememberMeChange} />
                    <label htmlFor="remember-me">Recordarme</label>
                </div>
                <div className="forgot-password-link">
                    <button type="button" onClick={onForgotPassword}>¿Olvidaste tu contraseña?</button>
                </div>
                <div className="button-group-stacked">
                    <button type="submit">Iniciar Sesión</button>
                    <button type="button" className="secondary-button" onClick={onSwitchToRegister}>
                        Crear Cuenta
                    </button>
                </div>
            </form>
        </div>
    );
};

const RegistrationSuccessScreen = ({ onBackToLogin }: { onBackToLogin: () => void }) => {
    return (
        <div className="container">
            <div className="text-center">
                <i className="fas fa-check-circle success-icon"></i>
                <h2>¡Registro Exitoso!</h2>
                <p>Tu solicitud de registro ha sido enviada.</p>
                <p>Un administrador revisará tu información y recibirás una notificación una vez que tu cuenta sea aprobada.</p>
                <div className="button-group-stacked">
                    <button type="button" onClick={onBackToLogin}>
                        Volver a Iniciar Sesión
                    </button>
                </div>
            </div>
        </div>
    );
};

const RegistrationScreen = ({ onRegister, onSwitchToLogin }: { onRegister: (user: User, email: string) => void, onSwitchToLogin: () => void }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        fullName: '',
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        age: '',
        dob: '',
        phone: '',
        nationality: '',
        currentPosition: '',
        assignedSupervisor: '',
    });
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [showTermsModal, setShowTermsModal] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };
    
    const validateStep = () => {
        const newErrors: { [key: string]: string } = {};
        if (step === 1) {
            if (!formData.fullName) newErrors.fullName = 'El nombre completo es obligatorio.';
            if (!formData.username) newErrors.username = 'El nombre de usuario es obligatorio.';
            if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
                newErrors.email = 'El formato del email no es válido.';
            }
            if (!formData.password) newErrors.password = 'La contraseña es obligatoria.';
            else if (formData.password.length < 6) newErrors.password = 'La contraseña debe tener al menos 6 caracteres.';
            if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Las contraseñas no coinciden.';
        }
        if (step === 2) {
            if (!formData.age) newErrors.age = 'La edad es obligatoria.';
            if (!formData.dob) newErrors.dob = 'La fecha de nacimiento es obligatoria.';
            if (!formData.phone) newErrors.phone = 'El teléfono es obligatorio.';
            if (!formData.nationality) newErrors.nationality = 'La nacionalidad es obligatoria.';
        }
        if (step === 3) {
            if (!formData.currentPosition) newErrors.currentPosition = 'El puesto es obligatorio.';
            if (!formData.assignedSupervisor) newErrors.assignedSupervisor = 'El supervisor es obligatorio.';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNextStep = () => {
        if (validateStep()) {
            setStep(prev => prev + 1);
        }
    };

    const handlePrevStep = () => {
        setStep(prev => prev - 1);
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!validateStep()) return;
        
        const newUser: User = {
            username: formData.username,
            password: formData.password,
            fullName: formData.fullName,
            age: Number(formData.age),
            dob: formData.dob,
            phone: formData.phone,
            nationality: formData.nationality,
            currentPosition: formData.currentPosition,
            assignedSupervisor: formData.assignedSupervisor,
            role: 'user',
            status: 'pending'
        };
        
        onRegister(newUser, formData.email);
    };

    const TermsModal = () => (
        <div className="terms-modal">
            <div className="terms-modal-content">
                <div className="terms-modal-header">
                    <h3>Términos y Condiciones</h3>
                    <button onClick={() => setShowTermsModal(false)}>&times;</button>
                </div>
                <div className="terms-modal-body">
                    <p><strong>Última actualización: 24 de Julio de 2024</strong></p>
                    <p>Bienvenido a HDreamsAPP. Estos términos y condiciones describen las reglas y regulaciones para el uso del sitio web de HDreamsAPP.</p>
                    <h4>1. Aceptación de los Términos</h4>
                    <p>Al acceder a esta aplicación, asumimos que aceptas estos términos y condiciones. No continúes usando HDreamsAPP si no estás de acuerdo con todos los términos y condiciones establecidos en esta página.</p>
                    <h4>2. Cuentas de Usuario</h4>
                    <p>Cuando creas una cuenta con nosotros, debes proporcionarnos información precisa, completa y actual en todo momento. El no hacerlo constituye un incumplimiento de los Términos, lo que puede resultar en la terminación inmediata de tu cuenta en nuestro Servicio.</p>
                    <p>Eres responsable de salvaguardar la contraseña que utilizas para acceder al Servicio y de cualquier actividad o acción bajo tu contraseña.</p>
                    <h4>3. Contenido</h4>
                    <p>Nuestro Servicio te permite publicar, vincular, almacenar, compartir y de otra manera poner a disposición cierta información, texto, gráficos, videos u otro material ("Contenido"). Eres responsable del Contenido que publicas en el Servicio, incluida su legalidad, fiabilidad y adecuación.</p>
                    <h4>4. Propiedad Intelectual</h4>
                    <p>El Servicio y su contenido original, características y funcionalidad son y seguirán siendo propiedad exclusiva de HDreamsAPP y sus licenciantes.</p>
                    <h4>5. Terminación</h4>
                    <p>Podemos terminar o suspender tu cuenta inmediatamente, sin previo aviso ni responsabilidad, por cualquier motivo, incluido, entre otros, si incumples los Términos.</p>
                    <h4>6. Cambios en los Términos</h4>
                    <p>Nos reservamos el derecho, a nuestra sola discreción, de modificar o reemplazar estos Términos en cualquier momento. Si una revisión es material, intentaremos proporcionar un aviso de al menos 30 días antes de que entren en vigencia los nuevos términos. Lo que constituye un cambio material se determinará a nuestra sola discreción.</p>
                </div>
            </div>
        </div>
    );

    const stepNames = ["Cuenta", "Personal", "Empleo"];

    return (
        <div className="container registration-container">
            {showTermsModal && <TermsModal />}
            <Logo />
            <h1>Crear Cuenta</h1>

            <div className="progress-bar-container">
                <div className="progress-bar-line" style={{ width: `${((step - 1) / (stepNames.length - 1)) * 100}%` }}></div>
                {stepNames.map((name, index) => (
                    <div key={name} className={`progress-step ${step > index + 1 ? 'completed' : ''} ${step === index + 1 ? 'active' : ''}`}>
                        <div className="progress-step-icon">
                           {step > index + 1 ? <i className="fas fa-check"></i> : index + 1}
                        </div>
                        <div className="progress-step-label">{name}</div>
                    </div>
                ))}
            </div>

            <form onSubmit={handleSubmit} noValidate>
                {step === 1 && (
                    <div className="step-content">
                        <fieldset>
                            <legend>Datos de Cuenta</legend>
                            <div className="form-group">
                                <label>Nombre Completo<span className="required-star">*</span></label>
                                <input name="fullName" type="text" placeholder="Tu Nombre Completo" value={formData.fullName} onChange={handleChange} required />
                                {errors.fullName && <p className="field-error">{errors.fullName}</p>}
                            </div>
                            <div className="form-grid-2-col">
                                <div className="form-group">
                                    <label>Nombre de Usuario<span className="required-star">*</span></label>
                                    <input name="username" type="text" placeholder="Elige un nombre de usuario" value={formData.username} onChange={handleChange} required />
                                    {errors.username && <p className="field-error">{errors.username}</p>}
                                </div>
                                <div className="form-group">
                                    <label>Email (Opcional)</label>
                                    <input name="email" type="email" placeholder="tu@email.com" value={formData.email} onChange={handleChange} />
                                    {errors.email && <p className="field-error">{errors.email}</p>}
                                </div>
                            </div>
                        </fieldset>
                        <fieldset>
                            <legend>Contraseña</legend>
                            <div className="form-grid-2-col">
                                <div className="form-group">
                                    <label>Contraseña<span className="required-star">*</span></label>
                                    <div className="input-icon-wrapper">
                                        <input name="password" type={showPassword ? 'text' : 'password'} placeholder="Crea una contraseña" required value={formData.password} onChange={handleChange} />
                                        <button type="button" className="password-toggle-btn" onClick={() => setShowPassword(!showPassword)}>
                                            <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                        </button>
                                    </div>
                                    {errors.password && <p className="field-error">{errors.password}</p>}
                                </div>
                                <div className="form-group">
                                    <label>Confirmar Contraseña<span className="required-star">*</span></label>
                                    <div className="input-icon-wrapper">
                                        <input name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} placeholder="Confirma tu contraseña" required value={formData.confirmPassword} onChange={handleChange} className={errors.confirmPassword ? 'input-error' : ''}/>
                                        <button type="button" className="password-toggle-btn" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                            <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                        </button>
                                    </div>
                                    {errors.confirmPassword && <p className="field-error">{errors.confirmPassword}</p>}
                                </div>
                            </div>
                        </fieldset>
                    </div>
                )}

                {step === 2 && (
                    <div className="step-content">
                        <fieldset>
                            <legend>Detalles Personales</legend>
                            <div className="form-grid-2-col">
                                <div className="form-group">
                                    <label>Edad<span className="required-star">*</span></label>
                                    <input name="age" type="number" placeholder="Tu edad" value={formData.age} onChange={handleChange} required />
                                    {errors.age && <p className="field-error">{errors.age}</p>}
                                </div>
                                <div className="form-group">
                                    <label>Fecha de Nacimiento<span className="required-star">*</span></label>
                                    <input name="dob" type="date" value={formData.dob} onChange={handleChange} required />
                                    {errors.dob && <p className="field-error">{errors.dob}</p>}
                                </div>
                            </div>
                             <div className="form-group">
                                <label>Teléfono<span className="required-star">*</span></label>
                                <input name="phone" type="tel" placeholder="Tu número de teléfono" value={formData.phone} onChange={handleChange} required />
                                {errors.phone && <p className="field-error">{errors.phone}</p>}
                            </div>
                            <div className="form-group">
                                <label>Nacionalidad<span className="required-star">*</span></label>
                                <select name="nationality" value={formData.nationality} onChange={handleChange} required>
                                    <option value="" disabled>Selecciona tu país</option>
                                    {countries.map(country => <option key={country} value={country}>{country}</option>)}
                                </select>
                                {errors.nationality && <p className="field-error">{errors.nationality}</p>}
                            </div>
                        </fieldset>
                    </div>
                )}
                
                {step === 3 && (
                     <div className="step-content">
                        <fieldset>
                            <legend>Información de Empleo</legend>
                            <div className="form-group">
                                <label>Puesto a desempeñar<span className="required-star">*</span></label>
                                <select name="currentPosition" value={formData.currentPosition} onChange={handleChange} required>
                                    <option value="" disabled>Selecciona un puesto</option>
                                    <option value="Capacitación">Capacitación</option>
                                    <option value="Asesor">Asesor</option>
                                    <option value="Supervisor">Supervisor</option>
                                    <option value="Supervisor líder">Supervisor líder</option>
                                    <option value="Asistente">Asistente</option>
                                </select>
                                {errors.currentPosition && <p className="field-error">{errors.currentPosition}</p>}
                            </div>
                            <div className="form-group">
                                <label>Nombre del supervisor<span className="required-star">*</span></label>
                                <input name="assignedSupervisor" type="text" placeholder="Nombre de tu supervisor" value={formData.assignedSupervisor} onChange={handleChange} required />
                                {errors.assignedSupervisor && <p className="field-error">{errors.assignedSupervisor}</p>}
                            </div>
                        </fieldset>
                        <div className="form-group terms-group">
                            <input
                                type="checkbox"
                                id="terms"
                                checked={agreedToTerms}
                                onChange={(e) => setAgreedToTerms(e.target.checked)}
                            />
                            <label htmlFor="terms">
                                Acepto los <span className="terms-link" onClick={() => setShowTermsModal(true)}>Términos y Condiciones</span>
                            </label>
                        </div>
                    </div>
                )}

                <div className="step-nav-buttons">
                    {step > 1 && (
                        <button type="button" className="secondary-button" onClick={handlePrevStep}>
                            Atrás
                        </button>
                    )}
                    {step < 3 ? (
                        <button type="button" onClick={handleNextStep}>
                            Siguiente
                        </button>
                    ) : (
                        <button type="submit" disabled={!agreedToTerms}>
                            Registrarse
                        </button>
                    )}
                </div>

                <div className="button-group-stacked">
                    <button type="button" className="link-button" onClick={onSwitchToLogin}>
                        ¿Ya tienes cuenta? Inicia Sesión
                    </button>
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
        const userExists = Object.keys(users).find(key => key.toLowerCase() === email.toLowerCase());
        if (userExists) {
            setError('');
            const randomCode = Math.floor(100000 + Math.random() * 900000).toString();
            setSimulatedCode(randomCode);
            // In a real app, this would be emailed. For this simulation, we'll alert it.
            alert(`Tu código de recuperación es: ${randomCode}\n(Esto es una simulación, en una aplicación real se enviaría por correo electrónico)`);
            setStage('code');
        } else {
            setError('No se encontró ninguna cuenta con ese correo electrónico.');
        }
    };

    const handleCodeSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (code !== simulatedCode) {
            setError('El código de recuperación es incorrecto.');
            return;
        }
        if (newPassword.length < 6) {
             setError('La nueva contraseña debe tener al menos 6 caracteres.');
             return;
        }
        if (newPassword !== confirmPassword) {
            setError('Las contraseñas no coinciden.');
            return;
        }
        setError('');
        onPasswordUpdated(email, newPassword);
        setStage('success');
    };

    const renderContent = () => {
        switch (stage) {
            case 'email':
                return (
                    <form onSubmit={handleEmailSubmit}>
                        <p>Ingresa tu correo electrónico y te enviaremos un código para restablecer tu contraseña.</p>
                        <div className="form-group">
                            <div className="input-icon-wrapper">
                                <i className="fas fa-envelope input-icon"></i>
                                <input
                                    type="email"
                                    placeholder="tu@email.com"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        {error && <p className="error" style={{marginTop: 0, marginBottom: '1rem'}}>{error}</p>}
                        <div className="button-group-stacked">
                            <button type="submit">Enviar Código</button>
                            <button type="button" className="secondary-button" onClick={onBackToLogin}>
                                Volver a Iniciar Sesión
                            </button>
                        </div>
                    </form>
                );
            case 'code':
                 return (
                    <form onSubmit={handleCodeSubmit}>
                        <p>Ingresa el código que enviamos a <strong>{email}</strong> y tu nueva contraseña.</p>
                        <div className="form-group">
                            <label>Código de Recuperación</label>
                            <input type="text" value={code} onChange={e => setCode(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label>Nueva Contraseña</label>
                            <div className="input-icon-wrapper">
                                <input type={showNewPassword ? 'text' : 'password'} value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
                                <button type="button" className="password-toggle-btn" onClick={() => setShowNewPassword(!showNewPassword)}>
                                     <i className={`fas ${showNewPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                </button>
                            </div>
                        </div>
                         <div className="form-group">
                            <label>Confirmar Nueva Contraseña</label>
                            <div className="input-icon-wrapper">
                                <input type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required />
                                <button type="button" className="password-toggle-btn" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                    <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                </button>
                            </div>
                        </div>
                        {error && <p className="error" style={{marginTop: 0, marginBottom: '1rem'}}>{error}</p>}
                        <div className="button-group-stacked">
                            <button type="submit">Restablecer Contraseña</button>
                        </div>
                    </form>
                );
            case 'success':
                return (
                    <div className="text-center">
                        <i className="fas fa-check-circle" style={{fontSize: '3rem', color: 'var(--success-color)', marginBottom: '1rem'}}></i>
                        <p>Tu contraseña ha sido actualizada con éxito.</p>
                        <div className="button-group-stacked">
                            <button type="button" onClick={onBackToLogin}>
                                Ir a Iniciar Sesión
                            </button>
                        </div>
                    </div>
                );
        }
    };

    return (
        <div className="container">
            <Logo />
            <h1>Restablecer Contraseña</h1>
            {renderContent()}
        </div>
    );
};

const NotificationPanel = ({ user, notifications, onNotificationClick, onMarkAllRead, onClose }: { user: CurrentUser, notifications: Notification[], onNotificationClick: (notification: Notification) => void, onMarkAllRead: () => void, onClose: () => void }) => {
    const userNotifications = notifications
        .filter(n => n.recipientEmail === user.email)
        .sort((a, b) => b.timestamp - a.timestamp);

    const getIcon = (type: Notification['type']) => {
        switch (type) {
            case 'message': return 'fa-comment-dots';
            case 'announcement': return 'fa-bullhorn';
            case 'approval': return 'fa-user-check';
            case 'folio': return 'fa-file-alt';
            default: return 'fa-info-circle';
        }
    };

    return (
        <div className="notifications-panel">
            <div className="notifications-panel-header">
                <h3>Notificaciones</h3>
                <button onClick={onMarkAllRead} className="mark-all-read-btn">Marcar todas como leídas</button>
            </div>
            <div className="notifications-panel-body">
                {userNotifications.length > 0 ? (
                    userNotifications.map(notif => (
                        <div key={notif.id} className={`notification-item ${!notif.read ? 'unread' : ''}`} onClick={() => onNotificationClick(notif)}>
                            <i className={`fas ${getIcon(notif.type)} notification-icon`}></i>
                            <div className="notification-content">
                                <p>{notif.message}</p>
                                <span className="notification-timestamp">{formatRelativeTime(notif.timestamp)}</span>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="no-notifications">
                        <p>No tienes notificaciones nuevas.</p>
                    </div>
                )}
            </div>
        </div>
    );
};


// --- DASHBOARD COMPONENT ---
const Dashboard = ({ user, onLogout, users, onUpdateUser, onApproveUser, onDeleteUser, onUpdateUserPosition, folios, onAddFolio, onUpdateFoliosFromFile, onUpdateFolioStatus, openCamera, announcements, onAddAnnouncement, onUploadPayrollDocs, payrollDocs, followers, likes, posts, onAddPost, onToggleFollow, onIncrementLike, messages, onSendMessage, activityLog, notifications, onMarkNotificationRead, onMarkAllNotificationsRead }) => {
    const [activeView, setActiveView] = useState('profile');
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const notificationsRef = useRef<HTMLDivElement>(null);
    
    const unreadNotificationsCount = notifications.filter(n => n.recipientEmail === user.email && !n.read).length;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
                setIsNotificationsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleNotificationClick = (notification: Notification) => {
        onMarkNotificationRead(notification.id);
        setActiveView(notification.link);
        setIsNotificationsOpen(false);
    };

    const renderView = () => {
        switch (activeView) {
            case 'profile':
                return <ProfileView user={user} folios={folios} onLogout={onLogout} onEdit={() => setActiveView('editProfile')} followers={followers} likes={likes} posts={posts} onAddPost={onAddPost} onUpdateUser={onUpdateUser} users={users} onToggleFollow={onToggleFollow} onIncrementLike={onIncrementLike} messages={messages} onSendMessage={onSendMessage} />;
            case 'editProfile':
                return <EditProfileView user={user} onUpdateUser={onUpdateUser} onCancel={() => setActiveView('profile')} openCamera={openCamera} />;
            case 'folios':
                return <FoliosView user={user} folios={folios} onAddFolio={onAddFolio} users={users} onUploadPayrollDocs={onUploadPayrollDocs} />;
            case 'buscarFolios':
                return <BuscarFoliosView folios={folios} user={user} onUpdateFolioStatus={onUpdateFolioStatus} />;
            case 'announcements':
                return <AnnouncementsView user={user} announcements={announcements} users={users} onAddAnnouncement={onAddAnnouncement} />;
            case 'payroll':
                return <PayrollView user={user} folios={folios} payrollDocs={payrollDocs} />;
            case 'controlPanel':
                 return user.role === 'admin' ? <ControlPanelView user={user} users={users} onApproveUser={onApproveUser} onDeleteUser={onDeleteUser} onUpdateUserPosition={onUpdateUserPosition} folios={folios} onUpdateFoliosFromFile={onUpdateFoliosFromFile} activityLog={activityLog} /> : null;
            default:
                return <ProfileView user={user} folios={folios} onLogout={onLogout} onEdit={() => setActiveView('editProfile')} followers={followers} likes={likes} posts={posts} onAddPost={onAddPost} onUpdateUser={onUpdateUser} users={users} onToggleFollow={onToggleFollow} onIncrementLike={onIncrementLike} messages={messages} onSendMessage={onSendMessage} />;
        }
    };

    return (
        <div className="dashboard-container">
            <div className="sidebar">
                <div className="sidebar-header">
                     <Logo />
                </div>
                <ul>
                    <li className={activeView === 'profile' || activeView === 'editProfile' ? 'active' : ''}>
                        <button onClick={() => setActiveView('profile')}>
                            <i className="fas fa-user-circle"></i> Mi Perfil
                        </button>
                    </li>
                    <li className={activeView === 'folios' ? 'active' : ''}>
                        <button onClick={() => setActiveView('folios')}>
                            <i className="fas fa-file-alt"></i> Registro de Folios
                        </button>
                    </li>
                    <li className={activeView === 'buscarFolios' ? 'active' : ''}>
                        <button onClick={() => setActiveView('buscarFolios')}>
                             <i className="fas fa-search"></i> Buscar Folios
                        </button>
                    </li>
                    <li className={activeView === 'payroll' ? 'active' : ''}>
                        <button onClick={() => setActiveView('payroll')}>
                             <i className="fas fa-money-check-alt"></i> Nóminas
                        </button>
                    </li>
                    <li className={activeView === 'announcements' ? 'active' : ''}>
                        <button onClick={() => setActiveView('announcements')}>
                            <i className="fas fa-bullhorn"></i> Anuncios
                        </button>
                    </li>
                    {user.role === 'admin' && (
                        <li className={activeView === 'controlPanel' ? 'active' : ''}>
                            <button onClick={() => setActiveView('controlPanel')}>
                                <i className="fas fa-cogs"></i> Panel de Control
                            </button>
                        </li>
                    )}
                </ul>
                <div className="sidebar-footer">
                    <div ref={notificationsRef} className="notifications-wrapper">
                        <button className="notifications-bell" onClick={() => setIsNotificationsOpen(prev => !prev)} aria-label="Toggle notifications">
                            <i className="fas fa-bell"></i>
                            {unreadNotificationsCount > 0 && <span className="notification-badge">{unreadNotificationsCount}</span>}
                        </button>
                        {isNotificationsOpen && (
                            <NotificationPanel
                                user={user}
                                notifications={notifications}
                                onNotificationClick={handleNotificationClick}
                                onMarkAllRead={onMarkAllNotificationsRead}
                                onClose={() => setIsNotificationsOpen(false)}
                            />
                        )}
                    </div>
                </div>
            </div>
            <div className="dashboard-content">
                {renderView()}
            </div>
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
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error("Error accessing camera:", err);
                alert("No se pudo acceder a la cámara. Por favor, revise los permisos.");
                onClose();
            }
        };

        startCamera();

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, [onClose]);

    const handleCapture = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const context = canvas.getContext('2d');
            if (context) {
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/png');
                onCapture(dataUrl);
                onClose();
            }
        }
    };

    return (
        <div className="camera-modal">
            <div className="camera-container">
                <video ref={videoRef} autoPlay playsInline muted></video>
                <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>
                <div className="button-group">
                    <button type="button" className="secondary-button" onClick={onClose}>Cancelar</button>
                    <button onClick={handleCapture}>Tomar Foto</button>
                </div>
            </div>
        </div>
    );
};


// --- MAIN APP COMPONENT ---
const App = () => {
    const [users, setUsers] = useState<{ [key: string]: User }>(() => {
        const savedUsers = localStorage.getItem('users');
        return savedUsers ? JSON.parse(savedUsers) : storedUsers;
    });

    const [currentUser, setCurrentUser] = useState<CurrentUser | null>(() => {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            const parsedUser = JSON.parse(savedUser);
            // Re-validate with stored users in case of data changes
            if (users[parsedUser.email]) {
                return { ...users[parsedUser.email], email: parsedUser.email };
            }
        }
        return null;
    });
    
    const [folios, setFolios] = useState<Folio[]>(() => {
        const savedFolios = localStorage.getItem('folios');
        return savedFolios ? JSON.parse(savedFolios) : [];
    });

    const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
        const savedAnnouncements = localStorage.getItem('announcements');
        const defaultAnnouncements: Announcement[] = [
            { id: 'a-1', author: 'Edgar Lovera (Creador)', date: new Date().toLocaleDateString('es-ES'), text: '¡Bienvenidos a la nueva plataforma! Espero que la disfruten.' }
        ];
        return savedAnnouncements ? JSON.parse(savedAnnouncements) : defaultAnnouncements;
    });
    
    const [payrollDocs, setPayrollDocs] = useState<{ [key: string]: PayrollDocument }>(() => {
        const savedDocs = sessionStorage.getItem('payrollDocs');
        return savedDocs ? JSON.parse(savedDocs) : {};
    });

    const [followers, setFollowers] = useState<{ [key: string]: string[] }>(() => {
        const saved = localStorage.getItem('followers');
        return saved ? JSON.parse(saved) : {};
    });

    const [likes, setLikes] = useState<{ [key: string]: number }>(() => {
        const saved = localStorage.getItem('likes');
        return saved ? JSON.parse(saved) : {};
    });

    const [posts, setPosts] = useState<Post[]>(() => {
        const saved = localStorage.getItem('posts');
        return saved ? JSON.parse(saved) : [];
    });
    
    const [messages, setMessages] = useState<Message[]>(() => {
        const saved = localStorage.getItem('messages');
        return saved ? JSON.parse(saved) : [];
    });

    const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>(() => {
        const savedLog = localStorage.getItem('activityLog');
        return savedLog ? JSON.parse(savedLog) : [];
    });

    const [notifications, setNotifications] = useState<Notification[]>(() => {
        const saved = localStorage.getItem('notifications');
        return saved ? JSON.parse(saved) : [];
    });

    const [rememberMe, setRememberMe] = useState(() => {
        return localStorage.getItem('rememberMe') === 'true';
    });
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

        // If the user is logged out, ensure their session is cleared from storage.
        if (!currentUser) {
            localStorage.removeItem('currentUser');
            return;
        }

        // If the user is logged in, decide whether to store their session.
        if (rememberMe) {
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        } else {
            // If they don't want to be remembered, clear any pre-existing stored session.
            localStorage.removeItem('currentUser');
        }
    }, [currentUser, rememberMe]);
    
    const addLogEntry = (user: {email: string, fullName: string}, action: ActivityLogEntry['action'], details?: string) => {
        const newEntry: ActivityLogEntry = {
            id: `log-${Date.now()}`,
            timestamp: Date.now(),
            userEmail: user.email,
            userName: user.fullName,
            action,
            details
        };
        setActivityLog(prev => [newEntry, ...prev]);
    };

    const addNotification = (recipients: string[], type: Notification['type'], message: string, link: string) => {
        const newNotifications: Notification[] = recipients.map(email => ({
            id: `notif-${Date.now()}-${Math.random()}`,
            recipientEmail: email,
            type,
            message,
            link,
            timestamp: Date.now(),
            read: false
        }));
        setNotifications(prev => [...newNotifications, ...prev]);
    };

    const handleMarkNotificationRead = (id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const handleMarkAllNotificationsRead = () => {
        if (!currentUser) return;
        setNotifications(prev => prev.map(n => (n.recipientEmail === currentUser.email ? { ...n, read: true } : n)));
    };

    const handleLogin = (e: FormEvent) => {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        const identifier = formData.get('identifier') as string;
        const password = formData.get('password') as string;

        let foundUser: { email: string, data: User } | null = null;
        const lowerIdentifier = identifier.toLowerCase();

        for (const email in users) {
            const user = users[email];
            if (
                email.toLowerCase() === lowerIdentifier ||
                user.username.toLowerCase() === lowerIdentifier ||
                user.phone === identifier
            ) {
                foundUser = { email, data: user };
                break;
            }
        }

        if (foundUser && foundUser.data.password === password) {
             if (foundUser.data.status === 'approved') {
                const loggedInUser = { ...foundUser.data, email: foundUser.email };
                setCurrentUser(loggedInUser);
                addLogEntry({email: loggedInUser.email, fullName: loggedInUser.fullName}, 'login');
                setLoginError('');
            } else {
                setLoginError('Tu cuenta está pendiente de aprobación por un administrador.');
            }
        } else {
            setLoginError('Email, usuario o teléfono, o contraseña incorrectos.');
        }
    };

    const handleLogout = () => {
        if (currentUser) {
            addLogEntry(currentUser, 'logout');
        }
        setCurrentUser(null);
        // The useEffect hook for [currentUser, rememberMe] will handle clearing localStorage.
    };
    
    const handleRegister = (newUser: User, email: string) => {
        const providedEmail = email.trim().toLowerCase();
        let userKey = providedEmail;
    
        if (!userKey) {
            // Generate a unique, non-routable email as a key if none is provided
            userKey = `${newUser.username.toLowerCase().replace(/\s/g, '')}@hdreams.local`;
            if (users[userKey]) {
                alert('Este nombre de usuario ya está en uso sin un email. Por favor, proporciona un email o elige otro nombre de usuario.');
                return;
            }
        } else {
            // If email was provided, check if it already exists
            if (users[userKey]) {
                alert('Este email ya está registrado.');
                return;
            }
        }
    
        setUsers(prev => ({ ...prev, [userKey]: newUser }));
        setAuthView('success');
    };
    
    const handlePasswordReset = (email: string, newPass: string) => {
        const userEmailKey = Object.keys(users).find(key => key.toLowerCase() === email.toLowerCase());
        if (userEmailKey) {
            setUsers(prev => ({
                ...prev,
                [userEmailKey]: { ...prev[userEmailKey], password: newPass }
            }));
        }
    };
    
    const handleUpdateUser = (updatedData: Partial<User>, email: string) => {
        const userToUpdate = users[email];
        if (userToUpdate) {
            setUsers(prev => ({
                ...prev,
                [email]: { ...prev[email], ...updatedData }
            }));
            if (currentUser && currentUser.email === email) {
                setCurrentUser(prev => prev ? { ...prev, ...updatedData } : null);
            }
            // Only log and show alert for full profile updates, not just cover photo
            if (Object.keys(updatedData).length > 1) {
                addLogEntry({ email, fullName: userToUpdate.fullName }, 'profile_update');
                alert('Perfil actualizado con éxito!');
            }
        }
    };

    const handleUpdateUserPosition = (email: string, newPosition: string) => {
        setUsers(prev => {
            if (prev[email]) {
                return {
                    ...prev,
                    [email]: { ...prev[email], currentPosition: newPosition }
                };
            }
            return prev;
        });
    };

    const handleApproveUser = (email: string) => {
        setUsers(prev => ({
            ...prev,
            [email]: { ...prev[email], status: 'approved' }
        }));
        addNotification([email], 'approval', '¡Felicidades! Tu cuenta ha sido aprobada.', 'profile');
    };

    const handleDeleteUser = (email: string) => {
        setUsers(prev => {
            const newUsers = { ...prev };
            delete newUsers[email];
            return newUsers;
        });
    };
    
    const handleAddFolio = (folio: Folio) => {
        setFolios(prev => [...prev, folio]);
        if (currentUser) {
            addLogEntry(currentUser, 'folio_registration', `Cliente: ${folio.clientName}`);
        }
    };

    const handleUpdateFolioStatus = (folioId: string, newStatus: string) => {
        let recipientEmail = '';
        const updatedFolios = folios.map(f => {
            if (f.id === folioId) {
                // FIX: Explicitly type the destructured `user` parameter to fix type inference issue.
                const registeredByUser = Object.entries(users).find(([, user]: [string, User]) => user.fullName === f.registeredBy);
                if (registeredByUser) {
                    recipientEmail = registeredByUser[0];
                }
                return { ...f, status: newStatus };
            }
            return f;
        });
        setFolios(updatedFolios);
        
        const targetFolio = updatedFolios.find(f => f.id === folioId);
        if (targetFolio && recipientEmail) {
            addNotification([recipientEmail], 'folio', `El estado del folio para "${targetFolio.clientName}" se actualizó a: ${newStatus}`, 'buscarFolios');
        }
    };
    
    const handleUpdateFoliosFromFile = (file: File) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const text = event.target?.result as string;
                const rows = text.split('\n').slice(1); // Skip header
                const updatedFoliosMap: Map<string, Folio> = new Map(folios.map(f => [f.id, { ...f }]));

                rows.forEach(row => {
                    if (!row.trim()) return;
                    const values = row.split(',').map(v => v.trim().replace(/"/g, ''));
                    const [id, regDate, client, cell, email, siac, clientType, serviceType, reqService, pkg, registeredBy] = values;
                    
                    if (!id) {
                        return; // Skip rows that don't have an ID.
                    }
                    
                    const existingFolio = updatedFoliosMap.get(id);
                    
                    const csvData = {
                        registrationDate: regDate, clientName: client, contactCell: cell,
                        email: email, siacFolioNumber: siac, clientType: clientType,
                        serviceType: serviceType, requestedService: reqService,
                        solicitedPackage: pkg, registeredBy: registeredBy
                    };

                    const folioUpdate: Folio = { 
                        ...(existingFolio || {
                            id,
                            documents: {},
                            status: 'Registrado',
                            registrationDate: '',
                            clientName: '',
                            contactCell: '',
                            email: '',
                            siacFolioNumber: '',
                            clientType: '',
                            serviceType: '',
                            requestedService: '',
                            solicitedPackage: '',
                            registeredBy: ''
                        }),
                        ...csvData
                    };
                    
                    updatedFoliosMap.set(id, folioUpdate);
                });

                setFolios(Array.from(updatedFoliosMap.values()));

            } catch (e) {
                if (e instanceof Error) {
                   console.error(`Error al procesar el archivo: ${e.message}`);
                } else {
                   console.error('Ocurrió un error desconocido al procesar el archivo.', e);
                }
            }
        };
        reader.onerror = () => {
            console.error("Error al leer el archivo.");
        };
        reader.readAsText(file);
    };

    const handleAddAnnouncement = (text: string, image: string | null) => {
        if (!currentUser) return;
        const newAnnouncement: Announcement = {
            id: `a-${Date.now()}`,
            author: currentUser.fullName,
            date: new Date().toLocaleDateString('es-ES'),
            text,
            image,
        };
        setAnnouncements(prev => [newAnnouncement, ...prev]);
        const recipients = Object.keys(users).filter(email => users[email].role !== 'admin' && email !== currentUser.email);
        addNotification(recipients, 'announcement', 'Se ha publicado un nuevo anuncio.', 'announcements');
    };
    
    const handleUploadPayrollDocs = (key: string, docs: PayrollDocument) => {
        setPayrollDocs(prev => ({ ...prev, [key]: { ...prev[key], ...docs } }));
    };

    const handleToggleFollow = (targetEmail: string) => {
        if (!currentUser) return;
        const myEmail = currentUser.email;
        setFollowers(prev => {
            const myFollows = prev[myEmail] || [];
            if (myFollows.includes(targetEmail)) {
                return { ...prev, [myEmail]: myFollows.filter(e => e !== targetEmail) };
            } else {
                return { ...prev, [myEmail]: [...myFollows, targetEmail] };
            }
        });
    };
    
    const handleIncrementLike = (targetEmail: string) => {
        setLikes(prev => ({ ...prev, [targetEmail]: (prev[targetEmail] || 0) + 1 }));
    };

    const handleAddPost = (text: string, image: string | null) => {
        if (!currentUser) return;
        const newPost: Post = {
            id: `p-${Date.now()}`,
            authorEmail: currentUser.email,
            text,
            image,
            date: new Date().toLocaleString('es-ES'),
        };
        setPosts(prev => [newPost, ...prev]);
    };

    const handleSendMessage = (receiverEmail: string, text: string) => {
        if (!currentUser) return;
        const newMessage: Message = {
            id: `m-${Date.now()}`,
            senderEmail: currentUser.email,
            receiverEmail,
            text,
            timestamp: Date.now(),
            read: false,
        };
        setMessages(prev => [...prev, newMessage]);
        addNotification([receiverEmail], 'message', `Nuevo mensaje de ${currentUser.fullName}`, 'profile');
    };
    
    const openCamera = (callback: (dataUrl: string) => void) => {
        setCameraCallback(() => callback);
        setIsCameraOpen(true);
    };

    // Add/remove class to body for auth page styling
    useEffect(() => {
        if (!currentUser) {
            document.body.classList.add('auth-page');
        } else {
            document.body.classList.remove('auth-page');
        }
    }, [currentUser]);

    if (!currentUser) {
        switch(authView) {
            case 'register':
                return <RegistrationScreen onRegister={handleRegister} onSwitchToLogin={() => setAuthView('login')} />;
            case 'success':
                 return <RegistrationSuccessScreen onBackToLogin={() => setAuthView('login')} />;
            case 'forgotPassword':
                return <ForgotPasswordScreen users={users} onPasswordUpdated={handlePasswordReset} onBackToLogin={() => setAuthView('login')} />;
            case 'login':
            default:
                return (
                    <>
                        <LoginScreen 
                            onLogin={handleLogin} 
                            onSwitchToRegister={() => setAuthView('register')}
                            onForgotPassword={() => setAuthView('forgotPassword')}
                            onRememberMeChange={(e) => setRememberMe(e.target.checked)}
                            rememberMe={rememberMe}
                        />
                        {loginError && <p className="error">{loginError}</p>}
                    </>
                );
        }
    }

    return (
        <>
            <Dashboard 
                user={currentUser} 
                onLogout={handleLogout} 
                users={users} 
                onUpdateUser={handleUpdateUser} 
                onApproveUser={handleApproveUser} 
                onDeleteUser={handleDeleteUser}
                onUpdateUserPosition={handleUpdateUserPosition}
                folios={folios}
                onAddFolio={handleAddFolio}
                onUpdateFoliosFromFile={handleUpdateFoliosFromFile}
                onUpdateFolioStatus={handleUpdateFolioStatus}
                openCamera={openCamera}
                announcements={announcements}
                onAddAnnouncement={handleAddAnnouncement}
                onUploadPayrollDocs={handleUploadPayrollDocs}
                payrollDocs={payrollDocs}
                followers={followers}
                likes={likes}
                posts={posts}
                onAddPost={handleAddPost}
                onToggleFollow={handleToggleFollow}
                onIncrementLike={handleIncrementLike}
                messages={messages}
                onSendMessage={handleSendMessage}
                activityLog={activityLog}
                notifications={notifications}
                onMarkNotificationRead={handleMarkNotificationRead}
                onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
            />
            {isCameraOpen && <CameraComponent onCapture={cameraCallback} onClose={() => setIsCameraOpen(false)} />}
        </>
    );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);