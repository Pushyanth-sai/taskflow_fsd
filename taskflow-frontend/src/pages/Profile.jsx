import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyProfile } from '../api/userApi';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { ArrowLeft, Mail, LayoutGrid, ListChecks, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';

function Profile() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await getMyProfile();
      setProfile(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = profile?.username?.slice(0, 2).toUpperCase() || '?';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Navbar />
      <div className="max-w-xl mx-auto p-6">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white text-sm mb-4 transition"
        >
          <ArrowLeft size={14} />
          Back to dashboard
        </button>

        {loading ? (
          <div className="bg-white dark:bg-slate-800 rounded-xl h-64 animate-pulse" />
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-indigo-600 text-white text-xl font-semibold w-16 h-16 rounded-full flex items-center justify-center">
                {initials}
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">{profile?.username}</h1>
                <p className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-sm mt-1">
                  <Mail size={14} />
                  {profile?.email}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-slate-100 dark:bg-slate-700/50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-indigo-500 mb-1">
                  <LayoutGrid size={16} />
                  <span className="text-2xl font-bold text-slate-900 dark:text-white">{profile?.boardsCount ?? 0}</span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Boards</p>
              </div>
              <div className="bg-slate-100 dark:bg-slate-700/50 rounded-xl p-4">
                <div className="flex items-center gap-2 text-emerald-500 mb-1">
                  <ListChecks size={16} />
                  <span className="text-2xl font-bold text-slate-900 dark:text-white">{profile?.tasksCreatedCount ?? 0}</span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Tasks created</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 bg-red-600/10 hover:bg-red-600/20 text-red-500 dark:text-red-400 font-medium rounded-lg py-2.5 transition"
            >
              <LogOut size={16} />
              Log out
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;