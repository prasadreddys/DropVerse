import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import AuthContext from '../context/AuthContext';

const Tasks = () => {
  const { user } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [proofUrl, setProofUrl] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate('/login');
    else {
      fetchTasks();
      fetchSubmissions();
    }
  }, [user, navigate]);

  const fetchTasks = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/tasks');
      setTasks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSubmissions = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/tasks/submissions');
      setSubmissions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const submitTask = async (taskId) => {
    try {
      await axios.post('http://localhost:5000/api/tasks/submit', { taskId, proofUrl });
      toast.success('Submission created');
      setProofUrl('');
      fetchSubmissions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    }
  };

  if (!user) return null;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl mb-4">Tasks</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h2 className="text-2xl mb-4">Available Tasks</h2>
          {tasks.map(task => (
            <div key={task._id} className="bg-white p-4 rounded shadow mb-4">
              <h3 className="text-xl">{task.title}</h3>
              <p>{task.description}</p>
              <p>Reward: ${task.reward}</p>
              <input
                type="url"
                placeholder="Proof URL"
                value={proofUrl}
                onChange={(e) => setProofUrl(e.target.value)}
                className="w-full p-2 mb-2 border"
              />
              <button
                onClick={() => submitTask(task._id)}
                className="bg-blue-600 text-white p-2"
              >
                Submit
              </button>
            </div>
          ))}
        </div>
        <div>
          <h2 className="text-2xl mb-4">Your Submissions</h2>
          {submissions.map(sub => (
            <div key={sub._id} className="bg-white p-4 rounded shadow mb-4">
              <h3>{sub.task.title}</h3>
              <p>Status: {sub.status}</p>
              <a href={sub.proofUrl} target="_blank" rel="noopener noreferrer">View Proof</a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Tasks;