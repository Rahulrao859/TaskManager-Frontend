import { Pencil, Trash2, Clock, CheckCircle2, Circle } from 'lucide-react';

const STATUS_CONFIG = {
    'todo': { label: 'To Do', icon: Circle, class: 'status-todo' },
    'in-progress': { label: 'In Progress', icon: Clock, class: 'status-in-progress' },
    'done': { label: 'Done', icon: CheckCircle2, class: 'status-done' },
};

const TaskCard = ({ task, onEdit, onDelete }) => {
    const { label, icon: StatusIcon, class: statusClass } = STATUS_CONFIG[task.status] || STATUS_CONFIG['todo'];

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });

    return (
        <div className={`task-card ${statusClass}`} id={`task-${task._id}`}>
            <div className="task-card-header">
                <span className={`status-badge ${statusClass}`}>
                    <StatusIcon size={13} />
                    {label}
                </span>
                <div className="task-actions">
                    <button
                        className="action-btn edit-btn"
                        onClick={onEdit}
                        aria-label={`Edit task: ${task.title}`}
                        id={`edit-task-${task._id}`}
                    >
                        <Pencil size={15} />
                    </button>
                    <button
                        className="action-btn delete-btn"
                        onClick={onDelete}
                        aria-label={`Delete task: ${task.title}`}
                        id={`delete-task-${task._id}`}
                    >
                        <Trash2 size={15} />
                    </button>
                </div>
            </div>

            <h3 className="task-title">{task.title}</h3>

            {task.description && (
                <p className="task-description">{task.description}</p>
            )}

            <div className="task-footer">
                <span className="task-date">
                    <Clock size={12} />
                    {formatDate(task.createdAt)}
                </span>
            </div>
        </div>
    );
};

export default TaskCard;
