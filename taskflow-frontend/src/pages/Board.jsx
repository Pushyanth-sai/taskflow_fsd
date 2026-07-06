import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import toast from 'react-hot-toast';
import { getBoardById, updateBoard } from '../api/boardApi';
import { getLists, createList, updateList, deleteList } from '../api/listApi';
import { createTask, updateTask, deleteTask } from '../api/taskApi';
import Navbar from '../components/Navbar';
import ConfirmModal from '../components/ConfirmModal';
import { ArrowLeft, Plus, X, Pencil } from 'lucide-react';

const PRIORITY_COLORS = {
  LOW: 'bg-green-500/20 text-green-400',
  MEDIUM: 'bg-yellow-500/20 text-yellow-400',
  HIGH: 'bg-red-500/20 text-red-400',
};

const STATUS_META = {
  TODO: { label: 'Todo', dot: 'bg-slate-400', text: 'text-slate-700 dark:text-slate-300', bg: 'bg-slate-200 dark:bg-slate-700' },
  IN_PROGRESS: { label: 'In Progress', dot: 'bg-blue-400', text: 'text-blue-700 dark:text-blue-300', bg: 'bg-blue-500/10' },
  REVIEW: { label: 'Review', dot: 'bg-purple-400', text: 'text-purple-700 dark:text-purple-300', bg: 'bg-purple-500/10' },
  DONE: { label: 'Done', dot: 'bg-green-400', text: 'text-green-700 dark:text-green-300', bg: 'bg-green-500/10' },
};
const STATUS_ORDER = ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'];

const LABEL_META = {
  BUG: { emoji: '🐞', label: 'Bug' },
  FEATURE: { emoji: '✨', label: 'Feature' },
  UI: { emoji: '🎨', label: 'UI' },
  BACKEND: { emoji: '⚙', label: 'Backend' },
  DOCUMENTATION: { emoji: '📚', label: 'Documentation' },
};

function getDueMeta(dueDate) {
  if (!dueDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate + 'T00:00:00');
  const diffDays = Math.round((due - today) / 86400000);

  if (diffDays < 0) {
    const daysAgo = Math.abs(diffDays);
    return {
      emoji: '🔴',
      text: daysAgo === 1 ? 'Due Yesterday' : `Overdue ${daysAgo}d`,
      color: 'text-red-400',
    };
  }
  if (diffDays === 0) {
    return { emoji: '🟡', text: 'Due Today', color: 'text-yellow-400' };
  }
  return {
    emoji: '🟢',
    text: diffDays === 1 ? 'Due Tomorrow' : `Due in ${diffDays}d`,
    color: 'text-green-400',
  };
}

