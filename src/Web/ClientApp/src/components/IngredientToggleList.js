import React from 'react';
import './IngredientToggleList.css';

/**
 * IngredientToggleList component for customizing product ingredients
 * 
 * @param {Object} props
 * @param {Array} props.ingredients - List of available ingredients
 * @param {Array} props.selectedIngredients - List of currently selected ingredients
 * @param {Function} props.onToggle - Function to handle toggling ingredients
 */
const IngredientToggleList = ({ ingredients, selectedIngredients, onToggle }) => {
  if (!ingredients || ingredients.length === 0) {
    return (
      <div className="ingredient-list__empty">
        Keine Zutaten verfügbar
      </div>
    );
  }

  const isSelected = (ingredient) => {
    return selectedIngredients.some(item => item.ingredientId === ingredient.ingredientId);
  };

  return (
    <div className="ingredient-list">
      <h4 className="ingredient-list__title">Zutaten anpassen</h4>
      
      <div className="ingredient-list__items">
        {ingredients.map((ingredient) => (
          <div 
            key={ingredient.ingredientId} 
            className="ingredient-item"
          >
            <label className="ingredient-toggle">
              <input
                type="checkbox"
                className="ingredient-toggle__input"
                checked={isSelected(ingredient)}
                onChange={() => onToggle(ingredient)}
              />
              <span className="ingredient-toggle__control"></span>
              <span className="ingredient-toggle__label">
                {ingredient.name}
                {ingredient.extraPrice > 0 && (
                  <span className="ingredient-toggle__price">
                    +{ingredient.extraPrice.toFixed(2)} €
                  </span>
                )}
              </span>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IngredientToggleList;
