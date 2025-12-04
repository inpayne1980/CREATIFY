import React, { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';

// Color Palette
// Primary: #40E0D0 (Turquoise)
// Secondary: #FF7F50 (Coral)
// Background: #F8F8F8
// Shadows: Light top-left, Dark bottom-right

export const NeumorphicCard: React.FC<{ children: ReactNode; className?: string }> = ({ children, className = '' }) => {
  return (
    <div className={`bg-[#F8F8F8] rounded-2xl shadow-[8px_8px_16px_#D1D1D1,-8px_-8px_16px_#FFFFFF] p-6 ${className}`}>
      {children}
    </div>
  );
};

export const NeumorphicButton: React.FC<ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'neutral', active?: boolean }> = ({ 
  children, 
  className = '', 
  variant = 'neutral',
  active = false,
  ...props 
}) => {
  const baseStyle = "px-6 py-3 rounded-xl font-bold transition-all duration-200 outline-none flex items-center justify-center gap-2";
  
  let colorStyle = "text-gray-600 hover:text-[#40E0D0]";
  let shadowStyle = active 
    ? "shadow-[inset_4px_4px_8px_#D1D1D1,inset_-4px_-4px_8px_#FFFFFF] bg-[#EAEAEA]" // Pressed/Active state
    : "shadow-[6px_6px_12px_#D1D1D1,-6px_-6px_12px_#FFFFFF] hover:shadow-[8px_8px_16px_#D1D1D1,-8px_-8px_16px_#FFFFFF] bg-[#F8F8F8] active:shadow-[inset_4px_4px_8px_#D1D1D1,inset_-4px_-4px_8px_#FFFFFF]";

  if (variant === 'primary') {
    colorStyle = "text-[#40E0D0]";
  } else if (variant === 'secondary') {
    colorStyle = "text-[#FF7F50]";
  }

  return (
    <button className={`${baseStyle} ${colorStyle} ${shadowStyle} ${className} disabled:opacity-50 disabled:cursor-not-allowed`} {...props}>
      {children}
    </button>
  );
};

export const NeumorphicInput: React.FC<InputHTMLAttributes<HTMLInputElement>> = ({ className = '', ...props }) => {
  return (
    <input 
      className={`w-full bg-[#F8F8F8] rounded-xl px-4 py-3 outline-none text-gray-700 placeholder-gray-400 shadow-[inset_4px_4px_8px_#D1D1D1,inset_-4px_-4px_8px_#FFFFFF] focus:shadow-[inset_6px_6px_12px_#D1D1D1,inset_-6px_-6px_12px_#FFFFFF] transition-all ${className}`}
      {...props}
    />
  );
};

export const NeumorphicTextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ className = '', ...props }) => {
    return (
      <textarea 
        className={`w-full bg-[#F8F8F8] rounded-xl px-4 py-3 outline-none text-gray-700 placeholder-gray-400 shadow-[inset_4px_4px_8px_#D1D1D1,inset_-4px_-4px_8px_#FFFFFF] focus:shadow-[inset_6px_6px_12px_#D1D1D1,inset_-6px_-6px_12px_#FFFFFF] transition-all resize-none ${className}`}
        {...props}
      />
    );
  };

export const NeumorphicSelect: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({ className = '', children, ...props }) => {
  return (
    <div className="relative">
        <select 
        className={`w-full bg-[#F8F8F8] rounded-xl px-4 py-3 outline-none text-gray-700 shadow-[6px_6px_12px_#D1D1D1,-6px_-6px_12px_#FFFFFF] appearance-none cursor-pointer ${className}`}
        {...props}
        >
        {children}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
        </div>
    </div>
  );
};

export const Spinner = () => (
    <div className="flex justify-center items-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#40E0D0]"></div>
    </div>
);
