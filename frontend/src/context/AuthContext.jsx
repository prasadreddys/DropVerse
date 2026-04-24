import { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { BrowserProvider } from 'ethers';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [walletAddress, setWalletAddress] = useState(localStorage.getItem('walletAddress') || '');
  const [currentNetwork, setCurrentNetwork] = useState(null);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      // Fetch user profile
      axios.get('http://localhost:5000/api/auth/profile')
        .then(res => setUser(res.data))
        .catch(() => {
          localStorage.removeItem('token');
          setToken(null);
        });
    }

    // Listen for network changes
    if (window.ethereum) {
      const handleChainChanged = (chainId) => {
        // Reload the page when network changes
        window.location.reload();
      };

      window.ethereum.on('chainChanged', handleChainChanged);

      // Cleanup
      return () => {
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      };
    }
  }, [token]);

  const login = async (email, password) => {
    const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
    setToken(res.data.token);
    setUser(res.data.user);
    localStorage.setItem('token', res.data.token);
  };

  const register = async (username, email, password, referralCode) => {
    await axios.post('http://localhost:5000/api/auth/register', { username, email, password, referralCode });
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const provider = new BrowserProvider(window.ethereum);
        await provider.send("eth_requestAccounts", []);
        const signer = provider.getSigner();
        const address = await signer.getAddress();
        const network = await provider.getNetwork();
        setWalletAddress(address);
        setCurrentNetwork(network);
        setIsWalletConnected(true);
        localStorage.setItem('walletAddress', address);
        return address;
      } catch (error) {
        console.error("Error connecting wallet:", error);
        throw error;
      }
    } else {
      alert("Please install MetaMask!");
      throw new Error("MetaMask not installed");
    }
  };

  const disconnectWallet = () => {
    setWalletAddress('');
    setCurrentNetwork(null);
    setIsWalletConnected(false);
    localStorage.removeItem('walletAddress');
  };

  const switchToBaseNetwork = async () => {
    if (!window.ethereum) {
      alert("Please install MetaMask!");
      return;
    }

    try {
      // Try to switch to Base mainnet
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0x2105' }], // 8453 in hex
      });
      
      // Update the current network
      const provider = new BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();
      setCurrentNetwork(network);
      
    } catch (switchError) {
      // This error code indicates that the chain has not been added to MetaMask
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: '0x2105',
                chainName: 'Base',
                nativeCurrency: {
                  name: 'Ether',
                  symbol: 'ETH',
                  decimals: 18,
                },
                rpcUrls: ['https://mainnet.base.org'],
                blockExplorerUrls: ['https://basescan.org'],
              },
            ],
          });
          
          // Update the current network after adding
          const provider = new BrowserProvider(window.ethereum);
          const network = await provider.getNetwork();
          setCurrentNetwork(network);
          
        } catch (addError) {
          console.error("Error adding Base network:", addError);
          alert("Failed to add Base network to MetaMask");
        }
      } else {
        console.error("Error switching to Base network:", switchError);
        alert("Failed to switch to Base network");
      }
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      token, 
      login, 
      register, 
      logout,
      walletAddress,
      currentNetwork,
      isWalletConnected,
      connectWallet,
      disconnectWallet,
      switchToBaseNetwork
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;