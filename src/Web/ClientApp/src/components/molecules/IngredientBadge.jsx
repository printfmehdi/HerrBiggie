export default function IngredientBadge({ name, onRemove }) {
  return (
    <span className="inline-flex items-center bg-muted/20 px-2 py-1 rounded-lg text-xs mr-1 mb-1">
      {name}
      {onRemove && (
        <button onClick={onRemove} className="ml-1 text-muted hover:text-accent">×</button>
      )}
    </span>
  );
}
