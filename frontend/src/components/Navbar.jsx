import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import AuthContext from '../context/AuthContext';

const Navbar = () => {
  const { user, logout, walletAddress, currentNetwork, isWalletConnected, connectWallet, disconnectWallet, switchToBaseNetwork } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleConnectWallet = async () => {
    try {
      await connectWallet();
    } catch (error) {
      // Error handled in context
    }
  };

  const handleDisconnectWallet = () => {
    disconnectWallet();
  };

  return (
    <nav className="bg-blue-600 p-4 text-white">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold">DropVerse</Link>
        <div className="flex space-x-4 items-center">
          {user ? (
            <>
              <Link to="/">Dashboard</Link>
              <Link to="/tasks">Tasks</Link>
              {user.isAdmin && <Link to="/admin">Admin</Link>}
              {isWalletConnected ? (
                <div className="flex items-center space-x-2">
                  <span className="text-sm">
                    {currentNetwork?.name || 'Unknown'} | {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                  </span>
                  {currentNetwork?.chainId !== 8453 && (
                    <button 
                      onClick={switchToBaseNetwork} 
                      className="bg-orange-500 px-2 py-1 rounded text-sm"
                      title="Switch to Base Network"
                    >
                      Switch to Base
                    </button>
                  )}
                  <button onClick={handleDisconnectWallet} className="bg-red-500 px-2 py-1 rounded text-sm">Disconnect</button>
                </div>
              ) : (
                <button onClick={handleConnectWallet} className="bg-green-500 px-2 py-1 rounded text-sm">Connect Wallet</button>
              )}
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;