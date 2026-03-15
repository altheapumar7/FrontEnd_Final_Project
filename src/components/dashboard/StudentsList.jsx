import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import API from '../services/api';
import Navbar from '../common/Navbar';
import LoadingSpinner from '../common/LoadingSpinner';
import { 
    LayoutDashboard, Users, BookOpen,
    LogOut, UserCheck, 
    UserPlus, Trash2, Pencil, Search, X, Menu,
    GraduationCap, Mail, Venus, Mars,
} from 'lucide-react';

/* ── Inject styles once ── */
const injectStyles = () => {
    if (document.getElementById('students-styles')) return;
    const s = document.createElement('style');
    s.id = 'students-styles';
    s.textContent = `
        @keyframes fadeUp {
            from { opacity: 0; transform: translateY(16px); }
            to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes modalIn {
            from { opacity: 0; transform: scale(0.94) translateY(12px); }
            to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        .sl-page-enter { animation: fadeUp 0.45s cubic-bezier(0.22,1,0.36,1) both; }
        .sl-card-enter { animation: fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) both; animation-delay: 0.1s; }
        .sl-modal-enter { animation: modalIn 0.3s cubic-bezier(0.22,1,0.36,1) both; }

        .student-row { transition: background 0.15s ease; }
        .student-row:hover { background: rgba(99,102,241,0.04) !important; }
        .student-row:hover .student-name { color: #4f46e5 !important; }

        .action-btn { transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease; }
        .action-btn:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.12); }

        .add-btn-sl { transition: transform 0.2s ease, box-shadow 0.2s ease; }
        .add-btn-sl:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(79,70,229,0.35) !important; }

        .search-box-sl input:focus { border-color: #5d6797 !important; }

        .input-sl:focus {
            border-color: #818cf8 !important;
            box-shadow: 0 0 0 3px rgba(99,102,241,0.15) !important;
        }

        .nav-item-sl { transition: background 0.18s, padding-left 0.18s; }
        .nav-item-sl:hover { background: rgba(255,255,255,0.07) !important; padding-left: 18px !important; }

        /* Gender avatar gradient */
        .avatar-male   { background: linear-gradient(135deg, #667eea, #764ba2); }
        .avatar-female { background: linear-gradient(135deg, #f093fb, #f5576c); }

        /* Scrollbar */
        .sl-table-wrap::-webkit-scrollbar { height: 5px; }
        .sl-table-wrap::-webkit-scrollbar-thumb { background: #99a2c7; border-radius: 10px; }
    `;
    document.head.appendChild(s);
};

/* ── Avatar initials ── */
const Avatar = ({ first, last, gender }) => {
    const initials = `${first?.[0] || ''}${last?.[0] || ''}`.toUpperCase();
    return (
        <div className={gender === 'Female' ? 'avatar-female' : 'avatar-male'}
            style={{ width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'white', fontWeight: 800, fontSize: '13px', letterSpacing: '0.5px' }}>
            {initials}
        </div>
    );
};

