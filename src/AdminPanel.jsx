import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Database,
  Download,
  Eye,
  EyeOff,
  FolderKanban,
  Inbox,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  OWNER_EMAIL,
  buildMailtoHref,
  createProject,
  deleteInquiry,
  deleteProject,
  downloadInquiriesCsv,
  fetchAdminSession,
  fetchBackendHealth,
  fetchInquiries,
  fetchInquiryStats,
  fetchProjects,
  loginAdmin,
  logoutAdmin,
  subscribePortalEvents,
  updateInquiry,
  updateProject,
} from './contactStore';
import { BrandWordmark } from './BrandLogo';
import InquiriesTab from './admin/InquiriesTab';
import ProjectsTab from './admin/ProjectsTab';
import SecurityTab from './admin/SecurityTab';

const EASE_OUT = [0.22, 1, 0.36, 1];

export default function AdminPanel({ onBackHome, onGoToContact }) {
  const [authChecking, setAuthChecking] = useState(true);
  const [admin, setAdmin] = useState(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('inquiries');
  const [health, setHealth] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [totalContacts, setTotalContacts] = useState(0);
  const [counts, setCounts] = useState({ New: 0, Reviewed: 0, Replied: 0 });
  const [inquiryStats, setInquiryStats] = useState(null);
  const [projects, setProjects] = useState([]);
  const [databaseEngine, setDatabaseEngine] = useState('sqlite');
  const [loading, setLoading] = useState(false);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [query]);

  const handleSessionExpired = useCallback(() => {
    setAdmin(null);
    setContacts([]);
    setProjects([]);
    setInquiryStats(null);
    setLoginError('Session expired. Please sign in again.');
  }, []);

  const handleApiError = useCallback(
    (err, fallbackMsg) => {
      if (err?.status === 401) {
        handleSessionExpired();
        return;
      }
      setError(err?.message || fallbackMsg);
    },
    [handleSessionExpired]
  );

  const checkHealth = useCallback(async () => {
    try {
      const h = await fetchBackendHealth();
      setHealth(h);
      if (h?.database) {
        setDatabaseEngine(h.database);
      }
    } catch {
      setHealth({ ok: false, status: 'offline' });
    }
  }, []);

  const loadProtectedInquiries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [inqData, statsData] = await Promise.all([
        fetchInquiries({ status: statusFilter, q: debouncedQuery }),
        fetchInquiryStats().catch(() => null),
      ]);
      setContacts(inqData.inquiries);
      setTotalContacts(inqData.total);
      setCounts(inqData.counts);
      setDatabaseEngine(inqData.database);
      if (statsData) {
        setInquiryStats(statsData);
      }
    } catch (err) {
      handleApiError(err, 'Unable to load inquiries from server.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, debouncedQuery, handleApiError]);

  const loadProtectedProjects = useCallback(async () => {
    setProjectsLoading(true);
    try {
      const list = await fetchProjects({ includeUnpublished: true });
      setProjects(list);
    } catch (err) {
      handleApiError(err, 'Unable to load portfolio projects.');
    } finally {
      setProjectsLoading(false);
    }
  }, [handleApiError]);

  const refreshAll = useCallback(async () => {
    await Promise.all([
      checkHealth(),
      loadProtectedInquiries(),
      loadProtectedProjects(),
    ]);
  }, [checkHealth, loadProtectedInquiries, loadProtectedProjects]);

  useEffect(() => {
    let active = true;
    (async () => {
      await checkHealth();
      try {
        const session = await fetchAdminSession();
        if (!active) return;
        if (session.authenticated && session.admin) {
          setAdmin(session.admin);
        }
      } catch (err) {
        if (active) {
          setLoginError(err.message || 'Unable to reach authentication server.');
        }
      } finally {
        if (active) setAuthChecking(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [checkHealth]);

  useEffect(() => {
    if (!admin) return;
    loadProtectedInquiries();
  }, [admin, loadProtectedInquiries]);

  useEffect(() => {
    if (!admin) return;
    loadProtectedProjects();
  }, [admin, loadProtectedProjects]);

  useEffect(() => {
    if (!admin) return undefined;
    return subscribePortalEvents((eventType) => {
      if (eventType === 'projects-updated') {
        loadProtectedProjects();
      } else if (eventType === 'inquiries-updated') {
        loadProtectedInquiries();
      } else if (eventType === 'auth-changed') {
        fetchAdminSession()
          .then((session) => {
            if (!session.authenticated) {
              setAdmin(null);
              setContacts([]);
              setProjects([]);
            } else {
              setAdmin(session.admin);
            }
          })
          .catch(() => {});
      }
    });
  }, [admin, loadProtectedInquiries, loadProtectedProjects]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const email = loginEmail.trim();
    if (!email || !loginPassword) {
      setLoginError('Please enter both email and password.');
      return;
    }

    setLoginBusy(true);
    setLoginError('');
    try {
      const signedInAdmin = await loginAdmin({ email, password: loginPassword });
      setAdmin(signedInAdmin);
      setLoginPassword('');
      checkHealth();
    } catch (err) {
      setLoginError(err.message || 'Sign in failed.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutAdmin();
    } catch {}
    setAdmin(null);
    setContacts([]);
    setProjects([]);
    setInquiryStats(null);
    setError('');
  };

  const handleStatusChange = async (id, status) => {
    setBusyId(id);
    setError('');
    try {
      await updateInquiry(id, { status });
      await loadProtectedInquiries();
    } catch (err) {
      handleApiError(err, 'Failed to update status.');
    } finally {
      setBusyId('');
    }
  };

  const handleSaveNotes = async (id, adminNotes) => {
    setBusyId(id);
    setError('');
    try {
      const updated = await updateInquiry(id, { adminNotes });
      setContacts((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
      return true;
    } catch (err) {
      handleApiError(err, 'Failed to save admin notes.');
      return false;
    } finally {
      setBusyId('');
    }
  };

  const handleDeleteInquiry = async (id) => {
    setBusyId(id);
    setError('');
    try {
      await deleteInquiry(id);
      await loadProtectedInquiries();
    } catch (err) {
      handleApiError(err, 'Failed to delete inquiry.');
    } finally {
      setBusyId('');
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    setError('');
    try {
      await downloadInquiriesCsv({ status: statusFilter, q: debouncedQuery });
    } catch (err) {
      handleApiError(err, 'Failed to export inquiries CSV.');
    } finally {
      setExporting(false);
    }
  };

  const handleCreateProject = async (payload) => {
    setBusyId('project-save');
    setError('');
    try {
      await createProject(payload);
      await loadProtectedProjects();
    } catch (err) {
      if (err?.status === 401) {
        handleSessionExpired();
      }
      throw err;
    } finally {
      setBusyId('');
    }
  };

  const handleUpdateProject = async (id, patch) => {
    setBusyId(patch.name ? 'project-save' : id);
    setError('');
    try {
      await updateProject(id, patch);
      await loadProtectedProjects();
    } catch (err) {
      if (err?.status === 401) {
        handleSessionExpired();
      }
      if (!patch.name) {
        setError(err?.message || 'Failed to update project.');
      }
      throw err;
    } finally {
      setBusyId('');
    }
  };

  const handleDeleteProject = async (id) => {
    setBusyId(id);
    setError('');
    try {
      await deleteProject(id);
      await loadProtectedProjects();
    } catch (err) {
      handleApiError(err, 'Failed to delete project.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="admin-shell">
      <div className="grain" />

      <header className="admin-header">
        <div className="admin-header-left">
          <BrandWordmark
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onBackHome();
            }}
          />
          <span className="admin-badge">ADMIN PANEL</span>
          {health && (
            <span
              className={`admin-db-badge ${health.ok ? 'admin-health-ok' : 'admin-health-off'}`}
            >
              <Activity size={11} /> API: {health.ok ? 'ONLINE' : 'OFFLINE'}
            </span>
          )}
          {admin && (
            <span className="admin-db-badge">
              <Database size={11} /> DB: {databaseEngine.toUpperCase()}
            </span>
          )}
        </div>

        <div className="admin-header-actions">
          {admin && (
            <>
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={refreshAll}
                disabled={loading || projectsLoading}
              >
                <RefreshCw size={13} /> Refresh
              </button>
              {totalContacts > 0 && (
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={handleExportCsv}
                  disabled={exporting}
                >
                  <Download size={14} /> {exporting ? 'Exporting...' : 'Export CSV'}
                </button>
              )}
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={handleLogout}
              >
                <LogOut size={13} /> Sign out
              </button>
            </>
          )}
          <button
            type="button"
            className="admin-btn-primary"
            onClick={onBackHome}
          >
            <ArrowLeft size={14} /> Back to website
          </button>
        </div>
      </header>

      <main className="admin-main">
        {authChecking ? (
          <div className="admin-empty">
            <span className="admin-empty-icon">
              <Lock size={20} />
            </span>
            <h2>Verifying admin session...</h2>
          </div>
        ) : !admin ? (
          <motion.div
            className="admin-login-wrap"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: EASE_OUT }}
          >
            <div className="admin-login-card">
              <span className="admin-login-icon">
                <Lock size={20} />
              </span>
              <div className="eyebrow">
                <span>ADMIN ACCESS</span> / PROTECTED WORKSPACE
              </div>
              <h1>
                Sign in to <em>Admin Panel.</em>
              </h1>
              <p className="admin-login-sub">
                Authenticate with your Node.js backend credentials to manage
                contact inquiries, showcase projects, and account security.
              </p>

              <form onSubmit={handleLoginSubmit} noValidate>
                <div className="contact-field">
                  <label htmlFor="admin-email">ADMIN EMAIL</label>
                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    required
                    value={loginEmail}
                    onChange={(e) => {
                      setLoginEmail(e.target.value);
                      if (loginError) setLoginError('');
                    }}
                    placeholder="Enter admin email"
                  />
                </div>

                <div className="contact-field" style={{ marginTop: 16 }}>
                  <label htmlFor="admin-password">PASSWORD</label>
                  <div className="admin-password-wrap">
                    <input
                      id="admin-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        if (loginError) setLoginError('');
                      }}
                      placeholder="Enter password"
                    />
                    <button
                      type="button"
                      className="admin-eye-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <div className="contact-form-error" role="alert">
                    {loginError}
                  </div>
                )}

                <button
                  type="submit"
                  className="admin-login-submit"
                  disabled={loginBusy}
                >
                  {loginBusy ? 'Signing in...' : 'Sign in to Admin Panel'}{' '}
                  <ArrowUpRight size={15} />
                </button>
              </form>
            </div>
          </motion.div>
        ) : (
          <>
            <motion.div
              className="admin-top"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_OUT }}
            >
              <div>
                <div className="eyebrow">
                  <span>ADMIN</span> / CONNECTED TO NODE.JS BACKEND
                </div>
                <h1>
                  {activeTab === 'inquiries' ? (
                    <>
                      People who <em>reached out.</em>
                    </>
                  ) : activeTab === 'projects' ? (
                    <>
                      Portfolio <em>projects CMS.</em>
                    </>
                  ) : (
                    <>
                      Security &amp; <em>API diagnostics.</em>
                    </>
                  )}
                </h1>
                <p className="admin-subtitle">
                  Signed in as {admin.name} ({admin.email}) · Storage:{' '}
                  {databaseEngine.toUpperCase()}.
                </p>
              </div>
              <a
                href={buildMailtoHref({
                  to: OWNER_EMAIL,
                  subject: 'SHREYCRAFT Inquiry Inbox',
                })}
                className="admin-owner-pill"
              >
                <Mail size={14} />
                <span>{OWNER_EMAIL}</span>
                <ArrowUpRight size={13} />
              </a>
            </motion.div>

            <div className="admin-nav-tabs" role="tablist" aria-label="Admin sections">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'inquiries'}
                className={
                  activeTab === 'inquiries'
                    ? 'admin-nav-tab admin-nav-tab-active'
                    : 'admin-nav-tab'
                }
                onClick={() => setActiveTab('inquiries')}
              >
                <Inbox size={14} /> Inquiries
                <span className="admin-tab-count">{totalContacts}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'projects'}
                className={
                  activeTab === 'projects'
                    ? 'admin-nav-tab admin-nav-tab-active'
                    : 'admin-nav-tab'
                }
                onClick={() => setActiveTab('projects')}
              >
                <FolderKanban size={14} /> Projects CMS
                <span className="admin-tab-count">{projects.length}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'security'}
                className={
                  activeTab === 'security'
                    ? 'admin-nav-tab admin-nav-tab-active'
                    : 'admin-nav-tab'
                }
                onClick={() => setActiveTab('security')}
              >
                <ShieldCheck size={14} /> Security &amp; Backend
              </button>
            </div>

            {error && (
              <div className="admin-error-banner" role="alert">
                {error}
              </div>
            )}

            {activeTab === 'inquiries' && (
              <InquiriesTab
                contacts={contacts}
                totalCount={totalContacts}
                counts={counts}
                loading={loading}
                busyId={busyId}
                query={query}
                statusFilter={statusFilter}
                onQueryChange={setQuery}
                onStatusFilterChange={setStatusFilter}
                onStatusChange={handleStatusChange}
                onSaveNotes={handleSaveNotes}
                onDelete={handleDeleteInquiry}
                onGoToContact={onGoToContact}
              />
            )}

            {activeTab === 'projects' && (
              <ProjectsTab
                projects={projects}
                loading={projectsLoading}
                busyId={busyId}
                onCreateProject={handleCreateProject}
                onUpdateProject={handleUpdateProject}
                onDeleteProject={handleDeleteProject}
              />
            )}

            {activeTab === 'security' && (
              <SecurityTab
                admin={admin}
                health={health}
                databaseEngine={databaseEngine}
                inquiryStats={inquiryStats}
                onPasswordChanged={(updated) => setAdmin(updated)}
                onUnauthorized={handleSessionExpired}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
