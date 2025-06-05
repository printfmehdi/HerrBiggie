import React from 'react';
import clsx from 'clsx';

const base = 'px-4 py-2 font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-accent transition-transform';
const variants = {
  primary: 'bg-accent text-white hover:brightness-110',
  secondary: 'bg-surface text-text shadow-neumorphic hover:shadow-lg',
};

export default function Button({ variant = 'primary', className, ...props }) {
  return <button className={clsx(base, variants[variant], className)} {...props} />;
}
