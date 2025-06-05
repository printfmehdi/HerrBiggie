export default function Card({ className = '', ...props }) {
  return (
    <div className={`bg-surface rounded-lg shadow-neumorphic p-4 ${className}`} {...props} />
  );
}
