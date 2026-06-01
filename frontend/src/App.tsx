import { useEffect, useState, type FormEvent } from 'react';
import { adminApi, authApi, taskApi } from './api';
import type { Task, TaskStatus, User } from './types';

type AuthMode = 'login' | 'register';

type FormState = {
  name: string;
  email: string;
  password: string;
};

type TaskFormState = {
  title: string;
  description: string;
  status: TaskStatus;
};

const emptyTaskForm: TaskFormState = {
  title: '',
  description: '',
  status: 'PENDING',
};

export default function App() {
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [adminUsers, setAdminUsers] = useState<User[]>([]);
  const [adminStats, setAdminStats] = useState<{ users: number; tasks: number; adminUsers: number } | null>(null);
  const [message, setMessage] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [authForm, setAuthForm] = useState<FormState>({ name: '', email: '', password: '' });
  const [taskForm, setTaskForm] = useState<TaskFormState>(emptyTaskForm);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const showMessage = (nextMessage: string) => {
    setError('');
    setMessage(nextMessage);
  };

  const showError = (nextError: string) => {
    setMessage('');
    setError(nextError);
  };

  const loadSession = async () => {
    try {
      const currentUser = await authApi.me();
      setUser(currentUser);
      const taskList = await taskApi.list();
      setTasks(taskList);

      if (currentUser.role === 'ADMIN') {
        const [users, stats] = await Promise.all([adminApi.users(), adminApi.stats()]);
        setAdminUsers(users);
        setAdminStats(stats);
      }
    } catch {
      setUser(null);
      setTasks([]);
      setAdminUsers([]);
      setAdminStats(null);
    }
  };

  useEffect(() => {
    void loadSession();
  }, []);

  const refreshTasks = async () => {
    const taskList = await taskApi.list();
    setTasks(taskList);
  };

  const refreshAdminData = async () => {
    if (!user || user.role !== 'ADMIN') {
      return;
    }

    const [users, stats] = await Promise.all([adminApi.users(), adminApi.stats()]);
    setAdminUsers(users);
    setAdminStats(stats);
  };

  const handleAuthSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    try {
      const payload =
        authMode === 'register'
          ? await authApi.register(authForm)
          : await authApi.login({ email: authForm.email, password: authForm.password });

      setUser(payload);
      showMessage(authMode === 'register' ? 'Registration complete.' : 'Welcome back.');
      setAuthForm({ name: '', email: '', password: '' });
      await loadSession();
    } catch (caughtError) {
      showError(caughtError instanceof Error ? caughtError.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);

    try {
      await authApi.logout();
      setUser(null);
      setTasks([]);
      setAdminUsers([]);
      setAdminStats(null);
      setMessage('Logged out.');
    } catch (caughtError) {
      showError(caughtError instanceof Error ? caughtError.message : 'Logout failed');
    } finally {
      setLoading(false);
    }
  };

  const handleTaskSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    try {
      if (editingTaskId) {
        await taskApi.update(editingTaskId, {
          title: taskForm.title,
          description: taskForm.description,
          status: taskForm.status,
        });
        showMessage('Task updated.');
      } else {
        await taskApi.create({
          title: taskForm.title,
          description: taskForm.description,
          status: taskForm.status,
        });
        showMessage('Task created.');
      }

      setTaskForm(emptyTaskForm);
      setEditingTaskId(null);
      await refreshTasks();
      await refreshAdminData();
    } catch (caughtError) {
      showError(caughtError instanceof Error ? caughtError.message : 'Task save failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    setLoading(true);

    try {
      await taskApi.remove(taskId);
      showMessage('Task deleted.');
      await refreshTasks();
      await refreshAdminData();
    } catch (caughtError) {
      showError(caughtError instanceof Error ? caughtError.message : 'Task delete failed');
    } finally {
      setLoading(false);
    }
  };

  const handleEditTask = (task: Task) => {
    setEditingTaskId(task.id);
    setTaskForm({
      title: task.title,
      description: task.description ?? '',
      status: task.status,
    });
  };

  const handleTaskCancel = () => {
    setEditingTaskId(null);
    setTaskForm(emptyTaskForm);
  };

  if (!user) {
    return (
      <main className="shell auth-shell">
        <section className="hero-card">
          <div>
            <p className="eyebrow">PrimeTradeAI</p>
            <h1>Secure REST APIs with role-aware dashboards.</h1>
            <p className="lede">
              Register, log in, and test protected CRUD flows against a versioned backend with JWT cookies and Prisma/Postgres.
            </p>
          </div>

          <form className="panel form-panel" onSubmit={handleAuthSubmit}>
            <div className="segmented-control">
              <button type="button" className={authMode === 'login' ? 'active' : ''} onClick={() => setAuthMode('login')}>
                Login
              </button>
              <button
                type="button"
                className={authMode === 'register' ? 'active' : ''}
                onClick={() => setAuthMode('register')}
              >
                Register
              </button>
            </div>

            {authMode === 'register' && (
              <label>
                Name
                <input
                  value={authForm.name}
                  onChange={(event) => setAuthForm((current) => ({ ...current, name: event.target.value }))}
                  placeholder="Prime User"
                  required
                />
              </label>
            )}

            <label>
              Email
              <input
                type="email"
                value={authForm.email}
                onChange={(event) => setAuthForm((current) => ({ ...current, email: event.target.value }))}
                placeholder="you@example.com"
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={authForm.password}
                onChange={(event) => setAuthForm((current) => ({ ...current, password: event.target.value }))}
                placeholder="Minimum 8 characters"
                required
              />
            </label>

            <button className="primary-button" disabled={loading} type="submit">
              {loading ? 'Processing...' : authMode === 'register' ? 'Create account' : 'Sign in'}
            </button>

            {message && <p className="notice success">{message}</p>}
            {error && <p className="notice error">{error}</p>}

            <p className="hint">
              Demo accounts after seeding: admin@primetrade.ai / Admin123! and user@primetrade.ai / User12345!
            </p>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="shell dashboard-shell">
      <header className="topbar panel">
        <div>
          <p className="eyebrow">Connected session</p>
          <h1>PrimeTradeAI dashboard</h1>
        </div>

        <div className="topbar-actions">
          <span className={`badge ${user.role === 'ADMIN' ? 'admin' : 'user'}`}>{user.role}</span>
          <button type="button" className="secondary-button" onClick={handleLogout} disabled={loading}>
            Logout
          </button>
        </div>
      </header>

      {message && <p className="notice success">{message}</p>}
      {error && <p className="notice error">{error}</p>}

      <section className="grid">
        <article className="panel stat-card">
          <span>Current user</span>
          <strong>{user.name}</strong>
          <small>{user.email}</small>
        </article>
        <article className="panel stat-card">
          <span>Role</span>
          <strong>{user.role}</strong>
          <small>{user.role === 'ADMIN' ? 'Full access to user and task resources' : 'Scoped to owned task records'}</small>
        </article>
        <article className="panel stat-card">
          <span>Tasks loaded</span>
          <strong>{tasks.length}</strong>
          <small>{tasks.length > 0 ? 'Protected API data synced successfully' : 'No tasks yet'}</small>
        </article>
      </section>

      <section className="workspace">
        <form className="panel form-panel" onSubmit={handleTaskSubmit}>
          <div className="section-heading">
            <div>
              <p className="eyebrow">Task editor</p>
              <h2>{editingTaskId ? 'Edit task' : 'Create task'}</h2>
            </div>
            {editingTaskId && (
              <button type="button" className="secondary-button" onClick={handleTaskCancel}>
                Cancel
              </button>
            )}
          </div>

          <label>
            Title
            <input
              value={taskForm.title}
              onChange={(event) => setTaskForm((current) => ({ ...current, title: event.target.value }))}
              placeholder="Build customer exports"
              required
            />
          </label>

          <label>
            Description
            <textarea
              value={taskForm.description}
              onChange={(event) => setTaskForm((current) => ({ ...current, description: event.target.value }))}
              placeholder="Optional notes for the task"
              rows={4}
            />
          </label>

          <label>
            Status
            <select
              value={taskForm.status}
              onChange={(event) => setTaskForm((current) => ({ ...current, status: event.target.value as TaskStatus }))}
            >
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="DONE">Done</option>
            </select>
          </label>

          <button className="primary-button" disabled={loading} type="submit">
            {loading ? 'Saving...' : editingTaskId ? 'Update task' : 'Create task'}
          </button>
        </form>

        <section className="panel list-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Protected CRUD</p>
              <h2>Tasks</h2>
            </div>
            <span className="badge">{user.role === 'ADMIN' ? 'All tasks visible' : 'Own tasks only'}</span>
          </div>

          <div className="task-list">
            {tasks.length === 0 ? (
              <p className="empty-state">No tasks found. Create one to verify the API flow.</p>
            ) : (
              tasks.map((task) => (
                <article className="task-card" key={task.id}>
                  <div className="task-card-header">
                    <div>
                      <h3>{task.title}</h3>
                      <p>{task.description || 'No description provided'}</p>
                    </div>
                    <span className={`status ${task.status.toLowerCase()}`}>{task.status.replace('_', ' ')}</span>
                  </div>

                  <div className="task-meta">
                    <small>Owner: {task.owner?.name ?? user.name}</small>
                    <small>Updated: {new Date(task.updatedAt).toLocaleString()}</small>
                  </div>

                  <div className="task-actions">
                    <button type="button" className="secondary-button" onClick={() => handleEditTask(task)}>
                      Edit
                    </button>
                    <button type="button" className="danger-button" onClick={() => void handleDeleteTask(task.id)}>
                      Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </section>

      {user.role === 'ADMIN' && (
        <section className="workspace admin-workspace">
          <article className="panel list-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Admin overview</p>
                <h2>System stats</h2>
              </div>
            </div>

            <div className="grid compact">
              <div className="mini-stat">
                <span>Users</span>
                <strong>{adminStats?.users ?? 0}</strong>
              </div>
              <div className="mini-stat">
                <span>Tasks</span>
                <strong>{adminStats?.tasks ?? 0}</strong>
              </div>
              <div className="mini-stat">
                <span>Admins</span>
                <strong>{adminStats?.adminUsers ?? 0}</strong>
              </div>
            </div>
          </article>

          <article className="panel list-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Admin access</p>
                <h2>Users</h2>
              </div>
            </div>

            <div className="table-list">
              {adminUsers.map((account) => (
                <div key={account.id} className="table-row">
                  <span>{account.name}</span>
                  <span>{account.email}</span>
                  <span className="badge small">{account.role}</span>
                </div>
              ))}
            </div>
          </article>
        </section>
      )}
    </main>
  );
}