import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { searchTasks } from '../api/searchApi';
import { LayoutGrid, LogOut, Moon, Sun, Search } from 'lucide-react';

const STATUS_LABELS = {
  TODO: 'Todo',
  IN_PROGRESS: 'In Progress',
  REVIEW: 'Review',
  DONE: 'Done',
};

function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowResults(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const timeout = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await searchTasks(query.trim());
        setResults(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [query]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleResultClick = (result) => {
    setShowResults(false);
    setQuery('');
    navigate(`/boards/${result.boardId}`);
  };

  const initials = user?.username?.slice(0, 2).toUpperCase() || '?';

  return (
    <nav className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-6 py-3 flex justify-between items-center gap-4">
      <div
        className="flex items-center gap-2 cursor-pointer flex-shrink-0"
        onClick={() => navigate('/dashboard')}
      >
        <div className="bg-indigo-600 p-1.5 rounded-lg">
          <LayoutGrid size={18} className="text-white" />
        </div>
        <span className="text-slate-900 dark:text-white font-bold text-lg tracking-tight hidden sm:block">TaskFlow</span>
      </div>

      <div className="relative flex-1 max-w-sm" ref={searchRef}>
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setShowResults(true)}
          placeholder="Search tasks..."
          className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white text-sm rounded-lg pl-9 pr-3 py-1.5 outline-none focus:ring-2 focus:ring-indigo-500 transition placeholder:text-slate-400"
        />

        {showResults && query.trim() && (
          <div className="absolute top-full mt-1 left-0 right-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl max-h-72 overflow-y-auto z-50">
            {searching ? (
              <div className="p-3 text-sm text-slate-400">Searching...</div>
            ) : results.length === 0 ? (
              <div className="p-3 text-sm text-slate-400">No matching tasks</div>
            ) : (
              results.map((r) => (
                <button
                  key={r.taskId}
                  onClick={() => handleResultClick(r)}
                  className="w-full text-left px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 transition border-b border-slate-100 dark:border-slate-700 last:border-0"
                >
                  <p className="text-sm text-slate-900 dark:text-white font-medium truncate">{r.taskTitle}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {r.boardName} · {r.listName}
                    {r.status && <span> · {STATUS_LABELS[r.status] || r.status}</span>}
                  </p>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 flex-shrink-0">
        <button
          onClick={toggleTheme}
          className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <button
          onClick={() => navigate('/profile')}
          className="flex items-center gap-2"
          title="View profile"
        >
          <div className="bg-indigo-600 text-white text-xs font-semibold w-8 h-8 rounded-full flex items-center justify-center">
            {initials}
          </div>
          <span className="text-slate-700 dark:text-slate-300 text-sm hidden md:block">{user?.username}</span>
        </button>

        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 text-sm transition"
        >
          <LogOut size={16} />
          <span className="hidden sm:block">Log out</span>
        </button>
      </div>
    </nav>
  );
}

export default Navbar;