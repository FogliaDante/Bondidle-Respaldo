import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  HelpCircle,
  ChevronRight,
  BarChart2,
  Medal,
  Compass,
  BusFront,
  X,
} from 'lucide-react';

const colorMap = {
  'green-600': 'bg-green-600',
  'yellow-600': 'bg-yellow-600',
  'red-600': 'bg-red-600',
  'blue-600': 'bg-blue-600',
  'violet-600': 'bg-violet-600',
};

const Toast = ({ message, onClose }) => (
  <div className="fixed top-6 right-6 bg-blue-700 text-white px-4 py-3 rounded shadow-lg z-50 flex items-center space-x-2">
    <span>{message}</span>
    <button onClick={onClose}>
      <X size={16} />
    </button>
  </div>
);

const Cabecera = () => (
  <div className="w-full bg-gray-800 p-4 flex justify-between items-center border-b border-blue-500">
    <BusFront size={24} className="text-yellow-400" />
    <h1 className="text-2xl font-bold text-yellow-400 text-center">Bondle</h1>
    <span className="text-xs text-gray-400">AR</span>
  </div>
);

const ContadorIntentos = ({ count }) => (
  <div className="flex items-center mt-4 bg-gray-800 px-4 py-2 rounded-lg border border-gray-700 space-x-2">
    <BarChart2 size={20} />
    <span>{count}</span>
  </div>
);

