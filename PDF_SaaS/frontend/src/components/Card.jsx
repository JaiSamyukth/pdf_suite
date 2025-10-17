import { motion } from 'framer-motion';

export default function Card({ children, className = '', hover = true, gradient = false }) {
  const baseClasses = "bg-white rounded-xl shadow-lg overflow-hidden";
  const hoverClasses = hover ? "hover:shadow-2xl transition-all duration-300" : "";
  const gradientClasses = gradient ? "bg-gradient-to-br from-white to-gray-50" : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`${baseClasses} ${hoverClasses} ${gradientClasses} ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function CardHeader({ children, className = '' }) {
  return (
    <div className={`p-6 border-b border-gray-100 ${className}`}>
      {children}
    </div>
  );
}

export function CardBody({ children, className = '' }) {
  return (
    <div className={`p-6 ${className}`}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '' }) {
  return (
    <div className={`p-6 border-t border-gray-100 bg-gray-50 ${className}`}>
      {children}
    </div>
  );
}
