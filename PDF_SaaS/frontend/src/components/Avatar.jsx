import { User } from 'lucide-react';

export default function Avatar({ email, size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-16 h-16 text-2xl'
  };

  const getInitials = (email) => {
    if (!email) return '?';
    const name = email.split('@')[0];
    return name.charAt(0).toUpperCase();
  };

  const getColor = (email) => {
    if (!email) return 'bg-gray-500';
    const colors = [
      'bg-blue-500',
      'bg-green-500',
      'bg-purple-500',
      'bg-pink-500',
      'bg-yellow-500',
      'bg-indigo-500',
      'bg-red-500',
      'bg-teal-500'
    ];
    const index = email.charCodeAt(0) % colors.length;
    return colors[index];
  };

  return (
    <div
      className={`
        ${sizes[size]}
        ${getColor(email)}
        rounded-full
        flex items-center justify-center
        text-white font-bold
        ${className}
      `}
    >
      {getInitials(email)}
    </div>
  );
}
