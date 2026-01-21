import React, { useState } from 'react';
import { Recipe, TimerState } from '../types';
import { 
  ArrowLeft, Users, Clock, Flame, Share2, Heart, 
  ChefHat, Coffee, Salad, Timer as TimerIcon, PlayCircle, Home
} from 'lucide-react';

interface RecipeDetailProps {
  recipe: Recipe;
  onBack: () => void;
  servings: 1 | 2 | 3;
  setServings: (n: 1 | 2 | 3) => void;
  isFavorite: boolean;
  toggleFavorite: (r: Recipe) => void;
  setTimer: React.Dispatch<React.SetStateAction<TimerState>>;
}

export const RecipeDetail: React.FC<RecipeDetailProps> = ({ 
  recipe, onBack, servings, setServings, isFavorite, toggleFavorite, setTimer 
}) => {
  const [copyFeedback, setCopyFeedback] = useState(false);

  const handleShare = () => {
    const text = `¡Mira esta receta de ${recipe.name}! 🥘\n\n${recipe.description}`;
    if (navigator.share) {
      navigator.share({
        title: recipe.name,
        text: text,
        url: window.location.href,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(text);
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    }
  };

  const parseDuration = (timeStr: string): number => {
    let totalSeconds = 0;
    const text = timeStr.toLowerCase();
    const hoursMatch = text.match(/(\d+)\s*(?:h|hora)/);
    if (hoursMatch) totalSeconds += parseInt(hoursMatch[1]) * 3600;
    const minsMatch = text.match(/(\d+)\s*(?:m|min)/);
    if (minsMatch) totalSeconds += parseInt(minsMatch[1]) * 60;
    if (totalSeconds === 0) {
        const justNumber = text.match(/(\d+)/);
        if (justNumber) totalSeconds = parseInt(justNumber[1]) * 60;
    }
    return totalSeconds;
  };

  const startCustomTimer = () => {
    const parsedTime = parseDuration(recipe.cookTime);
    const timeToSet = parsedTime > 0 ? parsedTime : 1200; 
    setTimer({
      isActive: true,
      initialTime: timeToSet,
      timeLeft: timeToSet,
      label: `Cocción: ${recipe.name}`
    });
  };

  const imageId = recipe.name.length + 10;

  return (
    <div className="animate-fade-in pb-20 bg-white min-h-screen">
      {/* Hero Section */}
      <div className="relative h-80 w-full">
        <img 
          src={`https://picsum.photos/1200/800?random=${imageId}`} 
          alt={recipe.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-transparent to-transparent" />
        
        {/* Floating Back Button (Top Left) */}
        <button 
          onClick={onBack}
          className="absolute top-4 left-4 bg-white/30 backdrop-blur-md p-3 rounded-full text-white hover:bg-white/50 transition-all active:scale-95 group"
          title="Volver"
        >
          <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
        </button>

        <div className="absolute bottom-0 left-0 w-full p-6 text-white">
          <span className="inline-block px-3 py-1 mb-3 rounded-full bg-orange-500 text-xs font-bold uppercase tracking-wider shadow-lg">
            {recipe.category || 'Receta'}
          </span>
          <h1 className="text-3xl md:text-5xl font-bold mb-2 shadow-sm leading-tight">{recipe.name}</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-5 py-8">
        
        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 bg-slate-50 p-4 rounded-2xl border border-slate-100 shadow-sm">
           
           {/* Navigation & Portions */}
           <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
             <button 
                onClick={onBack}
                className="flex items-center gap-2 px-4 py-2 bg-white text-slate-700 font-bold rounded-xl border border-slate-200 hover:bg-slate-50 hover:text-orange-600 transition-colors shadow-sm"
             >
                <ArrowLeft size={18} />
                <span>Volver</span>
             </button>

             <div className="flex items-center bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <button 
                  onClick={() => setServings(1)} 
                  className={`px-3 sm:px-4 py-2 text-sm font-bold transition-colors ${servings === 1 ? 'bg-orange-500 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                >1</button>
                <div className="w-[1px] bg-slate-200 h-full"></div>
                <button 
                  onClick={() => setServings(2)} 
                  className={`px-3 sm:px-4 py-2 text-sm font-bold transition-colors ${servings === 2 ? 'bg-orange-500 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                >2</button>
                <div className="w-[1px] bg-slate-200 h-full"></div>
                <button 
                  onClick={() => setServings(3)} 
                  className={`px-3 sm:px-4 py-2 text-sm font-bold transition-colors ${servings === 3 ? 'bg-orange-500 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                >3</button>
             </div>
           </div>

           {/* Actions */}
           <div className="flex gap-2 w-full sm:w-auto justify-end">
             <button 
                onClick={() => toggleFavorite(recipe)}
                className={`flex-1 sm:flex-none justify-center flex p-3 rounded-xl transition-all active:scale-95 ${
                  isFavorite 
                    ? 'bg-red-100 text-red-500 shadow-inner' 
                    : 'bg-white text-slate-400 shadow-sm border border-slate-200 hover:border-red-200 hover:text-red-300'
                }`}
              >
                <Heart size={20} fill={isFavorite ? "currentColor" : "none"} />
              </button>
              <button 
                onClick={handleShare}
                className="flex-1 sm:flex-none justify-center flex p-3 rounded-xl bg-white text-slate-500 shadow-sm border border-slate-200 hover:text-blue-500 hover:border-blue-200 transition-all active:scale-95 relative"
              >
                <Share2 size={20} />
                {copyFeedback && (
                  <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-3 rounded shadow-lg whitespace-nowrap">
                    Copiado
                  </span>
                )}
              </button>
           </div>
        </div>

        {/* Description & Time */}
        <p className="text-slate-600 text-lg leading-relaxed mb-8">{recipe.description}</p>

        <div className="grid grid-cols-2 gap-4 mb-10">
           <div className="bg-orange-50 rounded-2xl p-5 border border-orange-100 flex flex-col items-center text-center">
              <div className="text-orange-500 mb-2"><Clock size={24} /></div>
              <span className="text-xs uppercase text-orange-400 font-bold tracking-wider mb-1">Preparación</span>
              <span className="text-xl font-bold text-slate-800">{recipe.prepTime}</span>
           </div>
           <button 
              onClick={startCustomTimer}
              className="bg-green-50 rounded-2xl p-5 border border-green-100 flex flex-col items-center text-center hover:bg-green-100 hover:border-green-200 transition-colors cursor-pointer group"
           >
              <div className="text-green-600 mb-2 group-hover:scale-110 transition-transform"><PlayCircle size={24} /></div>
              <span className="text-xs uppercase text-green-500 font-bold tracking-wider mb-1">Cocción</span>
              <span className="text-xl font-bold text-slate-800 flex items-center gap-2">
                 {recipe.cookTime}
              </span>
           </button>
        </div>

        {/* Ingredients */}
        <div className="mb-10">
           <h3 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-3">
             <div className="bg-orange-100 p-2 rounded-lg text-orange-600"><ChefHat size={24} /></div>
             Ingredientes
           </h3>
           <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
             {recipe.ingredients.map((ing, idx) => (
                <div key={idx} className={`flex items-center justify-between p-4 ${idx !== recipe.ingredients.length - 1 ? 'border-b border-slate-50' : ''} hover:bg-slate-50 transition-colors`}>
                   <span className="text-slate-700 font-medium capitalize">{ing.item}</span>
                   <span className="bg-slate-100 text-slate-800 px-3 py-1 rounded-full text-sm font-bold">
                      {servings === 1 ? ing.qty1 : servings === 2 ? ing.qty2 : ing.qty3}
                   </span>
                </div>
             ))}
           </div>
        </div>

        {/* Steps */}
        <div className="mb-12">
           <h3 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-3">
             <div className="bg-green-100 p-2 rounded-lg text-green-600"><Flame size={24} /></div>
             Instrucciones
           </h3>
           <div className="space-y-6">
              {recipe.steps.map((step, idx) => (
                <div key={idx} className="flex gap-4">
                   <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center font-bold text-sm shadow-md mt-1">
                      {idx + 1}
                   </div>
                   <p className="text-slate-600 text-lg leading-relaxed pt-1">{step}</p>
                </div>
              ))}
           </div>
        </div>

        {/* Extras Grid */}
        <div className="grid md:grid-cols-2 gap-6">
           <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-6 rounded-2xl border border-orange-100">
              <h4 className="font-bold text-orange-800 flex items-center gap-2 mb-3">
                 <Salad size={20} /> Para acompañar
              </h4>
              <p className="text-orange-900/80">{recipe.sides.join(', ')}</p>
           </div>
           
           <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-100">
              <h4 className="font-bold text-blue-800 flex items-center gap-2 mb-3">
                 <Coffee size={20} /> Bebida Ideal
              </h4>
              <p className="text-blue-900/80">{recipe.drinks.join(', ')}</p>
           </div>

           <div className="md:col-span-2 bg-gradient-to-br from-teal-50 to-emerald-50 p-6 rounded-2xl border border-teal-100">
              <h4 className="font-bold text-teal-800 flex items-center gap-2 mb-3">
                 <ChefHat size={20} /> Secretos del Chef
              </h4>
              <p className="text-teal-900/80 italic">"{recipe.tips.join(' ')}"</p>
           </div>
        </div>

      </div>
    </div>
  );
};