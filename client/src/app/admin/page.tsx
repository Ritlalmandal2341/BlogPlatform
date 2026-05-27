'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import {
  FiUsers,
  FiFileText,
  FiMessageSquare,
  FiAlertTriangle,
  FiTrendingUp,
  FiShield,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiSlash,
  FiCheckCircle,
  FiEye,
  FiClock,
  FiRefreshCw,
} from 'react-icons/fi';
import { useAppSelector } from '@/store/hooks';
import * as adminService from '@/services/adminService';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

interface DashboardStats {
  totalUsers: number;
  totalBlogs: number;
  totalComments: number;
  pendingReports: number;
  newUsers: number;
  newBlogs: number;
  newComments: number;
}

interface AdminUser {
  _id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  role: string;
  isVerified: boolean;
  isBanned: boolean;
  createdAt: string;
}

interface RecentBlog {
  _id: string;
  title: string;
  author: { name: string; username: string; avatar: string };
  views: number;
  likesCount: number;
  createdAt: string;
}

interface Report {
  _id: string;
  reporter: { name: string; username: string; avatar: string };
  targetType: string;
  reason: string;
  status: string;
  createdAt: string;
}

type Tab = 'overview' | 'users' | 'reports';

export default function AdminDashboard() {
  const router = useRouter();
  const { user, isAuthenticated } = useAppSelector((s) => s.auth);

  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentBlogs, setRecentBlogs] = useState<RecentBlog[]>([]);
  const [recentUsers, setRecentUsers] = useState<AdminUser[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [userTotal, setUserTotal] = useState(0);
  const [reportPage, setReportPage] = useState(1);
  const [reportTotal, setReportTotal] = useState(0);

  // Auth guard
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/');
    }
  }, [isAuthenticated, user, router]);

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await adminService.getDashboard();
      setStats(res.data.data.stats);
      setRecentBlogs(res.data.data.recentBlogs);
      setRecentUsers(res.data.data.recentUsers);
    } catch {
      toast.error('Failed to load dashboard');
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await adminService.getUsers({ page: userPage, search: searchQuery || undefined });
      setUsers(res.data.data.users);
      setUserTotal(res.data.data.pagination.pages);
    } catch {
      toast.error('Failed to load users');
    }
  }, [userPage, searchQuery]);

  const fetchReports = useCallback(async () => {
    try {
      const res = await adminService.getReports({ page: reportPage });
      setReports(res.data.data.reports);
      setReportTotal(res.data.data.pagination.pages);
    } catch {
      toast.error('Failed to load reports');
    }
  }, [reportPage]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await fetchDashboard();
      setLoading(false);
    };
    if (user?.role === 'admin') load();
  }, [user, fetchDashboard]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (activeTab === 'users') fetchUsers();
  }, [activeTab, fetchUsers]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (activeTab === 'reports') fetchReports();
  }, [activeTab, fetchReports]);

  const handleBan = async (userId: string) => {
    try {
      await adminService.toggleBan(userId);
      toast.success('User status updated');
      fetchUsers();
    } catch {
      toast.error('Failed to update user');
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      await adminService.changeRole(userId, newRole);
      toast.success('Role updated');
      fetchUsers();
    } catch {
      toast.error('Failed to update role');
    }
  };

  const handleReportResolve = async (reportId: string) => {
    try {
      await adminService.updateReport(reportId, { status: 'resolved' });
      toast.success('Report resolved');
      fetchReports();
      fetchDashboard();
    } catch {
      toast.error('Failed to update report');
    }
  };

  if (!isAuthenticated || user?.role !== 'admin') return null;

  const statCards = stats
    ? [
        { label: 'Total Users', value: stats.totalUsers, change: `+${stats.newUsers} this week`, icon: FiUsers, color: '#3B82F6' },
        { label: 'Total Blogs', value: stats.totalBlogs, change: `+${stats.newBlogs} this week`, icon: FiFileText, color: '#8B5CF6' },
        { label: 'Total Comments', value: stats.totalComments, change: `+${stats.newComments} this week`, icon: FiMessageSquare, color: '#10B981' },
        { label: 'Pending Reports', value: stats.pendingReports, change: 'needs attention', icon: FiAlertTriangle, color: '#F59E0B' },
      ]
    : [];

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'overview', label: 'Overview', icon: <FiTrendingUp /> },
    { key: 'users', label: 'Users', icon: <FiUsers /> },
    { key: 'reports', label: 'Reports', icon: <FiAlertTriangle /> },
  ];

  return (
    <div className="admin-dashboard" style={{ minHeight: '100vh', padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: '2rem' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: '12px',
            background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <FiShield size={22} color="white" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0 }}>Admin Dashboard</h1>
            <p style={{ margin: 0, opacity: 0.6, fontSize: '0.9rem' }}>Manage your platform</p>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: '4px', marginBottom: '2rem',
        background: 'var(--glass-bg, rgba(255,255,255,0.05))',
        borderRadius: '12px', padding: '4px',
        border: '1px solid var(--border-color, rgba(255,255,255,0.1))',
        width: 'fit-content',
      }}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '10px 20px', borderRadius: '10px', border: 'none',
              cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600,
              transition: 'all 0.2s ease',
              background: activeTab === tab.key
                ? 'linear-gradient(135deg, #3B82F6, #8B5CF6)'
                : 'transparent',
              color: activeTab === tab.key ? 'white' : 'var(--text-secondary, #94A3B8)',
            }}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* ─── Overview Tab ─── */}
        {activeTab === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Stats Grid */}
            {loading ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} style={{
                    height: '120px', borderRadius: '16px',
                    background: 'var(--glass-bg, rgba(255,255,255,0.05))',
                    border: '1px solid var(--border-color, rgba(255,255,255,0.1))',
                    animation: 'pulse 2s infinite',
                  }} />
                ))}
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
                {statCards.map((card, i) => (
                  <motion.div
                    key={card.label}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                    style={{
                      padding: '1.5rem', borderRadius: '16px',
                      background: 'var(--glass-bg, rgba(255,255,255,0.05))',
                      border: '1px solid var(--border-color, rgba(255,255,255,0.1))',
                      backdropFilter: 'blur(20px)',
                      position: 'relative', overflow: 'hidden',
                    }}
                  >
                    <div style={{
                      position: 'absolute', top: '-20px', right: '-20px',
                      width: '80px', height: '80px', borderRadius: '50%',
                      background: card.color, opacity: 0.1,
                    }} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                      <div style={{
                        width: '40px', height: '40px', borderRadius: '10px',
                        background: `${card.color}20`, display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                      }}>
                        <card.icon size={20} color={card.color} />
                      </div>
                      <span style={{ fontSize: '0.85rem', opacity: 0.6, fontWeight: 500 }}>{card.label}</span>
                    </div>
                    <div style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '4px' }}>
                      {card.value.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: card.color, fontWeight: 500 }}>
                      {card.change}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Recent Activity Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              {/* Recent Blogs */}
              <div style={{
                padding: '1.5rem', borderRadius: '16px',
                background: 'var(--glass-bg, rgba(255,255,255,0.05))',
                border: '1px solid var(--border-color, rgba(255,255,255,0.1))',
              }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FiFileText size={16} /> Recent Blogs
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {recentBlogs.map((blog) => (
                    <div key={blog._id} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '10px 12px', borderRadius: '10px',
                      background: 'rgba(255,255,255,0.03)',
                      transition: 'background 0.2s',
                    }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.9rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {blog.title}
                        </div>
                        <div style={{ fontSize: '0.75rem', opacity: 0.5, marginTop: '2px' }}>
                          by {blog.author.name} · {formatDistanceToNow(new Date(blog.createdAt), { addSuffix: true })}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '12px', fontSize: '0.75rem', opacity: 0.6 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><FiEye size={12} /> {blog.views}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Users */}
              <div style={{
                padding: '1.5rem', borderRadius: '16px',
                background: 'var(--glass-bg, rgba(255,255,255,0.05))',
                border: '1px solid var(--border-color, rgba(255,255,255,0.1))',
              }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FiUsers size={16} /> Recent Users
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {recentUsers.map((u) => (
                    <div key={u._id} style={{
                      display: 'flex', alignItems: 'center', gap: '12px',
                      padding: '10px 12px', borderRadius: '10px',
                      background: 'rgba(255,255,255,0.03)',
                    }}>
                      <div style={{
                        width: '36px', height: '36px', borderRadius: '10px',
                        background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'white', fontWeight: 700, fontSize: '0.8rem',
                      }}>
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{u.name}</div>
                        <div style={{ fontSize: '0.75rem', opacity: 0.5 }}>@{u.username}</div>
                      </div>
                      <div style={{ fontSize: '0.75rem', opacity: 0.5, display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <FiClock size={12} />
                        {formatDistanceToNow(new Date(u.createdAt), { addSuffix: true })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ─── Users Tab ─── */}
        {activeTab === 'users' && (
          <motion.div
            key="users"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Search */}
            <div style={{
              display: 'flex', gap: '12px', marginBottom: '1.5rem',
              alignItems: 'center',
            }}>
              <div style={{
                flex: 1, position: 'relative',
              }}>
                <FiSearch style={{
                  position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
                  opacity: 0.4, pointerEvents: 'none',
                }} />
                <input
                  type="text"
                  placeholder="Search users by name, email, or username..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setUserPage(1); }}
                  style={{
                    width: '100%', padding: '12px 12px 12px 42px',
                    borderRadius: '12px', border: '1px solid var(--border-color, rgba(255,255,255,0.1))',
                    background: 'var(--glass-bg, rgba(255,255,255,0.05))',
                    color: 'inherit', fontSize: '0.9rem', outline: 'none',
                  }}
                />
              </div>
              <button
                onClick={fetchUsers}
                style={{
                  padding: '12px', borderRadius: '12px', border: 'none',
                  background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
                  color: 'white', cursor: 'pointer', display: 'flex',
                }}
              >
                <FiRefreshCw size={18} />
              </button>
            </div>

            {/* Users Table */}
            <div style={{
              borderRadius: '16px', overflow: 'hidden',
              border: '1px solid var(--border-color, rgba(255,255,255,0.1))',
              background: 'var(--glass-bg, rgba(255,255,255,0.05))',
            }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color, rgba(255,255,255,0.1))' }}>
                    {['User', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map((h) => (
                      <th key={h} style={{
                        padding: '14px 16px', textAlign: 'left',
                        fontSize: '0.75rem', fontWeight: 700,
                        textTransform: 'uppercase', letterSpacing: '0.05em',
                        opacity: 0.5,
                      }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id} style={{
                      borderBottom: '1px solid var(--border-color, rgba(255,255,255,0.05))',
                      transition: 'background 0.2s',
                    }}>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{
                            width: '34px', height: '34px', borderRadius: '8px',
                            background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'white', fontWeight: 700, fontSize: '0.75rem', flexShrink: 0,
                          }}>
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{u.name}</div>
                            <div style={{ fontSize: '0.75rem', opacity: 0.5 }}>@{u.username}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '0.85rem', opacity: 0.7 }}>{u.email}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{
                          padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600,
                          background: u.role === 'admin' ? 'rgba(139,92,246,0.15)' : 'rgba(59,130,246,0.15)',
                          color: u.role === 'admin' ? '#A78BFA' : '#60A5FA',
                        }}>
                          {u.role}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{
                          padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600,
                          background: u.isBanned ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)',
                          color: u.isBanned ? '#F87171' : '#34D399',
                        }}>
                          {u.isBanned ? 'Banned' : 'Active'}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '0.8rem', opacity: 0.5 }}>
                        {formatDistanceToNow(new Date(u.createdAt), { addSuffix: true })}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          {u.role !== 'admin' && (
                            <>
                              <button
                                onClick={() => handleBan(u._id)}
                                title={u.isBanned ? 'Unban' : 'Ban'}
                                style={{
                                  padding: '6px', borderRadius: '6px', border: 'none',
                                  background: u.isBanned ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                                  color: u.isBanned ? '#34D399' : '#F87171',
                                  cursor: 'pointer', display: 'flex',
                                }}
                              >
                                {u.isBanned ? <FiCheckCircle size={14} /> : <FiSlash size={14} />}
                              </button>
                              <button
                                onClick={() => handleRoleChange(u._id, u.role === 'admin' ? 'user' : 'admin')}
                                title="Toggle Admin"
                                style={{
                                  padding: '6px', borderRadius: '6px', border: 'none',
                                  background: 'rgba(139,92,246,0.15)', color: '#A78BFA',
                                  cursor: 'pointer', display: 'flex',
                                }}
                              >
                                <FiShield size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div style={{
              display: 'flex', justifyContent: 'center', alignItems: 'center',
              gap: '12px', marginTop: '1.5rem',
            }}>
              <button
                disabled={userPage <= 1}
                onClick={() => setUserPage((p) => p - 1)}
                style={{
                  padding: '8px 14px', borderRadius: '8px', border: 'none',
                  background: 'var(--glass-bg, rgba(255,255,255,0.05))',
                  color: 'inherit', cursor: userPage <= 1 ? 'not-allowed' : 'pointer',
                  opacity: userPage <= 1 ? 0.3 : 1, display: 'flex', alignItems: 'center', gap: '4px',
                }}
              >
                <FiChevronLeft size={16} /> Prev
              </button>
              <span style={{ fontSize: '0.85rem', opacity: 0.6 }}>Page {userPage} of {userTotal || 1}</span>
              <button
                disabled={userPage >= userTotal}
                onClick={() => setUserPage((p) => p + 1)}
                style={{
                  padding: '8px 14px', borderRadius: '8px', border: 'none',
                  background: 'var(--glass-bg, rgba(255,255,255,0.05))',
                  color: 'inherit', cursor: userPage >= userTotal ? 'not-allowed' : 'pointer',
                  opacity: userPage >= userTotal ? 0.3 : 1, display: 'flex', alignItems: 'center', gap: '4px',
                }}
              >
                Next <FiChevronRight size={16} />
              </button>
            </div>
          </motion.div>
        )}

        {/* ─── Reports Tab ─── */}
        {activeTab === 'reports' && (
          <motion.div
            key="reports"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div style={{
              borderRadius: '16px', overflow: 'hidden',
              border: '1px solid var(--border-color, rgba(255,255,255,0.1))',
              background: 'var(--glass-bg, rgba(255,255,255,0.05))',
            }}>
              {reports.length === 0 ? (
                <div style={{
                  padding: '3rem', textAlign: 'center', opacity: 0.5,
                }}>
                  <FiCheckCircle size={40} style={{ marginBottom: '12px', opacity: 0.4 }} />
                  <p style={{ fontWeight: 600 }}>No reports to review</p>
                  <p style={{ fontSize: '0.85rem' }}>All clear! 🎉</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {reports.map((report) => (
                    <div key={report._id} style={{
                      padding: '16px 20px',
                      borderBottom: '1px solid var(--border-color, rgba(255,255,255,0.05))',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                    }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                          <span style={{
                            padding: '3px 8px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 700,
                            textTransform: 'uppercase',
                            background: report.status === 'pending' ? 'rgba(245,158,11,0.15)' : report.status === 'resolved' ? 'rgba(16,185,129,0.15)' : 'rgba(59,130,246,0.15)',
                            color: report.status === 'pending' ? '#FBBF24' : report.status === 'resolved' ? '#34D399' : '#60A5FA',
                          }}>
                            {report.status}
                          </span>
                          <span style={{
                            padding: '3px 8px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 600,
                            background: 'rgba(255,255,255,0.05)',
                            opacity: 0.6,
                          }}>
                            {report.targetType}
                          </span>
                          <span style={{ fontSize: '0.75rem', opacity: 0.4 }}>
                            {formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })}
                          </span>
                        </div>
                        <p style={{ fontSize: '0.9rem', margin: '4px 0', lineHeight: 1.5 }}>{report.reason}</p>
                        <div style={{ fontSize: '0.8rem', opacity: 0.5 }}>
                          Reported by {report.reporter.name} (@{report.reporter.username})
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '6px', marginLeft: '16px' }}>
                        {report.status === 'pending' && (
                          <button
                            onClick={() => handleReportResolve(report._id)}
                            style={{
                              padding: '6px 12px', borderRadius: '8px', border: 'none',
                              background: 'rgba(16,185,129,0.15)', color: '#34D399',
                              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px',
                              fontSize: '0.8rem', fontWeight: 600,
                            }}
                          >
                            <FiCheckCircle size={14} /> Resolve
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {reports.length > 0 && (
              <div style={{
                display: 'flex', justifyContent: 'center', alignItems: 'center',
                gap: '12px', marginTop: '1.5rem',
              }}>
                <button
                  disabled={reportPage <= 1}
                  onClick={() => setReportPage((p) => p - 1)}
                  style={{
                    padding: '8px 14px', borderRadius: '8px', border: 'none',
                    background: 'var(--glass-bg, rgba(255,255,255,0.05))',
                    color: 'inherit', cursor: reportPage <= 1 ? 'not-allowed' : 'pointer',
                    opacity: reportPage <= 1 ? 0.3 : 1, display: 'flex', alignItems: 'center', gap: '4px',
                  }}
                >
                  <FiChevronLeft size={16} /> Prev
                </button>
                <span style={{ fontSize: '0.85rem', opacity: 0.6 }}>Page {reportPage} of {reportTotal || 1}</span>
                <button
                  disabled={reportPage >= reportTotal}
                  onClick={() => setReportPage((p) => p + 1)}
                  style={{
                    padding: '8px 14px', borderRadius: '8px', border: 'none',
                    background: 'var(--glass-bg, rgba(255,255,255,0.05))',
                    color: 'inherit', cursor: reportPage >= reportTotal ? 'not-allowed' : 'pointer',
                    opacity: reportPage >= reportTotal ? 0.3 : 1, display: 'flex', alignItems: 'center', gap: '4px',
                  }}
                >
                  Next <FiChevronRight size={16} />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx>{`
        .admin-dashboard {
          --glass-bg: var(--bg-card);
          --border-color: var(--border);
          --text-secondary: var(--text-secondary);
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .admin-dashboard table tr:hover {
          background: rgba(255,255,255,0.02);
        }
        @media (max-width: 768px) {
          .admin-dashboard > div > div[style*="grid-template-columns: 1fr 1fr"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
