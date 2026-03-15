import React, { useEffect, useState, useCallback } from 'react';
import API from '../services/api.js';
import EnrollmentChart from './EnrollmentChart';
import CourseDistribution from './CourseDistribution';
import AttendanceChart from './AttendanceChart'; 
import WeatherWidget from '../weather/WeatherWidget';
import ForecastDisplay from '../weather/ForecastDisplay';
import Navbar from '../common/Navbar';
import LoadingSpinner from '../common/LoadingSpinner';
import { useNavigate } from 'react-router-dom';
import "../../App.css";

import { 
    LayoutDashboard, Users, LogOut, UserCheck,
    BarChart3, PieChart as PieIcon, TrendingUp,
    BookOpen, GraduationCap, Sparkles, Menu, X,
} from 'lucide-react';

/* ─── Inject keyframe animations once ─── */
const injectStyles = () => {
    if (document.getElementById('dashboard-animations')) return;
    const style = document.createElement('style');
    style.id = 'dashboard-animations';
    style.textContent = `
        @keyframes fadeSlideUp {
            from { opacity: 0; transform: translateY(22px); }
            to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes sidebarSlide {
            from { opacity: 0; transform: translateX(-30px); }
            to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes countUp {
            from { opacity: 0; transform: scale(0.75); }
            to   { opacity: 1; transform: scale(1); }
        }
        @keyframes shimmerMove {
            0%   { left: -80%; }
            100% { left: 130%; }
        }
        @keyframes pulseRing {
            0%   { box-shadow: 0 0 0 0 rgba(99,102,241,0.45); }
            70%  { box-shadow: 0 0 0 10px rgba(99,102,241,0); }
            100% { box-shadow: 0 0 0 0 rgba(99,102,241,0); }
        }
        @keyframes floatIcon {
            0%, 100% { transform: translateY(0); }
            50%       { transform: translateY(-6px); }
        }
        .sidebar-anim     { animation: sidebarSlide  0.5s  cubic-bezier(0.22,1,0.36,1) both; }
        .header-anim      { animation: fadeSlideUp   0.5s  cubic-bezier(0.22,1,0.36,1) both; animation-delay: 0.05s; }
        .stat-card-purple { animation: fadeSlideUp   0.55s cubic-bezier(0.22,1,0.36,1) both; animation-delay: 0.15s; }
        .stat-card-teal   { animation: fadeSlideUp   0.55s cubic-bezier(0.22,1,0.36,1) both; animation-delay: 0.25s; }
        .weather-section  { animation: fadeSlideUp   0.55s cubic-bezier(0.22,1,0.36,1) both; animation-delay: 0.35s; }
        .charts-section   { animation: fadeSlideUp   0.55s cubic-bezier(0.22,1,0.36,1) both; animation-delay: 0.45s; }
        .bottom-section   { animation: fadeSlideUp   0.55s cubic-bezier(0.22,1,0.36,1) both; animation-delay: 0.55s; }
        .stat-number      { animation: countUp       0.5s  cubic-bezier(0.22,1,0.36,1) both; animation-delay: 0.4s; }
        .float-icon       { animation: floatIcon     3s    ease-in-out infinite; }
        .logo-pulse       { animation: pulseRing     2.5s  ease-out infinite; }
        .dash-card-hover  { transition: transform 0.25s cubic-bezier(0.22,1,0.36,1), box-shadow 0.25s ease; }
        .dash-card-hover:hover { transform: translateY(-5px); box-shadow: 0 18px 38px rgba(0,0,0,0.11) !important; }
        .nav-item-hover   { transition: background 0.18s ease, color 0.18s ease, padding-left 0.18s ease; }
        .nav-item-hover:hover { background: rgba(255,255,255,0.07) !important; padding-left: 18px !important; }
        .recent-row-hover { transition: background 0.15s ease; }
        .recent-row-hover:hover { background: #f5f3ff !important; }
        .recent-row-hover:hover .row-name { color: #4f46e5 !important; }
        .view-all-btn { transition: background 0.18s, transform 0.18s; }
        .view-all-btn:hover { background: #ede9fe !important; transform: scale(1.06); }
    `;
    document.head.appendChild(style);
};

const AnimatedNumber = ({ target }) => {
    const [display, setDisplay] = useState(0);
    useEffect(() => {
        if (!target) return;
        let current = 0;
        const duration = 900, step = 16;
        const increment = target / (duration / step);
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) { setDisplay(target); clearInterval(timer); }
            else setDisplay(Math.floor(current));
        }, step);
        return () => clearInterval(timer);
    }, [target]);
    return <>{display.toLocaleString()}</>;
};

