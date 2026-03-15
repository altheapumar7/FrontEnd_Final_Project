import React, { useEffect, useState } from 'react';
import API from '../services/api';
import Navbar from '../common/Navbar';
import LoadingSpinner from '../common/LoadingSpinner';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
    LayoutDashboard, Users, BookOpen, 
    UserCheck, Plus, Search, Trash2, Edit, 
    LogOut, Menu, X, GraduationCap, Library,
} from 'lucide-react';

/* ── Inject styles once ── */
const injectStyles = () => {
    if (document.getElementById('courses-styles')) return;
    const s = document.createElement('style');
    s.id = 'courses-styles';
    s.textContent = `
        @keyframes fadeUpCl {
            from { opacity: 0; transform: translateY(18px); }
            to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes modalInCl {
            from { opacity: 0; transform: scale(0.94) translateY(14px); }
            to   { opacity: 1; transform: scale(1) translateY(0); }
        }
        .cl-page-enter  { animation: fadeUpCl 0.45s cubic-bezier(0.22,1,0.36,1) both; }
        .cl-card-enter  { animation: fadeUpCl 0.5s  cubic-bezier(0.22,1,0.36,1) both; animation-delay: 0.1s; }
        .cl-modal-enter { animation: modalInCl 0.3s cubic-bezier(0.22,1,0.36,1) both; }

        .course-row { transition: background 0.15s ease, transform 0.15s ease; }
        .course-row:hover { background: rgba(79,70,229,0.04) !important; }
        .course-row:hover .course-name-text { color: #4f46e5 !important; }
        .course-row:hover .course-icon-wrap { background: linear-gradient(135deg, #4f46e5, #7c3aed) !important; }
        .course-row:hover .course-icon-wrap svg { color: white !important; }

        .cl-action-btn { transition: transform 0.15s ease, box-shadow 0.15s ease; }
        .cl-action-btn:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.12); }

        .cl-add-btn { transition: transform 0.2s ease, box-shadow 0.2s ease; }
        .cl-add-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(79,70,229,0.35) !important; }

        .cl-input:focus {
            border-color: #818cf8 !important;
            box-shadow: 0 0 0 3px rgba(99,102,241,0.15) !important;
        }
        .nav-item-cl { transition: background 0.18s, padding-left 0.18s; }
        .nav-item-cl:hover { background: rgba(255,255,255,0.07) !important; padding-left: 18px !important; }

        .cl-table-wrap::-webkit-scrollbar { height: 5px; }
        .cl-table-wrap::-webkit-scrollbar-thumb { background: #c7d2fe; border-radius: 10px; }

        /* Course color dots cycling */
        .dot-0 { background: linear-gradient(135deg, #4f46e5, #7c3aed); }
        .dot-1 { background: linear-gradient(135deg, #0d9488, #0891b2); }
        .dot-2 { background: linear-gradient(135deg, #db2777, #9333ea); }
        .dot-3 { background: linear-gradient(135deg, #ea580c, #d97706); }
        .dot-4 { background: linear-gradient(135deg, #16a34a, #0d9488); }
        .dot-5 { background: linear-gradient(135deg, #2563eb, #7c3aed); }
    `;
    document.head.appendChild(s);
};

/* ── Color cycling for course cards ── */
const COURSE_COLORS = [
    { bg: 'rgba(79,70,229,0.08)',  color: '#4f46e5',  gradient: 'linear-gradient(135deg, #4f46e5, #7c3aed)' },
    { bg: 'rgba(13,148,136,0.08)', color: '#0d9488',  gradient: 'linear-gradient(135deg, #0d9488, #0891b2)' },
    { bg: 'rgba(219,39,119,0.08)', color: '#db2777',  gradient: 'linear-gradient(135deg, #db2777, #9333ea)' },
    { bg: 'rgba(234,88,12,0.08)',  color: '#ea580c',  gradient: 'linear-gradient(135deg, #ea580c, #d97706)' },
    { bg: 'rgba(22,163,74,0.08)',  color: '#16a34a',  gradient: 'linear-gradient(135deg, #16a34a, #0d9488)' },
    { bg: 'rgba(37,99,235,0.08)',  color: '#2563eb',  gradient: 'linear-gradient(135deg, #2563eb, #7c3aed)' },
];

