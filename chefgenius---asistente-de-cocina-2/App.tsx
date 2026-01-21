import React, { useState, useEffect } from 'react';
import { generateRecipesFromIngredients } from './services/geminiService';
import { Recipe, TimerState } from './types';
import { RecipeCard } from './components/RecipeCard';
import { RecipeDetail } from './components/RecipeDetail';
import { Timer } from './components/Timer';
import { Utensils, Search, Plus, X, Heart, Loader2, ArrowRight } from 'lucide-react';

export default function App() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [favorites, setFavorites] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<'search' | 'list' | 'detail' | 'favorites'>('search');
  const [servings, setServings] = useState<1 | 2 | 3>(2);
  const [timer, setTimer] = useState<TimerState>({ isActive: false, timeLeft: 0, initialTime: 0, label: '' });

  useEffect(() => {
    const saved = localStorage.getItem('chefgenius_favorites');
    if (saved) {
      try {
        setFavorites(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse favorites", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('chefgenius_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const addIngredient = () => {
    if (currentInput.trim() && !ingredients.includes(currentInput.trim())) {
      setIngredients([...ingredients, currentInput.trim()]);
      setCurrentInput('');
    }
  };

  const removeIngredient = (ing: string) => {
    setIngredients(ingredients.filter(i => i !== ing));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addIngredient();
    }
  };

  const getEffectiveIngredients = () => {
    const trimmedInput = currentInput.trim();
    if (trimmedInput && !ingredients.includes(trimmedInput)) {
      return [...ingredients, trimmedInput];
    }
    return ingredients;
  };

  const effectiveIngredients = getEffectiveIngredients();
  const isSearchDisabled = effectiveIngredients.length < 2 || loading;

  const handleSearch = async () => {
    if (effectiveIngredients.length < 2) return;
    
    if (effectiveIngredients.length > ingredients.length) {
        setIngredients(effectiveIngredients);
        setCurrentInput('');
    }

    setLoading(true);
    setError(null);
    try {
      const generated = await generateRecipesFromIngredients(effectiveIngredients);
      setRecipes(generated);
      setView('list');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (recipe: Recipe) => {
    if (favorites.some(f => f.id === recipe.id)) {
      setFavorites(favorites.filter(f => f.id !== recipe.id));
    } else {
      const newFavorite = { 
        ...recipe, 
        savedAt: new Date().toISOString() 
      };
      setFavorites([...favorites, newFavorite]);
    }
  };

  const closeTimer = () => {
    setTimer({ isActive: false, timeLeft: 0, initialTime: 0, label: '' });
  };

  const goHome = () => {
    closeTimer();
    setIngredients([]); // Limpiar lista de ingredientes
    setCurrentInput(''); // Limpiar input actual
    setView('search');
  };

  const goToFavorites = () => {
    closeTimer();
    setView(view === 'favorites' ? 'search' : 'favorites');
  };

  const handleBackFromDetail = () => {
    closeTimer();
    setView(recipes.length > 0 ? 'list' : 'favorites');
  };

  // --- VIEWS ---

  const renderSearch = () => (
    <div className="relative flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-4 animate-fade-in overflow-hidden">
      
      {/* Background - Warm & Vivid */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1543353071-873f17a7a088?q=80&w=2070&auto=format&fit=crop" 
          alt="Comida Fresca" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/80 via-red-500/70 to-slate-900/80 backdrop-blur-[1px]"></div>
      </div>

      <div className="relative z-10 w-full max-w-2xl flex flex-col items-center">
        <div className="text-center mb-8">
          <div className="bg-white p-5 rounded-3xl shadow-2xl inline-block mb-6 transform hover:rotate-3 transition-transform duration-300">
            <Utensils size={48} className="text-orange-500" />
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-4 tracking-tight drop-shadow-xl">
            ChefGenius
          </h1>
          <p className="text-white/90 text-xl font-medium max-w-lg mx-auto leading-relaxed drop-shadow-md">
            Tu asistente de cocina inteligente.
            <br/> <span className="text-sm opacity-90">Rápido • Económico • Delicioso</span>
          </p>
        </div>

        <div className="w-full max-w-lg bg-white rounded-[2rem] shadow-2xl p-6 md:p-8">
          <label className="block text-slate-700 font-bold mb-3 text-lg">¿Qué tienes en la nevera?</label>
          <div className="relative mb-4">
            <input
              type="text"
              value={currentInput}
              onChange={(e) => setCurrentInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ej: Huevos, Tomate, Pan..."
              className="w-full pl-5 pr-14 py-4 bg-slate-100 border-2 border-transparent focus:bg-white focus:border-orange-400 rounded-2xl focus:outline-none transition-all text-lg placeholder:text-slate-400 font-medium"
            />
            <button 
              onClick={addIngredient}
              className={`absolute right-2 top-1/2 -translate-y-1/2 p-2.5 rounded-xl transition-all ${currentInput.trim() ? 'bg-orange-500 text-white shadow-md' : 'bg-slate-200 text-slate-400'}`}
              disabled={!currentInput.trim()}
            >
              <Plus size={22} />
            </button>
          </div>

          <div className="flex flex-wrap gap-2 mb-6 min-h-[40px]">
            {ingredients.map(ing => (
              <span key={ing} className="bg-orange-50 border border-orange-100 text-orange-700 px-3 py-1.5 rounded-xl flex items-center gap-2 text-sm font-bold animate-scale-in">
                {ing}
                <button onClick={() => removeIngredient(ing)} className="hover:text-red-500 transition-colors">
                  <X size={14} strokeWidth={3} />
                </button>
              </span>
            ))}
            {ingredients.length === 0 && (
              <span className="text-slate-400 text-sm py-1.5 w-full">Ingresa al menos 2 ingredientes...</span>
            )}
          </div>

          {error && (
            <div className="mb-4 text-red-600 bg-red-50 p-3 rounded-xl text-sm font-medium text-center border border-red-100">
              {error}
            </div>
          )}

          <button
            onClick={handleSearch}
            disabled={isSearchDisabled}
            className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-all transform hover:-translate-y-1 active:translate-y-0 ${
              isSearchDisabled
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-xl shadow-orange-500/40 hover:shadow-orange-500/60'
            }`}
          >
            {loading ? (
              <><Loader2 className="animate-spin" /> Cocinando Ideas...</>
            ) : (
              <>Crear Menú <ArrowRight size={22} /></>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  const renderList = (recipeList: Recipe[], title: string, emptyMsg: string) => (
    <div className="container mx-auto px-4 py-8 animate-fade-in max-w-6xl">
      <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 tracking-tight">{title}</h2>
          <p className="text-slate-500 mt-1">
             {view === 'favorites' ? 'Tus platos guardados para después.' : 'Seleccionadas especialmente para ti.'}
          </p>
        </div>
        <div className="flex gap-3">
            <button 
                onClick={goHome} 
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors"
            >
                {view === 'favorites' ? 'Volver' : 'Nueva Búsqueda'}
            </button>
        </div>
      </div>

      {recipeList.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
          <div className="bg-white p-4 rounded-full inline-block mb-4 shadow-sm">
             <Utensils size={32} className="text-slate-300" />
          </div>
          <p className="text-slate-500 font-medium text-lg">{emptyMsg}</p>
          {view === 'favorites' && (
             <button onClick={goHome} className="mt-4 text-orange-600 font-bold hover:underline">¡Busca nuevas recetas!</button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {recipeList.map(recipe => (
            <RecipeCard 
              key={recipe.id} 
              recipe={recipe} 
              onClick={(r) => { setSelectedRecipe(r); setView('detail'); }} 
            />
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-white relative selection:bg-orange-200 selection:text-orange-900 font-sans">
      
      <nav className="bg-white/90 backdrop-blur-md border-b border-slate-100 py-4 px-6 sticky top-0 z-40 flex justify-between items-center shadow-sm">
         <div 
           className="flex items-center gap-2 cursor-pointer group"
           onClick={goHome}
         >
           <div className="bg-orange-500 p-1.5 rounded-lg text-white group-hover:rotate-12 transition-transform">
             <Utensils size={20}/>
           </div>
           <span className="font-bold text-xl text-slate-800 tracking-tight">ChefGenius</span>
         </div>
         <button 
           onClick={goToFavorites}
           className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all border ${
             view === 'favorites' 
             ? 'bg-red-50 border-red-200 text-red-600' 
             : 'bg-slate-50 border-transparent text-slate-600 hover:bg-slate-100'
           }`}
         >
           <Heart size={20} fill={view === 'favorites' || favorites.length > 0 ? "currentColor" : "none"} className={view === 'favorites' || favorites.length > 0 ? "text-red-500" : "text-slate-400"} />
           <span className="font-bold text-sm">{favorites.length}</span>
         </button>
      </nav>

      <main>
        {view === 'search' && renderSearch()}
        {view === 'list' && renderList(recipes, 'Menú Generado', 'No se encontraron recetas.')}
        {view === 'favorites' && renderList(favorites, 'Libro de Recetas', 'Aún no tienes favoritos.')}
        {view === 'detail' && selectedRecipe && (
          <RecipeDetail 
            recipe={selectedRecipe} 
            onBack={handleBackFromDetail} 
            servings={servings}
            setServings={setServings}
            isFavorite={favorites.some(f => f.id === selectedRecipe.id)}
            toggleFavorite={toggleFavorite}
            setTimer={setTimer}
          />
        )}
      </main>

      <Timer timer={timer} setTimer={setTimer} />

    </div>
  );
}