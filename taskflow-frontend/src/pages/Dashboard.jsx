import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyBoards, createBoard, deleteBoard } from '../api/boardApi';
import { getStats } from '../api/statsApi';
import Navbar from '../components/Navbar';
import { Plus, LayoutGrid, X, Trash2, ListTodo, CheckCircle2, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmModal from '../components/ConfirmModal';

const BOARD_COLORS = [
  'bg-indigo-600', 'bg-teal-600', 'bg-rose-600', 'bg-amber-600', 'bg-violet-600', 'bg-emerald-600',
];

function colorForBoard(id) {
  return BOARD_COLORS[id % BOARD_COLORS.length];
}

function Dashboard() {
  const navigate = useNavigate();

  const [boards, setBoards] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  const [newBoardDesc, setNewBoardDesc] = useState('');
  const [creating, setCreating] = useState(false);
  const [confirmDeleteBoardId, setConfirmDeleteBoardId] = useState(null);

  useEffect(() => {
    fetchBoards();
    fetchStats();
  }, []);

  const fetchBoards = async () => {
    setLoading(true);
    try {
      const res = await getMyBoards();
      setBoards(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to load boards.');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await getStats();
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await createBoard({ name: newBoardName, description: newBoardDesc });
      setNewBoardName('');
      setNewBoardDesc('');
      setShowModal(false);
      fetchBoards();
      fetchStats();
      toast.success('Board created!');
    } catch (err) {
      console.error(err);
      setError('Failed to create board.');
      toast.error('Failed to create board.');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteBoard = (e, boardId) => {
    e.stopPropagation(); // don't navigate into the board when clicking delete
    setConfirmDeleteBoardId(boardId);
  };

  const confirmDelete = async () => {
    try {
      await deleteBoard(confirmDeleteBoardId);
      fetchBoards();
      fetchStats();
      toast.success('Board deleted');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete board.');
    } finally {
      setConfirmDeleteBoardId(null);
    }
  };

  const statCards = [
    { label: 'Boards', value: stats?.boards ?? 0, icon: LayoutGrid, color: 'text-indigo-500' },
    { label: 'Lists', value: stats?.lists ?? 0, icon: ListTodo, color: 'text-violet-500' },
    { label: 'Tasks', value: stats?.tasks ?? 0, icon: ListTodo, color: 'text-slate-400' },
    { label: 'Completed', value: stats?.completed ?? 0, icon: CheckCircle2, color: 'text-emerald-500' },
    { label: 'Pending', value: stats?.pending ?? 0, icon: Clock, color: 'text-amber-500' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Navbar />

      <div className="max-w-6xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Your boards</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
              {boards.length} board{boards.length !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            <Plus size={16} />
            New board
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
          {statCards.map((s) => (
            <div key={s.label} className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm">
              <s.icon size={16} className={s.color} />
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">{s.value}</p>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-500 dark:text-red-400 text-sm rounded-lg p-3 mb-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white dark:bg-slate-800 rounded-xl h-32 animate-pulse" />
            ))}
          </div>
        ) : boards.length === 0 ? (
          <div className="text-center py-20">
            <div className="bg-white dark:bg-slate-800 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <LayoutGrid size={28} className="text-slate-400 dark:text-slate-500" />
            </div>
            <p className="text-slate-700 dark:text-slate-300 font-medium">No boards yet</p>
            <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">Create your first board to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {boards.map((board) => (
              <div
                key={board.id}
                onClick={() => navigate(`/boards/${board.id}`)}
                className="bg-white dark:bg-slate-800 hover:-translate-y-0.5 cursor-pointer rounded-xl overflow-hidden transition-all shadow-lg group"
              >
                <div className={`h-2 ${colorForBoard(board.id)}`} />
                <div className="p-5 relative">
                  <button
                    onClick={(e) => handleDeleteBoard(e, board.id)}
                    className="absolute top-4 right-4 text-slate-400 dark:text-slate-500 hover:text-red-500 transition"
                    title="Delete Board"
                  >
                    <Trash2 size={18} />
                  </button>

                  <h3 className="text-slate-900 dark:text-white font-semibold group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition">
                    {board.name}
                  </h3>

                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 line-clamp-2">
                    {board.description || 'No description'}
                  </p>

                  <p className="text-slate-400 dark:text-slate-500 text-xs mt-4">
                    Owner: {board.ownerUsername}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center px-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 w-full max-w-sm shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Create a new board</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-900 dark:hover:text-white">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateBoard} className="space-y-4">
              <div>
                <label className="block text-sm text-slate-600 dark:text-slate-300 mb-1">Board name</label>
                <input
                  type="text"
                  value={newBoardName}
                  onChange={(e) => setNewBoardName(e.target.value)}
                  required
                  autoFocus
                  className="w-full bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 transition"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 dark:text-slate-300 mb-1">Description</label>
                <textarea
                  value={newBoardDesc}
                  onChange={(e) => setNewBoardDesc(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 transition"
                />
              </div>
              <div className="flex gap-2 justify-end pt-1">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
                >
                  {creating ? 'Creating...' : 'Create board'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmModal
        isOpen={confirmDeleteBoardId !== null}
        title="Delete this board?"
        message="This will permanently delete the board and everything inside it — all lists and tasks."
        onConfirm={confirmDelete}
        onCancel={() => setConfirmDeleteBoardId(null)}
      />
    </div>
  );
}

export default Dashboard;