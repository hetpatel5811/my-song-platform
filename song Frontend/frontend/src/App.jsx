import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

import GuestPage from './components/GuestPage';
import DJLogin from './components/DJLogin';
import DJDashboard from './components/DJDashboard';
import ManagerDashboard from './components/ManagerDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<DJLogin />} />
          <Route path="/event/:token" element={<GuestPage />} />
          <Route path="/dj/login" element={<DJLogin />} />
          <Route path="/dj/dashboard" element={<DJDashboard />} />
          <Route path="/admin/dashboard" element={<ManagerDashboard />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
