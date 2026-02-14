import React, { useState, useEffect } from 'react';
import { ref, set, onValue, update, get } from "firebase/database";
import { motion, AnimatePresence } from "framer-motion";
import confetti from 'canvas-confetti';
import { db } from './firebase'; // Asegúrate de que esta ruta sea correcta
import Background from './components/Background'; // Asegúrate de que este componente exista
import { Sword, Gamepad2, Copy, CheckCircle, XCircle, Loader2, Trophy, HelpCircle, AlertTriangle, UserCheck, Skull, Users } from 'lucide-react';

// --- DATA UTILS ---

// MEJORA: Aumentamos a 251 (Gen 1 + Gen 2) para más variedad
const POKEMON_IDS = Array.from({ length: 251 }, (_, i) => i + 1);

// MEJORA: Lista masiva de campeones de LoL
const LOL_CHAMPS = [
  "Aatrox", "Ahri", "Akali", "Akshan", "Alistar", "Amumu", "Anivia", "Annie", "Aphelios", "Ashe", "AurelionSol",
  "Azir", "Bard", "Belveth", "Blitzcrank", "Brand", "Braum", "Briar", "Caitlyn", "Camille", "Cassiopeia", "Chogath", "Corki",
  "Darius", "Diana", "Draven", "DrMundo", "Ekko", "Elise", "Evelynn", "Ezreal", "Fiddlesticks", "Fiora",
  "Fizz", "Galio", "Gangplank", "Garen", "Gnar", "Gragas", "Graves", "Gwen", "Hecarim", "Heimerdinger", "Hwei",
  "Illaoi", "Irelia", "Ivern", "Janna", "JarvanIV", "Jax", "Jayce", "Jhin", "Jinx", "Kaisa",
  "Kalista", "Karma", "Karthus", "Kassadin", "Katarina", "Kayle", "Kayn", "Kennen", "Khazix", "Kindred",
  "Kled", "KogMaw", "KSante", "Leblanc", "LeeSin", "Leona", "Lillia", "Lissandra", "Lucian", "Lulu", "Lux",
  "Malphite", "Malzahar", "Maokai", "MasterYi", "Milio", "MissFortune", "Mordekaiser", "Morgana", "Naafiri", "Nami", "Nasus", "Nautilus",
  "Neeko", "Nidalee", "Nilah", "Nocturne", "Nunu", "Olaf", "Orianna", "Ornn", "Pantheon", "Poppy", "Pyke",
  "Qiyana", "Quinn", "Rakan", "Rammus", "RekSai", "Rell", "Renata", "Renekton", "Rengar", "Riven", "Rumble",
  "Ryze", "Samira", "Sejuani", "Senna", "Seraphine", "Sett", "Shaco", "Shen", "Shyvana", "Singed",
  "Sion", "Sivir", "Skarner", "Smolder", "Sona", "Soraka", "Swain", "Sylas", "Syndra", "TahmKench", "Taliyah",
  "Talon", "Taric", "Teemo", "Thresh", "Tristana", "Trundle", "Tryndamere", "TwistedFate", "Twitch", "Udyr",
  "Urgot", "Varus", "Vayne", "Veigar", "Velkoz", "Vex", "Vi", "Viego", "Viktor", "Vladimir",
  "Volibear", "Warwick", "Xayah", "Xerath", "XinZhao", "Yasuo", "Yone", "Yorick", "Yuumi", "Zac",
  "Zed", "Zeri", "Ziggs", "Zilean", "Zoe", "Zyra"
];

// MEJORA: Aumentamos la cantidad de personajes en el tablero a 60.
// 60 es un número perfecto para grids: divisible por 4, 5, 6, 10 y 12.
const GAME_CHARACTER_COUNT = 60;

