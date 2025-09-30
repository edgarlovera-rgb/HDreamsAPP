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
  "Samoa", "San Cristóbal y Nieves", "San Marino", "San Vicente y las Granadinas", "Santa Lucía", "Santo Tomé y Príncipe", "Senegal", "Serbia", "Seychelles", "Sierra Leona", "Singapur", "Siria", "Somalia", "Sri Lanka", "Suazilandia", "Sudáfrica", "Sudán", "Sudán del Sur", "Suecia", "Suiza", "Surinam",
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


// Simple in-memory storage for users. In a real app, this would be a database.
const storedUsers: { [key: string]: User } = {
    'admin@example.com': { username: 'admin', password: 'adminpassword', fullName: 'Admin User', age: 30, dob: '1994-01-01', phone: '1234567890', nationality: 'N/A', role: 'admin', status: 'approved' },
    'creator@example.com': { 
        username: 'EdgarLovera', 
        password: 'Elovera9984', 
        fullName: 'Edgar Lovera (Creador)', 
        age: 35, 
        dob: '1989-01-01', 
        phone: '0000000000', 
        nationality: 'N/A', 
        role: 'admin', 
        status: 'approved',
        description: "Genio, millonario, playboy, filántropo, dueño y fundador de Heavenly Dreams"
    }
};

// --- HELPER FUNCTIONS ---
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


// --- DASHBOARD VIEW COMPONENTS ---

const CalendarView = ({ foliosByDate }: { foliosByDate: { [key: string]: number } }) => {
    const [currentDate, setCurrentDate] = useState(new Date());

    const handlePrevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const renderCalendar = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1);
        const lastDayOfMonth = new Date(year, month + 1, 0);
        const daysInMonth = lastDayOfMonth.getDate();
        const startDayOfWeek = firstDayOfMonth.getDay(); 

        const days = [];
        
        for (let i = 0; i < startDayOfWeek; i++) {
            days.push(<div key={`empty-start-${i}`} className="day other-month"></div>);
        }

        for (let i = 1; i <= daysInMonth; i++) {
            const dayDate = new Date(year, month, i);
            const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            const foliosCount = foliosByDate[dateKey] || 0;
            const today = new Date();
            const isToday = dayDate.toDateString() === today.toDateString();
            
            days.push(
                <div key={i} className={`day ${isToday ? 'today' : ''} ${foliosCount > 0 ? 'has-folios' : ''}`}>
                    <span>{i}</span>
                    {foliosCount > 0 && <span className="folio-count-badge">{foliosCount}</span>}
                </div>
            );
        }
        
        const totalCells = days.length;
        const remainingCells = (7 - (totalCells % 7)) % 7;
        for (let i = 0; i < remainingCells; i++) {
             days.push(<div key={`empty-end-${i}`} className="day other-month"></div>);
        }

        return days;
    };

    const monthName = currentDate.toLocaleString('es-ES', { month: 'long' });
    const year = currentDate.getFullYear();

    return (
        <div className="calendar-card">
            <h3>Ingresos de Folios</h3>
            <div className="calendar-header">
                <button onClick={handlePrevMonth}><i className="fas fa-chevron-left"></i></button>
                <h4>{`${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${year}`}</h4>
                <button onClick={handleNextMonth}><i className="fas fa-chevron-right"></i></button>
            </div>
            <div className="calendar-day-names">
                <span>Dom</span>
                <span>Lun</span>
                <span>Mar</span>
                <span>Mié</span>
                <span>Jue</span>
                <span>Vie</span>
                <span>Sáb</span>
            </div>
            <div className="calendar-grid">
                {renderCalendar()}
            </div>
        </div>
    );
};


