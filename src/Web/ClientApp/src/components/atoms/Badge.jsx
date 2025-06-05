export default function Badge({ children }) {
  return (
    <span className="bg-accent text-white text-xs px-2 py-1 rounded-lg">
      {children}
    </span>
  );
}