const getRandomSelection = (arr, count) => {
  // Set para evitar duplicados si la fuente tuviera errores
  const unique = [...new Set(arr)];
  const shuffled = unique.sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

// --- COMPONENTS ---
const ConfirmModal = ({ character, mode, onConfirm, onCancel }) => (
  <motion.div 
    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
  >
    <motion.div 
      initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
      className="bg-[#1a1a1a] border border-white/10 p-6 rounded-2xl max-w-sm w-full shadow-2xl relative overflow-hidden"
    >
      <div className={`absolute top-0 left-0 w-full h-1 ${mode === 'guess' ? 'bg-red-500' : 'bg-cyan-500'}`} />
      <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
        {mode === 'select' ? <UserCheck className="text-cyan-400"/> : <HelpCircle className="text-red-400" />} 
        {mode === 'select' ? "¿Elegir personaje?" : "¿Es este personaje?"}
      </h3>
      
      <div className="flex items-center gap-4 bg-white/5 p-3 rounded-xl mb-6 border border-white/5">
        <img src={character.img} alt={character.name} className="w-16 h-16 rounded-lg object-cover bg-black/40" />
        <div>
          <p className="text-xs text-white/40 uppercase tracking-widest">{mode === 'select' ? 'Serás' : 'Tu respuesta'}</p>
          <p className="text-lg font-bold text-white">{character.name}</p>
        </div>
      </div>
      
      <div className={`text-sm mb-6 flex items-start gap-2 p-3 rounded-lg ${mode === 'guess' ? 'bg-red-500/10 text-red-200' : 'bg-cyan-500/10 text-cyan-200'}`}>
        <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
        {mode === 'select' 
          ? "Este será tu personaje secreto. Tu rival tendrá que adivinarlo." 
          : "¡CUIDADO! Si fallas, perderás tu turno automáticamente."}
      </div>

      <div className="flex gap-3">
        <button onClick={onCancel} className="flex-1 py-3 rounded-xl font-bold text-white/60 hover:bg-white/10 transition-colors">Cancelar</button>
        <button 
          onClick={onConfirm} 
          className={`flex-1 py-3 rounded-xl font-bold text-white shadow-lg transition-all ${
            mode === 'guess' ? 'bg-red-500 hover:bg-red-600 shadow-red-500/20' : 'bg-cyan-500 hover:bg-cyan-400 shadow-cyan-500/20'
          }`}
        >
          {mode === 'select' ? "Confirmar" : "Estoy seguro"}
        </button>
      </div>
    </motion.div>
  </motion.div>
);

const Toast = ({ message, type }) => (
  <motion.div 
    initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -50 }}
    className={`fixed top-8 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full shadow-2xl border backdrop-blur-md flex items-center gap-3 ${
      type === 'error' ? 'bg-red-500/90 border-red-500 text-white' : 'bg-cyan-500/90 border-cyan-500 text-white'
    }`}
  >
    {type === 'error' ? <XCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
    <span className="font-bold">{message}</span>
  </motion.div>
);