const ProfileView = ({ user, folios, onLogout, onEdit, followers, likes, posts, onAddPost }: { user: CurrentUser, folios: Folio[], onLogout: () => void, onEdit: () => void, followers: { [key: string]: string[] }, likes: { [key: string]: number }, posts: Post[], onAddPost: (text: string, image: string | null) => void }) => {
    const userFolios = folios.filter(f => f.registeredBy === user.fullName);

    const isCreator = user.email === 'creator@example.com';
    const userFollowersCount = isCreator ? 10000000 : (followers[user.email] || []).length;
    const userLikesCount = isCreator ? 10000000 : (likes[user.email] || 0);

    const [postText, setPostText] = useState('');
    const [postImage, setPostImage] = useState<string | null>(null);
    const postFileInputRef = useRef<HTMLInputElement>(null);

    const userPosts = posts.filter(p => p.authorEmail === user.email);

     const foliosByDate = useMemo(() => {
        const counts: { [key: string]: number } = {};
        userFolios.forEach(folio => {
            const parts = folio.registrationDate.split('/');
            if (parts.length === 3) {
                const [day, month, year] = parts;
                const key = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
                counts[key] = (counts[key] || 0) + 1;
            }
        });
        return counts;
    }, [userFolios]);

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
            const reader = new FileReader();
            reader.onloadend = () => {
                setPostImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="view-container profile-view">
            <div className="profile-card">
                <div className="profile-header"></div>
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
                    <div className="stat-item">
                        <strong>{userFolios.length}</strong>
                        <span>Folios Registrados</span>
                    </div>
                    <div className="stat-item">
                        <strong>{userFollowersCount.toLocaleString('es-ES')}</strong>
                        <span>Seguidores</span>
                    </div>
                    <div className="stat-item">
                        <strong>{userLikesCount.toLocaleString('es-ES')}</strong>
                        <span>Likes</span>
                    </div>
                </div>

                <div className="profile-info-section">
                    <div className="profile-info-card">
                        <h3><i className="fas fa-address-card"></i> Información de Contacto</h3>
                        <ul>
                            <li><i className="fas fa-envelope"></i><span>{user.email}</span></li>
                            <li><i className="fas fa-phone"></i><span>{user.phone}</span></li>
                            <li><i className="fas fa-calendar-alt"></i><span>{user.dob}</span></li>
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

            <CalendarView foliosByDate={foliosByDate} />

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

            <div className="profile-feed">
                <h3>Mis Publicaciones</h3>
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
    const [ineOrCurp, setIneOrCurp] = useState(user.ineOrCurp || '');
    const [description, setDescription] = useState(user.description || '');
    const fileInputRef = useRef<HTMLInputElement>(null);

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
            ineOrCurp,
            description,
        };
        onUpdateUser(updatedData, user.email);
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setProfilePicture(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="view-container">
            <h2><i className="fas fa-user-edit"></i> Editar Perfil</h2>
            <form onSubmit={handleSubmit}>
                <div className="profile-picture-section">
                    <div className="profile-picture-preview">
                        <img src={profilePicture || 'https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/placeholder.237f3412.png'} alt="Vista previa" />
                    </div>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageUpload}
                        style={{ display: 'none' }}
                        accept="image/*"
                    />
                    <div className="button-group-stacked">
                        <button type="button" className="secondary-button" onClick={() => fileInputRef.current?.click()}>
                            <i className="fas fa-image"></i> Subir desde Galería
                        </button>
                        <button type="button" className="secondary-button" onClick={() => openCamera(setProfilePicture)}>
                            <i className="fas fa-camera"></i> Tomar Foto
                        </button>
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


const FoliosView = ({ user, folios, onAddFolio }: { user: User, folios: Folio[], onAddFolio: (folio: Folio) => void }) => {
    const [clientName, setClientName] = useState('');
    const [contactCell, setContactCell] = useState('');
    const [email, setEmail] = useState('');
    const [siacFolioNumber, setSiacFolioNumber] = useState('');
    const [isLoadingOcr, setIsLoadingOcr] = useState(false);
    const [ocrError, setOcrError] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    // New state for dynamic form fields
    const [clientType, setClientType] = useState('residencial');
    const [serviceType, setServiceType] = useState('servicioNuevo');
    const [requestedService, setRequestedService] = useState('doblePlay');
    const [solicitedPackage, setSolicitedPackage] = useState('');

    // State for document uploads
    const [idType, setIdType] = useState('ine'); // 'ine' or 'curp'
    const [documents, setDocuments] = useState<Folio['documents']>({});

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
            registeredBy: user.fullName,
            documents: documents,
        };
        onAddFolio(newFolio);
        alert('Folio registrado con éxito!');
        resetForm();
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
            const reader = new FileReader();
            reader.onloadend = () => {
                const imageDataUrl = reader.result as string;
                setDocuments(prev => ({...prev, folioSiac: imageDataUrl}));
                scanImageForDetails(imageDataUrl);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleGenericImageUpload = (
        e: React.ChangeEvent<HTMLInputElement>,
        docType: keyof Folio['documents']
    ) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setDocuments(prev => ({ ...prev, [docType]: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="view-container">
            <h2><i className="fas fa-file-alt"></i> Registro de Folios</h2>
            <div className="view-header-info">
                <p><strong>Usuario:</strong> {user.fullName}</p>
                <p><strong>Fecha:</strong> {formattedDate}</p>
            </div>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="folio-siac-upload">1. Captura de Folio SIAC</label>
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
                    <label htmlFor="folio-client-name">2. Nombre del Cliente</label>
                    <input id="folio-client-name" type="text" value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Se autocompletará al escanear" required />
                </div>
                 <div className="form-group">
                    <label htmlFor="folio-contact-cell">3. Cel Contacto</label>
                    <input id="folio-contact-cell" type="tel" value={contactCell} onChange={e => setContactCell(e.target.value)} placeholder="Se autocompletará al escanear" required/>
                </div>
                 <div className="form-group">
                    <label htmlFor="folio-email">4. Email</label>
                    <input id="folio-email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Se autocompletará al escanear" required/>
                </div>
                <div className="form-group">
                    <label htmlFor="folio-siac-number">5. Folio SIAC (escaneado)</label>
                    <input id="folio-siac-number" type="text" value={siacFolioNumber} onChange={e => setSiacFolioNumber(e.target.value)} placeholder="Se autocompletará al escanear" />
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
                                        <td>{folio.registrationDate}</td>
                                        <td>{folio.clientName}</td>
                                        <td>{folio.siacFolioNumber}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="no-results">Aún no has registrado ningún folio.</p>
                )}
            </div>
        </div>
    );
};

const BuscarFoliosView = ({ folios }: { folios: Folio[] }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [clientTypeFilter, setClientTypeFilter] = useState('all');
    const [serviceTypeFilter, setServiceTypeFilter] = useState('all');

    const filteredFolios = folios.filter(folio => {
        const matchesSearchTerm = (
            folio.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            folio.siacFolioNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            folio.registrationDate.toLowerCase().includes(searchTerm.toLowerCase())
        );
        const matchesClientType = clientTypeFilter === 'all' || folio.clientType === clientTypeFilter;
        const matchesServiceType = serviceTypeFilter === 'all' || folio.serviceType === serviceTypeFilter;

        return matchesSearchTerm && matchesClientType && matchesServiceType;
    });

    const handleExport = () => {
        if (filteredFolios.length === 0) {
            alert("No hay folios para exportar.");
            return;
        }

        const headers = ["ID Folio", "Fecha de Registro", "Nombre del Cliente", "Celular", "Email", "Folio SIAC", "Tipo de Cliente", "Tipo de Servicio", "Servicio Solicitado", "Paquete", "Registrado Por"];
        
        const csvRows = [
            headers.join(','),
            ...filteredFolios.map(folio => {
                const values = [
                    folio.id,
                    folio.registrationDate,
                    folio.clientName,
                    folio.contactCell,
                    folio.email,
                    folio.siacFolioNumber,
                    folio.clientType,
                    folio.serviceType,
                    folio.requestedService,
                    folio.solicitedPackage,
                    folio.registeredBy
                ];
                // Escape commas by enclosing in quotes
                return values.map(v => `"${v}"`).join(',');
            })
        ];

        const csvContent = csvRows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", "folios_export.csv");
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    return (
        <div className="view-container">
            <h2><i className="fas fa-search"></i> Buscar Folios</h2>
            <div className="search-export-container">
                <div className="search-container">
                     <i className="fas fa-search input-icon"></i>
                    <input
                        type="text"
                        placeholder="Buscar por nombre, folio SIAC o fecha..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>
                 <div className="filter-controls">
                    <select value={clientTypeFilter} onChange={e => setClientTypeFilter(e.target.value)}>
                        <option value="all">Todo Tipo de Cliente</option>
                        <option value="residencial">Residencial</option>
                        <option value="negocio">Negocio</option>
                    </select>
                     <select value={serviceTypeFilter} onChange={e => setServiceTypeFilter(e.target.value)}>
                        <option value="all">Todo Tipo de Servicio</option>
                        <option value="servicioNuevo">Servicio Nuevo</option>
                        <option value="portabilidad">Portabilidad</option>
                        <option value="winback">Winback</option>
                    </select>
                </div>
                <button onClick={handleExport} className="export-button">
                    <i className="fas fa-file-excel"></i> Exportar a Excel
                </button>
            </div>
            <div className="table-container">
                <table className="folios-table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Nombre Cliente</th>
                            <th>Folio SIAC</th>
                            <th>Paquete</th>
                            <th>Registrado Por</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredFolios.length > 0 ? (
                            filteredFolios.map(folio => (
                                <tr key={folio.id}>
                                    <td>{folio.registrationDate}</td>
                                    <td>{folio.clientName}</td>
                                    <td>{folio.siacFolioNumber}</td>
                                    <td>{folio.solicitedPackage}</td>
                                    <td>{folio.registeredBy}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="no-results">No se encontraron folios.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};


const AnnouncementsView = ({ user, users, announcements, onAddAnnouncement }: { user: User, users: { [key: string]: User }, announcements: Announcement[], onAddAnnouncement: (announcement: Announcement) => void }) => {
    const [text, setText] = useState('');
    const [image, setImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!text.trim()) {
            alert('El texto del anuncio no puede estar vacío.');
            return;
        }

        // Find the author's profile picture
        const authorEmail = Object.keys(users).find(key => users[key].fullName === user.fullName);
        const authorPic = authorEmail ? users[authorEmail].profilePicture : null;

        const newAnnouncement: Announcement = {
            id: `A-${Date.now()}`,
            author: user.fullName,
            authorPic,
            date: new Date().toLocaleString('es-ES', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
            text,
            image,
        };
        onAddAnnouncement(newAnnouncement);
        setText('');
        setImage(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="view-container">
            <h2><i className="fas fa-bullhorn"></i> Anuncios</h2>

            {user.role === 'admin' && (
                <form onSubmit={handleSubmit} className="announcement-form">
                    <h3>Crear Nuevo Anuncio</h3>
                    <div className="form-group">
                        <label htmlFor="announcement-text">Mensaje</label>
                        <textarea
                            id="announcement-text"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            rows={4}
                            placeholder="Escriba su anuncio aquí..."
                            required
                        ></textarea>
                    </div>
                    <div className="form-group">
                        <label htmlFor="announcement-image">Imagen (Opcional)</label>
                        <div className="image-upload-container">
                            <input
                                type="file"
                                id="announcement-image"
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
            )}

            <div className="announcements-feed">
                {announcements.length > 0 ? (
                    announcements.slice().reverse().map(ann => (
                        <div key={ann.id} className="announcement-card">
                            {ann.image && <img src={ann.image} alt="Imagen del anuncio" className="announcement-image" />}
                            <div className="announcement-content">
                                <div className="announcement-header">
                                    <img src={ann.authorPic || 'https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/placeholder.237f3412.png'} alt={ann.author} className="announcement-author-pic" />
                                    <div className="announcement-author-info">
                                        <strong>{ann.author}</strong>
                                        <span className="announcement-date">{ann.date}</span>
                                    </div>
                                </div>
                                <div className="announcement-body">
                                    <p>{ann.text}</p>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="no-results">No hay anuncios por el momento.</p>
                )}
            </div>
        </div>
    );
};

const PayrollView = ({ user, folios, payrollDocuments }: { user: CurrentUser, folios: Folio[], payrollDocuments: { [key: string]: PayrollDocument } }) => {
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedWeek, setSelectedWeek] = useState(1);
    const [payrollData, setPayrollData] = useState<{ foliosCount: number; grossTotal: number; discounts: number; netTotal: number; } | null>(null);
    const [availableDocs, setAvailableDocs] = useState<{ libro?: { url: string; name: string }, comprobante?: { url: string; name: string } }>({});
    const [searchError, setSearchError] = useState('');

    const years = Array.from({ length: 2050 - 2020 + 1 }, (_, i) => 2020 + i).reverse();
    const weeks = Array.from({ length: 52 }, (_, i) => i + 1);

    const getWeekNumber = (d: Date) => {
        d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
        d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
        return weekNo;
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setSearchError('');
        setPayrollData(null);
        setAvailableDocs({});

        const userFolios = folios.filter(folio => folio.registeredBy === user.fullName);
        
        const weekFolios = userFolios.filter(folio => {
            const [day, month, year] = folio.registrationDate.split('/').map(Number);
            if (isNaN(day) || isNaN(month) || isNaN(year)) return false;
            const folioDate = new Date(year, month - 1, day);
            return folioDate.getFullYear() === selectedYear && getWeekNumber(folioDate) === selectedWeek;
        });

        // Check for available documents for this period
        const docKey = `${user.email}-${selectedYear}-${selectedWeek}`;
        const docs = payrollDocuments[docKey];
        const newAvailableDocs: typeof availableDocs = {};
        if (docs) {
            if (docs.libroDePago) {
                newAvailableDocs.libro = { url: URL.createObjectURL(docs.libroDePago), name: docs.libroDePago.name };
            }
            if (docs.comprobante) {
                newAvailableDocs.comprobante = { url: URL.createObjectURL(docs.comprobante), name: docs.comprobante.name };
            }
            setAvailableDocs(newAvailableDocs);
        }

        if (weekFolios.length === 0 && !docs) {
            setSearchError(`No se encontraron folios ni documentos para la semana ${selectedWeek} del año ${selectedYear}.`);
            return;
        }

        const foliosCount = weekFolios.length;
        // Calculation logic updated to be clearer
        const commissionPerFolio = 50; // Example value
        const grossTotal = foliosCount * commissionPerFolio;
        const discounts = grossTotal * 0.1; // Example 10% deduction
        const netTotal = grossTotal - discounts;

        setPayrollData({ foliosCount, grossTotal, discounts, netTotal });
    };

    const showResults = payrollData || Object.keys(availableDocs).length > 0;

    return (
        <div className="view-container">
            <h2><i className="fas fa-money-check-alt"></i> Nominas</h2>
            <p>Seleccione un año y una semana para consultar su nómina.</p>

            <form onSubmit={handleSearch} className="payroll-search-form">
                <div className="form-group">
                    <label htmlFor="year-select">Año</label>
                    <select id="year-select" value={selectedYear} onChange={e => setSelectedYear(Number(e.target.value))}>
                        {years.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                </div>
                 <div className="form-group">
                    <label htmlFor="week-select">Semana</label>
                    <select id="week-select" value={selectedWeek} onChange={e => setSelectedWeek(Number(e.target.value))}>
                        {weeks.map(w => <option key={w} value={w}>{w}</option>)}
                    </select>
                </div>
                <button type="submit">Buscar</button>
            </form>

            {searchError && !showResults && <p className="error">{searchError}</p>}
            
            {showResults && (
                 <div className="payroll-results">
                    <h3>Resultados para la Semana {selectedWeek}, {selectedYear}</h3>
                    {payrollData && (
                        <>
                            <div className="result-item"><span>Número de folios posteados:</span><strong>{payrollData.foliosCount}</strong></div>
                            <div className="result-item"><span>Total Bruto:</span><strong>${payrollData.grossTotal.toFixed(2)}</strong></div>
                            <div className="result-item"><span>Descuentos:</span><strong>${payrollData.discounts.toFixed(2)}</strong></div>
                            <div className="result-item total"><span>Total Neto:</span><strong>${payrollData.netTotal.toFixed(2)}</strong></div>
                        </>
                    )}
                    <div className="payroll-downloads">
                       <a href={availableDocs.libro?.url} download={availableDocs.libro?.name} style={{ display: 'contents' }}>
                         <button disabled={!availableDocs.libro}>
                            <i className="fas fa-book"></i> Descargar Libro de Pago
                         </button>
                       </a>
                       <a href={availableDocs.comprobante?.url} download={availableDocs.comprobante?.name} style={{ display: 'contents' }}>
                        <button disabled={!availableDocs.comprobante}>
                             <i className="fas fa-receipt"></i> Descargar Comprobante
                        </button>
                       </a>
                    </div>
                </div>
            )}

            {!showResults && !searchError && (
                 <div className="payroll-initial-state">
                    <img src="https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/undraw_file_searching.svg" alt="Buscar Nómina" />
                    <h3>Consulte su Nómina</h3>
                    <p>Utilice los filtros de año y semana para encontrar sus documentos de nómina.</p>
                </div>
            )}
        </div>
    );
};

const SocialsView = ({ currentUser, users, followers, likes, onFollow, onLike }: {
    currentUser: CurrentUser;
    users: { [key: string]: User };
    followers: { [key: string]: string[] };
    likes: { [key: string]: number };
    onFollow: (targetUserEmail: string) => void;
    onLike: (targetUserEmail: string) => void;
}) => {
    return (
        <div className="view-container">
            <h2><i className="fas fa-users"></i> Sociales</h2>
            <div className="socials-grid">
                {Object.entries(users).map(([email, user]) => {
                    if (user.status !== 'approved') return null; // Only show approved users
                    const userFollowersCount = (followers[email] || []).length;
                    const userLikesCount = likes[email] || 0;
                    const isFollowing = (followers[email] || []).includes(currentUser.email);

                    return (
                        <div key={email} className="user-social-card">
                            <img
                                src={user.profilePicture || 'https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/placeholder.237f3412.png'}
                                alt="Foto de perfil"
                                className="user-social-pic"
                            />
                            <h3>{user.fullName}</h3>
                            <p className="username">@{user.username}</p>
                            <div className="user-social-stats">
                                <div className="stat-item">
                                    <strong>{userFollowersCount}</strong>
                                    <span>Seguidores</span>
                                </div>
                                <div className="stat-item">
                                    <strong>{userLikesCount}</strong>
                                    <span>Likes</span>
                                </div>
                            </div>
                            <div className="user-social-actions">
                                {currentUser.email !== email && (
                                    <button
                                        onClick={() => onFollow(email)}
                                        className={`follow-button ${isFollowing ? 'following' : ''}`}
                                    >
                                        {isFollowing ? 'Siguiendo' : 'Seguir'}
                                    </button>
                                )}
                                <button className="like-button" onClick={() => onLike(email)}>
                                    <i className="fas fa-heart"></i>
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const ChatView = ({ currentUser, users, messages, onSendMessage, onMarkMessagesAsRead }: {
    currentUser: CurrentUser;
    users: { [key: string]: User };
    messages: Message[];
    onSendMessage: (receiverEmail: string, text: string) => void;
    onMarkMessagesAsRead: (senderEmail: string) => void;
}) => {
    const [selectedChatEmail, setSelectedChatEmail] = useState<string | null>(null);
    const [messageText, setMessageText] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const chatUsers = Object.entries(users).filter(
        ([email, user]) => user.status === 'approved' && email !== currentUser.email
    );

    const unreadMessagesBySender = useMemo(() => {
        const counts: { [key: string]: number } = {};
        messages.forEach(msg => {
            if (msg.receiverEmail === currentUser.email && !msg.read) {
                counts[msg.senderEmail] = (counts[msg.senderEmail] || 0) + 1;
            }
        });
        return counts;
    }, [messages, currentUser.email]);

    const conversationMessages = useMemo(() => {
        if (!selectedChatEmail) return [];
        return messages.filter(
            msg => (msg.senderEmail === currentUser.email && msg.receiverEmail === selectedChatEmail) ||
                   (msg.senderEmail === selectedChatEmail && msg.receiverEmail === currentUser.email)
        ).sort((a, b) => a.timestamp - b.timestamp);
    }, [messages, selectedChatEmail, currentUser.email]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [conversationMessages]);

    useEffect(() => {
        if (selectedChatEmail) {
            onMarkMessagesAsRead(selectedChatEmail);
        }
    }, [selectedChatEmail]);

    const handleSelectChat = (email: string) => {
        setSelectedChatEmail(email);
    };

    const handleMessageSubmit = (e: FormEvent | React.KeyboardEvent<HTMLTextAreaElement>) => {
        e.preventDefault();
        if (selectedChatEmail && messageText.trim()) {
            onSendMessage(selectedChatEmail, messageText);
            setMessageText('');
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleMessageSubmit(e);
        }
    };

    return (
        <div className="view-container chat-view-container">
            <h2><i className="fas fa-comments"></i> Chat</h2>
            <div className="chat-container">
                <aside className="chat-sidebar">
                    <ul className="chat-user-list">
                        {chatUsers.map(([email, user]) => (
                            <li key={email} className={`chat-user-item ${selectedChatEmail === email ? 'active' : ''}`}>
                                <button onClick={() => handleSelectChat(email)}>
                                    <img 
                                        src={user.profilePicture || 'https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/placeholder.237f3412.png'} 
                                        alt={user.fullName}
                                        className="chat-user-pic"
                                    />
                                    <span>{user.fullName}</span>
                                    {unreadMessagesBySender[email] > 0 && <span className="unread-indicator"></span>}
                                </button>
                            </li>
                        ))}
                    </ul>
                </aside>
                <main className="chat-main">
                    {selectedChatEmail ? (
                        <>
                            <div className="chat-header">
                                {users[selectedChatEmail]?.fullName || 'Usuario no encontrado'}
                            </div>
                            <div className="chat-messages">
                                {conversationMessages.length > 0 ? (
                                    conversationMessages.map(msg => (
                                        <div key={msg.id} className={`message-bubble ${msg.senderEmail === currentUser.email ? 'sent' : 'received'}`}>
                                            {msg.text}
                                            <span className="message-timestamp">
                                                {new Date(msg.timestamp).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="no-chat-selected">
                                        <i className="fas fa-comments"></i>
                                        <p>No hay mensajes todavía. ¡Envía el primer mensaje!</p>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>
                            <form className="chat-input-form" onSubmit={handleMessageSubmit}>
                                <textarea
                                    value={messageText}
                                    onChange={e => setMessageText(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Escribe un mensaje..."
                                ></textarea>
                                <button type="submit"><i className="fas fa-paper-plane"></i></button>
                            </form>
                        </>
                    ) : (
                        <div className="no-chat-selected">
                            <i className="fas fa-envelope-open-text"></i>
                            <p>Selecciona un usuario para comenzar a chatear.</p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};


const ControlPanelView = ({ 
    users, 
    folios, 
    onApproveUser, 
    onDeleteUser, 
    onUploadPayrollDocs,
    onUpdateFolios
}: { 
    users: { [key: string]: User }, 
    folios: Folio[],
    onApproveUser: (email: string) => void, 
    onDeleteUser: (email: string) => void, 
    onUploadPayrollDocs: (key: string, docs: PayrollDocument) => void,
    onUpdateFolios: (folios: Folio[]) => void
}) => {
    const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('all');
    
    // State for payroll document upload
    const [selectedUser, setSelectedUser] = useState('');
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [selectedWeek, setSelectedWeek] = useState(1);
    const [libroFile, setLibroFile] = useState<File | null>(null);
    const [comprobanteFile, setComprobanteFile] = useState<File | null>(null);
    const docLibroInputRef = useRef<HTMLInputElement>(null);
    const docComprobanteInputRef = useRef<HTMLInputElement>(null);

    // State for folio data management
    const [csvFile, setCsvFile] = useState<File | null>(null);
    const [uploadStatus, setUploadStatus] = useState({ error: '', success: '' });
    const csvFileInputRef = useRef<HTMLInputElement>(null);


    const years = Array.from({ length: 2050 - 2020 + 1 }, (_, i) => 2020 + i).reverse();
    const weeks = Array.from({ length: 52 }, (_, i) => i + 1);

// FIX: Add explicit types to the callback parameters to ensure 'user' is correctly typed. This resolves an error where properties on 'user' were inaccessible because it was inferred as 'unknown'.
const filteredUsers = Object.entries(users).filter(([email, user]: [string, User]) => {
        if (filter === 'all') return true;
        return user.status === filter;
    });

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

    const handleExportAllFolios = () => {
        if (folios.length === 0) {
            alert("No hay folios para exportar.");
            return;
        }

        const headers = ["id", "registrationDate", "clientName", "contactCell", "email", "siacFolioNumber", "clientType", "serviceType", "requestedService", "solicitedPackage", "registeredBy"];
        
        const csvRows = [
            headers.join(','),
            ...folios.map(folio => {
                const values = [
                    folio.id, folio.registrationDate, folio.clientName, folio.contactCell, folio.email,
                    folio.siacFolioNumber, folio.clientType, folio.serviceType, folio.requestedService,
                    folio.solicitedPackage, folio.registeredBy
                ];
                return values.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','); // Escape quotes
            })
        ];

        const csvContent = csvRows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", "todos_los_folios.csv");
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleCsvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setUploadStatus({ error: '', success: '' });
        if (e.target.files && e.target.files[0]) {
            if (e.target.files[0].type !== 'text/csv') {
                setUploadStatus({ error: 'Por favor, seleccione un archivo .csv', success: '' });
                return;
            }
            setCsvFile(e.target.files[0]);
        }
    };

    const handleUpdateFoliosFromFile = () => {
        if (!csvFile) {
            setUploadStatus({ error: 'Por favor, seleccione un archivo para subir.', success: '' });
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const csvText = event.target?.result as string;
                const lines = csvText.split(/\r\n|\n/);
                if (lines.length < 2) {
                    throw new Error("El archivo CSV está vacío o no tiene cabeceras.");
                }
                const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
                
                if (!headers.includes('id')) {
                    throw new Error("El archivo CSV debe contener una columna 'id' para actualizar los folios.");
                }

                const updatedFoliosMap = new Map<string, Partial<Folio>>();
                for (let i = 1; i < lines.length; i++) {
                    if (!lines[i]) continue;
                    const data = lines[i].split(',');
                    const folioUpdate: any = {};
                    headers.forEach((header, index) => {
                        folioUpdate[header] = data[index]?.trim().replace(/"/g, '') || '';
                    });
                    if (folioUpdate.id) {
                        updatedFoliosMap.set(folioUpdate.id, folioUpdate);
                    }
                }

                const newFoliosState = folios.map(currentFolio => {
                    if (updatedFoliosMap.has(currentFolio.id)) {
                        return { ...currentFolio, ...updatedFoliosMap.get(currentFolio.id) };
                    }
                    return currentFolio;
                });

                onUpdateFolios(newFoliosState);
                setUploadStatus({ success: `Folios actualizados con éxito. ${updatedFoliosMap.size} registros procesados.`, error: '' });
                setCsvFile(null);
                if(csvFileInputRef.current) csvFileInputRef.current.value = '';

            } catch (e: any) {
                 setUploadStatus({ error: `Error al procesar el archivo: ${e.message}`, success: '' });
            }
        };
        reader.onerror = () => {
             setUploadStatus({ error: 'No se pudo leer el archivo.', success: '' });
        };
        reader.readAsText(csvFile);
    };
    
    const handleDownloadFolioDocs = (folio: Folio) => {
        if (!folio.documents || Object.values(folio.documents).every(doc => !doc)) {
            alert('Este folio no tiene documentos adjuntos.');
            return;
        }

        let htmlContent = `
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Documentos del Folio ${folio.id}</title>
                <style>
                    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 2em; line-height: 1.6; background-color: #f4f4f4; color: #333; }
                    .container { max-width: 800px; margin: auto; background: #fff; padding: 2em; box-shadow: 0 0 10px rgba(0,0,0,0.1); border-radius: 8px; }
                    img { max-width: 100%; height: auto; border: 1px solid #ddd; margin-bottom: 2em; border-radius: 4px; }
                    h1 { color: #d9534f; }
                    h2 { border-bottom: 2px solid #d9534f; padding-bottom: 0.5em; margin-top: 2em; color: #333; }
                    p { margin-bottom: 0.5em; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>Documentos para Folio: ${folio.id}</h1>
                    <p><strong>Cliente:</strong> ${folio.clientName}</p>
                    <p><strong>Folio SIAC:</strong> ${folio.siacFolioNumber}</p>
        `;

        const docLabels: { [key in keyof Folio['documents']]: string } = {
            folioSiac: 'Folio SIAC',
            idFront: 'INE (Frente)',
            idBack: 'INE (Atrás)',
            curp: 'CURP',
            proofOfAddress: 'Comprobante de Domicilio',
            portabilityAnnex1: 'Anexo de Portabilidad 1',
            portabilityAnnex2: 'Anexo de Portabilidad 2',
        };

        for (const key in docLabels) {
            const docKey = key as keyof Folio['documents'];
            const imageData = folio.documents[docKey];
            if (imageData) {
                const label = docLabels[docKey];
                htmlContent += `<h2>${label}</h2><img src="${imageData}" alt="${label}">`;
            }
        }

        htmlContent += '</div></body></html>';

        const blob = new Blob([htmlContent], { type: 'text/html' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `documentos_folio_${folio.id}.html`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="view-container control-panel-view">
            <h2><i className="fas fa-cogs"></i> Panel de Control (Admin)</h2>

            <div className="cp-section">
                <h3>Gestión de Usuarios</h3>
                <div className="user-filters">
                    <button onClick={() => setFilter('all')} className={filter === 'all' ? 'active' : ''}>Todos</button>
                    <button onClick={() => setFilter('pending')} className={filter === 'pending' ? 'active' : ''}>Pendientes</button>
                    <button onClick={() => setFilter('approved')} className={filter === 'approved' ? 'active' : ''}>Aprobados</button>
                </div>
                <div className="table-container">
                    <table className="user-management-table">
                        <thead>
                            <tr>
                                <th>Nombre Completo</th>
                                <th>Email</th>
                                <th>Rol</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.length > 0 ? (
                                filteredUsers.map(([email, user]) => (
                                    <tr key={email}>
                                        <td>{user.fullName}</td>
                                        <td>{email}</td>
                                        <td>{user.role}</td>
                                        <td><span className={`status-badge ${user.status}`}>{user.status === 'approved' ? 'Aprobado' : 'Pendiente'}</span></td>
                                        <td className="actions-cell">
                                            {user.status === 'pending' && (
                                                <button className="action-btn approve" onClick={() => onApproveUser(email)}>Aprobar</button>
                                            )}
                                            {/* Prevent the main admin from being deleted */}
                                            {user.username !== 'EdgarLovera' && (
                                                <button className="action-btn delete" onClick={() => onDeleteUser(email)}>Eliminar</button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="no-results">No se encontraron usuarios con ese filtro.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            
             <div className="cp-section">
                <h3>Gestión de Datos de Folios</h3>
                <p>Exporte todos los datos o suba un archivo CSV con una columna 'id' para actualizar registros existentes.</p>
                <div className="cp-actions-row">
                    <button onClick={handleExportAllFolios} className="export-button">
                        <i className="fas fa-file-excel"></i> Exportar Todos los Folios
                    </button>
                    <div className="file-upload-wrapper">
                         <input
                            type="file"
                            id="csv-upload"
                            ref={csvFileInputRef}
                            onChange={handleCsvFileChange}
                            accept=".csv"
                            style={{ display: 'none' }}
                        />
                        <button type="button" className="secondary-button" onClick={() => csvFileInputRef.current?.click()}>
                            <i className="fas fa-folder-open"></i> {csvFile ? csvFile.name : 'Seleccionar archivo CSV'}
                        </button>
                        <button onClick={handleUpdateFoliosFromFile} disabled={!csvFile}>
                             <i className="fas fa-upload"></i> Actualizar Folios
                        </button>
                    </div>
                </div>
                {uploadStatus.error && <p className="error">{uploadStatus.error}</p>}
                {uploadStatus.success && <p className="success">{uploadStatus.success}</p>}
            </div>
            
            <div className="cp-section">
                <h3>Administración de Folios</h3>
                <p>Descargue los documentos adjuntos para cada folio como un archivo HTML.</p>
                <div className="table-container">
                    <table className="user-management-table">
                        <thead>
                            <tr>
                                <th>Fecha</th>
                                <th>Nombre Cliente</th>
                                <th>Folio SIAC</th>
                                <th>Registrado Por</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {folios.length > 0 ? (
                                folios.map((folio) => (
                                    <tr key={folio.id}>
                                        <td>{folio.registrationDate}</td>
                                        <td>{folio.clientName}</td>
                                        <td>{folio.siacFolioNumber}</td>
                                        <td>{folio.registeredBy}</td>
                                        <td className="actions-cell">
                                            <button className="action-btn download" onClick={() => handleDownloadFolioDocs(folio)} disabled={!folio.documents || Object.values(folio.documents).every(doc => !doc)}>
                                                <i className="fas fa-download"></i> Descargar
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="no-results">No hay folios registrados.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

             <div className="cp-section">
                 <h3>Gestión de Documentos de Nómina</h3>
                 <form onSubmit={handlePayrollDocSubmit} className="payroll-doc-form">
                     <div className="form-group">
                         <label htmlFor="doc-user-select">Usuario</label>
                         <select id="doc-user-select" value={selectedUser} onChange={e => setSelectedUser(e.target.value)} required>
                             <option value="">Seleccione un usuario...</option>
{/* FIX: Add explicit types to the callback parameters to ensure 'user' is correctly typed. This resolves an error where properties on 'user' were inaccessible because it was inferred as 'unknown'. */}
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
                            <input type="file" id="doc-libro-upload" ref={docLibroInputRef} onChange={e => setLibroFile(e.target.files ? e.target.files[0] : null)} />
                         </div>
                         <div className="form-group">
                             <label htmlFor="doc-comprobante-upload">Comprobante de Transferencia</label>
                            <input type="file" id="doc-comprobante-upload" ref={docComprobanteInputRef} onChange={e => setComprobanteFile(e.target.files ? e.target.files[0] : null)} />
                         </div>
                     </div>
                     <button type="submit">Subir Documentos</button>
                 </form>
             </div>
        </div>
    );
};

// --- CONFIRMATION MODAL COMPONENT ---
const ConfirmationModal = ({ message, onConfirm, onCancel }: { message: string, onConfirm: () => void, onCancel: () => void }) => (
    <div className="confirmation-modal">
        <div className="confirmation-modal-content">
            <h3>Confirmación Requerida</h3>
            <p>{message}</p>
            <div className="button-group">
                <button onClick={onCancel} className="secondary-button">Cancelar</button>
                <button onClick={onConfirm} className="delete">Eliminar</button>
            </div>
        </div>
    </div>
);

// --- MAIN APP COMPONENT ---

const App = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
    const [isRegistering, setIsRegistering] = useState(false);
    const [error, setError] = useState('');
    const [registrationSuccess, setRegistrationSuccess] = useState('');
    const [currentView, setCurrentView] = useState('profile');

    // App-wide state
    const [users, setUsers] = useState<{ [key: string]: User }>(storedUsers);
    const [folios, setFolios] = useState<Folio[]>([]);
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [newAnnouncement, setNewAnnouncement] = useState(false);
    const [payrollDocuments, setPayrollDocuments] = useState<{ [key: string]: PayrollDocument }>({});
    const [pendingUsersCount, setPendingUsersCount] = useState(0);
    const [confirmationModal, setConfirmationModal] = useState<{ message: string; onConfirm: () => void } | null>(null);
    const [posts, setPosts] = useState<Post[]>([]);
    const [messages, setMessages] = useState<Message[]>([]);
    
    // Social state
    const [followers, setFollowers] = useState<{ [key: string]: string[] }>({});
    const [likes, setLikes] = useState<{ [key: string]: number }>({});


    useEffect(() => {
        // Calculate pending users on initial load and when users change
        const count = Object.values(users).filter(u => u.status === 'pending').length;
        setPendingUsersCount(count);
    }, [users]);
    
    // Camera state
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [imageCallback, setImageCallback] = useState<(dataUrl: string) => void>(() => () => {});

    const openCamera = (callback: (dataUrl: string) => void) => {
        setImageCallback(() => callback);
        setIsCameraOpen(true);
        navigator.mediaDevices.getUserMedia({ video: true })
            .then(stream => {
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            })
            .catch(err => {
                console.error("Error accessing camera: ", err);
                setError("No se pudo acceder a la cámara. Verifique los permisos.");
                setIsCameraOpen(false);
            });
    };

    const captureImage = () => {
        if (videoRef.current && canvasRef.current) {
            const context = canvasRef.current.getContext('2d');
            if (context) {
                canvasRef.current.width = videoRef.current.videoWidth;
                canvasRef.current.height = videoRef.current.videoHeight;
                context.drawImage(videoRef.current, 0, 0, videoRef.current.videoWidth, videoRef.current.videoHeight);
                const dataUrl = canvasRef.current.toDataURL('image/jpeg');
                imageCallback(dataUrl);
                closeCamera();
            }
        }
    };

    const closeCamera = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
        setIsCameraOpen(false);
    };


    // FIX: Refactored to use Object.entries with explicit typing to prevent 'user' from being inferred as 'unknown', resolving an error on 'userFound.status'.
    const handleLogin = (emailOrUsername: string, pass: string) => {
        setError('');

        const userEntry = Object.entries(users).find(
            ([key, user]: [string, User]) =>
                (user.username.toLowerCase() === emailOrUsername.toLowerCase() ||
                    key.toLowerCase() === emailOrUsername.toLowerCase()) &&
                user.password === pass
        );
        
        if (userEntry) {
            const [userKey, userFound] = userEntry;
            if (userFound.status === 'pending') {
                setError('Su cuenta está pendiente de aprobación por un administrador.');
// FIX: The `...userFound` spread operation was failing because `userFound` was inferred as 'unknown'. Adding explicit types to the `find` method callback resolves this by ensuring `userFound` is correctly typed as 'User'.
            } else {
                setCurrentUser({ ...userFound, email: userKey });
                setIsLoggedIn(true);
                setCurrentView('profile');
            }
        } else {
            setError('Usuario o contraseña incorrectos.');
        }
    };

    const handleLogout = () => {
        setIsLoggedIn(false);
        setCurrentUser(null);
        setCurrentView('profile');
    };

    const handleRegister = (newUser: User, email: string) => {
        setRegistrationSuccess('');
        // Error handling for duplicates is now client-side in RegisterScreen
        setUsers(prevUsers => ({ ...prevUsers, [email]: newUser }));
        setRegistrationSuccess('¡Registro exitoso! Su cuenta está pendiente de aprobación por un administrador.');
        setIsRegistering(false);
    };

    const handleAddFolio = (folio: Folio) => {
        setFolios(prevFolios => [...prevFolios, folio]);
    };
    
    const handleUpdateFolios = (updatedFolios: Folio[]) => {
        setFolios(updatedFolios);
    };

    const handleAddAnnouncement = (announcement: Announcement) => {
        setAnnouncements(prev => [...prev, announcement]);
        setNewAnnouncement(true);
    };

    const handleAddPost = (text: string, image: string | null) => {
        if (!currentUser) return;
        const newPost: Post = {
            id: `P-${Date.now()}`,
            authorEmail: currentUser.email,
            text,
            image,
            date: new Date().toLocaleString('es-ES', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        };
        setPosts(prevPosts => [newPost, ...prevPosts]);
    };

    const handleApproveUser = (email: string) => {
        setUsers(prevUsers => ({
            ...prevUsers,
            [email]: { ...prevUsers[email], status: 'approved' }
        }));
    };

    const handleDeleteUser = (email: string) => {
        setConfirmationModal({
            message: `¿Está seguro de que desea eliminar al usuario ${users[email].fullName}? Esta acción no se puede deshacer.`,
            onConfirm: () => {
                const newUsers = { ...users };
                delete newUsers[email];
                setUsers(newUsers);
                setConfirmationModal(null);
            }
        });
    };
    
    const handleUpdateUser = (updatedData: Partial<User>, email: string) => {
        if (!users[email]) return; // Safety check
        const updatedUser: User = { ...users[email], ...updatedData };
        setUsers(prevUsers => ({
            ...prevUsers,
            [email]: updatedUser
        }));
        setCurrentUser({ ...updatedUser, email });
        setCurrentView('profile');
        alert('Perfil actualizado con éxito!');
    };

    const handleUploadPayrollDocs = (key: string, docs: PayrollDocument) => {
        setPayrollDocuments(prev => ({ ...prev, [key]: { ...prev[key], ...docs } }));
    };

    const handleFollow = (targetUserEmail: string) => {
        if (!currentUser) return;
        const currentFollowers = followers[targetUserEmail] || [];
        const isFollowing = currentFollowers.includes(currentUser.email);

        setFollowers(prev => ({
            ...prev,
            [targetUserEmail]: isFollowing
                ? currentFollowers.filter(email => email !== currentUser.email)
                : [...currentFollowers, currentUser.email]
        }));
    };

    const handleLike = (targetUserEmail: string) => {
        setLikes(prev => ({
            ...prev,
            [targetUserEmail]: (prev[targetUserEmail] || 0) + 1
        }));
    };

    const handleSendMessage = (receiverEmail: string, text: string) => {
        if (!currentUser || !text.trim()) return;
        const newMessage: Message = {
            id: `M-${Date.now()}`,
            senderEmail: currentUser.email,
            receiverEmail,
            text,
            timestamp: Date.now(),
            read: false,
        };
        setMessages(prev => [...prev, newMessage]);
    };

    const handleMarkMessagesAsRead = (senderEmail: string) => {
         if (!currentUser) return;
         setMessages(prev => prev.map(msg =>
            msg.senderEmail === senderEmail && msg.receiverEmail === currentUser.email && !msg.read
                ? { ...msg, read: true }
                : msg
        ));
    };

    if (isLoggedIn && currentUser) {
        const unreadMessagesCount = messages.filter(
            msg => msg.receiverEmail === currentUser.email && !msg.read
        ).length;

        return (
            <div className="dashboard-container">
                <aside className="sidebar">
                    <div className="sidebar-header">
                        <h3>HDreamsAPP</h3>
                    </div>
                    <ul>
                        <li className={currentView === 'profile' || currentView === 'editProfile' ? 'active' : ''}>
                            <button onClick={() => setCurrentView('profile')}>
                                <i className="fas fa-user"></i> <span>Mi Perfil</span>
                            </button>
                        </li>
                        <li className={currentView === 'folios' ? 'active' : ''}>
                            <button onClick={() => setCurrentView('folios')}>
                                <i className="fas fa-file-alt"></i> <span>Registro de Folios</span>
                            </button>
                        </li>
                        <li className={currentView === 'searchFolios' ? 'active' : ''}>
                            <button onClick={() => setCurrentView('searchFolios')}>
                                <i className="fas fa-search"></i> <span>Buscar Folios</span>
                            </button>
                        </li>
                         <li className={currentView === 'announcements' ? 'active' : ''}>
                            <button onClick={() => { setCurrentView('announcements'); setNewAnnouncement(false); }}>
                                <i className="fas fa-bullhorn"></i> <span>Anuncios</span>
                                {newAnnouncement && <span className="notification-badge">!</span>}
                            </button>
                        </li>
                         <li className={currentView === 'socials' ? 'active' : ''}>
                            <button onClick={() => setCurrentView('socials')}>
                                <i className="fas fa-heart"></i> <span>Sociales</span>
                            </button>
                        </li>
                        <li className={currentView === 'chat' ? 'active' : ''}>
                            <button onClick={() => setCurrentView('chat')}>
                                <i className="fas fa-comments"></i> <span>Chat</span>
                                {unreadMessagesCount > 0 && <span className="notification-badge">{unreadMessagesCount}</span>}
                            </button>
                        </li>
                        <li className={currentView === 'payroll' ? 'active' : ''}>
                            <button onClick={() => setCurrentView('payroll')}>
                                <i className="fas fa-money-check-alt"></i> <span>Nominas</span>
                            </button>
                        </li>
                         {currentUser.username === 'EdgarLovera' && (
                             <li className={currentView === 'controlPanel' ? 'active' : ''}>
                                <button onClick={() => setCurrentView('controlPanel')}>
                                    <i className="fas fa-cogs"></i> <span>Panel de Control</span>
                                     {pendingUsersCount > 0 && <span className="notification-badge">{pendingUsersCount}</span>}
                                </button>
                            </li>
                         )}
                    </ul>
                </aside>
                <main className="dashboard-content">
                    {currentView === 'profile' && <ProfileView user={currentUser} folios={folios} onLogout={handleLogout} onEdit={() => setCurrentView('editProfile')} followers={followers} likes={likes} posts={posts} onAddPost={handleAddPost} />}
                    {currentView === 'editProfile' && <EditProfileView user={currentUser} onUpdateUser={handleUpdateUser} onCancel={() => setCurrentView('profile')} openCamera={openCamera} />}
                    {currentView === 'folios' && <FoliosView user={currentUser} folios={folios} onAddFolio={handleAddFolio} />}
                    {currentView === 'searchFolios' && <BuscarFoliosView folios={folios} />}
                    {currentView === 'announcements' && <AnnouncementsView user={currentUser} users={users} announcements={announcements} onAddAnnouncement={handleAddAnnouncement} />}
                    {currentView === 'socials' && <SocialsView currentUser={currentUser} users={users} followers={followers} likes={likes} onFollow={handleFollow} onLike={handleLike} />}
                    {currentView === 'chat' && <ChatView currentUser={currentUser} users={users} messages={messages} onSendMessage={handleSendMessage} onMarkMessagesAsRead={handleMarkMessagesAsRead} />}
                    {currentView === 'payroll' && <PayrollView user={currentUser} folios={folios} payrollDocuments={payrollDocuments} />}
                     {currentView === 'controlPanel' && currentUser.username === 'EdgarLovera' && (
                        <ControlPanelView 
                            users={users} 
                            folios={folios}
                            onApproveUser={handleApproveUser} 
                            onDeleteUser={handleDeleteUser}
                            onUploadPayrollDocs={handleUploadPayrollDocs}
                            onUpdateFolios={handleUpdateFolios}
                        />
                     )}
                </main>
                 {confirmationModal && (
                    <ConfirmationModal
                        message={confirmationModal.message}
                        onConfirm={confirmationModal.onConfirm}
                        onCancel={() => setConfirmationModal(null)}
                    />
                )}
            </div>
        );
    }
    

    return (
        <>
            {isRegistering ? (
                <RegisterScreen 
                    onRegister={handleRegister} 
                    onBackToLogin={() => { setIsRegistering(false); setError(''); setRegistrationSuccess(''); }} 
                    users={users}
                    registrationSuccess={registrationSuccess} 
                    openCamera={openCamera}
                />
            ) : (
                <LoginScreen 
                    onLogin={handleLogin} 
                    onGoToRegister={() => { setIsRegistering(true); setError(''); }} 
                    error={error} 
                />
            )}
             {isCameraOpen && (
                <div className="camera-modal">
                    <div className="camera-container">
                        <video ref={videoRef} autoPlay playsInline></video>
                        <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>
                        <div className="button-group">
                            <button onClick={captureImage}><i className="fas fa-camera"></i> Capturar</button>
                            <button onClick={closeCamera} className="secondary-button"><i className="fas fa-times"></i> Cancelar</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

const LoginScreen = ({ onLogin, onGoToRegister, error }: { onLogin: (email: string, pass: string) => void, onGoToRegister: () => void, error: string }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        onLogin(email, password);
    };

    return (
        <div className="container">
            <h1>Iniciar Sesión</h1>
            <form onSubmit={handleSubmit}>
                <div className="form-group input-icon-wrapper">
                    <i className="fas fa-envelope input-icon"></i>
                    <input type="text" placeholder="Email o Nombre de Usuario" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="form-group input-icon-wrapper">
                     <i className="fas fa-lock input-icon"></i>
                    <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                {error && <p className="error">{error}</p>}
                <div className="button-group">
                    <button type="submit">Entrar</button>
                </div>
            </form>
             <div className="button-group" style={{ marginTop: '1rem' }}>
                 <button onClick={onGoToRegister} className="secondary-button">Registrarse</button>
             </div>
        </div>
    );
};

const RegisterScreen = ({ onRegister, onBackToLogin, users, registrationSuccess, openCamera }: { onRegister: (user: User, email: string) => void, onBackToLogin: () => void, users: { [key: string]: User }, registrationSuccess: string, openCamera: (cb: (dataUrl: string) => void) => void }) => {
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [age, setAge] = useState('');
    const [dob, setDob] = useState('');
    const [phone, setPhone] = useState('');
    const [nationality, setNationality] = useState('México');
    const [role, setRole] = useState('user');
    const [profilePicture, setProfilePicture] = useState<string | null>(null);
    const [ineOrCurp, setIneOrCurp] = useState('');
    const [currentPosition, setCurrentPosition] = useState('');
    const [assignedSupervisor, setAssignedSupervisor] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});

    const validate = () => {
        const validationErrors: { [key: string]: string } = {};

        if (!email) {
            validationErrors.email = "El correo es obligatorio.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            validationErrors.email = "Por favor, ingrese un correo válido.";
        } else if (users[email]) {
            validationErrors.email = 'Este correo electrónico ya está registrado.';
        }

        if (!username.trim()) {
            validationErrors.username = "El nombre de usuario es obligatorio.";
        } else if (Object.values(users).some(user => user.username.toLowerCase() === username.toLowerCase())) {
            validationErrors.username = 'Este nombre de usuario ya está en uso.';
        }

        if (password.length < 6) validationErrors.password = "La contraseña debe tener al menos 6 caracteres.";
        if (!fullName.trim()) validationErrors.fullName = "El nombre completo es obligatorio.";
        
        const ageNum = Number(age);
        if (!age) {
            validationErrors.age = "La edad es obligatoria.";
        } else if (isNaN(ageNum) || ageNum < 18) {
            validationErrors.age = "Debe ser un número y ser mayor de 18 años.";
        }
        
        if (!dob) validationErrors.dob = "La fecha de nacimiento es obligatoria.";
        
        if (!phone.trim()) {
            validationErrors.phone = "El teléfono es obligatorio.";
        } else if (!/^\d{10}$/.test(phone)) {
            validationErrors.phone = "El teléfono debe tener 10 dígitos.";
        }
        
        if (role === 'user') {
            if (!currentPosition.trim()) validationErrors.currentPosition = "El puesto actual es obligatorio.";
            if (!assignedSupervisor.trim()) validationErrors.assignedSupervisor = "El supervisor asignado es obligatorio.";
        }
        
        setErrors(validationErrors);
        return Object.keys(validationErrors).length === 0;
    };


    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        
        if (!validate()) {
            return;
        }

        const newUser: User = {
            username,
            password,
            fullName,
            age: Number(age),
            dob,
            phone,
            nationality,
            role,
            profilePicture,
            ineOrCurp,
            currentPosition: role === 'user' ? currentPosition : undefined,
            assignedSupervisor: role === 'user' ? assignedSupervisor : undefined,
            status: 'pending'
        };
        onRegister(newUser, email);
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setProfilePicture(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="container" style={{ maxWidth: '500px' }}>
            <h1>Registro de Usuario</h1>
            {registrationSuccess ? (
                <div className="success">
                    <p>{registrationSuccess}</p>
                    <button onClick={onBackToLogin}>Volver al Inicio</button>
                </div>
            ) : (
                <form onSubmit={handleSubmit} noValidate>
                    <div className="form-group">
                        <label>Rol</label>
                        <select value={role} onChange={(e) => setRole(e.target.value)} >
                            <option value="user">Usuario</option>
                            <option value="admin">Administrador</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Nombre Completo</label>
                        <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className={errors.fullName ? 'input-error' : ''} />
                        {errors.fullName && <p className="field-error">{errors.fullName}</p>}
                    </div>
                    <div className="form-group">
                        <label>Edad</label>
                        <input type="number" value={age} onChange={(e) => setAge(e.target.value)} className={errors.age ? 'input-error' : ''} />
                        {errors.age && <p className="field-error">{errors.age}</p>}
                    </div>
                    <div className="form-group">
                        <label>Fecha de Nacimiento</label>
                        <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className={errors.dob ? 'input-error' : ''} />
                        {errors.dob && <p className="field-error">{errors.dob}</p>}
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={errors.email ? 'input-error' : ''} />
                        {errors.email && <p className="field-error">{errors.email}</p>}
                    </div>
                    <div className="form-group">
                        <label>Teléfono</label>
                        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={errors.phone ? 'input-error' : ''} />
                        {errors.phone && <p className="field-error">{errors.phone}</p>}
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
                    
                    {role === 'user' && (
                        <>
                            <div className="form-group">
                                <label>Puesto actual</label>
                                <select value={currentPosition} onChange={(e) => setCurrentPosition(e.target.value)} className={errors.currentPosition ? 'input-error' : ''}>
                                    <option value="">Seleccione un puesto</option>
                                    <option value="Gerente 5 estrellas">Gerente 5 estrellas</option>
                                    <option value="Asistente 4 estrellas">Asistente 4 estrellas</option>
                                    <option value="Supervisor Líder 3 estrellas">Supervisor Líder 3 estrellas</option>
                                    <option value="Supervisor 2 estrellas">Supervisor 2 estrellas</option>
                                    <option value="Asesor 1 estrella">Asesor 1 estrella</option>
                                </select>
                                {errors.currentPosition && <p className="field-error">{errors.currentPosition}</p>}
                            </div>
                            <div className="form-group">
                                <label>Supervisor Asignado</label>
                                <input type="text" value={assignedSupervisor} onChange={(e) => setAssignedSupervisor(e.target.value)} className={errors.assignedSupervisor ? 'input-error' : ''} />
                                {errors.assignedSupervisor && <p className="field-error">{errors.assignedSupervisor}</p>}
                            </div>
                        </>
                    )}
                    <div className="form-group">
                        <label>Nombre de Usuario</label>
                        <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className={errors.username ? 'input-error' : ''} />
                        {errors.username && <p className="field-error">{errors.username}</p>}
                    </div>
                    <div className="form-group">
                        <label>Contraseña</label>
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={errors.password ? 'input-error' : ''} />
                        {errors.password && <p className="field-error">{errors.password}</p>}
                    </div>
                     <div className="form-group">
                        <label>Foto de perfil</label>
                        <div className="profile-picture-section" style={{textAlign: 'left', marginTop: '0.5rem'}}>
                            <div className="profile-picture-preview" style={{margin: '0 0 1rem 0'}}>
                                <img src={profilePicture || 'https://storage.googleapis.com/aistudio-ux-team-assets/studio-assets/static/media/placeholder.237f3412.png'} alt="Vista previa" />
                            </div>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleImageUpload}
                                style={{ display: 'none' }}
                                accept="image/*"
                            />
                            <div className="button-group-stacked" style={{marginTop: 0, alignItems: 'flex-start'}}>
                                <button type="button" className="secondary-button" onClick={() => fileInputRef.current?.click()} style={{width: 'auto'}}>
                                    <i className="fas fa-image"></i> Subir desde Galería
                                </button>
                                <button type="button" className="secondary-button" onClick={() => openCamera(setProfilePicture)} style={{width: 'auto'}}>
                                    <i className="fas fa-camera"></i> Tomar Foto
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="button-group">
                        <button type="button" onClick={onBackToLogin} className="secondary-button">Volver</button>
                        <button type="submit">Registrar</button>
                    </div>
                </form>
            )}
        </div>
    );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);