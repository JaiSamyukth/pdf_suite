import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Merge, Minimize2, RefreshCw, Lock, Edit3, Eye, FileSearch, Sparkles, Zap, TrendingUp } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const tools = [
  { name: 'Split PDF', description: 'Split PDF into multiple files', path: '/tools/split', icon: FileText, gradient: 'from-blue-500 to-blue-600' },
  { name: 'Merge PDF', description: 'Combine multiple PDFs into one', path: '/tools/merge', icon: Merge, gradient: 'from-green-500 to-green-600' },
  { name: 'Compress PDF', description: 'Reduce PDF file size', path: '/tools/compress', icon: Minimize2, gradient: 'from-purple-500 to-purple-600' },
  { name: 'Convert PDF', description: 'Convert PDF to images or Word', path: '/tools/convert', icon: RefreshCw, gradient: 'from-orange-500 to-orange-600' },
  { name: 'Secure PDF', description: 'Encrypt or decrypt PDFs', path: '/tools/security', icon: Lock, gradient: 'from-red-500 to-red-600' },
  { name: 'Edit PDF', description: 'Rotate, reorder, or watermark', path: '/tools/edit', icon: Edit3, gradient: 'from-indigo-500 to-indigo-600' },
  { name: 'OCR', description: 'Extract text with OCR', path: '/tools/ocr', icon: Eye, gradient: 'from-pink-500 to-pink-600' },
  { name: 'Extract', description: 'Extract text, images, or tables', path: '/tools/extract', icon: FileSearch, gradient: 'from-teal-500 to-teal-600' },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 relative"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-3xl opacity-5"></div>
        <div className="relative p-8 md:p-12">
          <div className="flex items-center gap-3 mb-4">
            <motion.div
              animate={{ rotate: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-lg"
            >
              <Sparkles className="w-8 h-8 text-white" />
            </motion.div>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                Welcome back, {user?.email?.split('@')[0]}!
              </h1>
              <p className="text-gray-600 mt-2 text-lg">Choose a tool to start processing your PDFs</p>
            </div>
          </div>
          
          <div className="flex gap-6 mt-6">
            <div className="flex items-center gap-2 text-sm">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Zap className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Fast Processing</p>
                <p className="text-gray-500">Lightning-fast PDF operations</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="p-2 bg-purple-100 rounded-lg">
                <TrendingUp className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">8 Powerful Tools</p>
                <p className="text-gray-500">Complete PDF solution</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tools Grid */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <motion.div key={tool.path} variants={item}>
              <Link to={tool.path}>
                <motion.div
                  whileHover={{ scale: 1.05, y: -5 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative bg-white rounded-2xl shadow-lg p-6 overflow-hidden group"
                >
                  {/* Background gradient on hover */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${tool.gradient} opacity-0 group-hover:opacity-5 transition-opacity`}></div>
                  
                  {/* Decorative circle */}
                  <div className={`absolute -right-8 -top-8 w-32 h-32 bg-gradient-to-br ${tool.gradient} opacity-10 rounded-full group-hover:scale-150 transition-transform duration-500`}></div>
                  
                  <div className="relative">
                    <motion.div
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.5 }}
                      className={`w-14 h-14 bg-gradient-to-br ${tool.gradient} rounded-xl flex items-center justify-center mb-4 shadow-lg`}
                    >
                      <Icon className="w-7 h-7 text-white" />
                    </motion.div>
                    
                    <h3 className="text-lg font-bold mb-2 text-gray-900">{tool.name}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{tool.description}</p>
                    
                    <motion.div
                      className="mt-4 flex items-center text-sm font-semibold text-transparent bg-gradient-to-r bg-clip-text opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ 
                        backgroundImage: `linear-gradient(to right, var(--tw-gradient-stops))`,
                        WebkitBackgroundClip: 'text'
                      }}
                    >
                      <span className={`bg-gradient-to-r ${tool.gradient} bg-clip-text`}>
                        Get started →
                      </span>
                    </motion.div>
                  </div>
                </motion.div>
              </Link>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-12 p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl border border-gray-200"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Your Plan</p>
            <p className="text-2xl font-bold text-gray-900 capitalize">{user?.tier} Tier</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">Operations Today</p>
            <p className="text-2xl font-bold text-blue-600">10 / 10</p>
          </div>
          <Link to="/settings" className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition shadow-lg shadow-blue-500/30">
            Upgrade Plan
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
