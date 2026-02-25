import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { tasksAPI } from '../api/services';
import toast from 'react-hot-toast';
import TaskModal from '../components/TaskModal';
import TaskCard from '../components/TaskCard';
import {
    Plus, Search, LogOut, CheckSquare, Filter, ChevronLeft, ChevronRight, User
} from 'lucide-react';

const STATUS_FILTERS = [
    { label: 'All', value: '' },
    { label: 'To Do', value: 'todo' },
    { label: 'In Progress', value: 'in-progress' },
    { label: 'Done', value: 'done' },
];

const Dashboard = () => {
    const { user, logout } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [page, setPage] = useState(1);

    const fetchTasks = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await tasksAPI.getTasks({
                page,
                limit: 8,
                status: statusFilter || undefined,
                search: search || undefined,
            });
            setTasks(data.data);
            setPagination(data.pagination);
        } catch (err) {
            toast.error(err.message || 'Failed to load tasks');
        } finally {
            setLoading(false);
        }
    }, [page, statusFilter, search]);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    // Reset page when filter/search changes
    useEffect(() => {
        setPage(1);
    }, [statusFilter, search]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setSearch(searchInput);
    };

    const handleLogout = async () => {
        try {
            await logout();
            toast.success('Logged out successfully');
        } catch {
            toast.error('Logout failed');
        }
    };

    const openCreate = () => {
        setEditingTask(null);
        setModalOpen(true);
    };

    const openEdit = (task) => {
        setEditingTask(task);
        setModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this task?')) return;
        try {
            await tasksAPI.deleteTask(id);
            toast.success('Task deleted');
            fetchTasks();
        } catch (err) {
            toast.error(err.message || 'Failed to delete task');
        }
    };

    const handleModalSave = () => {
        setModalOpen(false);
        fetchTasks();
    };

    return (
        <div className="dashboard">
            {/* Navbar */}
            <nav className="navbar">
                <div className="navbar-brand">
                    <CheckSquare size={24} className="brand-icon" />
                    <span>TaskManager</span>
                </div>
                <div className="navbar-user">
                    <div className="user-badge">
                        <User size={16} />
                        <span>{user?.name}</span>
                    </div>
                    <button className="btn-logout" onClick={handleLogout} title="Logout">
                        <LogOut size={18} />
                        <span>Logout</span>
                    </button>
                </div>
            </nav>

            {/* Main Content */}
            <main className="dashboard-main">
                {/* Header Row */}
                <div className="dashboard-header">
                    <div>
                        <h1 className="dashboard-title">My Tasks</h1>
                        <p className="dashboard-subtitle">
                            {pagination.total} task{pagination.total !== 1 ? 's' : ''} total
                        </p>
                    </div>
                    <button className="btn-primary" onClick={openCreate} id="btn-new-task">
                        <Plus size={18} />
                        New Task
                    </button>
                </div>

                {/* Filters & Search */}
                <div className="controls-row">
                    {/* Status Filters */}
                    <div className="status-filters" role="group" aria-label="Filter by status">
                        {STATUS_FILTERS.map((f) => (
                            <button
                                key={f.value}
                                className={`filter-btn ${statusFilter === f.value ? 'active' : ''} status-${f.value || 'all'}`}
                                onClick={() => setStatusFilter(f.value)}
                                id={`filter-${f.value || 'all'}`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>

                    {/* Search */}
                    <form onSubmit={handleSearchSubmit} className="search-form" role="search">
                        <div className="search-input-wrapper">
                            <Search size={16} className="search-icon" />
                            <input
                                type="text"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                placeholder="Search tasks..."
                                aria-label="Search tasks"
                                id="search-input"
                            />
                            {searchInput && (
                                <button
                                    type="button"
                                    className="clear-search"
                                    onClick={() => { setSearchInput(''); setSearch(''); }}
                                    aria-label="Clear search"
                                >
                                    ×
                                </button>
                            )}
                        </div>
                        <button type="submit" className="btn-search" aria-label="Search">
                            <Filter size={16} />
                        </button>
                    </form>
                </div>

                {/* Task Grid */}
                {loading ? (
                    <div className="tasks-loading">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="task-skeleton" />
                        ))}
                    </div>
                ) : tasks.length === 0 ? (
                    <div className="empty-state">
                        <CheckSquare size={64} className="empty-icon" />
                        <h3>No tasks found</h3>
                        <p>
                            {search || statusFilter
                                ? 'Try adjusting your filters or search.'
                                : 'Create your first task to get started!'}
                        </p>
                        {!search && !statusFilter && (
                            <button className="btn-primary" onClick={openCreate}>
                                <Plus size={18} /> Create Task
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="tasks-grid">
                        {tasks.map((task) => (
                            <TaskCard
                                key={task._id}
                                task={task}
                                onEdit={() => openEdit(task)}
                                onDelete={() => handleDelete(task._id)}
                            />
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                    <div className="pagination">
                        <button
                            className="page-btn"
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={!pagination.hasPrevPage}
                            aria-label="Previous page"
                            id="btn-prev-page"
                        >
                            <ChevronLeft size={18} />
                        </button>
                        <span className="page-info">
                            Page {pagination.page} of {pagination.totalPages}
                        </span>
                        <button
                            className="page-btn"
                            onClick={() => setPage((p) => p + 1)}
                            disabled={!pagination.hasNextPage}
                            aria-label="Next page"
                            id="btn-next-page"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                )}
            </main>

            {/* Task Modal */}
            {modalOpen && (
                <TaskModal
                    task={editingTask}
                    onClose={() => setModalOpen(false)}
                    onSave={handleModalSave}
                />
            )}
        </div>
    );
};

export default Dashboard;
