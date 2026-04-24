import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { BrowserProvider, formatEther } from 'ethers';
import AuthContext from '../context/AuthContext';

const Dashboard = () => {
  const { user, walletAddress, currentNetwork, isWalletConnected, connectWallet } = useContext(AuthContext);
  const [transactions, setTransactions] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [amount, setAmount] = useState('');
  const [walletBalance, setWalletBalance] = useState('0');
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate('/login');
    else {
      fetchData();
      fetchWalletBalance();
    }
  }, [user, navigate, isWalletConnected, walletAddress]);

  const fetchData = async () => {
    try {
      const [transRes, withRes] = await Promise.all([
        axios.get('http://localhost:5000/api/user/transactions'),
        axios.get('http://localhost:5000/api/user/withdrawals'),
      ]);
      setTransactions(transRes.data);
      setWithdrawals(withRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchWalletBalance = async () => {
    if (isWalletConnected && window.ethereum) {
      try {
        const provider = new BrowserProvider(window.ethereum);
        const balance = await provider.getBalance(walletAddress);
        setWalletBalance(formatEther(balance));
      } catch (err) {
        console.error('Error fetching balance:', err);
      }
    }
  };

  const requestWithdrawal = async () => {
    if (!isWalletConnected) {
      toast.error('Please connect your wallet first');
      return;
    }
    try {
      await axios.post('http://localhost:5000/api/user/withdraw', { amount: parseFloat(amount), walletAddress });
      toast.success('Withdrawal requested');
      setAmount('');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Withdrawal failed');
    }
  };

  if (!user) return null;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl mb-4">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-xl">Balance</h2>
          <p className="text-2xl">${user.balance.toFixed(2)}</p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-xl">Referral Code</h2>
          <p>{user.referralCode}</p>
        </div>
        {isWalletConnected && (
          <div className="bg-white p-4 rounded shadow">
            <h2 className="text-xl">Wallet Balance</h2>
            <p className="text-2xl">{parseFloat(walletBalance).toFixed(4)} ETH</p>
          </div>
        )}
      </div>
      <div className="bg-white p-4 rounded shadow mb-8">
        <h2 className="text-xl mb-4">Request Withdrawal</h2>
        {!isWalletConnected ? (
          <div className="mb-4">
            <p className="mb-2">Connect your Web3 wallet to withdraw:</p>
            <button onClick={connectWallet} className="bg-green-600 text-white p-2 rounded">Connect Wallet</button>
          </div>
        ) : (
          <div className="mb-4">
            <p className="mb-2">
              Connected Wallet: {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
            </p>
            <p className="mb-2 text-sm text-gray-600">
              Network: {currentNetwork?.name || 'Unknown'} 
              {currentNetwork?.chainId === 8453 ? ' ✅ (Base Mainnet)' : ' ⚠️ (Switch to Base for optimal experience)'}
            </p>
          </div>
        )}
        <input
          type="number"
          placeholder="Amount (min $10)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full p-2 mb-2 border"
          disabled={!isWalletConnected}
        />
        <button 
          onClick={requestWithdrawal} 
          className="w-full bg-blue-600 text-white p-2 disabled:bg-gray-400" 
          disabled={!isWalletConnected || !amount}
        >
          Request Withdrawal
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-xl mb-4">Recent Transactions</h2>
          <ul>
            {transactions.slice(0, 5).map(t => (
              <li key={t._id} className="flex justify-between">
                <span>{t.description}</span>
                <span className={t.amount > 0 ? 'text-green-500' : 'text-red-500'}>
                  ${t.amount.toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-xl mb-4">Withdrawal Requests</h2>
          <ul>
            {withdrawals.slice(0, 5).map(w => (
              <li key={w._id} className="flex justify-between">
                <span>${w.amount} - {w.status}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;