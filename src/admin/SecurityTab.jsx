import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import { changeAdminPassword } from '../contactStore';

function formatUptime(seconds) {
  if (typeof seconds !== 'number' || Number.isNaN(seconds)) return '—';
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m ${seconds % 60}s`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m`;
}

function formatDateTime(iso) {
  if (!iso) return 'First active session';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

/**
 * Renders the Security & Backend diagnostics tab for password rotation and API telemetry.
 */
export default function SecurityTab({
  admin,
  health,
  databaseEngine,
  inquiryStats,
  onPasswordChanged,
  onUnauthorized,
}) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!currentPassword || !newPassword) {
      setError('Enter your current password and a new password.');
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      setError('New password must be between 8 and 128 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }
    if (currentPassword === newPassword) {
      setError('New password must differ from your current password.');
      return;
    }

    setBusy(true);
    try {
      const updatedAdmin = await changeAdminPassword({
        currentPassword,
        newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccess(
        'Password updated. Previous sessions have been revoked and your active session was refreshed.'
      );
      onPasswordChanged?.(updatedAdmin);
    } catch (err) {
      if (err.status === 401 && /authentication required/i.test(err.message || '')) {
        onUnauthorized?.();
        return;
      }
      setError(err.message || 'Unable to update admin password.');
    } finally {
      setBusy(false);
    }
  };

  const typeEntries = Object.entries(inquiryStats?.byProjectType || {});

  return (
    <div className="admin-security-grid">
      <section className="admin-security-card">
        <div className="admin-security-head">
          <span className="admin-login-icon">
            <KeyRound size={18} />
          </span>
          <div>
            <div className="eyebrow">
              <span>AUTHENTICATION</span> / ROTATE CREDENTIALS
            </div>
            <h2>Change admin password</h2>
          </div>
        </div>

        <p className="admin-security-sub">
          Rotating your password increments your backend token version,
          immediately invalidating any older cookies or bearer tokens across devices.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="contact-field">
            <label htmlFor="sec-current-pw">CURRENT PASSWORD</label>
            <div className="admin-password-wrap">
              <input
                id="sec-current-pw"
                type={showPasswords ? 'text' : 'password'}
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter current password"
              />
              <button
                type="button"
                className="admin-eye-btn"
                onClick={() => setShowPasswords((prev) => !prev)}
                aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
              >
                {showPasswords ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <div className="contact-field" style={{ marginTop: 14 }}>
            <label htmlFor="sec-new-pw">NEW PASSWORD (MIN 8 CHARS)</label>
            <input
              id="sec-new-pw"
              type={showPasswords ? 'text' : 'password'}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (error) setError('');
              }}
              placeholder="Choose a strong new password"
            />
          </div>

          <div className="contact-field" style={{ marginTop: 14 }}>
            <label htmlFor="sec-confirm-pw">CONFIRM NEW PASSWORD</label>
            <input
              id="sec-confirm-pw"
              type={showPasswords ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (error) setError('');
              }}
              placeholder="Re-enter new password"
            />
          </div>

          {error && (
            <div className="contact-form-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="admin-success-banner" role="status">
              <CheckCircle2 size={14} /> <span>{success}</span>
            </div>
          )}

          <button
            type="submit"
            className="admin-login-submit"
            disabled={busy}
          >
            {busy ? 'Updating password...' : 'Update password & rotate session'}
          </button>
        </form>
      </section>

      <section className="admin-security-card">
        <div className="admin-security-head">
          <span className="admin-login-icon">
            <ShieldCheck size={18} />
          </span>
          <div>
            <div className="eyebrow">
              <span>SYSTEM DIAGNOSTICS</span> / NODE.JS API
            </div>
            <h2>Session &amp; backend status</h2>
          </div>
        </div>

        <div className="admin-diag-list">
          <div className="admin-diag-item">
            <small>SIGNED-IN ADMIN</small>
            <strong>{admin.name}</strong>
            <span>{admin.email} · role: {admin.role || 'admin'}</span>
          </div>

          <div className="admin-diag-item">
            <small>LAST LOGIN</small>
            <strong>{formatDateTime(admin.lastLoginAt)}</strong>
            <span>Token version #{admin.tokenVersion || 1}</span>
          </div>

          <div className="admin-diag-item">
            <small>BACKEND HEALTH (/API/HEALTH)</small>
            <strong className={health?.ok ? 'diag-ok' : 'diag-warn'}>
              <Activity size={13} />{' '}
              {health?.ok ? 'CONNECTED · HEALTHY' : 'UNREACHABLE'}
            </strong>
            <span>
              <Database size={12} /> Engine: {(health?.database || databaseEngine).toUpperCase()} · Uptime:{' '}
              {formatUptime(health?.uptimeSeconds)}
            </span>
          </div>
        </div>

        <div className="admin-breakdown">
          <small>INQUIRIES BY PROJECT TYPE</small>
          {typeEntries.length === 0 ? (
            <p className="admin-breakdown-empty">No inquiry category metrics yet.</p>
          ) : (
            <div className="admin-breakdown-list">
              {typeEntries.map(([projectType, count]) => (
                <div key={projectType} className="admin-breakdown-row">
                  <span>{projectType}</span>
                  <b>{String(count).padStart(2, '0')}</b>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
