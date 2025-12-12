import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  onClick?: () => void;
}

const Card: React.FC<CardProps> = ({ children, className = '', title, subtitle, icon, onClick }) => {
  return (
    <div 
      className={`bg-white dark:bg-pathfinder-darksurface dark:border-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 transition-colors duration-300 ${className} ${onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}`}
      onClick={onClick}
    >
      {(title || icon) && (
        <div className="flex items-start justify-between mb-4">
          <div>
            {title && <h3 className="font-serif text-xl font-semibold text-pathfinder-charcoal dark:text-gray-100">{title}</h3>}
            {subtitle && <p className="text-sm text-pathfinder-subtle dark:text-gray-400 mt-1">{subtitle}</p>}
          </div>
          {icon && <div className="text-pathfinder-teal">{icon}</div>}
        </div>
      )}
      <div className="text-pathfinder-charcoal dark:text-gray-300">
        {children}
      </div>
    </div>
  );
};

export default Card;