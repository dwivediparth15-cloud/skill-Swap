import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import Navbar from './components/Navbar.tsx';
import Notification from './components/Notification.tsx';
import { MemberProvider } from './context/MemberContext.tsx';
import './lib/firebase.ts';
import Home from './pages/Home.tsx';
import Marketplace from './pages/Marketplace.tsx';
import MentorDesk from './pages/MentorDesk.tsx';
import MySessions from './pages/MySessions.tsx';
import Wallet from './pages/Wallet.tsx';

export default function App() {

  return (
    <ErrorBoundary>
      <MemberProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-slate-50 text-slate-900">
            <Navbar />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/wallet" element={<Wallet />} />
              <Route path="/sessions" element={<MySessions />} />
              <Route path="/mentor-desk" element={<MentorDesk />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Notification />
          </div>
        </BrowserRouter>
      </MemberProvider>
    </ErrorBoundary>
  );
}
