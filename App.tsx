
import React, { useState } from 'react';
import { generateLegoMetadata } from './services/geminiService';
import { AppStatus, LegoMetadata } from './types';
import { ResultCard } from './components/ResultCard';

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
      console.error(err);
      setError('Hubo un error al obtener la información. Por favor, verifica el número de set e inténtalo de nuevo.');
      setStatus(AppStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 pb-20">
      {/* Navbar / Header */}
      <header className="lego-red text-white py-8 px-4 shadow-lg mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-20 text-8xl">
            <i className="fas fa-cubes"></i>
        </div>
        <div className="max-w-4xl mx-auto flex flex-col items-center relative z-10">
          <div className="bg-yellow-400 p-3 rounded-xl mb-4 shadow-md rotate-2">
            <h1 className="text-3xl font-extrabold text-black uppercase tracking-tighter italic">
              LEGO <span className="text-red-600">YouTuber</span> Tool
            </h1>
          </div>
          <p className="text-white/90 font-medium text-center max-w-lg">
            Genera metadatos perfectos para tus reviews y montajes de LEGO con un solo click.
          </p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4">
        {/* Input Section */}
        <section className="bg-white rounded-2xl shadow-xl p-8 mb-8 -mt-12 relative z-20 border-t-4 border-yellow-400">
          <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <label htmlFor="setNumber" className="block text-xs font-bold text-gray-500 uppercase mb-1 ml-1">
                Número de Set LEGO
              </label>
              <div className="relative">
                <input
                  id="setNumber"
                  type="text"
                  placeholder="Ej: 40499, 75192, 10316..."
                  value={setNumber}
                  onChange={(e) => setSetNumber(e.target.value)}
                  className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-yellow-400/20 focus:border-yellow-400 transition-all outline-none text-xl font-bold text-gray-800"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                  <i className="fas fa-hashtag text-xl"></i>
                </div>
              </div>
            </div>
            <button
              type="submit"
              disabled={status === AppStatus.LOADING || !setNumber.trim()}
              className={`md:self-end h-[60px] px-8 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all lego-blue text-white shadow-lg hover:bg-blue-700 hover:shadow-blue-200 active:scale-95 ${
                status === AppStatus.LOADING ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {status === AppStatus.LOADING ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  Buscando...
                </>
              ) : (
                <>
                  <i className="fas fa-magic"></i>
                  Generar Info
                </>
              )}
            </button>
          </form>
        </section>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-8 rounded-r-lg flex items-start gap-3">
            <i className="fas fa-exclamation-triangle text-red-500 mt-1"></i>
            <p className="text-red-700 font-medium">{error}</p>
          </div>
        )}

        {/* Results Sections */}
        {metadata && status !== AppStatus.LOADING && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <ResultCard 
              label="Título de Vídeo (SEO)" 
              content={metadata.title} 
              icon="fa-heading" 
            />
            <ResultCard 
              label="Descripción" 
              content={metadata.description} 
              icon="fa-align-left" 
            />
            <ResultCard 
              label="Etiquetas (Keywords)" 
              content={metadata.tags} 
              icon="fa-tags" 
            />
            
            {/* Sources section for Grounding requirements */}
            {metadata.sources && metadata.sources.length > 0 && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-xs font-bold text-gray-400 uppercase mb-2">Fuentes verificadas:</p>
                <div className="flex flex-wrap gap-4">
                  {metadata.sources.map((source, i) => (
                    <a key={i} href={source.uri} target="_blank" rel="noopener noreferrer" className="text-blue-600 text-xs hover:underline flex items-center gap-1">
                      <i className="fas fa-external-link-alt"></i> {source.title}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {status === AppStatus.IDLE && !metadata && (
          <div className="text-center py-12 px-6 bg-white/50 rounded-3xl border-2 border-dashed border-gray-200">
            <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400 text-3xl">
              <i className="fas fa-box-open"></i>
            </div>
            <h3 className="text-xl font-bold text-gray-600">¿Listo para publicar?</h3>
            <p className="text-gray-500 max-w-xs mx-auto mt-2">
              Introduce un número de set LEGO arriba para generar automáticamente los metadatos de tu vídeo.
            </p>
          </div>
        )}
      </main>

      {/* Footer Info */}
      <footer className="mt-12 text-center text-gray-400 text-sm">
        <p>Potenciado por Gemini AI con Búsqueda en Google • Creado para la comunidad LEGO</p>
      </footer>
    </div>
  );
};

export default App;
