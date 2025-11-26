import React, { useState, useEffect } from 'react';
import { Trophy, RefreshCw, Plus, X, Bell, ShieldCheck, MapPin, Clock, Timer, BarChart3, Users, MessageCircle, Zap, CheckCircle2, Star, Beer, Swords, Handshake, Euro, Map, Trash2, Flag, LogOut, Banknote, CreditCard, Wallet, Crown, ChevronRight, Lock, Minus, Equal, Check } from 'lucide-react';
import { CLUBS_VALENCIA, PADEL_LEVELS, INITIAL_MATCHES_DATA, CLUB_ZONE_MAPPING, ZONES, MATCH_DURATIONS } from './constants';
import { Match, UserProfile, ViewState } from './types';
import { MatchCard } from './components/MatchCard';
import { Navigation } from './components/Navigation';

const App: React.FC = () => {
  // State
  const [currentView, setCurrentView] = useState<ViewState>('feed');
  const [matches, setMatches] = useState<Match[]>([]);
  const [user, setUser] = useState<UserProfile>({ 
    name: '', 
    whatsapp: '', 
    notificationsEnabled: true,
    notificationZone: 'Valencia Capital',
    isPremium: false,
    level: PADEL_LEVELS[6], // Default 2.5 equivalent
    reputation: 4.8, // Default High Rep
    matchesPlayed: 12
  });
  const [isLoaded, setIsLoaded] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // Join Confirmation Modal State
  const [matchToJoin, setMatchToJoin] = useState<Match | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false); 

  // Delete Confirmation State
  const [matchToDelete, setMatchToDelete] = useState<number | null>(null);

  // Rating State
  const [matchToRate, setMatchToRate] = useState<Match | null>(null);
  // levelComparison: -1 (Lower), 0 (Equal), 1 (Higher)
  const [ratingScore, setRatingScore] = useState({ respect: 5, levelComparison: 0 });

  // Form State
  const [club, setClub] = useState(CLUBS_VALENCIA[0]);
  const [manualZone, setManualZone] = useState(ZONES[0]);
  const [locationDetail, setLocationDetail] = useState(''); 
  const [level, setLevel] = useState(PADEL_LEVELS[6]); // Default
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('19:00');
  const [duration, setDuration] = useState(90); // Default 90 min
  const [price, setPrice] = useState<string>('5');
  const [matchType, setMatchType] = useState<'competitive' | 'friendly'>('friendly');
  const [hasBeer, setHasBeer] = useState(false);
  const [acceptsCash, setAcceptsCash] = useState(false); 
  const [missingPlayers, setMissingPlayers] = useState(1); 
  const [createAsPremium, setCreateAsPremium] = useState(false); // New: Checkbox for premium creation

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load & Migrate data
  useEffect(() => {
    const savedMatches = localStorage.getItem('padelsos_matches');
    const savedUser = localStorage.getItem('padelsos_user');

    if (savedMatches) {
      let parsedMatches: any[] = JSON.parse(savedMatches);
      // Migration Logic
      const migratedMatches: Match[] = parsedMatches.map(m => ({
        ...m,
        players: Array.isArray(m.players) ? m.players : [m.creator],
        zone: m.zone || CLUB_ZONE_MAPPING[m.club] || 'Valencia Capital',
        price: m.price !== undefined ? m.price : 0,
        matchType: m.matchType || 'friendly',
        duration: m.duration || 90,
        hasBeer: m.hasBeer !== undefined ? m.hasBeer : false,
        acceptsCash: m.acceptsCash !== undefined ? m.acceptsCash : true,
        isPremium: m.isPremium !== undefined ? m.isPremium : false,
        locationDetail: m.locationDetail || undefined,
        status: m.status || 'Open',
        isRated: m.isRated || false
      }));
      setMatches(migratedMatches);
    } else {
      setMatches(INITIAL_MATCHES_DATA as unknown as Match[]);
    }

    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser({
        ...parsedUser,
        notificationsEnabled: parsedUser.notificationsEnabled ?? true,
        notificationZone: parsedUser.notificationZone ?? 'Valencia Capital',
        isPremium: parsedUser.isPremium ?? false,
        level: parsedUser.level || PADEL_LEVELS[6],
        reputation: parsedUser.reputation || 4.5,
        matchesPlayed: parsedUser.matchesPlayed || 0
      });
    } else {
      setUser({ 
        name: 'Alex', 
        whatsapp: '+34600123456',
        notificationsEnabled: true,
        notificationZone: 'Valencia Capital',
        isPremium: false,
        level: PADEL_LEVELS[6],
        reputation: 4.8,
        matchesPlayed: 0
      });
    }
    setIsLoaded(true);
  }, []);

  // Save data
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('padelsos_matches', JSON.stringify(matches));
    }
  }, [matches, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('padelsos_user', JSON.stringify(user));
    }
  }, [user, isLoaded]);

  // Auto-Finish Logic: Check every minute
  useEffect(() => {
      if (!isLoaded) return;
      const interval = setInterval(() => {
          const now = new Date();
          setMatches(prevMatches => prevMatches.map(m => {
              if (m.status !== 'Open') return m;
              const matchDate = new Date(`${m.date}T${m.time}`);
              const endTime = new Date(matchDate.getTime() + (m.duration * 60000));
              
              if (now > endTime) {
                  return { ...m, status: 'Finished' };
              }
              return m;
          }));
      }, 60000); // Check every 60 seconds

      return () => clearInterval(interval);
  }, [isLoaded]);

  const showToast = (msg: string) => {
      setToastMessage(msg);
      setTimeout(() => setToastMessage(null), 4000);
  }

  const handleCreateMatch = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user.name || !user.whatsapp) {
      alert("Por favor, completa tu perfil antes de publicar un partido.");
      setIsCreateModalOpen(false);
      setCurrentView('profile');
      return;
    }

    let finalZone = '';
    const mappedZone = CLUB_ZONE_MAPPING[club];
    if (mappedZone === 'Manual') {
        finalZone = manualZone;
    } else {
        finalZone = mappedZone;
    }

    const occupiedSlots = 4 - missingPlayers;
    const initialPlayers = [user.name];
    for (let i = 1; i < occupiedSlots; i++) {
        initialPlayers.push(`Amigo ${i}`);
    }

    const newMatch: Match = {
      id: Date.now(),
      club,
      zone: finalZone,
      locationDetail: mappedZone === 'Manual' ? locationDetail : undefined,
      date,
      time,
      duration,
      level,
      price: parseFloat(price) || 0,
      matchType,
      hasBeer,
      acceptsCash,
      creator: user.name,
      whatsapp: user.whatsapp,
      isPremium: createAsPremium && user.isPremium, // Only if checked AND user is premium
      status: 'Open',
      createdAt: new Date().toISOString(),
      players: initialPlayers
    };

    setMatches([newMatch, ...matches]);
    setIsCreateModalOpen(false);
    
    // Reset fields
    setLocationDetail('');
    setMissingPlayers(1);
    setAcceptsCash(false);
    setCreateAsPremium(false);
    
    if (missingPlayers === 1) {
        const randomCount = Math.floor(Math.random() * 15) + 5;
        showToast(`🔔 Falta 1: Notificando a ${randomCount} jugadores de ${finalZone}...`);
    } else {
        showToast(`✅ Partido publicado. Buscando ${missingPlayers} jugadores.`);
    }
  };

  const onRequestDelete = (matchId: number) => {
    setMatchToDelete(matchId);
  };

  // 3-Hour Cancellation Rule Logic
  const handleLeaveMatch = (match: Match) => {
    const matchDateTime = new Date(`${match.date}T${match.time}`);
    const now = new Date();
    
    // Calculate difference in hours
    const diffInMs = matchDateTime.getTime() - now.getTime();
    const diffInHours = diffInMs / (1000 * 60 * 60);

    if (diffInHours > 3) {
        // Safe to cancel automatically
        if (confirm('¿Estás seguro de que quieres cancelar tu plaza?')) {
            setMatches(prev => prev.map(m => {
                if (m.id === match.id) {
                    return { ...m, players: m.players.filter(p => p !== user.name) };
                }
                return m;
            }));
            showToast("👋 Has salido del partido correctamente.");
        }
    } else {
        // Late cancellation - Direct to WhatsApp
        const cleanNumber = match.whatsapp.replace(/\D/g, ''); 
        const message = `Hola ${match.creator}, soy ${user.name}. Lo siento mucho pero tengo un imprevisto y no puedo ir al partido de las ${match.time} en ${match.club}. ¿Podemos gestionarlo?`;
        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
        
        // Show modal or alert, then open WhatsApp
        alert('⚠️ Faltan menos de 3 horas para el partido.\n\nPor respeto a los compañeros, la app no te permite salirte automáticamente.\n\nTe redirigimos a WhatsApp para que avises al organizador.');
        window.open(whatsappUrl, '_blank');
    }
  };

  const confirmDeleteMatch = () => {
    if (matchToDelete !== null) {
      setMatches(prevMatches => prevMatches.filter(m => m.id !== matchToDelete));
      setMatchToDelete(null);
      showToast("🗑️ Partido y datos eliminados correctamente");
    }
  };

  const onJoinRequest = (match: Match) => {
    if (!user.name) {
        alert("Necesitas un nombre en tu perfil para apuntarte.");
        setCurrentView('profile');
        return;
    }
    setMatchToJoin(match);
  };

  const confirmJoin = (method: 'online' | 'cash') => {
    if (!matchToJoin) return;
    
    const isOnline = method === 'online';
    if (isOnline) setIsProcessingPayment(true);

    const delay = isOnline ? 1500 : 500;

    setTimeout(() => {
        setMatches(prevMatches => prevMatches.map(m => {
            if (m.id === matchToJoin.id) {
                if (m.players.includes(user.name)) return m; 
                return { ...m, players: [...m.players, user.name] };
            }
            return m;
        }));
        
        setIsProcessingPayment(false);
        setMatchToJoin(null);
        
        if (isOnline) {
            showToast("¡Pago realizado! Te has unido y el contacto es visible.");
        } else {
            showToast("¡Apuntado! Recuerda pagar en mano.");
        }
    }, delay);
  };

  const openRatingModal = (match: Match) => {
      setMatchToRate(match);
      setRatingScore({ respect: 5, levelComparison: 0 }); // Default equal level
  };

  const submitRating = () => {
      if (!matchToRate) return;
      
      // Update local match state to 'rated'
      setMatches(prev => prev.map(m => m.id === matchToRate.id ? { ...m, isRated: true } : m));
      
      // Simulate reputation increase based on respect
      const repIncrement = ratingScore.respect >= 4 ? 0.1 : 0;
      setUser(prev => ({ ...prev, reputation: Math.min(5, prev.reputation + repIncrement), matchesPlayed: prev.matchesPlayed + 1 }));

      setMatchToRate(null);
      showToast("⭐ Valoración enviada.");
  };

  const resetData = () => {
    if(confirm('¿Estás seguro de borrar todos los datos locales?')) {
        localStorage.clear();
        window.location.reload();
    }
  }

  // Views
  const renderFeed = () => {
    const sortedMatches = [...matches]
        .filter(m => m.status === 'Open')
        .sort((a, b) => {
             if (a.isPremium && !b.isPremium) return -1;
             if (!a.isPremium && b.isPremium) return 1;
             const dateA = new Date(`${a.date}T${a.time}`).getTime();
             const dateB = new Date(`${b.date}T${b.time}`).getTime();
             return dateA - dateB;
        });

    return (
      <div className="space-y-6 pb-24">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-green-50">
          <h1 className="text-3xl font-extrabold text-gray-900">
            Padel <span className="text-green-600">Push</span>
          </h1>
          <p className="text-gray-500 mt-1">Tu cuarto jugador, al instante.</p>
        </div>
        
        <div className="px-2">
          <h2 className="text-lg font-bold text-gray-800 mb-4 px-2 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            Partidos Activos
          </h2>
          {sortedMatches.length === 0 ? (
            <div className="text-center py-10 px-4 bg-white rounded-2xl border border-dashed border-gray-300">
              <Trophy className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No hay partidos buscando gente.</p>
              <button 
                  onClick={() => setIsCreateModalOpen(true)}
                  className="mt-4 text-green-600 font-semibold text-sm hover:underline"
              >
                  Crear Alerta
              </button>
            </div>
          ) : (
            sortedMatches.map(match => (
                  <MatchCard 
                      key={match.id} 
                      match={match} 
                      currentUserName={user.name}
                      onJoinRequest={onJoinRequest}
                      onDelete={onRequestDelete}
                      onLeave={handleLeaveMatch}
                  />
              ))
          )}
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="fixed bottom-20 right-4 bg-black text-white w-14 h-14 rounded-full shadow-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all z-30"
        >
          <Plus className="w-8 h-8" />
        </button>
      </div>
    );
  };

  const renderActiveMatches = () => {
      const myMatches = matches.filter(m => m.players.includes(user.name));
      const upcoming = myMatches.filter(m => m.status === 'Open');
      const history = myMatches.filter(m => m.status === 'Finished');

      return (
        <div className="space-y-6 pb-24 pt-6 px-2">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 mb-4">
                <h2 className="text-2xl font-bold text-gray-900">Mis Partidos</h2>
                <div className="flex gap-4 mt-4 border-b border-gray-100">
                    <button className="pb-2 border-b-2 border-black font-bold text-sm">Próximos ({upcoming.length})</button>
                    <button className="pb-2 text-gray-400 font-medium text-sm">Historial ({history.length})</button>
                </div>
            </div>

            {/* Upcoming Section */}
            {upcoming.length > 0 && (
                <div className="space-y-4">
                    {upcoming.map(match => (
                        <MatchCard 
                            key={match.id} 
                            match={match} 
                            currentUserName={user.name}
                            onJoinRequest={onJoinRequest}
                            onDelete={onRequestDelete}
                            onLeave={handleLeaveMatch}
                        />
                    ))}
                </div>
            )}

            {/* History Section Header (Simple simulation of tabs by stacking for now) */}
            {history.length > 0 && (
                 <div className="mt-8">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 px-2">Finalizados</h3>
                    <div className="space-y-4">
                        {history.map(match => (
                            <MatchCard 
                                key={match.id} 
                                match={match} 
                                currentUserName={user.name}
                                onJoinRequest={onJoinRequest}
                                onRate={openRatingModal}
                            />
                        ))}
                    </div>
                 </div>
            )}
            
            {myMatches.length === 0 && (
                 <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="bg-gray-100 p-4 rounded-full mb-4">
                        <CreditCard className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">No tienes partidos</h3>
                    <p className="text-gray-500 max-w-[250px] mt-2 text-sm">Apúntate a uno en Explorar o crea el tuyo propio.</p>
                </div>
            )}
        </div>
      );
  };

  const renderCreateModal = () => (
    <div className={`fixed inset-0 z-50 flex items-center justify-center ${isCreateModalOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}>
      <div 
        className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${isCreateModalOpen ? 'opacity-100' : 'opacity-0'}`} 
        onClick={() => setIsCreateModalOpen(false)}
      />
      <div className={`bg-white w-full max-w-sm rounded-3xl shadow-2xl transform transition-transform duration-300 p-5 relative ${isCreateModalOpen ? 'translate-y-0 scale-100' : 'translate-y-10 scale-95 opacity-0'}`}>
        
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Nueva Alerta</h2>
            <button onClick={() => setIsCreateModalOpen(false)} className="p-1.5 bg-gray-100 rounded-full hover:bg-gray-200">
                <X className="w-4 h-4 text-gray-600" />
            </button>
        </div>

        <form onSubmit={handleCreateMatch} className="space-y-3">
            
            {/* Club */}
            <div>
                <label className="text-xs font-bold text-gray-500 uppercase ml-1">Ubicación</label>
                <select value={club} onChange={(e) => setClub(e.target.value)} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:ring-1 focus:ring-green-500">
                    {CLUBS_VALENCIA.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>

            {/* Manual Zone Detail */}
            {CLUB_ZONE_MAPPING[club] === 'Manual' && (
                <div className="grid grid-cols-2 gap-2 animate-fade-in">
                     <select value={manualZone} onChange={(e) => setManualZone(e.target.value)} className="p-2 bg-amber-50 border border-amber-200 rounded-lg text-xs outline-none">
                        {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
                    </select>
                    <input 
                        type="text" 
                        value={locationDetail} 
                        onChange={(e) => setLocationDetail(e.target.value)} 
                        placeholder="Calle / Urb..."
                        className="p-2 bg-white border border-gray-300 rounded-lg text-xs outline-none"
                        required
                    />
                </div>
            )}

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="text-xs font-bold text-gray-500 uppercase ml-1">Fecha</label>
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full p-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none" />
                </div>
                <div>
                    <label className="text-xs font-bold text-gray-500 uppercase ml-1">Hora</label>
                    <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-full p-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none" />
                </div>
            </div>

            {/* Duration & Level */}
            <div className="grid grid-cols-3 gap-3">
                 <div>
                    <label className="text-xs font-bold text-gray-500 uppercase ml-1">Duración</label>
                    <select value={duration} onChange={(e) => setDuration(parseInt(e.target.value))} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none">
                        {MATCH_DURATIONS.map(d => <option key={d} value={d}>{d} min</option>)}
                    </select>
                 </div>
                 <div className="col-span-2">
                    <label className="text-xs font-bold text-gray-500 uppercase ml-1">Nivel</label>
                    <select value={level} onChange={(e) => setLevel(e.target.value)} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none">
                        {PADEL_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                 </div>
            </div>

            {/* Slots & Type */}
             <div className="grid grid-cols-2 gap-3">
                 <div>
                     <label className="text-xs font-bold text-gray-500 uppercase ml-1">Faltan</label>
                     <div className="flex bg-gray-50 rounded-xl border border-gray-200 p-0.5">
                         {[1, 2, 3].map((num) => (
                             <button
                                key={num}
                                type="button"
                                onClick={() => setMissingPlayers(num)}
                                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                    missingPlayers === num ? 'bg-black text-white shadow-sm' : 'text-gray-400 hover:text-gray-600'
                                }`}
                             >
                                 {num}
                             </button>
                         ))}
                     </div>
                 </div>
                 <div>
                    <label className="text-xs font-bold text-gray-500 uppercase ml-1">Tipo</label>
                    <div className="flex bg-gray-50 p-0.5 rounded-xl border border-gray-200 h-[38px]">
                        <button type="button" onClick={() => setMatchType('friendly')} className={`flex-1 rounded-lg text-xs font-medium transition-all ${matchType === 'friendly' ? 'bg-white shadow-sm text-green-700' : 'text-gray-400'}`}>
                           🤝
                        </button>
                        <div className="w-px bg-gray-200 my-1"></div>
                        <button type="button" onClick={() => setMatchType('competitive')} className={`flex-1 rounded-lg text-xs font-medium transition-all ${matchType === 'competitive' ? 'bg-white shadow-sm text-red-700' : 'text-gray-400'}`}>
                           🏆
                        </button>
                    </div>
                 </div>
            </div>

            {/* Price & Payment */}
            <div>
                 <label className="text-xs font-bold text-gray-500 uppercase ml-1">Precio por persona</label>
                 <div className="relative mb-2">
                     <input type="number" step="0.5" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full p-2 pl-6 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none" />
                     <span className="absolute left-2.5 top-2 text-gray-400 text-sm">€</span>
                 </div>
                 
                 <div className="bg-gray-50 border border-gray-100 p-3 rounded-xl space-y-2">
                     <div className="flex items-center gap-2 text-xs font-bold text-gray-600">
                         <CreditCard className="w-3.5 h-3.5" />
                         Solo App (Tarjeta)
                         <span className="ml-auto bg-gray-200 text-gray-500 px-1.5 py-0.5 rounded text-[10px]">Activado</span>
                     </div>
                     <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
                         <input 
                             type="checkbox" 
                             checked={acceptsCash}
                             onChange={(e) => setAcceptsCash(e.target.checked)}
                             className="rounded text-green-600 focus:ring-green-500"
                         />
                         <span>Aceptar también efectivo en mano</span>
                     </label>
                 </div>
            </div>

            {/* Premium Option (Conditional) */}
            <div className={`mt-3 p-3 rounded-xl border transition-colors ${createAsPremium ? 'bg-amber-50 border-amber-300' : 'bg-gray-50 border-gray-200'}`}>
                <div className="flex items-center justify-between">
                    <label className={`flex items-center gap-2 text-sm font-semibold ${user.isPremium ? 'text-gray-800' : 'text-gray-400'}`}>
                         <Star className={`w-4 h-4 ${createAsPremium ? 'fill-amber-500 text-amber-500' : ''}`} />
                         Destacar Partido (Premium)
                    </label>
                    <input 
                        type="checkbox" 
                        disabled={!user.isPremium}
                        checked={createAsPremium}
                        onChange={(e) => setCreateAsPremium(e.target.checked)}
                        className="w-5 h-5 rounded text-amber-500 focus:ring-amber-500"
                    />
                </div>
                {!user.isPremium && (
                    <p className="text-[10px] text-gray-400 mt-1 pl-6">
                        🔒 Solo para miembros Premium. Suscríbete para destacar tu partido.
                    </p>
                )}
            </div>

            {/* Beer Option */}
            <div 
                className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors ${hasBeer ? 'bg-amber-50 text-amber-900' : 'text-gray-400 hover:bg-gray-50'}`} 
                onClick={() => setHasBeer(!hasBeer)}
            >
                <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${hasBeer ? 'bg-amber-500 border-amber-600' : 'bg-white border-gray-300'}`}>
                    {hasBeer && <Beer className="w-2.5 h-2.5 text-white" />}
                </div>
                <span className="text-xs font-medium">¿Tercer tiempo? (Cerveza post-partido)</span>
            </div>

            <button type="submit" className="w-full bg-black text-white font-bold py-3.5 rounded-xl shadow-lg hover:shadow-xl active:scale-[0.98] transition-all">
                📢 Lanzar Alerta
            </button>
        </form>
      </div>
    </div>
  );

  const renderDeleteModal = () => (
    <div className={`fixed inset-0 z-[60] flex items-center justify-center p-4 ${matchToDelete ? 'pointer-events-auto' : 'pointer-events-none'}`}>
      <div 
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-200 ${matchToDelete ? 'opacity-100' : 'opacity-0'}`} 
        onClick={() => setMatchToDelete(null)}
      />
      <div className={`bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6 relative transform transition-all duration-200 ${matchToDelete ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
        <div className="text-center">
            <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">¿Eliminar Partido?</h3>
            <p className="text-gray-500 text-sm mb-6">
                Se eliminará el partido y todos sus datos asociados. Esta acción no se puede deshacer.
            </p>
            <div className="flex gap-3">
                <button 
                    onClick={() => setMatchToDelete(null)}
                    className="flex-1 py-3 px-4 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors"
                >
                    Cancelar
                </button>
                <button 
                    onClick={confirmDeleteMatch}
                    className="flex-1 py-3 px-4 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 shadow-md transition-colors"
                >
                    Sí, Eliminar
                </button>
            </div>
        </div>
      </div>
    </div>
  );

  const renderRatingModal = () => (
    <div className={`fixed inset-0 z-[60] flex items-center justify-center p-4 ${matchToRate ? 'pointer-events-auto' : 'pointer-events-none'}`}>
        <div 
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-200 ${matchToRate ? 'opacity-100' : 'opacity-0'}`} 
        onClick={() => setMatchToRate(null)}
        />
        <div className={`bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6 relative transform transition-all duration-200 ${matchToRate ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
            {matchToRate && (
                <>
                    <h3 className="text-xl font-bold text-center mb-1">Valorar {matchToRate.creator === user.name ? 'Jugadores' : 'Organizador'}</h3>
                    <p className="text-center text-gray-500 text-sm mb-6">{matchToRate.club}</p>
                    
                    <div className="space-y-6 mb-8">
                        {/* Respect Rating */}
                        <div>
                            <div className="flex justify-between mb-2">
                                <label className="text-sm font-bold text-gray-700">Respeto y Puntualidad</label>
                                <span className="text-sm font-bold text-amber-500">{ratingScore.respect}/5</span>
                            </div>
                            <div className="flex justify-between px-2">
                                {[1, 2, 3, 4, 5].map(star => (
                                    <button key={star} onClick={() => setRatingScore({...ratingScore, respect: star})} className="focus:outline-none transition-transform hover:scale-110">
                                        <Star className={`w-8 h-8 ${star <= ratingScore.respect ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Level Rating Comparison */}
                        <div>
                            <div className="flex justify-between mb-2">
                                <label className="text-sm font-bold text-gray-700">Nivel ({matchToRate.level.split(' - ')[0]})</label>
                            </div>
                             <div className="flex justify-between gap-3">
                                 <button 
                                    onClick={() => setRatingScore({...ratingScore, levelComparison: -1})}
                                    className={`flex-1 py-3 rounded-xl border font-bold flex flex-col items-center gap-1 transition-all ${ratingScore.levelComparison === -1 ? 'bg-red-50 border-red-200 text-red-600 shadow-sm' : 'border-gray-100 text-gray-400'}`}
                                 >
                                     <Minus className="w-5 h-5" />
                                     Menos
                                 </button>
                                 <button 
                                    onClick={() => setRatingScore({...ratingScore, levelComparison: 0})}
                                    className={`flex-1 py-3 rounded-xl border font-bold flex flex-col items-center gap-1 transition-all ${ratingScore.levelComparison === 0 ? 'bg-blue-50 border-blue-200 text-blue-600 shadow-sm' : 'border-gray-100 text-gray-400'}`}
                                 >
                                     <Equal className="w-5 h-5" />
                                     Igual
                                 </button>
                                 <button 
                                    onClick={() => setRatingScore({...ratingScore, levelComparison: 1})}
                                    className={`flex-1 py-3 rounded-xl border font-bold flex flex-col items-center gap-1 transition-all ${ratingScore.levelComparison === 1 ? 'bg-green-50 border-green-200 text-green-600 shadow-sm' : 'border-gray-100 text-gray-400'}`}
                                 >
                                     <Plus className="w-5 h-5" />
                                     Más
                                 </button>
                            </div>
                            <p className="text-xs text-gray-400 text-center mt-2">
                                ¿Cómo ha jugado respecto al nivel declarado?
                            </p>
                        </div>
                    </div>

                    <button 
                        onClick={submitRating}
                        className="w-full py-3 bg-black text-white font-bold rounded-xl shadow-lg active:scale-95 transition-transform"
                    >
                        Enviar Valoración
                    </button>
                </>
            )}
        </div>
    </div>
  );

  const renderJoinConfirmModal = () => (
    <div className={`fixed inset-0 z-[60] flex items-center justify-center p-4 ${matchToJoin ? 'pointer-events-auto' : 'pointer-events-none'}`}>
       <div 
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-200 ${matchToJoin ? 'opacity-100' : 'opacity-0'}`} 
        onClick={() => !isProcessingPayment && setMatchToJoin(null)}
      />
      <div className={`bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6 relative transform transition-all duration-200 ${matchToJoin ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
         {matchToJoin && (
             <>
                <div className="text-center mb-6">
                    <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                        <ShieldCheck className="w-6 h-6 text-green-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Confirmar Reserva</h3>
                    <div className="bg-gray-50 p-3 rounded-lg mb-2 text-left text-sm">
                        <p className="flex justify-between"><span>Club:</span> <span className="font-semibold">{matchToJoin.club}</span></p>
                        <p className="flex justify-between"><span>Hora:</span> <span className="font-semibold">{matchToJoin.time}</span></p>
                        <p className="flex justify-between border-t border-gray-200 mt-2 pt-2">
                            <span>Precio:</span> 
                            <span className="font-bold text-green-600">{matchToJoin.price}€</span>
                        </p>
                        {!matchToJoin.acceptsCash && (
                            <p className="text-xs text-orange-600 mt-2 flex items-center gap-1">
                                <Wallet className="w-3 h-3" />
                                El organizador solo acepta pago por app.
                            </p>
                        )}
                        {matchToJoin.acceptsCash && (
                            <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                                <Banknote className="w-3 h-3" />
                                Acepta efectivo en mano.
                            </p>
                        )}
                    </div>
                </div>
                
                <div className="space-y-3">
                     <button 
                        onClick={() => confirmJoin('online')}
                        disabled={isProcessingPayment}
                        className="w-full py-3.5 px-4 bg-black text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 disabled:bg-gray-800 active:scale-[0.98] transition-transform"
                    >
                        {isProcessingPayment ? (
                            <>
                                <RefreshCw className="w-5 h-5 animate-spin" />
                                Procesando...
                            </>
                        ) : (
                            <>
                                <CreditCard className="w-5 h-5" />
                                Pagar {matchToJoin.price}€ (Tarjeta)
                            </>
                        )}
                    </button>
                    
                    {!isProcessingPayment && matchToJoin.acceptsCash && (
                        <button 
                            onClick={() => confirmJoin('cash')}
                            className="w-full py-3.5 px-4 bg-green-50 text-green-700 border border-green-200 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-green-100 active:scale-[0.98] transition-transform"
                        >
                            <Banknote className="w-5 h-5" />
                            Pagar en mano
                        </button>
                    )}
                    
                    <button 
                        onClick={() => setMatchToJoin(null)}
                        disabled={isProcessingPayment}
                        className="w-full py-3 text-gray-400 font-medium text-sm hover:text-gray-600"
                    >
                        Cancelar
                    </button>
                </div>
                
                <p className="text-xs text-center text-gray-300 mt-4">
                     Padel Push protege tus datos.
                </p>
             </>
         )}
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className="pb-24">
      <div className="bg-white p-6 rounded-b-3xl shadow-sm border-b border-green-50 mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Mi Perfil</h2>
      </div>

      <div className="px-4 space-y-6">
        
        {/* REPUTATION CARD */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 opacity-10">
                <Trophy className="w-24 h-24" />
            </div>
            <div className="flex items-center gap-4 relative z-10">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-2xl font-bold text-gray-400">
                    {user.name.charAt(0)}
                </div>
                <div>
                    <h3 className="font-bold text-lg text-gray-900">{user.name}</h3>
                    <div className="flex items-center gap-1 text-amber-500">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="font-bold text-sm">{user.reputation.toFixed(1)}</span>
                        <span className="text-gray-400 text-xs ml-1">({user.matchesPlayed} partidos)</span>
                    </div>
                </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
                 <div className="flex justify-between items-end mb-1">
                    <span className="text-xs font-semibold text-gray-500 uppercase">Confianza</span>
                    <span className="text-xs font-bold text-green-600">Excelente</span>
                 </div>
                 <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                     <div className="h-full bg-green-500 w-[92%] rounded-full" />
                 </div>
            </div>
        </div>

        {/* PROFILE EDITOR */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-2">
                <ShieldCheck className="w-4 h-4 text-gray-400" />
                Datos Personales
            </h3>
            <input type="text" value={user.name} onChange={(e) => setUser({...user, name: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none text-sm" placeholder="Nombre" />
            <input type="tel" value={user.whatsapp} onChange={(e) => setUser({...user, whatsapp: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none text-sm" placeholder="WhatsApp" />
            
            {/* LEVEL SELECTOR */}
            <div>
                <label className="text-xs font-bold text-gray-500 uppercase ml-1 block mb-1">Mi Nivel de Padel</label>
                <select value={user.level} onChange={(e) => setUser({...user, level: e.target.value})} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg outline-none text-sm">
                    {PADEL_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
            </div>
        </div>

        {/* PLANS COMPARISON */}
        <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-500" />
                Membresía
            </h3>

            {/* Free Plan */}
            <div className={`p-4 rounded-2xl border transition-all ${!user.isPremium ? 'bg-white border-green-500 ring-1 ring-green-500 relative' : 'bg-gray-50 border-gray-200 opacity-70'}`}>
                {!user.isPremium && (
                    <div className="absolute top-3 right-3 bg-green-100 text-green-700 text-[10px] font-bold px-2 py-1 rounded-full">
                        ACTUAL
                    </div>
                )}
                <h4 className="font-bold text-gray-900 mb-2">Plan Gratuito</h4>
                <ul className="space-y-2 text-xs text-gray-600 mb-4">
                    <li className="flex items-center gap-2">
                        <Check className="w-3 h-3 text-green-500" />
                        Crear y unirse a partidos
                    </li>
                    <li className="flex items-center gap-2 text-gray-400">
                        <Clock className="w-3 h-3" />
                        Alertas con 5 min de retraso
                    </li>
                    <li className="flex items-center gap-2 text-gray-400">
                        <Minus className="w-3 h-3" />
                        Visibilidad estándar
                    </li>
                </ul>
                {user.isPremium && (
                    <button 
                        onClick={() => setUser({...user, isPremium: false})}
                        className="w-full py-2 bg-white border border-gray-300 text-gray-600 font-bold text-xs rounded-xl"
                    >
                        Cambiar a Gratuito
                    </button>
                )}
            </div>

            {/* Premium Plan */}
            <div className={`p-4 rounded-2xl border relative overflow-hidden transition-all ${user.isPremium ? 'bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-300 ring-1 ring-amber-300' : 'bg-white border-gray-200'}`}>
                {user.isPremium && (
                    <div className="absolute top-3 right-3 bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-1 rounded-full z-10">
                        ACTIVO
                    </div>
                )}
                <div className="relative z-10">
                    <h4 className="font-bold text-gray-900 mb-1 flex items-center gap-2">
                        Plan Premium
                        <Crown className="w-4 h-4 text-amber-500 fill-amber-500" />
                    </h4>
                    <p className="text-[10px] text-amber-600 font-medium mb-3">Maximiza tus partidos</p>
                    
                    <ul className="space-y-2 text-xs text-gray-700 mb-4">
                        <li className="flex items-center gap-2 font-medium">
                            <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
                            Alertas Instantáneas (0 espera)
                        </li>
                        <li className="flex items-center gap-2 font-medium">
                            <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                            Destaca tus partidos arriba
                        </li>
                        <li className="flex items-center gap-2">
                            <Check className="w-3 h-3 text-amber-500" />
                            Insignia de Miembro Gold
                        </li>
                    </ul>

                    {!user.isPremium ? (
                        <button 
                            onClick={() => setUser({...user, isPremium: true})}
                            className="w-full py-2.5 bg-black text-white font-bold text-xs rounded-xl shadow-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                        >
                            Obtener Premium
                        </button>
                    ) : (
                        <div className="text-center text-[10px] text-amber-700 font-medium">
                            Tu suscripción está activa. ¡Gracias por el apoyo!
                        </div>
                    )}
                </div>
                {/* Decorative background */}
                <div className="absolute -bottom-4 -right-4 bg-amber-100 w-24 h-24 rounded-full blur-2xl opacity-50"></div>
            </div>
        </div>

        {/* Notifications */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Bell className="w-4 h-4 text-gray-400" />
                Alertas
            </h3>
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Push Notifications</span>
                    <button 
                        onClick={() => setUser({...user, notificationsEnabled: !user.notificationsEnabled})}
                        className={`w-12 h-6 rounded-full transition-colors relative ${user.notificationsEnabled ? 'bg-green-500' : 'bg-gray-200'}`}
                    >
                        <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${user.notificationsEnabled ? 'left-7' : 'left-1'}`} />
                    </button>
                </div>
                {user.notificationsEnabled && (
                    <div className="pt-2">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Zona</label>
                        <select 
                            value={user.notificationZone}
                            onChange={(e) => setUser({...user, notificationZone: e.target.value})}
                            className="w-full p-2 bg-gray-50 rounded-lg text-sm border border-gray-200"
                        >
                            {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
                        </select>
                    </div>
                )}
            </div>
        </div>

        <button onClick={resetData} className="w-full flex items-center justify-center gap-2 text-red-500 py-4 text-sm font-medium">
            <RefreshCw className="w-4 h-4" /> Resetear App
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto shadow-2xl overflow-hidden relative">
        {toastMessage && (
            <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-[70] bg-gray-900 text-white px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3 animate-bounce w-[90%] max-w-[350px]">
                <Bell className="w-5 h-5 text-green-400 flex-shrink-0" />
                <span className="font-medium text-sm leading-snug">{toastMessage}</span>
            </div>
        )}

        <div className="h-full overflow-y-auto no-scrollbar">
            {currentView === 'feed' && renderFeed()}
            {currentView === 'active' && renderActiveMatches()}
            {currentView === 'profile' && renderProfile()}
        </div>

        {renderCreateModal()}
        {renderJoinConfirmModal()}
        {renderDeleteModal()}
        {renderRatingModal()}
        <Navigation currentView={currentView} onNavigate={setCurrentView} />
    </div>
  );
};

const CheckCircleIcon = () => (
    <div className="bg-amber-600/20 p-0.5 rounded-full">
        <svg className="w-3 h-3 text-amber-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
        </svg>
    </div>
);

export default App;