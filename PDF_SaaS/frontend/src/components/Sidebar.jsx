import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Merge, Minimize2, RefreshCw, Lock, Edit3, Eye, FileSearch, Settings, History, LogOut, Moon, Sun, Sparkles } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import Avatar from './Avatar';
import Badge from './Badge';

const tools = [
  { name: 'Split', path: '/tools/split', icon: FileText, color: 'from-blue-500 to-blue-600' },
  { name: 'Merge', path: '/tools/merge', icon: Merge, color: 'from-green-500 to-green-600' },
  { name: 'Compress', path: '/tools/compress', icon: Minimize2, color: 'from-purple-500 to-purple-600' },
  { name: 'Convert', path: '/tools/convert', icon: RefreshCw, color: 'from-orange-500 to-orange-600' },
  { name: 'Security', path: '/tools/security', icon: Lock, color: 'from-red-500 to-red-600' },
  { name: 'Edit', path: '/tools/edit', icon: Edit3, color: 'from-indigo-500 to-indigo-600' },
  { name: 'OCR', path: '/tools/ocr', icon: Eye, color: 'from-pink-500 to-pink-600' },
  { name: 'Extract', path: '/tools/extract', icon: FileSearch, color: 'from-teal-500 to-teal-600' },
];

export default function Sidebar() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="w-64 bg-gradient-to-b from-gray-900 via-gray-900 to-gray-800 text-white h-screen fixed left-0 top-0 flex flex-col shadow-2xl">
      {/* Header */}
      <div className="p-6 border-b border-gray-700/50">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              PDF Toolkit
            </h1>
            <p className="text-xs text-gray-400">Pro Suite</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-xl">
          <Avatar email={user?.email} size="md" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.email?.split('@')[0]}</p>
            <Badge variant="gradient" size="sm">{user?.tier}</Badge>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700">
        <div className="mb-6">
          <p className="text-xs text-gray-500 uppercase font-semibold mb-3 px-3 flex items-center gap-2">
            <Sparkles className="w-3 h-3" />
            Tools
          </p>
          <div className="space-y-1">
            {tools.map((tool) => {
              const Icon = tool.icon;
              const isActive = location.pathname === tool.path;
              return (
                <Link key={tool.path} to={tool.path}>
                  <motion.div
                    whileHover={{ scale: 1.02, x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    className={`
                      flex items-center px-3 py-2.5 rounded-xl transition-all relative overflow-hidden
                      ${isActive 
                        ? 'bg-gradient-to-r ' + tool.color + ' text-white shadow-lg' 
                        : 'text-gray-300 hover:bg-gray-800/50'
                      }
                    `}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute inset-0 bg-gradient-to-r"
                        style={{ background: `linear-gradient(to right, var(--tw-gradient-stops))` }}
                      />
                    )}
                    <Icon className={`w-5 h-5 mr-3 relative z-10 ${isActive ? 'drop-shadow-lg' : ''}`} />
                    <span className="relative z-10 font-medium">{tool.name}</span>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-xs text-gray-500 uppercase font-semibold mb-3 px-3">Account</p>
          <div className="space-y-1">
            <Link to="/history">
              <motion.div
                whileHover={{ scale: 1.02, x: 4 }}
                className={`flex items-center px-3 py-2.5 rounded-xl transition ${
                  location.pathname === '/history'
                    ? 'bg-gray-800 text-white'
                    : 'text-gray-300 hover:bg-gray-800/50'
                }`}
              >
                <History className="w-5 h-5 mr-3" />
                <span className="font-medium">History</span>
              </motion.div>
            </Link>
            <Link to="/settings">
              <motion.div
                whileHover={{ scale: 1.02, x: 4 }}
                className={`flex items-center px-3 py-2.5 rounded-xl transition ${
                  location.pathname === '/settings'
                    ? 'bg-gray-800 text-white'
                    : 'text-gray-300 hover:bg-gray-800/50'
                }`}
              >
                <Settings className="w-5 h-5 mr-3" />
                <span className="font-medium">Settings</span>
              </motion.div>
            </Link>
          </div>
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700/50 space-y-2">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={toggleTheme}
          className="flex items-center w-full px-3 py-2.5 text-gray-300 hover:bg-gray-800/50 rounded-xl transition"
        >
          {theme === 'light' ? <Moon className="w-5 h-5 mr-3" /> : <Sun className="w-5 h-5 mr-3" />}
          <span className="font-medium">{theme === 'light' ? 'Dark' : 'Light'} Mode</span>
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={logout}
          className="flex items-center w-full px-3 py-2.5 text-red-400 hover:bg-red-500/10 rounded-xl transition"
        >
          <LogOut className="w-5 h-5 mr-3" />
          <span className="font-medium">Logout</span>
        </motion.button>
      </div>
    </div>
  );
}