const Formulario = ({ guess, setGuess, onSubmit, disabled, historial }) => {
  const yaIngresado = historial.some((c) => c.linea === guess.trim());

  return (
    <div className="mt-6 relative w-11/12 max-w-lg">
      <input
        type="text"
        value={guess}
        onChange={(e) => setGuess(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && !yaIngresado && onSubmit()}
        placeholder={disabled ? "¡Adivinaste!" : "Escribí el número de línea"}
        className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white pr-10"
        disabled={disabled}
        autoFocus
      />
      <button
        onClick={onSubmit}
        className={`absolute right-2 top-2 rounded-full p-2 disabled:opacity-50 ${
          yaIngresado || disabled
            ? "bg-gray-500 cursor-not-allowed"
            : "bg-blue-500 hover:bg-blue-600"
        }`}
        disabled={disabled || yaIngresado}
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
};

const HistorialHeader = () => (
  <div className="mt-8 grid grid-cols-6 gap-1 text-xs w-11/12 max-w-4xl text-center">
    {['Línea', 'Color', 'Zona', 'Tipo', 'Empresa', 'Año'].map((title, idx) => (
      <div key={idx} className="bg-gray-800 p-2 rounded">
        {title}
      </div>
    ))}
  </div>
);

const HistorialItem = ({ c, comparar }) => (
  <div className="mt-1 grid grid-cols-6 gap-1 text-sm w-11/12 max-w-4xl text-center">
    <div className="bg-gray-700 p-2 rounded font-bold">{c.linea}</div>
    <div className={`${comparar(c.color, 'color')} p-2 rounded`}>{c.color}</div>
    <div className={`${comparar(c.zona, 'zona')} p-2 rounded`}>{c.zona}</div>
    <div className={`${comparar(c.tipo, 'tipo')} p-2 rounded`}>{c.tipo}</div>
    <div className={`${comparar(c.empresa, 'empresa')} p-2 rounded`}>{c.empresa}</div>
    <div className={`${comparar(c.anio, 'anio')} p-2 rounded`}>{c.anio}</div>
  </div>
);

const IndicadoresColores = () => (
  <div className="mt-4 bg-gray-800 p-4 rounded-lg border border-gray-700 w-11/12 max-w-md">
    <h3 className="text-center mb-2 font-semibold">Referencias de colores</h3>
    <div className="grid grid-cols-5 gap-2 text-xs text-center">
      {[
        ['green-600', 'Correcto'],
        ['yellow-600', 'Cercano'],
        ['red-600', 'Incorrecto'],
        ['blue-600', 'Más nuevo'],
        ['violet-600', 'Más viejo'],
      ].map(([color, label], i) => (
        <div key={i} className="flex flex-col items-center">
          <div className={`${colorMap[color]} w-6 h-6 rounded mb-1`} />
          <span>{label}</span>
        </div>
      ))}
    </div>
  </div>
);

const AnimacionVictoria = () => {
  const mates = Array.from({ length: 20 });

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-40">
      {mates.map((_, i) => (
        <span
          key={i}
          className="absolute text-3xl animate-[fly_4s_linear_infinite]"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${3 + Math.random() * 2}s`,
          }}
        >
          🧉
        </span>
      ))}
      <style>
        {`
          @keyframes fly {
            0% { transform: translateY(0) scale(1); opacity: 1; }
            100% { transform: translateY(-300px) scale(1.5); opacity: 0; }
          }
        `}
      </style>
    </div>
  );
};

export default function ColectivoAdivinanza() {
  const [colectivos, setColectivos] = useState([]);
  const [respuestaDelDia, setRespuestaDelDia] = useState(null);
  const [guess, setGuess] = useState('');
  const [historial, setHistorial] = useState([]);
  const [juegoGanado, setJuegoGanado] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [pista, setPista] = useState(''); // NUEVO estado para pista visible

  useEffect(() => {
    axios.get('http://localhost:3001/colectivos')
      .then((res) => {
        if (!res.data.length) return console.warn('No hay colectivos en la base de datos');
        setColectivos(res.data);
        const fechaHoy = new Date().toISOString().slice(0, 10);
        const hash = fechaHoy.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        setRespuestaDelDia(res.data[hash % res.data.length]);
      })
      .catch(console.error);
  }, []);

  const mostrarToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const handleGuessSubmit = () => {
  if (juegoGanado) return;

  const trimmed = guess.trim();
  if (!trimmed) {
    setError('Debés ingresar un número de línea.');
    return;
  }

  if (historial.some((c) => c.linea.toString() === trimmed)) {
    setError('Ya ingresaste esa línea.');
    return;
  }

  const colectivo = colectivos.find((c) => c.linea.toString() === trimmed);

  if (!colectivo) {
    setError('Esa línea no está en la base de datos.');
    return;
  }

  console.log('Agregando colectivo al historial:', colectivo);

  setHistorial((prev) => [colectivo, ...prev]);
  setGuess('');
  setError('');

  if (colectivo.linea.toString() === respuestaDelDia?.linea.toString()) {
    setJuegoGanado(true);
    mostrarToast('¡Correcto! Adivinaste la línea 🎉');
  }
};


  const compararValor = (valor, campo) => {
    if (!respuestaDelDia) return 'bg-gray-600';

    if (campo === 'anio') {
      const valorNum = parseInt(valor);
      const correctoNum = parseInt(respuestaDelDia.anio);
      if (isNaN(valorNum) || isNaN(correctoNum)) return colorMap['red-600'];
      if (valorNum === correctoNum) return colorMap['green-600'];
      const diff = Math.abs(valorNum - correctoNum);
      return diff <= 2
        ? colorMap['yellow-600']
        : valorNum < correctoNum
        ? colorMap['blue-600']
        : colorMap['violet-600'];
    }

    if (campo === 'color') {
      const normalizar = (str) =>
        str.toLowerCase().split(/[\s,/&]+/).filter((s) => s && s !== 'y' && s !== 'and');
      const valorUser = normalizar(valor);
      const valorCorrecto = normalizar(respuestaDelDia.color);
      const iguales =
        valorUser.length === valorCorrecto.length &&
        valorUser.every((c) => valorCorrecto.includes(c));
      if (iguales) return colorMap['green-600'];
      if (valorUser.some((c) => valorCorrecto.includes(c))) return colorMap['yellow-600'];
      return colorMap['red-600'];
    }

    return valor.trim().toLowerCase() === respuestaDelDia[campo]?.trim().toLowerCase()
      ? colorMap['green-600']
      : colorMap['red-600'];
  };

  return (
    <div className="flex flex-col items-center w-full min-h-screen bg-gray-900 text-white">
      {toast && <Toast message={toast} onClose={() => setToast('')} />}
      {juegoGanado && <AnimacionVictoria />}
      <Cabecera />

      <div className="flex flex-col items-center mt-4 space-y-2">
        <div className="flex justify-center space-x-3">
          <button
            className="p-2 bg-gray-700 rounded-full hover:bg-gray-600"
            onClick={() => mostrarToast("Tenés que adivinar qué línea de colectivo es la correcta. Escribí el número y compará las pistas.")}
            title="Ayuda"
          >
            <HelpCircle size={20} />
          </button>
          <button
            className="p-2 bg-gray-700 rounded-full hover:bg-gray-600"
            onClick={() => {
              if (!respuestaDelDia || pista) return;
              const pistas = [
                `La línea es de la zona "${respuestaDelDia.zona}".`,
                `Es un colectivo de tipo "${respuestaDelDia.tipo}".`,
                `La empresa es "${respuestaDelDia.empresa}".`,
                `El año del colectivo es ${respuestaDelDia.anio}.`,
                `Su color principal incluye "${respuestaDelDia.color}".`,
              ];
              const pistaAleatoria = pistas[Math.floor(Math.random() * pistas.length)];
              setPista(pistaAleatoria);
            }}
            title="Pista"
            disabled={juegoGanado}
          >
            <Medal size={20} />
          </button>
          <button
            className="p-2 bg-gray-700 rounded-full hover:bg-gray-600"
            onClick={() => setPista('')}
            title="Borrar pista"
            disabled={!pista}
          >
            <X size={20} />
          </button>
        </div>
        <ContadorIntentos count={historial.length} />
      </div>

      <Formulario
        guess={guess}
        setGuess={setGuess}
        onSubmit={handleGuessSubmit}
        disabled={juegoGanado}
        historial={historial}
      />

      {error && (
        <div className="mt-2 text-red-400 font-semibold text-center">{error}</div>
      )}

      {/* Aquí mostramos la pista visible, si hay */}
      {pista && (
        <div className="mt-4 bg-gray-800 text-blue-100 rounded p-3 max-w-lg w-11/12 text-center font-semibold">
          🔍 {pista}
        </div>
      )}

      <HistorialHeader />
      {historial.length === 0 && (
        <div className="mt-2 text-center text-gray-400 text-sm">
          No ingresaste ninguna línea aún.
        </div>
      )}
      {historial.map((c) => (
        <HistorialItem key={c.linea} c={c} comparar={compararValor} />
      ))}

      <IndicadoresColores />

      <div className="my-8 text-center text-xs text-gray-500">
        &copy; 2025 Lucas Nahuel Raffo
      </div>
    </div>
  );
}
