import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import Home from './pages/Home/Home.tsx';
import Play from './pages/Play/Play.tsx';
import Players from './pages/Players/Players.tsx';
import Join from './pages/Join/Join.tsx';
import Login from './pages/Login/Login.tsx';
import Profile from './pages/Profile/Profile.tsx';
import Settings from './pages/Settings/Settings.tsx';

function App() {
    return (
        <>
            <Navbar />
            <main className="nav-content">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/play" element={<ProtectedRoute><Play /></ProtectedRoute>} />
                    <Route path="/players" element={<ProtectedRoute><Players /></ProtectedRoute>} />
                    <Route path="/join" element={<Join />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/user/:username" element={<Profile />} />
                    <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                </Routes>
            </main>
        </>
    );
}

export default App;