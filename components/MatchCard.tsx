import React from 'react';
import { MapPin, Clock, BarChart3, Users, MessageCircle, Zap, CheckCircle2, Star, Beer, Swords, Handshake, Euro, Map, Trash2, Flag, LogOut, Timer } from 'lucide-react';
import { Match } from '../types';

interface MatchCardProps {
  match: Match;
  currentUserName: string;
  onJoinRequest: (match: Match) => void;
  onDelete?: (matchId: number) => void;
  onRate?: (match: Match) => void; 
  onLeave?: (match: Match) => void; 
}

export const MatchCard: React.FC<MatchCardProps> = ({ match, currentUserName, onJoinRequest, onDelete, onRate, onLeave }) => {
  const isJoined = match.players.includes(currentUserName);
  const isCreator = match.creator === currentUserName;
  const isFull = match.players.length >= 4;
  const spotsLeft = 4 - match.players.length;
  const isFinished = match.status === 'Finished';

  const handleWhatsAppClick = () => {
    const cleanNumber = match.whatsapp.replace(/\D/g, ''); 
    const message = `Hola ${match.creator}, he visto en Padel Push que buscas uno para el partido en ${match.club} (${match.time}). Soy nivel ${match.level.split(' - ')[0]}. ¿Tenéis hueco?`;
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleDirectJoin = () => {
    if (!isJoined && !isFull) {
        onJoinRequest(match);
    }
  };

  // Grey out finished matches
  const cardStyle = isFinished 
    ? 'bg-gray-50 border border-gray-100 opacity-90 grayscale-[0.5]' 
    : match.isPremium 
        ? 'bg-white shadow-lg border-2 border-amber-200' 
        : 'bg-white shadow-sm border border-gray-100';

  return (
    <div className={`rounded-2xl p-5 mb-4 transition-all relative overflow-hidden ${cardStyle}`}>
      
      {/* Premium Badge */}
      {!isFinished && match.isPremium && (
          <div className="absolute top-0 right-0 bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-1 rounded-bl-lg flex items-center gap-1">
              <Star className="w-3 h-3 fill-current" />
              DESTACADO
          </div>
      )}

      {/* Finished Badge */}
      {isFinished && (
          <div className="absolute top-0 right-0 bg-gray-200 text-gray-600 text-[10px] font-bold px-2 py-1 rounded-bl-lg flex items-center gap-1">
              <Flag className="w-3 h-3 fill-current" />
              FINALIZADO
          </div>
      )}

      {/* Header */}
      <div className="mb-3">
        <div className="flex justify-between items-start">
            <h3 className={`font-bold leading-tight text-lg pr-12 ${isFinished ? 'text-gray-600' : 'text-gray-900'}`}>{match.club}</h3>
        </div>
        <div className="flex flex-col text-xs text-gray-500 mt-1 gap-1">
             <div className="flex items-center">
                 <MapPin className="w-3 h-3 mr-1" />
                 {match.zone}
             </div>
             {match.locationDetail && (
                 <div className="flex items-center font-medium text-gray-600">
                     <Map className="w-3 h-3 mr-1 text-gray-400" />
                     {match.locationDetail}
                 </div>
             )}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="flex items-center justify-between bg-gray-50/50 p-3 rounded-xl mb-4 border border-gray-100/50">
        <div className="flex flex-col items-center px-2">
             <span className="text-xs text-gray-400 font-medium uppercase">Hora</span>
             <div className="flex items-center font-bold text-gray-800">
                <Clock className="w-3.5 h-3.5 mr-1 text-gray-400" />
                {match.time}
             </div>
        </div>
        <div className="w-px h-8 bg-gray-200"></div>
        <div className="flex flex-col items-center px-2">
             <span className="text-xs text-gray-400 font-medium uppercase">Duración</span>
             <div className="flex items-center font-bold text-gray-800">
                <Timer className="w-3.5 h-3.5 mr-1 text-gray-400" />
                {match.duration || 90}'
             </div>
        </div>
        <div className="w-px h-8 bg-gray-200"></div>
        <div className="flex flex-col items-center px-2">
             <span className="text-xs text-gray-400 font-medium uppercase">Nivel</span>
             <div className="flex items-center font-bold text-gray-800">
                <BarChart3 className="w-3.5 h-3.5 mr-1 text-gray-400" />
                {match.level.split(' - ')[0]}
             </div>
        </div>
      </div>

      {/* Vibe Tags - Hidden if finished to clean up view */}
      {!isFinished && (
          <div className="flex gap-2 mb-4">
            <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium border ${match.matchType === 'competitive' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                {match.matchType === 'competitive' ? <Swords className="w-3 h-3 mr-1" /> : <Handshake className="w-3 h-3 mr-1" />}
                {match.matchType === 'competitive' ? 'Competitivo' : 'Amistoso'}
            </span>
            <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-50 text-gray-700 border border-gray-200">
                <Euro className="w-3 h-3 mr-1" />
                {match.price}€
            </span>
            {match.hasBeer && (
                <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-amber-50 text-amber-700 border border-amber-100">
                    <Beer className="w-3 h-3 mr-1" />
                    Tercer Tiempo
                </span>
            )}
          </div>
      )}

      {/* Players Section */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
            <div className="flex items-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
                <Users className="w-3 h-3 mr-1.5" />
                {match.players.length}/4 Jugadores
            </div>
            {!isFinished && (
                isFull ? (
                    <span className="text-xs font-bold text-red-500">Completo</span>
                ) : (
                    <span className="text-xs font-bold text-green-600">{spotsLeft} huecos</span>
                )
            )}
        </div>
        <div className="flex -space-x-2 overflow-hidden py-1">
            {match.players.map((player, idx) => (
                <div key={idx} className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white border-2 border-white text-xs font-bold text-gray-700 shadow-sm ring-1 ring-gray-200 z-10" title={player}>
                   {player.charAt(0).toUpperCase()}
                </div>
            ))}
        </div>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-5 gap-3">
        
        {/* HISTORY MODE: Finished Matches */}
        {isFinished ? (
             match.isRated ? (
                <div className="col-span-5 bg-gray-50 text-gray-400 font-semibold py-3 px-2 rounded-xl flex items-center justify-center gap-1 text-sm border border-gray-200">
                    <CheckCircle2 className="w-4 h-4" />
                    Valoración Enviada
                </div>
             ) : (
                <button
                    onClick={() => onRate && onRate(match)}
                    className="col-span-5 bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 font-semibold py-3 px-2 rounded-xl flex items-center justify-center gap-2 transition-colors text-sm shadow-sm"
                >
                    <Star className="w-4 h-4 fill-current" />
                    Valorar {isCreator ? 'Jugadores' : 'Organizador'}
                </button>
             )
        ) : (
            /* ACTIVE MODE */
            <>
                {/* VIEW FOR CREATOR */}
                {isCreator ? (
                    <>
                        {/* Only show WhatsApp if there are other humans to talk to */}
                        {match.players.length > 1 && (
                            <button
                                onClick={handleWhatsAppClick}
                                className="col-span-1 bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 font-semibold py-3 rounded-xl flex items-center justify-center transition-colors text-sm"
                            >
                                <MessageCircle className="w-4 h-4" />
                            </button>
                        )}
                        
                        <button
                            onClick={() => onDelete && onDelete(match.id)}
                            className={`${match.players.length > 1 ? 'col-span-4' : 'col-span-5'} bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 font-semibold py-3 px-2 rounded-xl flex items-center justify-center gap-1 transition-colors text-xs`}
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            Cancelar Partido
                        </button>
                    </>
                ) : (
                    /* VIEW FOR JOINERS */
                    <>
                        {isJoined && (
                            <>
                                <button
                                    onClick={handleWhatsAppClick}
                                    className="col-span-2 bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 font-semibold py-3 px-2 rounded-xl flex items-center justify-center gap-1 transition-colors text-sm"
                                >
                                    <MessageCircle className="w-4 h-4" />
                                    WhatsApp
                                </button>
                                
                                <div className="col-span-2 bg-blue-50 text-blue-700 border border-blue-200 font-semibold py-3 px-2 rounded-xl flex items-center justify-center gap-1 text-sm cursor-default">
                                    <CheckCircle2 className="w-4 h-4" />
                                    Apuntado
                                </div>
                                
                                {/* Cancel/Leave Button */}
                                <button
                                    onClick={() => onLeave && onLeave(match)}
                                    className="col-span-1 bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 font-semibold py-3 px-2 rounded-xl flex items-center justify-center transition-colors text-sm"
                                    title="Cancelar plaza"
                                >
                                    <LogOut className="w-4 h-4" />
                                </button>
                            </>
                        )}

                        {!isJoined && (
                            <button
                                onClick={handleDirectJoin}
                                disabled={isFull}
                                className={`col-span-5 font-semibold py-3 px-3 rounded-xl flex items-center justify-center gap-2 transition-all touch-manipulation text-sm shadow-sm
                                    ${isFull 
                                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                            : 'bg-black text-white hover:bg-gray-800 active:bg-gray-900 shadow-md'
                                    }`}
                            >
                                {isFull ? (
                                    'Completo'
                                ) : (
                                    <>
                                        <Zap className="w-4 h-4 fill-current" />
                                        Me apunto
                                    </>
                                )}
                            </button>
                        )}
                    </>
                )}
            </>
        )}
      </div>
    </div>
  );
};