// --- MAIN APP ---
export default function App() {
  const [roomId, setRoomId] = useState('');
  
  const [playerId] = useState(() => {
    const stored = localStorage.getItem('pid');
    const newId = Math.random().toString(36).substr(2, 9);
    if (!stored) localStorage.setItem('pid', newId);
    return stored || newId;
  });

  const [gameState, setGameState] = useState(null);
  const [myDiscarded, setMyDiscarded] = useState([]); 
  const [loading, setLoading] = useState(false);
  const [selectedCharAction, setSelectedCharAction] = useState(null); 
  const [isGuessingMode, setIsGuessingMode] = useState(false); 
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // --- FIREBASE SYNC ---
  useEffect(() => {
    if (!roomId) return;
    const roomRef = ref(db, `rooms/${roomId}`);
    
    return onValue(roomRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setGameState(data);
        if (data.status === 'selecting' && data.secrets?.p1 && data.secrets?.p2) {
           if (data.players[playerId] === 'p1') {
             update(roomRef, { status: 'playing' });
           }
        }
      } else {
        setGameState(null);
      }
    });
  }, [roomId, playerId]);

  const createRoom = async (category) => {
    setLoading(true);
    const newRoomId = Math.random().toString(36).substr(2, 6).toUpperCase();
    
    const sourceData = category === 'lol' ? LOL_CHAMPS : POKEMON_IDS;
    
    // MEJORA: Usamos la constante GAME_CHARACTER_COUNT (60)
    const selection = getRandomSelection(sourceData, GAME_CHARACTER_COUNT); 
    
    const characters = category === 'lol' 
      ? selection.map(name => ({ id: name, name, img: `https://ddragon.leagueoflegends.com/cdn/img/champion/loading/${name}_0.jpg` }))
      : selection.map(id => ({ id, name: `Pokemon #${id}`, img: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png` }));

    // Orden alfabético (o numérico para Pokemon)
    if (category === 'lol') {
        characters.sort((a, b) => a.name.localeCompare(b.name));
    } else {
        characters.sort((a, b) => a.id - b.id);
    }

    await set(ref(db, `rooms/${newRoomId}`), {
      id: newRoomId,
      category,
      characters,
      status: 'waiting',
      players: { [playerId]: 'p1' },
      turn: 'p1',
      winner: null
    });
    setRoomId(newRoomId);
    setLoading(false);
  };

  const joinRoom = async () => {
    if (!roomId) return;
    setLoading(true);
    const roomRef = ref(db, `rooms/${roomId}`);
    const snapshot = await get(roomRef);
    
    if (snapshot.exists()) {
      const data = snapshot.val();
      if (data.players && data.players[playerId]) {
        setLoading(false);
        return;
      } 
      if (!data.players || Object.keys(data.players).length < 2) {
        await update(roomRef, {
          [`players/${playerId}`]: 'p2',
          status: 'selecting'
        });
      } else {
        setToast({ message: "La sala está llena", type: 'error' });
        setLoading(false);
        return;
      }
    } else {
      setToast({ message: "Sala no encontrada", type: 'error' });
    }
    setLoading(false);
  };

  const confirmSelection = () => {
    const char = selectedCharAction.char;
    const role = gameState.players[playerId];
    update(ref(db, `rooms/${roomId}/secrets`), {
      [role]: char
    });
    setSelectedCharAction(null);
  };

  const endTurn = () => {
    setIsGuessingMode(false);
    const nextTurn = gameState.turn === 'p1' ? 'p2' : 'p1';
    update(ref(db, `rooms/${roomId}`), { turn: nextTurn });
  };

  const handleGuessConfirm = () => {
    const charId = selectedCharAction.char.id;
    const role = gameState.players[playerId];
    const opponentRole = role === 'p1' ? 'p2' : 'p1';
    const opponentSecret = gameState.secrets[opponentRole];

    if (charId === opponentSecret.id) {
      update(ref(db, `rooms/${roomId}`), { winner: role, status: 'finished' });
      confetti({ particleCount: 200, spread: 100, origin: { y: 0.6 } });
    } else {
      setToast({ message: "¡Fallaste! Pierdes el turno.", type: 'error' });
      const nextTurn = gameState.turn === 'p1' ? 'p2' : 'p1';
      update(ref(db, `rooms/${roomId}`), { turn: nextTurn });
    }
    setSelectedCharAction(null);
    setIsGuessingMode(false);
  };

  const resetGame = () => {
    setMyDiscarded([]);
    setRoomId('');
    setGameState(null);
    setIsGuessingMode(false);
  };

  const copyCode = () => {
    navigator.clipboard.writeText(roomId);
    setToast({ message: "Código copiado", type: 'success' });
  };

  const myRole = gameState?.players?.[playerId];
  const isMyTurn = gameState?.turn === myRole;
  const mySecret = gameState?.secrets?.[myRole];
  const opponentRole = myRole === 'p1' ? 'p2' : 'p1';
  const opponentSecret = gameState?.secrets?.[opponentRole];
  const isPlayerInRoom = !!myRole;
  const currentView = !gameState 
    ? 'lobby' 
    : (!isPlayerInRoom ? 'lobby' : (gameState.status === 'waiting' ? 'waiting' : 'game'));

  if (loading) return <div className="h-screen w-full flex items-center justify-center bg-[#1a1a1a] text-cyan-400"><Loader2 className="animate-spin w-10 h-10" /></div>;

  return (
    <div className="h-screen w-full bg-[#1a1a1a] text-white font-sans selection:bg-cyan-500/30 overflow-hidden relative flex flex-col">
      <Background />
      <AnimatePresence>{toast && <Toast message={toast.message} type={toast.type} />}</AnimatePresence>
      
      <AnimatePresence>
        {selectedCharAction && (
          <ConfirmModal 
            character={selectedCharAction.char} 
            mode={selectedCharAction.type}
            onConfirm={selectedCharAction.type === 'select' ? confirmSelection : handleGuessConfirm} 
            onCancel={() => setSelectedCharAction(null)} 
          />
        )}
      </AnimatePresence>
      
      {/* HEADER COMPACTO */}
      <header className="relative z-10 border-b border-white/10 bg-[#1a1a1a]/80 backdrop-blur-md px-6 h-14 flex justify-between items-center shrink-0 shadow-lg">
        <h1 className="text-lg font-bold tracking-tighter flex items-center gap-2">
          <span className="text-cyan-400">GUESS</span> LEGEND
          {gameState && <span className="text-xs bg-white/10 px-2 py-0.5 rounded text-white/40 font-normal ml-2">{gameState.characters.length} CARTAS</span>}
        </h1>
        {currentView !== 'lobby' && (
          <button onClick={resetGame} className="text-xs text-white/50 hover:text-white px-3 py-1 rounded-full border border-white/10 hover:bg-white/5 transition-colors">
            SALIR
          </button>
        )}
      </header>

      <main className={`relative z-10 flex-1 w-full flex flex-col ${currentView !== 'game' ? 'items-center justify-center' : ''}`}>
        
        {/* LOBBY */}
        {currentView === 'lobby' && (
          <motion.div initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} className="w-full max-w-md p-6 space-y-8 text-center mx-auto">
            <div className="space-y-2">
              <h2 className="text-5xl font-black bg-gradient-to-br from-white via-cyan-200 to-cyan-500 bg-clip-text text-transparent">DUELO</h2>
              <p className="text-cyan-100/60 font-medium">¿Quién es quién?</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => createRoom('lol')} className="group relative overflow-hidden bg-gradient-to-b from-cyan-900/40 to-cyan-950/40 border border-cyan-500/30 p-6 rounded-2xl hover:border-cyan-400 transition-all hover:-translate-y-1">
                <Sword className="w-10 h-10 mb-3 text-cyan-400 mx-auto group-hover:scale-110 transition-transform" />
                <span className="font-bold text-sm tracking-widest block">LEAGUE</span>
              </button>
              <button onClick={() => createRoom('pokemon')} className="group relative overflow-hidden bg-gradient-to-b from-purple-900/40 to-purple-950/40 border border-purple-500/30 p-6 rounded-2xl hover:border-purple-400 transition-all hover:-translate-y-1">
                <Gamepad2 className="w-10 h-10 mb-3 text-purple-400 mx-auto group-hover:scale-110 transition-transform" />
                <span className="font-bold text-sm tracking-widest block">POKÉMON</span>
              </button>
            </div>

            <div className="flex gap-2 p-1 bg-[#1a1a1a] rounded-xl border border-white/10">
              <input 
                value={roomId} 
                onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                placeholder="CÓDIGO SALA" 
                className="flex-1 bg-transparent border-none outline-none text-white px-4 py-3 font-mono text-center tracking-widest placeholder:text-white/20 uppercase w-full"
              />
              <button onClick={joinRoom} className="bg-white text-[#1a1a1a] font-bold px-6 py-2 rounded-lg hover:bg-gray-200 transition-colors shadow-lg whitespace-nowrap">
                ENTRAR
              </button>
            </div>
          </motion.div>
        )}

        {/* WAITING */}
        {currentView === 'waiting' && (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} className="text-center space-y-8 p-6 mx-auto">
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-cyan-500 blur-[60px] opacity-20 animate-pulse-slow"></div>
                <Loader2 className="w-16 h-16 text-cyan-400 animate-spin relative z-10" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-bold text-white">Esperando oponente...</h2>
                <p className="text-white/50">Envía el código a tu amigo</p>
              </div>
              <button onClick={copyCode} className="group relative inline-flex items-center gap-4 bg-black/40 border-2 border-dashed border-cyan-500/50 hover:border-cyan-400 px-10 py-5 rounded-2xl transition-all cursor-pointer">
                <span className="text-4xl font-mono font-bold tracking-[0.2em] text-cyan-400 group-hover:text-cyan-300 transition-colors">{roomId}</span>
                <Copy className="w-6 h-6 text-white/50 group-hover:text-white transition-colors" />
              </button>
            </motion.div>
        )}

        {/* GAME */}
        {currentView === 'game' && gameState && (
          <div className="flex flex-col h-full w-full max-w-[1600px] mx-auto px-2 sm:px-4 pb-4">
            
            {/* STATUS INFO */}
            <div className="flex justify-between items-center py-2 sm:py-3 shrink-0">
              {gameState.status === 'selecting' ? (
                <div className="px-5 py-2 rounded-full border bg-cyan-500/20 border-cyan-500 text-cyan-100 flex items-center gap-3 animate-pulse">
                   <UserCheck className="w-4 h-4" />
                   <span className="font-bold tracking-wide text-sm">{mySecret ? "ESPERANDO AL RIVAL..." : "SELECCIONA TU PERSONAJE"}</span>
                </div>
              ) : (
                <div className={`px-4 py-2 rounded-full border flex items-center gap-3 transition-all duration-500 ${isMyTurn ? 'bg-gradient-to-r from-cyan-500/20 to-transparent border-cyan-500' : 'bg-white/5 border-white/10 opacity-60'}`}>
                  {isMyTurn ? <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" /> : <Skull className="w-4 h-4 text-white/40"/>}
                  <div className="flex flex-col">
                    <span className={`font-bold text-sm ${isMyTurn ? 'text-cyan-100' : 'text-white/50'}`}>{isMyTurn ? "ES TU TURNO" : "TURNO DEL RIVAL"}</span>
                  </div>
                </div>
              )}
              
              {/* MI SECRETO */}
              {mySecret ? (
                <div className="flex items-center gap-3 bg-[#1a1a1a]/80 p-1 pr-4 rounded-full border border-white/10 backdrop-blur-sm">
                  <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-cyan-500 relative">
                    <img src={mySecret.img} className="w-full h-full object-cover" />
                  </div>
                  <div className="hidden sm:flex flex-col text-right">
                    <span className="text-[9px] text-white/40 uppercase font-bold tracking-wider">Eres</span>
                    <span className="font-bold text-sm leading-none text-cyan-100 max-w-[100px] truncate">{mySecret.name}</span>
                  </div>
                </div>
              ) : <div className="text-white/30 text-xs">Sin selección</div>}
            </div>

            {/* TABLERO SIMÉTRICO 
                MEJORA CLAVE:
                Usamos grid-cols-4, 5, 6, 10, 12. Todos estos números son divisores de 60.
                Esto garantiza que la cuadrícula siempre termine llena (sin huecos).
            */}
            <div className={`flex-1 overflow-y-auto min-h-0 pr-1 custom-scrollbar rounded-xl transition-colors duration-300 ${isGuessingMode ? 'bg-red-500/5 ring-1 ring-red-500/20' : ''}`}>
              <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-10 xl:grid-cols-12 gap-2 pb-32 pt-2">
                {gameState.characters.map((char) => {
                  const isDiscarded = myDiscarded.includes(char.id);
                  const isMySelection = mySecret?.id === char.id;

                  const handleCardClick = () => {
                    if (gameState.winner) return;

                    if (gameState.status === 'selecting') {
                      if (!mySecret) setSelectedCharAction({ char, type: 'select' });
                      return;
                    }

                    if (!isMyTurn) {
                        setToast({ message: "No es tu turno", type: 'error' });
                        return;
                    }

                    if (isGuessingMode) {
                        if (!isDiscarded && !isMySelection) {
                            setSelectedCharAction({ char, type: 'guess' });
                        }
                    } else {
                        if (!isDiscarded) setMyDiscarded(prev => [...prev, char.id]);
                        else setMyDiscarded(prev => prev.filter(id => id !== char.id));
                    }
                  };

                  return (
                    <motion.div 
                      layout
                      key={char.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ 
                        opacity: isDiscarded ? 0.3 : 1, 
                        scale: isDiscarded ? 0.95 : 1,
                        filter: isDiscarded ? 'grayscale(100%) brightness(0.3)' : (isMySelection ? 'sepia(100%) hue-rotate(130deg) saturate(200%)' : 'none'),
                      }}
                      whileHover={!isDiscarded && !gameState.winner ? { y: -2, zIndex: 10 } : {}}
                      onClick={handleCardClick}
                      className={`relative aspect-[3/4] rounded-lg overflow-hidden cursor-pointer border transition-all duration-200 group
                        ${isMySelection ? 'ring-2 ring-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.4)]' : ''}
                        ${isGuessingMode && !isDiscarded && !isMySelection ? 'animate-pulse ring-2 ring-red-500 cursor-crosshair' : ''}
                        ${isDiscarded ? 'bg-black/40 border-transparent' : 'bg-white/5 border-white/10 hover:border-white/40'}
                      `}
                    >
                      <img src={char.img} className="w-full h-full object-cover transform scale-105 group-hover:scale-110 transition-transform duration-500" loading="lazy" />
                      
                      <div className="absolute bottom-0 inset-x-0 p-1 bg-gradient-to-t from-black/90 via-black/60 to-transparent pt-4">
                        <span className={`text-[8px] sm:text-[9px] font-bold block truncate text-center uppercase tracking-wide ${isDiscarded ? 'text-white/20' : 'text-white/90'}`}>{char.name}</span>
                      </div>
                      
                      {gameState.status === 'selecting' && !mySecret && (
                        <div className="absolute inset-0 bg-cyan-500/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                           <CheckCircle className="w-6 h-6 text-white drop-shadow-lg"/>
                        </div>
                      )}

                      {isDiscarded && <div className="absolute top-1 right-1 text-white/20"><XCircle className="w-3 h-3" /></div>}
                    </motion.div>
                  )
                })}
              </div>
            </div>

            {/* BARRA DE ACCIONES */}
            <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-[#1a1a1a] via-[#1a1a1a] to-transparent pointer-events-none z-20 flex justify-center items-end h-32">
              <AnimatePresence mode='wait'>
                {gameState.status === 'playing' && isMyTurn && !gameState.winner && (
                  <motion.div 
                    initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }}
                    className="pointer-events-auto flex gap-3 p-2 bg-[#1a1a1a] border border-white/10 rounded-2xl shadow-2xl"
                  >
                    {!isGuessingMode ? (
                        <>
                            <button 
                                onClick={() => setIsGuessingMode(true)}
                                className="bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/50 px-5 py-3 rounded-xl font-bold transition-all flex flex-col items-center leading-none gap-1 min-w-[100px]"
                            >
                                <span className="text-[10px] opacity-80 uppercase tracking-wider">Ya lo sé</span>
                                <span>RESOLVER</span>
                            </button>
                            <button 
                                onClick={endTurn}
                                className="bg-white text-[#1a1a1a] px-6 py-3 rounded-xl font-black hover:bg-gray-200 transition-colors shadow-lg flex items-center gap-2"
                            >
                                PASAR TURNO <CheckCircle className="w-4 h-4"/>
                            </button>
                        </>
                    ) : (
                        <div className="flex items-center gap-4 px-4 py-2">
                            <span className="text-red-400 font-bold animate-pulse text-sm">SELECCIONA EL PERSONAJE RIVAL</span>
                            <button 
                                onClick={() => setIsGuessingMode(false)}
                                className="text-xs text-white/50 underline hover:text-white bg-white/5 px-3 py-1 rounded"
                            >
                                Cancelar
                            </button>
                        </div>
                    )}
                  </motion.div>
                )}

                {gameState.status === 'selecting' && mySecret && (
                    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-black/60 backdrop-blur-md text-white px-6 py-3 rounded-full border border-white/10 flex items-center gap-3">
                        <Loader2 className="w-4 h-4 animate-spin text-cyan-400"/> Esperando a que el rival elija...
                    </motion.div>
                )}
                
                {gameState.status === 'playing' && !isMyTurn && !gameState.winner && (
                      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white/5 backdrop-blur-md text-white/50 px-6 py-2 rounded-full border border-white/5 text-sm">
                        Tu rival está pensando...
                      </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* PANTALLA FINAL */}
            <AnimatePresence>
              {gameState.winner && (
                <motion.div 
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4"
                >
                  <motion.div 
                    initial={{ scale: 0.8, y: 50 }} animate={{ scale: 1, y: 0 }}
                    className="bg-[#1a1a1a] border border-white/10 p-8 rounded-[2rem] max-w-md w-full text-center shadow-2xl relative overflow-hidden"
                  >
                    {gameState.winner === myRole ? (
                      <>
                        <Trophy className="w-20 h-20 text-yellow-400 mx-auto mb-4 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]" />
                        <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-yellow-600 mb-2">¡VICTORIA!</h2>
                        <p className="text-white/60 mb-6">Adivinaste correctamente.</p>
                      </>
                    ) : (
                      <>
                        <Skull className="w-20 h-20 text-red-500 mx-auto mb-4" />
                        <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-red-400 to-red-700 mb-2">DERROTA</h2>
                        <p className="text-white/60 mb-6">El rival adivinó tu personaje.</p>
                      </>
                    )}

                    {opponentSecret && (
                        <div className="bg-white/5 rounded-xl p-4 mb-8 border border-white/5">
                            <p className="text-xs text-white/40 uppercase tracking-widest mb-3">El personaje del rival era</p>
                            <div className="flex items-center gap-4 justify-center">
                                <img src={opponentSecret.img} className="w-20 h-20 rounded-lg shadow-lg border-2 border-white/10" />
                                <div className="text-left">
                                    <span className="block font-bold text-xl text-white">{opponentSecret.name}</span>
                                    <span className="text-xs text-white/30">ID: {opponentSecret.id}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    <button onClick={resetGame} className="w-full bg-white text-[#1a1a1a] font-black py-4 rounded-xl hover:bg-gray-200 transition-colors shadow-lg">
                      JUGAR OTRA VEZ
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
}