function Board() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [board, setBoard] = useState(null);
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showListModal, setShowListModal] = useState(false);
  const [newListName, setNewListName] = useState('');

  const [showEditListModal, setShowEditListModal] = useState(false);
  const [editListId, setEditListId] = useState(null);
  const [editListName, setEditListName] = useState('');

  const [showEditBoardModal, setShowEditBoardModal] = useState(false);
  const [editBoardName, setEditBoardName] = useState('');
  const [editBoardDesc, setEditBoardDesc] = useState('');

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [activeListId, setActiveListId] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');
  const [taskStatus, setTaskStatus] = useState('TODO');
  const [taskLabel, setTaskLabel] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');

  const [confirmDeleteListId, setConfirmDeleteListId] = useState(null);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [boardRes, listsRes] = await Promise.all([
        getBoardById(id),
        getLists(id),
      ]);
      setBoard(boardRes.data);
      setLists(listsRes.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load board.');
    } finally {
      setLoading(false);
    }
  };

  // ---- Edit board ----
  const openEditBoardModal = () => {
    setEditBoardName(board?.name || '');
    setEditBoardDesc(board?.description || '');
    setShowEditBoardModal(true);
  };

  const handleSaveBoard = async (e) => {
    e.preventDefault();
    try {
      const res = await updateBoard(id, { name: editBoardName, description: editBoardDesc });
      setBoard(res.data);
      setShowEditBoardModal(false);
      toast.success('Board updated!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to update board.');
    }
  };

  // ---- Lists ----
  const handleCreateList = async (e) => {
    e.preventDefault();
    try {
      await createList(id, { name: newListName, position: lists.length + 1 });
      setNewListName('');
      setShowListModal(false);
      fetchData();
      toast.success('List added!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to add list.');
    }
  };

  const openEditListModal = (list) => {
    setEditListId(list.id);
    setEditListName(list.name);
    setShowEditListModal(true);
  };

  const handleSaveList = async (e) => {
    e.preventDefault();
    try {
      const list = lists.find((l) => l.id === editListId);
      await updateList(id, editListId, { name: editListName, position: list?.position ?? 1 });
      setShowEditListModal(false);
      fetchData();
      toast.success('List renamed!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to rename list.');
    }
  };

  const handleDeleteList = (listId) => {
    setConfirmDeleteListId(listId);
  };

  const confirmDeleteList = async () => {
    try {
      await deleteList(id, confirmDeleteListId);
      fetchData();
      toast.success('List deleted');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete list.');
    } finally {
      setConfirmDeleteListId(null);
    }
  };

  // ---- Tasks ----
  const openCreateTaskModal = (listId) => {
    setActiveListId(listId);
    setEditingTaskId(null);
    setTaskTitle('');
    setTaskDesc('');
    setTaskPriority('MEDIUM');
    setTaskStatus('TODO');
    setTaskLabel('');
    setTaskDueDate('');
    setShowTaskModal(true);
  };

  const openEditTaskModal = (listId, task) => {
    setActiveListId(listId);
    setEditingTaskId(task.id);
    setTaskTitle(task.title);
    setTaskDesc(task.description || '');
    setTaskPriority(task.priority || 'MEDIUM');
    setTaskStatus(task.status || 'TODO');
    setTaskLabel(task.label || '');
    setTaskDueDate(task.dueDate || '');
    setShowTaskModal(true);
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    try {
      const list = lists.find((l) => l.id === activeListId);

      if (editingTaskId) {
        await updateTask(activeListId, editingTaskId, {
          title: taskTitle,
          description: taskDesc,
          priority: taskPriority,
          status: taskStatus,
          label: taskLabel || null,
          dueDate: taskDueDate || null,
          position: list.tasks.find((t) => t.id === editingTaskId)?.position || 1,
        });
        toast.success('Task updated!');
      } else {
        await createTask(activeListId, {
          title: taskTitle,
          description: taskDesc,
          priority: taskPriority,
          status: taskStatus,
          label: taskLabel || null,
          dueDate: taskDueDate || null,
          position: (list?.tasks?.length || 0) + 1,
        });
        toast.success('Task added!');
      }

      setShowTaskModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to save task.');
    }
  };

  const handleDeleteTask = async (e, listId, taskId) => {
    e.stopPropagation();
    try {
      await deleteTask(listId, taskId);
      fetchData();
      toast.success('Task deleted');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete task.');
    }
  };

  const handleQuickStatusChange = async (e, listId, task, newStatus) => {
    e.stopPropagation();
    if (newStatus === task.status) return;
    try {
      await updateTask(listId, task.id, {
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: newStatus,
        label: task.label || null,
        dueDate: task.dueDate || null,
        position: task.position,
      });
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to update status.');
    }
  };

  const handleDragEnd = async (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const sourceList = lists.find((l) => l.id.toString() === source.droppableId);
    const task = sourceList.tasks.find((t) => t.id.toString() === draggableId);

    const newLists = lists.map((l) => ({ ...l, tasks: [...l.tasks] }));
    const srcList = newLists.find((l) => l.id.toString() === source.droppableId);
    const destList = newLists.find((l) => l.id.toString() === destination.droppableId);

    srcList.tasks.splice(source.index, 1);
    destList.tasks.splice(destination.index, 0, task);
    setLists(newLists);

    try {
      await updateTask(destination.droppableId, task.id, {
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
        label: task.label || null,
        dueDate: task.dueDate || null,
        position: destination.index + 1,
      });
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to move task.');
      fetchData();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
        <Navbar />
        <div className="p-6 text-slate-500 dark:text-slate-400">Loading board...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Navbar />
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white text-sm mb-2 transition"
            >
              <ArrowLeft size={14} />
              Back to dashboard
            </button>
            <div className="flex items-center gap-2 group">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">{board?.name}</h1>
              <button
                onClick={openEditBoardModal}
                className="text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white opacity-0 group-hover:opacity-100 transition"
                title="Edit board"
              >
                <Pencil size={14} />
              </button>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm">{board?.description}</p>
          </div>
          <button
            onClick={() => setShowListModal(true)}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            <Plus size={16} />
            Add list
          </button>
        </div>

        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {lists.map((list) => (
              <Droppable droppableId={list.id.toString()} key={list.id}>
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="bg-white dark:bg-slate-800 rounded-xl p-3 w-72 flex-shrink-0"
                  >
                    <div className="flex justify-between items-center mb-3 px-1 group">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-semibold text-slate-700 dark:text-slate-200 text-sm">{list.name}</h3>
                        <button
                          onClick={() => openEditListModal(list)}
                          className="text-slate-400 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white opacity-0 group-hover:opacity-100 transition"
                          title="Rename list"
                        >
                          <Pencil size={12} />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 dark:text-slate-400 bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded">
                          {list.tasks?.length || 0}
                        </span>
                        <button
                          onClick={() => handleDeleteList(list.id)}
                          className="text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition"
                          title="Delete list"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2 min-h-[20px]">
                      {list.tasks?.map((task, index) => {
                        const dueMeta = getDueMeta(task.dueDate);
                        const labelMeta = task.label ? LABEL_META[task.label] : null;
                        const statusMeta = STATUS_META[task.status] || STATUS_META.TODO;

                        return (
                          <Draggable key={task.id} draggableId={task.id.toString()} index={index}>
                            {(provided) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                onClick={() => openEditTaskModal(list.id, task)}
                                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-650 cursor-pointer rounded-lg p-3 shadow group relative transition"
                              >
                                <div className="flex justify-between items-start gap-2">
                                  <p className="text-sm font-medium text-slate-900 dark:text-white">{task.title}</p>
                                  <button
                                    onClick={(e) => handleDeleteTask(e, list.id, task.id)}
                                    className="text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition flex-shrink-0"
                                  >
                                    <X size={13} />
                                  </button>
                                </div>
                                {task.description && (
                                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{task.description}</p>
                                )}

                                <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                                  {task.priority && (
                                    <span className={`text-xs px-2 py-0.5 rounded font-medium ${PRIORITY_COLORS[task.priority]}`}>
                                      {task.priority}
                                    </span>
                                  )}
                                  {labelMeta && (
                                    <span className="text-xs px-2 py-0.5 rounded font-medium bg-slate-200 dark:bg-slate-600/50 text-slate-700 dark:text-slate-200">
                                      {labelMeta.emoji} {labelMeta.label}
                                    </span>
                                  )}
                                  {dueMeta && (
                                    <span className={`text-xs font-medium ${dueMeta.color}`}>
                                      {dueMeta.emoji} {dueMeta.text}
                                    </span>
                                  )}
                                </div>

                                <div
                                  className="mt-2"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <select
                                    value={task.status || 'TODO'}
                                    onClick={(e) => e.stopPropagation()}
                                    onChange={(e) => handleQuickStatusChange(e, list.id, task, e.target.value)}
                                    className={`text-xs rounded px-2 py-1 font-medium border-none outline-none cursor-pointer ${statusMeta.bg} ${statusMeta.text}`}
                                  >
                                    {STATUS_ORDER.map((s) => (
                                      <option key={s} value={s} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                                        ● {STATUS_META[s].label}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        );
                      })}
                      {provided.placeholder}
                    </div>

                    <button
                      onClick={() => openCreateTaskModal(list.id)}
                      className="flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 text-sm mt-3 w-full text-left px-2 py-1.5 rounded-lg transition"
                    >
                      <Plus size={14} />
                      Add task
                    </button>
                  </div>
                )}
              </Droppable>
            ))}

            {lists.length === 0 && (
              <div className="text-slate-400 dark:text-slate-500 text-sm py-8">
                No lists yet — click "Add list" to create your first column.
              </div>
            )}
          </div>
        </DragDropContext>
      </div>

      {/* Add list modal */}
      {showListModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center px-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 w-full max-w-sm shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Add a new list</h3>
              <button onClick={() => setShowListModal(false)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateList} className="space-y-4">
              <input
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="e.g. To Do"
                required
                autoFocus
                className="w-full bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowListModal(false)}
                  className="px-4 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                  Add list
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit list modal */}
      {showEditListModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center px-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 w-full max-w-sm shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Rename list</h3>
              <button onClick={() => setShowEditListModal(false)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveList} className="space-y-4">
              <input
                type="text"
                value={editListName}
                onChange={(e) => setEditListName(e.target.value)}
                placeholder="List name"
                required
                autoFocus
                className="w-full bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowEditListModal(false)}
                  className="px-4 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit board modal */}
      {showEditBoardModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center px-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 w-full max-w-sm shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Edit board</h3>
              <button onClick={() => setShowEditBoardModal(false)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveBoard} className="space-y-4">
              <input
                type="text"
                value={editBoardName}
                onChange={(e) => setEditBoardName(e.target.value)}
                placeholder="Board name"
                required
                autoFocus
                className="w-full bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
              <textarea
                value={editBoardDesc}
                onChange={(e) => setEditBoardDesc(e.target.value)}
                placeholder="Description (optional)"
                rows={3}
                className="w-full bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowEditBoardModal(false)}
                  className="px-4 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                  Save changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center px-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 w-full max-w-sm shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                {editingTaskId ? 'Edit task' : 'Add a new task'}
              </h3>
              <button onClick={() => setShowTaskModal(false)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveTask} className="space-y-4">
              <input
                type="text"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Task title"
                required
                autoFocus
                className="w-full bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
              <textarea
                value={taskDesc}
                onChange={(e) => setTaskDesc(e.target.value)}
                placeholder="Description (optional)"
                rows={2}
                className="w-full bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 transition"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
                <select
                  value={taskStatus}
                  onChange={(e) => setTaskStatus(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 transition"
                >
                  {STATUS_ORDER.map((s) => (
                    <option key={s} value={s}>{STATUS_META[s].label}</option>
                  ))}
                </select>
              </div>
              <select
                value={taskLabel}
                onChange={(e) => setTaskLabel(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 transition"
              >
                <option value="">No label</option>
                {Object.entries(LABEL_META).map(([key, meta]) => (
                  <option key={key} value={key}>{meta.emoji} {meta.label}</option>
                ))}
              </select>
              <input
                type="date"
                value={taskDueDate}
                onChange={(e) => setTaskDueDate(e.target.value)}
                className="w-full bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500 transition"
              />
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="px-4 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                  {editingTaskId ? 'Save changes' : 'Add task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={confirmDeleteListId !== null}
        title="Delete this list?"
        message="This will permanently delete the list and all tasks inside it."
        onConfirm={confirmDeleteList}
        onCancel={() => setConfirmDeleteListId(null)}
      />
    </div>
  );
}

export default Board;