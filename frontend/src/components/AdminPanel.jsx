import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import AuthContext from '../context/AuthContext';

const AdminPanel = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('tasks');
  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [users, setUsers] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [newTask, setNewTask] = useState({ title: '', description: '', type: 'follow', reward: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || !user.isAdmin) navigate('/');
    else {
      fetchData();
    }
  }, [user, navigate]);

  const fetchData = async () => {
    try {
      const [tasksRes, subsRes, usersRes, withRes] = await Promise.all([
        axios.get('http://localhost:5000/api/tasks'),
        axios.get('http://localhost:5000/api/tasks/admin/submissions'),
        axios.get('http://localhost:5000/api/user/admin/users'),
        axios.get('http://localhost:5000/api/user/admin/withdrawals'),
      ]);
      setTasks(tasksRes.data);
      setSubmissions(subsRes.data);
      setUsers(usersRes.data);
      setWithdrawals(withRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const addTask = async () => {
    try {
      await axios.post('http://localhost:5000/api/tasks/admin', newTask);
      toast.success('Task added');
      setNewTask({ title: '', description: '', type: 'follow', reward: 0 });
      fetchData();
    } catch (err) {
      toast.error('Failed to add task');
    }
  };

  const updateSubmission = async (id, status) => {
    try {
      await axios.put(`http://localhost:5000/api/tasks/submission/${id}`, { status });
      toast.success('Submission updated');
      fetchData();
    } catch (err) {
      toast.error('Failed to update');
    }
  };

  const updateWithdrawal = async (id, status) => {
    try {
      await axios.put(`http://localhost:5000/api/user/admin/withdrawal/${id}`, { status });
      toast.success('Withdrawal updated');
      fetchData();
    } catch (err) {
      toast.error('Failed to update');
    }
  };

  if (!user || !user.isAdmin) return null;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl mb-4">Admin Panel</h1>
      <div className="mb-4">
        <button onClick={() => setActiveTab('tasks')} className="mr-2 p-2 bg-blue-600 text-white">Tasks</button>
        <button onClick={() => setActiveTab('submissions')} className="mr-2 p-2 bg-blue-600 text-white">Submissions</button>
        <button onClick={() => setActiveTab('users')} className="mr-2 p-2 bg-blue-600 text-white">Users</button>
        <button onClick={() => setActiveTab('withdrawals')} className="p-2 bg-blue-600 text-white">Withdrawals</button>
      </div>
      {activeTab === 'tasks' && (
        <div>
          <h2 className="text-2xl mb-4">Manage Tasks</h2>
          <div className="bg-white p-4 rounded shadow mb-4">
            <input
              type="text"
              placeholder="Title"
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              className="w-full p-2 mb-2 border"
            />
            <textarea
              placeholder="Description"
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              className="w-full p-2 mb-2 border"
            />
            <select
              value={newTask.type}
              onChange={(e) => setNewTask({ ...newTask, type: e.target.value })}
              className="w-full p-2 mb-2 border"
            >
              <option value="follow">Follow</option>
              <option value="like">Like</option>
              <option value="retweet">Retweet</option>
              <option value="post">Post</option>
            </select>
            <input
              type="number"
              placeholder="Reward"
              value={newTask.reward}
              onChange={(e) => setNewTask({ ...newTask, reward: parseFloat(e.target.value) })}
              className="w-full p-2 mb-2 border"
            />
            <button onClick={addTask} className="bg-green-600 text-white p-2">Add Task</button>
          </div>
          <ul>
            {tasks.map(task => (
              <li key={task._id} className="bg-white p-4 rounded shadow mb-2">
                {task.title} - ${task.reward}
              </li>
            ))}
          </ul>
        </div>
      )}
      {activeTab === 'submissions' && (
        <div>
          <h2 className="text-2xl mb-4">Submissions</h2>
          <ul>
            {submissions.map(sub => (
              <li key={sub._id} className="bg-white p-4 rounded shadow mb-2 flex justify-between">
                <div>
                  <p>{sub.task.title} by {sub.user.username}</p>
                  <a href={sub.proofUrl} target="_blank" rel="noopener noreferrer">Proof</a>
                  <p>Status: {sub.status}</p>
                </div>
                <div>
                  <button onClick={() => updateSubmission(sub._id, 'approved')} className="bg-green-600 text-white p-1 mr-2">Approve</button>
                  <button onClick={() => updateSubmission(sub._id, 'rejected')} className="bg-red-600 text-white p-1">Reject</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
      {activeTab === 'users' && (
        <div>
          <h2 className="text-2xl mb-4">Users</h2>
          <ul>
            {users.map(u => (
              <li key={u._id} className="bg-white p-4 rounded shadow mb-2">
                {u.username} - {u.email} - Balance: ${u.balance}
              </li>
            ))}
          </ul>
        </div>
      )}
      {activeTab === 'withdrawals' && (
        <div>
          <h2 className="text-2xl mb-4">Withdrawals</h2>
          <ul>
            {withdrawals.map(w => (
              <li key={w._id} className="bg-white p-4 rounded shadow mb-2 flex justify-between">
                <div>
                  <p>{w.user.username} - ${w.amount} to {w.walletAddress}</p>
                  <p>Status: {w.status}</p>
                </div>
                <div>
                  <button onClick={() => updateWithdrawal(w._id, 'approved')} className="bg-green-600 text-white p-1 mr-2">Approve</button>
                  <button onClick={() => updateWithdrawal(w._id, 'rejected')} className="bg-red-600 text-white p-1">Reject</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;