/* ════════════════════════════════════════════════════════ */
const StudentsList = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);
    const [formError, setFormError] = useState(null);
    const [formData, setFormData] = useState({
        first_name: '', last_name: '', email: '',
        gender: 'Male', course_id: '', birthdate: ''
    });

    useEffect(() => { injectStyles(); fetchStudents(); fetchCourses(); }, []);

    const fetchStudents = async () => {
        try { setLoading(true); const res = await API.get('/students'); setStudents(res.data || []); }
        catch (err) { console.error(err); } finally { setLoading(false); }
    };
    const fetchCourses = async () => {
        try { const res = await API.get('/courses'); setCourses(res.data || []); }
        catch (err) { console.error(err); }
    };

    const getNavStyle = (path) => ({
        display: 'flex', alignItems: 'center', gap: '12px',
        padding: '11px 12px', cursor: 'pointer', borderRadius: '10px',
        background: location.pathname === path ? 'rgba(99,102,241,0.22)' : 'transparent',
        color: location.pathname === path ? 'white' : '#a5b4fc',
        fontSize: '13px', fontWeight: location.pathname === path ? 600 : 500,
        borderLeft: location.pathname === path ? '3px solid #818cf8' : '3px solid transparent',
    });
    const closeSidebar = () => setSidebarOpen(false);

    const openAddModal = () => {
        setIsEditing(false); setEditId(null); setFormError(null);
        setFormData({ first_name: '', last_name: '', email: '', gender: 'Male', course_id: courses[0]?.id || '', birthdate: '' });
        setShowModal(true);
    };
    const openEditModal = (student) => {
        setIsEditing(true); setEditId(student.id); setFormError(null);
        setFormData({ first_name: student.first_name, last_name: student.last_name, email: student.email, gender: student.gender, course_id: student.course_id || student.course?.id || '', birthdate: student.birthdate || '' });
        setShowModal(true);
    };
    const closeModal = () => {
        setShowModal(false); setIsEditing(false); setEditId(null); setFormError(null);
        setFormData({ first_name: '', last_name: '', email: '', gender: 'Male', course_id: '', birthdate: '' });
    };
    const handleSubmit = async (e) => {
        e.preventDefault(); setFormError(null);
        const payload = { ...formData, course_id: parseInt(formData.course_id, 10), enrollment_date: new Date().toISOString().split('T')[0] };
        try {
            if (isEditing) { const res = await API.put(`/students/${editId}`, payload); setStudents(students.map(s => s.id === editId ? res.data : s)); }
            else { const res = await API.post('/students', payload); setStudents(prev => [res.data, ...prev]); }
            closeModal();
        } catch (err) {
            if (err.response?.data?.errors) setFormError(Object.values(err.response.data.errors).flat().join(' • '));
            else setFormError(err.response?.data?.message || 'Failed to save student.');
        }
    };
    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this student?")) {
            try { await API.delete(`/students/${id}`); setStudents(students.filter(s => s.id !== id)); }
            catch { alert("Error deleting student"); }
        }
    };
    const handleLogout = () => {
        if (window.confirm("Logout?")) { localStorage.removeItem('token'); navigate('/'); }
    };

    const filteredStudents = Array.isArray(students) ? students.filter(s =>
        (s.first_name + " " + s.last_name).toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.email.toLowerCase().includes(searchTerm.toLowerCase())
    ) : [];

    const maleCount   = students.filter(s => s.gender === 'Male').length;
    const femaleCount = students.filter(s => s.gender === 'Female').length;

    if (loading) return <LoadingSpinner />;

    return (
        <div style={{ display: 'flex', backgroundColor: '#f0f2f8', height: '100vh', overflow: 'hidden', fontFamily: "'Inter', sans-serif" }}>

            {/* Backdrop */}
            <div className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`} onClick={closeSidebar} />

            {/* ══ SIDEBAR ══ */}
            <aside className={`resp-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`} style={{
                width: '240px', backgroundColor: '#2b1644', display: 'flex', flexDirection: 'column',
                padding: '24px 16px', flexShrink: 0, height: '100vh', position: 'sticky', top: 0,
                overflowY: 'auto', boxShadow: '4px 0 24px rgba(0,0,0,0.2)',
            }}>
                <div className="sidebar-logo-wrap" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '36px', padding: '0 6px' }}>
                    <div style={{ background: '#4f46e5', padding: '8px', borderRadius: '10px', display: 'flex', flexShrink: 0 }}>
                        <UserCheck size={18} color="white" />
                    </div>
                    <span className="sidebar-logo-text" style={{ fontWeight: '800', fontSize: '1rem', color: 'white', letterSpacing: '0.3px', whiteSpace: 'nowrap' }}>
                        STUDENT PRO
                    </span>
                </div>
                <p className="sidebar-menu-label" style={{ fontSize: '10px', color: '#6366f1', fontWeight: 700, letterSpacing: '1px', padding: '0 10px', marginBottom: '8px' }}>MENU</p>
                <nav style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {[
                        { path: '/dashboard', icon: <LayoutDashboard size={17} style={{ flexShrink: 0 }} />, label: 'Dashboard' },
                        { path: '/students',  icon: <Users         size={17} style={{ flexShrink: 0 }} />, label: 'Students'  },
                        { path: '/courses',   icon: <BookOpen      size={17} style={{ flexShrink: 0 }} />, label: 'Courses'   },
                    ].map(({ path, icon, label }) => (
                        <div key={path} onClick={() => { navigate(path); closeSidebar(); }} className="nav-item-sl" style={getNavStyle(path)}>
                            {icon} <span className="sidebar-label">{label}</span>
                        </div>
                    ))}
                </nav>
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px' }}>
                    <button onClick={handleLogout} className="sidebar-logout-btn"
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(248,113,113,0.12)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'none'}
                        style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', padding: '10px 12px', width: '100%', borderRadius: '10px', fontWeight: 500, transition: 'all 0.2s' }}
                    >
                        <LogOut size={16} style={{ flexShrink: 0 }} /> <span className="sidebar-logout-text">Logout</span>
                    </button>
                </div>
            </aside>

            {/* ══ MAIN ══ */}
            <main className="resp-main-content" style={{ flex: 1, overflowY: 'auto', minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0 14px' }}>
                    <button className="hamburger-btn" onClick={() => setSidebarOpen(o => !o)} aria-label="Toggle menu">
                        {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>
                    <div style={{ flex: 1 }}><Navbar /></div>
                </div>

                <div className="resp-main-pad sl-page-enter" style={{ padding: '24px 30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

                    {/* ── PAGE HEADER ── */}
                    <div className="resp-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                                <div style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', padding: '9px', borderRadius: '12px', display: 'flex' }}>
                                    <GraduationCap size={18} color="white" />
                                </div>
                                <h1 style={{ margin: 0, color: '#1e1b4b', fontSize: '22px', fontWeight: '800' }}>Students Directory</h1>
                            </div>
                            <p style={{ margin: '0 0 0 40px', color: '#6b7280', fontSize: '13px' }}>
                                Manage all enrolled students
                            </p>
                        </div>
                        <button onClick={openAddModal} className="add-btn-sl resp-header-actions"
                            style={{ display: 'flex', alignItems: 'center', gap: '9px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', color: 'white', border: 'none', padding: '12px 20px', borderRadius: '12px', cursor: 'pointer', fontWeight: 700, fontSize: '13px', boxShadow: '0 4px 12px rgba(79,70,229,0.3)', whiteSpace: 'nowrap' }}>
                            <UserPlus size={16} /> Add Student
                        </button>
                    </div>

                    {/* ── STAT MINI CARDS ── */}
                    <div className="resp-stat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px' }}>
                        {[
                            { label: 'Total Students', value: students.length, color: '#4f46e5', bg: 'linear-gradient(135deg, #4f46e5, #7c3aed)', icon: <Users size={20} color="white" /> },
                            { label: 'Male', value: maleCount, color: '#0891b2', bg: 'linear-gradient(135deg, #0891b2, #0d9488)', icon: <Mars size={20} color="white" /> },
                            { label: 'Female', value: femaleCount, color: '#db2777', bg: 'linear-gradient(135deg, #db2777, #9333ea)', icon: <Venus size={20} color="white" /> },
                        ].map((stat, i) => (
                            <div key={i} style={{ background: 'white', borderRadius: '16px', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)', border: '1px solid #e8eaf0' }}>
                                <div style={{ background: stat.bg, padding: '10px', borderRadius: '12px', display: 'flex', flexShrink: 0 }}>
                                    {stat.icon}
                                </div>
                                <div>
                                    <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.6px' }}>{stat.label}</p>
                                    <p style={{ margin: '2px 0 0', fontSize: '26px', fontWeight: 800, color: '#1e1b4b', lineHeight: 1 }}>{stat.value}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* ── TABLE CARD ── */}
                    <div className="sl-card-enter" style={{ background: 'white', borderRadius: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', border: '1px solid #e8eaf0', overflow: 'hidden' }}>

                        {/* Card header */}
                        <div style={{ padding: '18px 24px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, #fafafe 0%, #f5f3ff 100%)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 0 3px rgba(16,185,129,0.2)' }} />
                                <span style={{ fontWeight: 700, fontSize: '14px', color: '#1e1b4b' }}>All Students</span>
                                <span style={{ background: '#ede9fe', color: '#6d28d9', fontSize: '11px', fontWeight: 700, padding: '2px 9px', borderRadius: '20px' }}>
                                    {filteredStudents.length}
                                </span>
                            </div>

                            {/* Search */}
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                                <Search size={14} style={{ position: 'absolute', left: '12px', color: '#a5b4fc', pointerEvents: 'none' }} />
                                <input
                                    type="text"
                                    placeholder="Search name or email..."
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                    style={{ padding: '9px 36px 9px 34px', borderRadius: '10px', border: '1.5px solid #e2e8f0', fontSize: '13px', width: '240px', outline: 'none', backgroundColor: 'white', color: '#1e293b', transition: 'border-color 0.2s' }}
                                    onFocus={e => e.target.style.borderColor = '#a5b4fc'}
                                    onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                                />
                                {searchTerm && (
                                    <X size={13} onClick={() => setSearchTerm('')} style={{ position: 'absolute', right: '10px', color: '#94a3b8', cursor: 'pointer' }} />
                                )}
                            </div>
                        </div>

                        {/* Table */}
                        <div className="sl-table-wrap resp-table-wrap" style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '620px' }}>
                                <thead>
                                    <tr style={{ background: '#fafafe', borderBottom: '1px solid #f1f5f9' }}>
                                        {['#', 'Student', 'Email', 'Gender', 'Course', 'Actions'].map((h, i) => (
                                            <th key={i} style={{ padding: '12px 16px', color: '#94a3b8', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', textAlign: i === 5 ? 'center' : 'left', whiteSpace: 'nowrap' }}>
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredStudents.length > 0 ? filteredStudents.map((s, i) => (
                                        <tr key={s.id || i} className="student-row" style={{ borderBottom: '1px solid #f8fafc' }}>
                                            <td style={{ padding: '14px 16px', color: '#cbd5e1', fontSize: '12px', fontWeight: 600 }}>{String(i + 1).padStart(2, '0')}</td>
                                            <td style={{ padding: '14px 16px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <Avatar first={s.first_name} last={s.last_name} gender={s.gender} />
                                                    <div>
                                                        <p className="student-name" style={{ margin: 0, fontWeight: 700, color: '#1e293b', fontSize: '13px', transition: 'color 0.15s', whiteSpace: 'nowrap' }}>
                                                            {s.first_name} {s.last_name}
                                                        </p>
                                                        <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#94a3b8' }}>
                                                            ID #{s.id}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td style={{ padding: '14px 16px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    <Mail size={12} color="#a5b4fc" />
                                                    <span style={{ fontSize: '13px', color: '#64748b' }}>{s.email}</span>
                                                </div>
                                            </td>
                                            <td style={{ padding: '14px 16px' }}>
                                                <span style={{
                                                    display: 'inline-flex', alignItems: 'center', gap: '5px',
                                                    padding: '4px 11px', borderRadius: '20px', fontSize: '11px', fontWeight: 700,
                                                    background: s.gender === 'Male' ? 'rgba(99,102,241,0.1)' : 'rgba(236,72,153,0.1)',
                                                    color: s.gender === 'Male' ? '#4f46e5' : '#db2777',
                                                }}>
                                                    {s.gender === 'Male' ? <Mars size={11} /> : <Venus size={11} />}
                                                    {s.gender}
                                                </span>
                                            </td>
                                            <td style={{ padding: '14px 16px' }}>
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '4px 11px', borderRadius: '20px', fontSize: '11px', fontWeight: 600, background: 'rgba(14,165,233,0.1)', color: '#0284c7' }}>
                                                    <BookOpen size={11} />
                                                    {s.course?.course_name || 'N/A'}
                                                </span>
                                            </td>
                                            <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                                                <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                                    <button onClick={() => openEditModal(s)} className="action-btn" title="Edit"
                                                        style={{ display: 'flex', alignItems: 'center', gap: '5px', background: '#ede9fe', color: '#6d28d9', border: 'none', padding: '7px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>
                                                        <Pencil size={12} /> Edit
                                                    </button>
                                                    <button onClick={() => handleDelete(s.id)} className="action-btn" title="Delete"
                                                        style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(239,68,68,0.08)', color: '#ef4444', border: 'none', padding: '7px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>
                                                        <Trash2 size={12} /> Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="6" style={{ padding: '60px', textAlign: 'center' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                                                    <div style={{ background: '#f1f5f9', padding: '18px', borderRadius: '50%' }}>
                                                        <Users size={28} color="#cbd5e1" />
                                                    </div>
                                                    <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px', fontWeight: 600 }}>
                                                        {searchTerm ? `No results for "${searchTerm}"` : 'No students yet'}
                                                    </p>
                                                    <p style={{ margin: 0, color: '#cbd5e1', fontSize: '12px' }}>
                                                        {searchTerm ? 'Try a different keyword' : 'Click Add Student to get started'}
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>

            {/* ══ MODAL ══ */}
            {showModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(2,6,23,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(8px)', padding: '16px' }}>
                    <div className="sl-modal-enter" style={{ background: 'linear-gradient(160deg, #1e1b4b 0%, #1e293b 100%)', padding: '0', borderRadius: '22px', width: '100%', maxWidth: '480px', border: '1px solid rgba(99,102,241,0.2)', boxShadow: '0 32px 64px rgba(0,0,0,0.4)', overflow: 'hidden' }}>

                        {/* Modal header banner */}
                        <div style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ background: 'rgba(255,255,255,0.2)', padding: '8px', borderRadius: '10px', display: 'flex' }}>
                                    <UserPlus size={18} color="white" />
                                </div>
                                <div>
                                    <h2 style={{ margin: 0, fontSize: '16px', color: 'white', fontWeight: 800 }}>
                                        {isEditing ? 'Edit Student' : 'Add New Student'}
                                    </h2>
                                    <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.7)' }}>
                                        {isEditing ? 'Update student information' : 'Fill in the details below'}
                                    </p>
                                </div>
                            </div>
                            <button onClick={closeModal} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', cursor: 'pointer', borderRadius: '8px', padding: '6px', display: 'flex', transition: 'background 0.15s' }}
                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.25)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}>
                                <X size={16} />
                            </button>
                        </div>

                        {/* Modal body */}
                        <div style={{ padding: '24px' }}>
                            {formError && (
                                <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', padding: '10px 14px', marginBottom: '16px', fontSize: '12px', color: '#fca5a5', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                                    <span style={{ fontSize: '14px', flexShrink: 0 }}>⚠️</span> {formError}
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                <div style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
                                    <div style={{ flex: 1 }}>
                                        <label style={labelStyle}>First Name</label>
                                        <input className="input-sl" style={inputStyle} placeholder="Juan" required value={formData.first_name} onChange={e => setFormData({ ...formData, first_name: e.target.value })} />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <label style={labelStyle}>Last Name</label>
                                        <input className="input-sl" style={inputStyle} placeholder="dela Cruz" required value={formData.last_name} onChange={e => setFormData({ ...formData, last_name: e.target.value })} />
                                    </div>
                                </div>
                                <div style={{ marginBottom: '14px' }}>
                                    <label style={labelStyle}>Email Address</label>
                                    <input className="input-sl" style={inputStyle} type="email" placeholder="juan@email.com" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                                </div>
                                <div style={{ marginBottom: '14px' }}>
                                    <label style={labelStyle}>Birthdate</label>
                                    <input className="input-sl" style={inputStyle} type="date" required value={formData.birthdate} onChange={e => setFormData({ ...formData, birthdate: e.target.value })} />
                                </div>
                                <div style={{ display: 'flex', gap: '10px', marginBottom: '22px' }}>
                                    <div style={{ flex: 1 }}>
                                        <label style={labelStyle}>Gender</label>
                                        <select className="input-sl" style={inputStyle} value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value })}>
                                            <option value="Male" style={{ background: '#1e293b' }}>Male</option>
                                            <option value="Female" style={{ background: '#1e293b' }}>Female</option>
                                        </select>
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <label style={labelStyle}>Course</label>
                                        <select className="input-sl" style={inputStyle} value={formData.course_id} onChange={e => setFormData({ ...formData, course_id: e.target.value })} required>
                                            <option value="" disabled style={{ background: '#1e293b' }}>Select course</option>
                                            {courses.map(c => <option key={c.id} value={c.id} style={{ background: '#1e293b' }}>{c.course_name}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button type="submit"
                                        style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', color: 'white', border: 'none', borderRadius: '11px', cursor: 'pointer', fontWeight: 700, fontSize: '13px', boxShadow: '0 4px 14px rgba(79,70,229,0.35)' }}>
                                        {isEditing ? '✓ Update Student' : '+ Save Student'}
                                    </button>
                                    <button type="button" onClick={closeModal}
                                        style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.05)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '11px', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}>
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const labelStyle = { display: 'block', fontSize: '10px', fontWeight: 700, color: '#64748b', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.6px' };
const inputStyle = { width: '100%', padding: '10px 13px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1.5px solid rgba(255,255,255,0.08)', outline: 'none', fontSize: '13px', boxSizing: 'border-box', color: 'white', transition: 'border-color 0.2s, box-shadow 0.2s' };

export default StudentsList;