const ShimmerStripe = ({ delay = '0s' }) => (
    <div style={{
        position: 'absolute', top: 0, width: '35%', height: '100%',
        background: 'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.14) 50%, transparent 70%)',
        transform: 'skewX(-12deg)', pointerEvents: 'none',
        animation: `shimmerMove 3.4s linear ${delay} infinite`,
    }} />
);

const Dashboard = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [weatherCity, setWeatherCity] = useState('Tagum');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [data, setData] = useState({ 
        enrollmentTrends: [], courseDistribution: [], attendance: [], 
        recentStudents: [], stats: { totalStudents: 0, totalCourses: 0 }
    });

    useEffect(() => { injectStyles(); }, []);

    const fetchData = async () => {
        try {
            const res = await API.get('/dashboard-stats');
            setData({
                enrollmentTrends: res.data.enrollmentTrends || [],
                courseDistribution: res.data.courseDistribution || [],
                attendance: res.data.attendance || [],
                recentStudents: res.data.recentStudents || [],
                stats: { 
                    totalStudents: res.data.stats?.total_students || 0, 
                    totalCourses: res.data.stats?.total_courses || 0 
                }
            });
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, []);
    const handleCityChange = useCallback((c) => setWeatherCity(c || 'Tagum'), []);
    const handleLogout = () => {
        if (window.confirm("Logout?")) { localStorage.removeItem('token'); navigate('/'); }
    };
    const closeSidebar = () => setSidebarOpen(false);

    if (loading) return <LoadingSpinner />;

    return (
        <div style={{ display: 'flex', backgroundColor: '#f0f2f8', height: '100vh', overflow: 'hidden', fontFamily: "'Inter', sans-serif" }}>

            {/* ── Mobile backdrop ── */}
            <div
                className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
                onClick={closeSidebar}
            />

            {/* ══ SIDEBAR ══ */}
            <aside className={`sidebar-anim resp-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`} style={{
                width: '240px', backgroundColor: '#2b1644',
                display: 'flex', flexDirection: 'column',
                padding: '24px 16px', flexShrink: 0,
                height: '100vh', position: 'sticky', top: 0, overflowY: 'auto',
                boxShadow: '4px 0 24px rgba(0,0,0,0.2)',
            }}>
                {/* Logo */}
                <div className="sidebar-logo-wrap" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '36px', padding: '0 6px' }}>
                    <div className="logo-pulse" style={{ background: '#4f46e5', padding: '8px', borderRadius: '10px', display: 'flex', flexShrink: 0 }}>
                        <UserCheck size={18} color="white" />
                    </div>
                    <span className="sidebar-logo-text" style={{ fontWeight: '800', fontSize: '1rem', color: 'white', letterSpacing: '0.3px', whiteSpace: 'nowrap' }}>
                        STUDENT PRO
                    </span>
                </div>

                <p className="sidebar-menu-label" style={{ fontSize: '10px', color: '#6366f1', fontWeight: 700, letterSpacing: '1px', padding: '0 10px', marginBottom: '8px' }}>
                    MENU
                </p>

                <nav style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div onClick={() => { navigate('/dashboard'); closeSidebar(); }} style={{
                        display: 'flex', alignItems: 'center', gap: '12px',
                        padding: '11px 12px', cursor: 'pointer', borderRadius: '10px',
                        background: 'rgba(99,102,241,0.22)', color: 'white',
                        fontSize: '13px', fontWeight: 600, borderLeft: '3px solid #818cf8',
                    }}>
                        <LayoutDashboard size={17} flexShrink={0} />
                        <span className="sidebar-label">Dashboard</span>
                    </div>
                    <div onClick={() => { navigate('/students'); closeSidebar(); }} className="nav-item-hover" style={{
                        display: 'flex', alignItems: 'center', gap: '12px',
                        padding: '11px 12px', cursor: 'pointer', borderRadius: '10px',
                        color: '#a5b4fc', fontSize: '13px', fontWeight: 500, background: 'transparent',
                    }}>
                        <Users size={17} style={{ flexShrink: 0 }} />
                        <span className="sidebar-label">Students</span>
                    </div>
                    <div onClick={() => { navigate('/courses'); closeSidebar(); }} className="nav-item-hover" style={{
                        display: 'flex', alignItems: 'center', gap: '12px',
                        padding: '11px 12px', cursor: 'pointer', borderRadius: '10px',
                        color: '#a5b4fc', fontSize: '13px', fontWeight: 500, background: 'transparent',
                    }}>
                        <BookOpen size={17} style={{ flexShrink: 0 }} />
                        <span className="sidebar-label">Courses</span>
                    </div>
                </nav>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px' }}>
                    <button
                        onClick={handleLogout}
                        className="sidebar-logout-btn"
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(248,113,113,0.12)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
                        style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', padding: '10px 12px', width: '100%', borderRadius: '10px', fontWeight: 500, transition: 'all 0.2s ease' }}
                    >
                        <LogOut size={16} style={{ flexShrink: 0 }} />
                        <span className="sidebar-logout-text">Logout</span>
                    </button>
                </div>
            </aside>

            {/* ══ MAIN ══ */}
            <main className="resp-main-content" style={{ flex: 1, overflowY: 'auto', minWidth: 0 }}>
                {/* Navbar row — hamburger injected here on mobile */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0 14px' }}>
                    <button className="hamburger-btn" onClick={() => setSidebarOpen(o => !o)} aria-label="Toggle menu">
                        {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>
                    <div style={{ flex: 1 }}>
                        <Navbar />
                    </div>
                </div>

                <div className="resp-main-pad" style={{ padding: '28px 30px', display: 'flex', flexDirection: 'column', gap: '22px' }}>

                    {/* Header */}
                    <header className="header-anim">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                            <Sparkles size={16} color="#818cf8" />
                            <h1 style={{ color: '#1e1b4b', fontWeight: '800', margin: 0, fontSize: '22px' }}>Dashboard Overview</h1>
                        </div>
                        <p style={{ color: '#6b7280', margin: 0, fontSize: '13px', paddingLeft: '24px' }}>
                            Welcome back! Here's what's happening today.
                        </p>
                    </header>

                    {/* ── STAT CARDS ── */}
                    <section className="resp-stat-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>

                        <div className="stat-card-purple"
                            onClick={() => navigate('/students')}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-7px) scale(1.015)'; e.currentTarget.style.boxShadow = '0 22px 44px rgba(79,70,229,0.4)'; }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0) scale(1)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(79,70,229,0.25)'; }}
                            style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 55%, #a855f7 100%)', borderRadius: '20px', padding: '24px 26px', display: 'flex', alignItems: 'center', gap: '20px', color: 'white', cursor: 'pointer', transition: 'transform 0.3s cubic-bezier(0.22,1,0.36,1), box-shadow 0.3s ease', boxShadow: '0 6px 20px rgba(79,70,229,0.25)', position: 'relative', overflow: 'hidden' }}
                        >
                            <ShimmerStripe delay="0s" />
                            <div className="float-icon" style={{ background: 'rgba(255,255,255,0.22)', borderRadius: '16px', width: '58px', height: '58px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <GraduationCap size={28} color="white" />
                            </div>
                            <div style={{ minWidth: 0 }}>
                                <p style={{ margin: '0 0 4px', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px', opacity: 0.8 }}>Total Students</p>
                                <p className="stat-number resp-stat-number" style={{ margin: '0 0 10px', fontSize: '34px', fontWeight: 800, lineHeight: 1 }}>
                                    <AnimatedNumber target={data.stats.totalStudents} />
                                </p>
                                <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '20px', fontWeight: 600, whiteSpace: 'nowrap' }}>
                                    ▲ View Students →
                                </span>
                            </div>
                        </div>

                        <div className="stat-card-teal"
                            onClick={() => navigate('/courses')}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-7px) scale(1.015)'; e.currentTarget.style.boxShadow = '0 22px 44px rgba(13,148,136,0.4)'; }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0) scale(1)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(13,148,136,0.25)'; }}
                            style={{ background: 'linear-gradient(135deg, #0d9488 0%, #0891b2 55%, #0ea5e9 100%)', borderRadius: '20px', padding: '24px 26px', display: 'flex', alignItems: 'center', gap: '20px', color: 'white', cursor: 'pointer', transition: 'transform 0.3s cubic-bezier(0.22,1,0.36,1), box-shadow 0.3s ease', boxShadow: '0 6px 20px rgba(13,148,136,0.25)', position: 'relative', overflow: 'hidden' }}
                        >
                            <ShimmerStripe delay="0.9s" />
                            <div className="float-icon" style={{ background: 'rgba(255,255,255,0.22)', borderRadius: '16px', width: '58px', height: '58px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <BookOpen size={28} color="white" />
                            </div>
                            <div style={{ minWidth: 0 }}>
                                <p style={{ margin: '0 0 4px', fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px', opacity: 0.8 }}>Courses Offered</p>
                                <p className="stat-number resp-stat-number" style={{ margin: '0 0 10px', fontSize: '34px', fontWeight: 800, lineHeight: 1 }}>
                                    <AnimatedNumber target={data.stats.totalCourses} />
                                </p>
                                <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '20px', fontWeight: 600, whiteSpace: 'nowrap' }}>
                                    ▲ View Courses →
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* ── WEATHER ── */}
                    <section className="weather-section resp-weather-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '16px' }}>
                        <WeatherWidget onCityChange={handleCityChange} />
                        <ForecastDisplay city={weatherCity} />
                    </section>

                    {/* ── CHARTS ── */}
                    <section className="charts-section resp-charts-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div className="dash-card-hover" style={{ background: 'white', padding: '22px', borderRadius: '18px', boxShadow: '0 1px 8px rgba(0,0,0,0.07)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
                                <div style={{ background: '#ede9fe', padding: '6px', borderRadius: '8px', display: 'flex' }}>
                                    <BarChart3 size={15} color="#4f46e5" />
                                </div>
                                <h4 style={{ margin: 0, color: '#1e1b4b', fontSize: '13px', fontWeight: 700 }}>Enrollment Trends</h4>
                            </div>
                            <EnrollmentChart data={data.enrollmentTrends} />
                        </div>
                        <div className="dash-card-hover" style={{ background: 'white', padding: '22px', borderRadius: '18px', boxShadow: '0 1px 8px rgba(0,0,0,0.07)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
                                <div style={{ background: '#e0f2fe', padding: '6px', borderRadius: '8px', display: 'flex' }}>
                                    <PieIcon size={15} color="#0891b2" />
                                </div>
                                <h4 style={{ margin: 0, color: '#1e1b4b', fontSize: '13px', fontWeight: 700 }}>Course Distribution</h4>
                            </div>
                            <CourseDistribution data={data.courseDistribution} />
                        </div>
                    </section>

                    {/* ── BOTTOM ROW ── */}
                    <section className="bottom-section resp-bottom-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
                        <div className="dash-card-hover" style={{ background: 'white', padding: '22px', borderRadius: '18px', boxShadow: '0 1px 8px rgba(0,0,0,0.07)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
                                <div style={{ background: '#d1fae5', padding: '6px', borderRadius: '8px', display: 'flex' }}>
                                    <TrendingUp size={15} color="#059669" />
                                </div>
                                <h4 style={{ margin: 0, color: '#1e1b4b', fontSize: '13px', fontWeight: 700 }}>Attendance History</h4>
                            </div>
                            <AttendanceChart data={data.attendance} />
                        </div>

                        <div className="dash-card-hover" style={{ background: 'white', padding: '22px', borderRadius: '18px', boxShadow: '0 1px 8px rgba(0,0,0,0.07)', overflowX: 'auto' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
                                <h4 style={{ margin: 0, color: '#1e1b4b', fontSize: '13px', fontWeight: 700 }}>Recent Enrollments</h4>
                                <span className="view-all-btn" onClick={() => navigate('/students')} style={{ fontSize: '10px', background: '#f3f4f6', color: '#4f46e5', padding: '4px 12px', borderRadius: '20px', cursor: 'pointer', fontWeight: 700 }}>
                                    View all →
                                </span>
                            </div>
                            <div className="resp-table-wrap">
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '2px solid #f1f5f9' }}>
                                            <th style={{ padding: '8px 6px', color: '#94a3b8', fontWeight: 700, textAlign: 'left', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '10px' }}>Name</th>
                                            <th style={{ padding: '8px 6px', color: '#94a3b8', fontWeight: 700, textAlign: 'left', textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '10px' }}>Course</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.recentStudents.map((s, i) => (
                                            <tr key={i} className="recent-row-hover" style={{ borderBottom: '1px solid #f8fafc' }}>
                                                <td className="row-name" style={{ padding: '11px 6px', color: '#1e293b', fontWeight: 600, transition: 'color 0.15s' }}>
                                                    {s.first_name} {s.last_name}
                                                </td>
                                                <td style={{ padding: '11px 6px' }}>
                                                    <span style={{ background: '#ede9fe', color: '#6d28d9', padding: '3px 9px', borderRadius: '20px', fontSize: '10px', fontWeight: 600 }}>
                                                        {s.course?.course_name || 'N/A'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>

                </div>
            </main>
        </div>
    );
};

export default Dashboard;