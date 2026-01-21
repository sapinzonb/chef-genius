import React from 'react';
import { Recipe } from '../types';
import { Clock, ChefHat, Calendar, Tag } from 'lucide-react';

interface RecipeCardProps {
  recipe: Recipe;
  onClick: (recipe: Recipe) => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onClick }) => {
  const imageId = recipe.name.length + 10; 
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { 
        day: '2-digit', 
        month: 'short', 
    });
  };

  return (
    <div 
      className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer border border-slate-100 flex flex-col h-full overflow-hidden transform hover:-translate-y-1"
      onClick={() => onClick(recipe)}
    >
      <div className="relative h-56 w-full overflow-hidden">
        <img 
          src={`https://picsum.photos/600/400?random=${imageId}`} 
          alt={recipe.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60"></div>
        
        <div className="absolute top-3 right-3 bg-white/95 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-orange-600 shadow-lg border border-orange-100">
          {recipe.cookTime}
        </div>

        <div className="absolute top-3 left-3 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg flex items-center gap-1">
          <Tag size={10} />
          {recipe.category || 'General'}
        </div>
      </div>
      
      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-xl font-bold text-slate-800 mb-2 leading-tight group-hover:text-orange-600 transition-colors">
          {recipe.name}
        </h3>
        <p className="text-slate-500 text-sm mb-5 line-clamp-3 leading-relaxed flex-grow">
          {recipe.description}
        </p>
        
        <div className="flex flex-col gap-3 mt-auto">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium pt-4 border-t border-slate-100">
                <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md">
                    <Clock size={14} className="text-orange-400" />
                    <span>Prep: {recipe.prepTime}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md">
                    <ChefHat size={14} className="text-orange-400" />
                    <span>{recipe.ingredients.length} Ingred.</span>
                </div>
            </div>

            {recipe.savedAt && (
                <div className="flex items-center justify-center gap-1.5 text-xs text-orange-700 bg-orange-50 p-2 rounded-xl mt-1 border border-orange-100">
                    <Calendar size={12} />
                    <span className="font-semibold">Guardado: {formatDate(recipe.savedAt)}</span>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};