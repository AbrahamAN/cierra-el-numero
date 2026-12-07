import type { ButtonHTMLAttributes } from 'react';

const VARIANTS = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 disabled:bg-slate-300',
  secondary: 'border border-slate-300 bg-white hover:border-brand-600',
  ghost: 'text-brand-700 hover:bg-brand-50',
};

export function Button({ variant = 'primary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof VARIANTS }) {
  return (
    <button
      type="button"
      className={`rounded-xl px-5 py-3 font-semibold transition disabled:cursor-default ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
