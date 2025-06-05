import clsx from 'clsx';

export default function IconButton({ className, ...props }) {
  return (
    <button
      className={clsx('p-2 rounded-lg bg-surface shadow-neumorphic hover:shadow-lg', className)}
      {...props}
    />
  );
}
