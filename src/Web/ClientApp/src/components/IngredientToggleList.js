import React, { useMemo } from 'react';
import './IngredientToggleList.css';
import { isSauceName, getIngredientIcon } from '../utlis/ingredients.js';

const IngredientToggleList = ({ ingredients, selectedIngredients, onToggle }) => {
  // ✅ Hooks immer zuerst
  const safeIngredients = ingredients ?? [];

  const { solids, sauces } = useMemo(() => {
    const s = [];
    const z = [];
    for (const ing of safeIngredients) {
      (isSauceName(ing.name) ? s : z).push(ing);
    }
    return { sauces: s, solids: z };
  }, [safeIngredients]);

  // ❗️Erst NACH den Hooks konditional rendern
  if (safeIngredients.length === 0) {
    return <div className="ingredient-list__empty">Keine Zutaten verfügbar</div>;
  }

  const isSelected = (ingredient) => {
    const item = selectedIngredients.find(i => i.ingredientId === ingredient.ingredientId);
    return !!item && item.modificationType !== 'Removed';
  };

  const Section = ({ title, items }) => {
    if (!items || items.length === 0) return null;
    return (
      <section className="ingredient-section" aria-labelledby={`section-${title}`}>
        <h3 id={`section-${title}`} className="ingredient-section__title">{title}</h3>
        <div className="ingredient-list__items" role="group" aria-label={title}>
          {items.map((ingredient) => {
            const icon = getIngredientIcon(ingredient.name);
            return (
              <div key={ingredient.ingredientId} className="ingredient-item">
                <label className="ingredient-toggle">
                  <input
                    type="checkbox"
                    className="ingredient-toggle__input"
                    checked={isSelected(ingredient)}
                    onChange={() => onToggle(ingredient)}
                    aria-label={ingredient.name}
                  />
                  <span className="ingredient-item__row">
                    <span className="ingredient-item__icon" aria-hidden="true">
                      {icon ?? '🧂'}
                    </span>
                    <span className="ingredient-item__name">{ingredient.name}</span>
                    <span className="ingredient-item__spacer" aria-hidden="true" />
                    {ingredient.extraPrice > 0 && (
                      <span className="ingredient-toggle__price">
                        +{ingredient.extraPrice.toFixed(2)} €
                      </span>
                    )}
                    <span className="ingredient-toggle__control" aria-hidden="true"></span>
                  </span>
                </label>
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div className="ingredient-list" role="region" aria-label="Zutaten und Saucen">
      <Section title="Zutaten" items={solids} />
      <Section title="Saucen" items={sauces} />
    </div>
  );
};

export default IngredientToggleList;