/* ════════════════════════════════════════════════════════ */
const CoursesList = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingCourse, setEditingCourse] = useState(null); // null = add, object = edit
    const [courseName, setCourseName] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => { injectStyles(); fetchCourses(); }, []);

    const fetchCourses = async () => {
        try { const res = await API.get('/courses'); setCourses(Array.isArray(res.data) ? res.data : []); }
        catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const openAddModal = () => {
        setEditingCourse(null); setCourseName(''); setShowModal(true);
    };
    const openEditModal = (course) => {
        setEditingCourse(course); setCourseName(course.course_name); setShowModal(true);
    };
    const closeModal = () => {
        setShowModal(false); setEditingCourse(null); setCourseName('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!courseName.trim()) return;
        setIsSubmitting(true);
        try {
            if (editingCourse) {
                await API.put(`/courses/${editingCourse.id}`, { course_name: courseName.trim() });
            } else {
                await API.post('/courses', { course_name: courseName.trim() });
            }
            closeModal();
            fetchCourses();
        } catch (err) {
            console.error(err);
            alert(editingCourse ? "Failed to update course." : "Failed to add course. It may already exist.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Delete this course? Students enrolled may be affected.")) {
            try { await API.delete(`/courses/${id}`); setCourses(courses.filter(c => c.id !== id)); }
            catch { alert("Failed to delete course."); }
        }
    };

    const handleLogout = () => {
        if (window.confirm("Logout?")) { localStorage.removeItem('token'); navigate('/'); }
    };
    const closeSidebar = () => setSidebarOpen(false);

    const getNavStyle = (path) => ({
        display: 'flex', alignItems: 'center', gap: '12px',
        padding: '11px 12px', cursor: 'pointer', borderRadius: '10px',
        background: location.pathname === path ? 'rgba(99,102,241,0.22)' : 'transparent',
        color: location.pathname === path ? 'white' : '#a5b4fc',
        fontSize: '13px', fontWeight: location.pathname === path ? 600 : 500,
        borderLeft: location.pathname === path ? '3px solid #818cf8' : '3px solid transparent',
    });

    const filteredCourses = courses.filter(c =>
        c.course_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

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
                        <div key={path} onClick={() => { navigate(path); closeSidebar(); }} className="nav-item-cl" style={getNavStyle(path)}>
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

                <div className="resp-main-pad cl-page-enter" style={{ padding: '24px 30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

                    {/* ── PAGE HEADER ── */}
                    <div className="resp-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                                <div style={{ background: 'linear-gradient(135deg, #0d9488, #0891b2)', padding: '9px', borderRadius: '12px', display: 'flex' }}>
                                    <Library size={18} color="white" />
                                </div>
                                <h1 style={{ margin: 0, color: '#1e1b4b', fontSize: '22px', fontWeight: '800' }}>Courses Offered</h1>
                            </div>
                            <p style={{ margin: '0 0 0 42px', color: '#6b7280', fontSize: '13px' }}>
                                Manage all academic programs
                            </p>
                        </div>
                        <button onClick={openAddModal} className="cl-add-btn resp-header-actions"
                            style={{ display: 'flex', alignItems: 'center', gap: '9px', background: 'linear-gradient(135deg, #0d9488, #0891b2)', color: 'white', border: 'none', padding: '12px 20px', borderRadius: '12px', cursor: 'pointer', fontWeight: 700, fontSize: '13px', boxShadow: '0 4px 12px rgba(13,148,136,0.3)', whiteSpace: 'nowrap' }}>
                            <Plus size={16} /> Add Course
                        </button>
                    </div>

                    {/* ── STAT MINI CARDS ── */}
                    <div className="resp-stat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px' }}>
                        {[
                            { label: 'Total Courses', value: courses.length, gradient: 'linear-gradient(135deg, #0d9488, #0891b2)', icon: <BookOpen size={20} color="white" /> },
                            { label: 'Showing', value: filteredCourses.length, gradient: 'linear-gradient(135deg, #4f46e5, #7c3aed)', icon: <GraduationCap size={20} color="white" /> },
                            { label: 'Filtered Out', value: courses.length - filteredCourses.length, gradient: 'linear-gradient(135deg, #64748b, #475569)', icon: <Search size={20} color="white" /> },
                        ].map((stat, i) => (
                            <div key={i} style={{ background: 'white', borderRadius: '16px', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)', border: '1px solid #e8eaf0' }}>
                                <div style={{ background: stat.gradient, padding: '10px', borderRadius: '12px', display: 'flex', flexShrink: 0 }}>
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
                    <div className="cl-card-enter" style={{ background: 'white', borderRadius: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', border: '1px solid #e8eaf0', overflow: 'hidden' }}>

                        {/* Card header */}
                        <div style={{ padding: '18px 24px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, #fafafe 0%, #f0fdfa 100%)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 0 3px rgba(16,185,129,0.2)' }} />
                                <span style={{ fontWeight: 700, fontSize: '14px', color: '#1e1b4b' }}>Active Programs</span>
                                <span style={{ background: '#ccfbf1', color: '#0d9488', fontSize: '11px', fontWeight: 700, padding: '2px 9px', borderRadius: '20px' }}>
                                    {filteredCourses.length}
                                </span>
                            </div>

                            {/* Search */}
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                                <Search size={14} style={{ position: 'absolute', left: '12px', color: '#5eead4', pointerEvents: 'none' }} />
                                <input
                                    type="text"
                                    placeholder="Search courses..."
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                    style={{ padding: '9px 36px 9px 34px', borderRadius: '10px', border: '1.5px solid #e2e8f0', fontSize: '13px', width: '220px', outline: 'none', backgroundColor: 'white', color: '#1e293b', transition: 'border-color 0.2s' }}
                                    onFocus={e => e.target.style.borderColor = '#5eead4'}
                                    onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                                />
                                {searchTerm && (
                                    <X size={13} onClick={() => setSearchTerm('')} style={{ position: 'absolute', right: '10px', color: '#94a3b8', cursor: 'pointer' }} />
                                )}
                            </div>
                        </div>

                        {/* Table */}
                        <div className="cl-table-wrap resp-table-wrap" style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '480px' }}>
                                <thead>
                                    <tr style={{ background: '#fafafe', borderBottom: '1px solid #f1f5f9' }}>
                                        {['#', 'Course Program', 'Actions'].map((h, i) => (
                                            <th key={i} style={{ padding: '12px 20px', color: '#94a3b8', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', textAlign: i === 2 ? 'right' : 'left', whiteSpace: 'nowrap' }}>
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredCourses.length > 0 ? filteredCourses.map((course, i) => {
                                        const clr = COURSE_COLORS[i % COURSE_COLORS.length];
                                        return (
                                            <tr key={course.id || i} className="course-row" style={{ borderBottom: '1px solid #f8fafc' }}>
                                                <td style={{ padding: '15px 20px', color: '#cbd5e1', fontSize: '12px', fontWeight: 600, width: '50px' }}>
                                                    {String(i + 1).padStart(2, '0')}
                                                </td>
                                                <td style={{ padding: '15px 20px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                                        {/* Color icon */}
                                                        <div className="course-icon-wrap" style={{ background: clr.bg, padding: '10px', borderRadius: '12px', display: 'flex', transition: 'background 0.2s', flexShrink: 0 }}>
                                                            <BookOpen size={17} color={clr.color} />
                                                        </div>
                                                        <div>
                                                            <p className="course-name-text" style={{ margin: 0, fontWeight: 700, color: '#1e293b', fontSize: '14px', transition: 'color 0.15s' }}>
                                                                {course.course_name}
                                                            </p>
                                                            <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#94a3b8' }}>
                                                                Program ID #{course.id}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                        <button onClick={() => openEditModal(course)} className="cl-action-btn"
                                                            style={{ display: 'flex', alignItems: 'center', gap: '5px', background: '#ede9fe', color: '#6d28d9', border: 'none', padding: '7px 13px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>
                                                            <Edit size={12} /> Edit
                                                        </button>
                                                        <button onClick={() => handleDelete(course.id)} className="cl-action-btn"
                                                            style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(239,68,68,0.08)', color: '#ef4444', border: 'none', padding: '7px 13px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>
                                                            <Trash2 size={12} /> Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    }) : (
                                        <tr>
                                            <td colSpan="3" style={{ padding: '60px', textAlign: 'center' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                                                    <div style={{ background: '#f0fdfa', padding: '18px', borderRadius: '50%' }}>
                                                        <BookOpen size={28} color="#5eead4" />
                                                    </div>
                                                    <p style={{ margin: 0, color: '#94a3b8', fontSize: '14px', fontWeight: 600 }}>
                                                        {searchTerm ? `No results for "${searchTerm}"` : 'No courses yet'}
                                                    </p>
                                                    <p style={{ margin: 0, color: '#cbd5e1', fontSize: '12px' }}>
                                                        {searchTerm ? 'Try a different keyword' : 'Click Add Course to get started'}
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
                    <div className="cl-modal-enter" style={{ background: 'linear-gradient(160deg, #0f2027 0%, #1e293b 100%)', padding: '0', borderRadius: '22px', width: '100%', maxWidth: '440px', border: '1px solid rgba(13,148,136,0.25)', boxShadow: '0 32px 64px rgba(0,0,0,0.4)', overflow: 'hidden' }}>

                        {/* Modal header */}
                        <div style={{ background: 'linear-gradient(135deg, #0d9488, #0891b2)', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ background: 'rgba(255,255,255,0.2)', padding: '8px', borderRadius: '10px', display: 'flex' }}>
                                    <BookOpen size={18} color="white" />
                                </div>
                                <div>
                                    <h2 style={{ margin: 0, fontSize: '16px', color: 'white', fontWeight: 800 }}>
                                        {editingCourse ? 'Edit Course' : 'Add New Course'}
                                    </h2>
                                    <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.7)' }}>
                                        {editingCourse ? 'Update the program name' : 'Enter the academic program name'}
                                    </p>
                                </div>
                            </div>
                            <button onClick={closeModal}
                                style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: 'white', cursor: 'pointer', borderRadius: '8px', padding: '6px', display: 'flex', transition: 'background 0.15s' }}
                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.25)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}>
                                <X size={16} />
                            </button>
                        </div>

                        {/* Modal body */}
                        <div style={{ padding: '28px 24px' }}>
                            <form onSubmit={handleSubmit}>
                                <label style={{ display: 'block', fontSize: '10px', fontWeight: 700, color: '#64748b', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                                    Course Name
                                </label>
                                <input
                                    autoFocus
                                    className="cl-input"
                                    type="text"
                                    value={courseName}
                                    onChange={e => setCourseName(e.target.value)}
                                    placeholder="e.g. BS Information Technology"
                                    style={{ width: '100%', padding: '12px 14px', borderRadius: '11px', background: 'rgba(255,255,255,0.06)', border: '1.5px solid rgba(255,255,255,0.1)', outline: 'none', fontSize: '14px', boxSizing: 'border-box', color: 'white', transition: 'border-color 0.2s, box-shadow 0.2s', marginBottom: '24px' }}
                                    required
                                />
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button type="submit" disabled={isSubmitting}
                                        style={{ flex: 1, padding: '12px', background: isSubmitting ? '#94a3b8' : 'linear-gradient(135deg, #0d9488, #0891b2)', color: 'white', border: 'none', borderRadius: '11px', cursor: isSubmitting ? 'not-allowed' : 'pointer', fontWeight: 700, fontSize: '13px', boxShadow: isSubmitting ? 'none' : '0 4px 14px rgba(13,148,136,0.35)', transition: 'all 0.2s' }}>
                                        {isSubmitting ? 'Saving...' : editingCourse ? '✓ Update Course' : '+ Save Course'}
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

export default CoursesList;