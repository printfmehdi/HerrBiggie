import clsx from 'clsx';

export default function Input({ className, ...props }) {
  return (
    <input
      className={clsx('border border-muted rounded-lg px-3 py-2 bg-surface focus:ring-2 focus:ring-accent', className)}
      {...props}
    />
  );
}
