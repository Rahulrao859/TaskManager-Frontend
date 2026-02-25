import { useState, useEffect } from 'react';
import { tasksAPI } from '../api/services';
import toast from 'react-hot-toast';
import { X, Save, Plus } from 'lucide-react';

const TaskModal = ({ task, onClose, onSave }) => {
    const isEditing = Boolean(task);
    const [form, setForm] = useState({
        title: '',
        description: '',
        status: 'todo',
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (task) {
            setForm({ title: task.title, description: task.description || '', status: task.status });
        }
    }, [task]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title.trim()) {
            toast.error('Title is required');
            return;
        }
        setLoading(true);
        try {
            if (isEditing) {
                await tasksAPI.updateTask(task._id, form);
                toast.success('Task updated!');
            } else {
                await tasksAPI.createTask(form);
                toast.success('Task created!');
            }
            onSave();
        } catch (err) {
            toast.error(err.message || 'Operation failed');
        } finally {
            setLoading(false);
        }
    };

    // Close on backdrop click
    const handleBackdrop = (e) => {
        if (e.target === e.currentTarget) onClose();
    };

    // Close on Escape key
    useEffect(() => {
        const handler = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [onClose]);

    return (
        <div className="modal-overlay" onClick={handleBackdrop} role="dialog" aria-modal="true" id="task-modal">
            <div className="modal-card">
                <div className="modal-header">
                    <h2 className="modal-title">{isEditing ? 'Edit Task' : 'New Task'}</h2>
                    <button className="modal-close" onClick={onClose} aria-label="Close modal" id="close-modal">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label htmlFor="task-title">Title *</label>
                        <input
                            id="task-title"
                            name="title"
                            type="text"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="Task title"
                            required
                            maxLength={100}
                            autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="task-description">Description</label>
                        <textarea
                            id="task-description"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Optional description..."
                            rows={3}
                            maxLength={500}
                        />
                        <span className="char-count">{form.description.length}/500</span>
                    </div>

                    <div className="form-group">
                        <label htmlFor="task-status">Status</label>
                        <select
                            id="task-status"
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                        >
                            <option value="todo">To Do</option>
                            <option value="in-progress">In Progress</option>
                            <option value="done">Done</option>
                        </select>
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick={onClose} id="cancel-modal">
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary" disabled={loading} id="save-task">
                            {loading ? (
                                <span className="btn-spinner" />
                            ) : isEditing ? (
                                <><Save size={16} /> Save Changes</>
                            ) : (
                                <><Plus size={16} /> Create Task</>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TaskModal;
