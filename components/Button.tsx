import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  fullWidth?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '', 
  ...props 
}) => {
  const baseStyles = "px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-pathfinder-teal text-white hover:bg-opacity-90 shadow-lg shadow-pathfinder-teal/20",
    secondary: "bg-pathfinder-gold text-white hover:bg-opacity-90 shadow-lg shadow-pathfinder-gold/20",
    outline: "border-2 border-pathfinder-teal text-pathfinder-teal hover:bg-pathfinder-teal/5",
    ghost: "text-pathfinder-charcoal hover:bg-black/5"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;