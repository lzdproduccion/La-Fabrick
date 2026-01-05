
import React, { useState } from 'react';
import { generateLegoMetadata } from './services/geminiService';
import { AppStatus, LegoMetadata } from './types';
import { CopyButton } from './components/CopyButton';

const App: React.FC = () => {
  const [setNumber, setSetNumber] = useState('');
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [metadata, setMetadata] = useState<LegoMetadata | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!setNumber.trim()) return;

    setStatus(AppStatus.LOADING);
    setError(null);

    try {
      const result = await generateLegoMetadata(setNumber);
      setMetadata(result);
      setStatus(AppStatus.SUCCESS);
    } catch (err) {
      setError('No se pudo encontrar información exacta para ese set. Verifica el número en lego.com.');
      setStatus(AppStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9] pb-20 font-sans">
      {/* LEGO Style Header */}
      <header className="bg-[#d12d1e] text-white pt-16 pb-32 px-6 shadow-2xl text-center relative overflow-hidden">
        {/* Pattern overlap */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#fff 2px, transparent 2px)', backgroundSize: '30px 30px' }}></div>
        
        <div className="max-w-2xl mx-auto relative z-10">
          <div className="inline-block bg-[#ffcf00] px-10 py-5 rounded-[24px] mb-8 shadow-[0_10px_0_0_#e6bb00] -rotate-1 border-4 border-black ring-4 ring-white/20">
            <h1 className="text-4xl md:text-5xl font-[950] text-black uppercase italic tracking-tighter leading-none">
              LEGO <span className="text-[#d12d1e]">CREATOR</span> PRO
            </h1>
          </div>
          <p className="text-white text-xl font-bold max-w-md mx-auto leading-tight drop-shadow-md">
            Tu asistente inteligente para reviews. Todo lo que necesitas en segundos.
          </p>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 -mt-20 relative z-20">
        {/* Input Card */}
        <section className="bg-white rounded-[32px] shadow-[0_20px_60px_rgba(0,0,0,0.15)] p-10 mb-10 border-b-8 border-gray-200">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div>
              <label htmlFor="setNumber" className="block text-sm font-black text-[#94a3b8] uppercase mb-3 tracking-widest px-1">
                <i className="fas fa-barcode mr-2"></i>Número de Set (Ej: 75192)
              </label>
              <div className="relative">
                <input
                  id="setNumber"
                  type="text"
                  placeholder="Introduce el ID del set..."
                  value={setNumber}
                  onChange={(e) => setSetNumber(e.target.value)}
                  className="w-full px-8 py-6 bg-[#f8fafc] border-4 border-[#e2e8f0] rounded-[24px] focus:bg-white focus:border-[#0055bf] transition-all outline-none text-2xl font-black text-[#1e293b] placeholder-[#cbd5e1] shadow-inner"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={status === AppStatus.LOADING}
              className="w-full py-6 rounded-[24px] font-[900] text-2xl flex items-center justify-center gap-4 transition-all bg-[#0055bf] text-white shadow-[0_12px_0_0_#003d8a] hover:bg-[#004bb1] hover:translate-y-[-2px] active:translate-y-[4px] active:shadow-none disabled:opacity-50"
            >
              {status === AppStatus.LOADING ? (
                <>
                  <i className="fas fa-cog fa-spin"></i>
                  VERIFICANDO PIEZAS...
                </>
              ) : (
                <>
                  <i className="fas fa-bolt"></i>
                  GENERAR INFO
                </>
              )}
            </button>
          </form>
        </section>

        {error && (
          <div className="bg-red-600 text-white p-6 mb-8 font-black rounded-[24px] flex items-center gap-4 shadow-lg animate-bounce">
            <i className="fas fa-exclamation-triangle text-2xl"></i>
            <div>
              <p className="text-lg">¡ERROR EN EL MONTAJE!</p>
              <p className="text-sm opacity-90 font-medium">{error}</p>
            </div>
          </div>
        )}

        {/* Idle State */}
        {status === AppStatus.IDLE && (
          <div className="bg-white/40 border-4 border-dashed border-[#cbd5e1] rounded-[40px] py-20 px-10 text-center flex flex-col items-center">
            <div className="w-24 h-24 bg-[#e2e8f0] rounded-3xl flex items-center justify-center mb-8 rotate-3 shadow-lg">
               <i className="fas fa-cubes text-[#94a3b8] text-4xl"></i>
            </div>
            <h3 className="text-3xl font-[950] text-[#475569] mb-4">¿LISTO PARA CONSTRUIR?</h3>
            <p className="text-[#64748b] text-lg font-bold max-w-sm mx-auto leading-tight">
              Escribe el número de cualquier set de LEGO y obtén toda la información SEO para tu vídeo.
            </p>
          </div>
        )}

        {/* Results Sections */}
        {metadata && status === AppStatus.SUCCESS && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
            
            {/* Quick Set Facts Card */}
            <div className="bg-[#0055bf] rounded-[32px] p-8 shadow-xl text-white relative overflow-hidden border-b-8 border-[#003d8a]">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <i className="fas fa-info-circle text-8xl"></i>
              </div>
              <h3 className="text-sm font-black uppercase tracking-widest mb-6 flex items-center gap-2">
                <i className="fas fa-tag"></i> Ficha Técnica
              </h3>
              <h2 className="text-3xl font-[950] mb-6 leading-none italic">{metadata.setFacts.name}</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm">
                  <p className="text-[10px] uppercase font-black opacity-70">Línea/Tema</p>
                  <p className="font-bold text-lg">{metadata.setFacts.theme}</p>
                </div>
                <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm">
                  <p className="text-[10px] uppercase font-black opacity-70">Año</p>
                  <p className="font-bold text-lg">{metadata.setFacts.year}</p>
                </div>
                <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm">
                  <p className="text-[10px] uppercase font-black opacity-70">Piezas</p>
                  <p className="font-bold text-lg">{metadata.setFacts.pieces}</p>
                </div>
                <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm">
                  <p className="text-[10px] uppercase font-black opacity-70">Precio aprox.</p>
                  <p className="font-bold text-lg">{metadata.setFacts.price}</p>
                </div>
                <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm">
                  <p className="text-[10px] uppercase font-black opacity-70">Precio/Pieza</p>
                  <p className="font-bold text-lg">{metadata.setFacts.pricePerPiece}</p>
                </div>
                <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm">
                  <p className="text-[10px] uppercase font-black opacity-70">Estado</p>
                  <p className="font-bold text-lg">{metadata.setFacts.saleStatus}</p>
                </div>
              </div>
            </div>

            {/* Analysis: Pros & Cons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-green-50 rounded-[28px] p-6 border-b-4 border-green-200">
                <h3 className="text-green-700 font-black text-sm uppercase mb-4 tracking-tighter">
                  <i className="fas fa-thumbs-up mr-2"></i>Lo mejor
                </h3>
                <ul className="space-y-2">
                  {metadata.pros.map((pro, i) => (
                    <li key={i} className="flex gap-3 text-sm text-green-800 font-bold bg-white/50 p-3 rounded-xl border border-green-100">
                      <span className="text-green-500">•</span> {pro}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-red-50 rounded-[28px] p-6 border-b-4 border-red-200">
                <h3 className="text-red-700 font-black text-sm uppercase mb-4 tracking-tighter">
                  <i className="fas fa-thumbs-down mr-2"></i>Lo peor
                </h3>
                <ul className="space-y-2">
                  {metadata.cons.map((con, i) => (
                    <li key={i} className="flex gap-3 text-sm text-red-800 font-bold bg-white/50 p-3 rounded-xl border border-red-100">
                      <span className="text-red-500">•</span> {con}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Title SEO */}
            <div className="bg-white rounded-[28px] p-8 shadow-sm border border-gray-100 group">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-[11px] font-black text-[#94a3b8] uppercase tracking-[0.2em]">Título del Vídeo</h3>
                <CopyButton text={metadata.title} />
              </div>
              <p className="text-2xl font-[900] text-[#1e293b] leading-tight group-hover:text-[#0055bf] transition-colors">{metadata.title}</p>
            </div>

            {/* Full Description */}
            <div className="bg-white rounded-[28px] p-8 shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-[11px] font-black text-[#94a3b8] uppercase tracking-[0.2em]">Descripción de YouTube</h3>
                <CopyButton text={metadata.description} />
              </div>
              <div className="text-sm text-[#475569] whitespace-pre-wrap leading-relaxed max-h-[450px] overflow-y-auto pr-4 bg-slate-50 p-6 rounded-2xl border border-slate-100 custom-scrollbar">
                {metadata.description}
              </div>
            </div>

            {/* Tags */}
            <div className="bg-white rounded-[28px] p-8 shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-[11px] font-black text-[#94a3b8] uppercase tracking-[0.2em]">Tags (Palabras Clave)</h3>
                <CopyButton text={metadata.tags} />
              </div>
              <p className="text-xs font-mono text-[#64748b] bg-slate-50 p-4 rounded-xl border border-slate-100 break-words leading-relaxed">
                {metadata.tags}
              </p>
            </div>

            {/* Sources */}
            {metadata.sources && metadata.sources.length > 0 && (
              <div className="p-6 bg-white/40 rounded-[28px] border-2 border-dashed border-[#e2e8f0]">
                <p className="text-[10px] font-black text-[#94a3b8] uppercase mb-4 text-center tracking-[0.3em]">Fuentes Consultadas</p>
                <div className="flex flex-wrap justify-center gap-3">
                  {metadata.sources.map((s, i) => (
                    <a key={i} href={s.uri} target="_blank" rel="noopener noreferrer" className="text-xs text-[#0055bf] hover:text-white hover:bg-[#0055bf] transition-all font-black bg-white px-4 py-2 rounded-full shadow-sm border border-[#e2e8f0]">
                      <i className="fas fa-external-link-alt mr-2 text-[10px]"></i>
                      {s.title.length > 25 ? s.title.substring(0, 25) + '...' : s.title}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="mt-20 text-center text-[#94a3b8] py-10">
        <div className="flex justify-center gap-6 mb-4">
          <i className="fab fa-youtube text-2xl opacity-30"></i>
          <i className="fas fa-cube text-2xl opacity-30"></i>
          <i className="fas fa-video text-2xl opacity-30"></i>
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.4em] mb-2">LEGO Creator PRO by LaFabrick &copy; {new Date().getFullYear()}</p>
        <p className="text-[9px] font-medium opacity-60">Creado para YouTubers de LEGO</p>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}</style>
    </div>
  );
};

export default App;
