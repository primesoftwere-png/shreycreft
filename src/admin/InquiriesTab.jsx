import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Clock,
  Database,
  Inbox,
  Mail,
  Phone,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import {
  CONTACT_STATUSES,
  OWNER_EMAIL,
  buildMailtoHref,
} from '../contactStore';

const EASE_OUT = [0.22, 1, 0.36, 1];

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso || '';
  }
}

function InquiryCard({
  item,
  index,
  busyId,
  onStatusChange,
  onSaveNotes,
  onDelete,
}) {
  const [notesDraft, setNotesDraft] = useState(item.adminNotes || '');
  const [noteSaved, setNoteSaved] = useState(false);

  useEffect(() => {
    setNotesDraft(item.adminNotes || '');
  }, [item.adminNotes]);

  const isDirty = notesDraft.trim() !== (item.adminNotes || '').trim();
  const isBusy = busyId === item.id;

  const handleSaveNote = async () => {
    const ok = await onSaveNotes(item.id, notesDraft);
    if (ok) {
      setNoteSaved(true);
      window.setTimeout(() => setNoteSaved(false), 2200);
    }
  };

  return (
    <motion.article
      className="admin-contact-card"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.42,
        delay: Math.min(index * 0.04, 0.25),
        ease: EASE_OUT,
      }}
    >
      <div className="admin-contact-head">
        <div className="admin-contact-identity">
          <span className={`admin-status-badge status-${item.status.toLowerCase()}`}>
            <i /> {item.status}
          </span>
          <h3>{item.name}</h3>
          <span className="admin-type-tag">{item.projectType}</span>
        </div>
        <span className="admin-contact-date">
          <Clock size={12} /> {formatDate(item.createdAt)}
        </span>
      </div>

      <div className="admin-contact-meta">
        <a
          href={buildMailtoHref({
            to: item.email,
            subject: `Re: ${item.projectType} inquiry — SHREYCRAFT`,
            body: `Hi ${item.name},\n\nThanks for reaching out about your ${item.projectType} project.\n\nBest,\nShrey Ponkiya\n${OWNER_EMAIL}`,
          })}
          className="admin-meta-link"
        >
          <Mail size={13} /> {item.email}
        </a>
        {item.phone && (
          <span className="admin-meta-phone">
            <Phone size={13} /> {item.phone}
          </span>
        )}
      </div>

      <p className="admin-contact-message">{item.message}</p>

      <div className="admin-notes-box">
        <div className="admin-notes-head">
          <label htmlFor={`notes-${item.id}`}>INTERNAL ADMIN NOTES</label>
          {noteSaved && (
            <span className="admin-note-saved">
              <Check size={12} /> Saved
            </span>
          )}
        </div>
        <div className="admin-notes-row">
          <textarea
            id={`notes-${item.id}`}
            rows={2}
            value={notesDraft}
            disabled={isBusy}
            onChange={(e) => {
              setNotesDraft(e.target.value);
              if (noteSaved) setNoteSaved(false);
            }}
            placeholder="Add follow-up notes, quote amount, or call summary..."
          />
          <button
            type="button"
            className="admin-save-note-btn"
            disabled={isBusy || !isDirty}
            onClick={handleSaveNote}
          >
            <Save size={13} /> Save note
          </button>
        </div>
      </div>

      <div className="admin-contact-actions">
        <div className="admin-status-group">
          <label htmlFor={`status-${item.id}`}>STATUS</label>
          <select
            id={`status-${item.id}`}
            value={item.status}
            disabled={isBusy}
            onChange={(e) => onStatusChange(item.id, e.target.value)}
          >
            {CONTACT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="admin-card-btns">
          <a
            href={buildMailtoHref({
              to: item.email,
              subject: `Re: ${item.projectType} inquiry — SHREYCRAFT`,
              body: `Hi ${item.name},\n\nThanks for reaching out!\n\nBest,\nShrey Ponkiya\n${OWNER_EMAIL}`,
            })}
            className="admin-reply-btn"
          >
            <Mail size={13} /> Reply via email <ArrowUpRight size={13} />
          </a>
          <button
            type="button"
            className="admin-delete-btn"
            disabled={isBusy}
            onClick={() => onDelete(item.id)}
            aria-label={`Delete inquiry from ${item.name}`}
          >
            <Trash2 size={13} /> Delete
          </button>
        </div>
      </div>
    </motion.article>
  );
}

/**
 * Renders the Inquiries management tab with server-backed KPIs, filters, notes, and actions.
 */
export default function InquiriesTab({
  contacts,
  totalCount,
  counts,
  loading,
  busyId,
  query,
  statusFilter,
  onQueryChange,
  onStatusFilterChange,
  onStatusChange,
  onSaveNotes,
  onDelete,
  onGoToContact,
}) {
  const newCount = counts?.New ?? contacts.filter((c) => c.status === 'New').length;
  const reviewedCount = counts?.Reviewed ?? contacts.filter((c) => c.status === 'Reviewed').length;
  const repliedCount = counts?.Replied ?? contacts.filter((c) => c.status === 'Replied').length;

  return (
    <>
      <motion.div
        className="admin-kpi-grid"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.06, ease: EASE_OUT }}
      >
        <div className="admin-kpi-card">
          <small>TOTAL CONTACTS</small>
          <strong>{String(totalCount).padStart(2, '0')}</strong>
        </div>
        <div className="admin-kpi-card admin-kpi-highlight">
          <small>NEW INQUIRIES</small>
          <strong>{String(newCount).padStart(2, '0')}</strong>
        </div>
        <div className="admin-kpi-card">
          <small>REVIEWED</small>
          <strong>{String(reviewedCount).padStart(2, '0')}</strong>
        </div>
        <div className="admin-kpi-card">
          <small>REPLIED</small>
          <strong>{String(repliedCount).padStart(2, '0')}</strong>
        </div>
      </motion.div>

      <div className="admin-toolbar">
        <div className="admin-search">
          <Search size={14} />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search by name, email, phone, project type, message or notes..."
            aria-label="Search contact submissions"
          />
        </div>

        <div className="admin-filters" role="tablist" aria-label="Filter by status">
          {['All', ...CONTACT_STATUSES].map((status) => (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={statusFilter === status}
              className={
                statusFilter === status
                  ? 'admin-filter-btn admin-filter-active'
                  : 'admin-filter-btn'
              }
              onClick={() => onStatusFilterChange(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {loading && contacts.length === 0 ? (
        <div className="admin-empty">
          <span className="admin-empty-icon">
            <Database size={20} />
          </span>
          <h2>Loading inquiries from database...</h2>
        </div>
      ) : contacts.length === 0 ? (
        <motion.div
          className="admin-empty"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
        >
          <span className="admin-empty-icon">
            <Inbox size={22} />
          </span>
          <h2>
            {totalCount === 0
              ? 'No contact submissions yet.'
              : 'No matching inquiries found.'}
          </h2>
          <p>
            {totalCount === 0
              ? 'When someone submits their details in the contact form at the bottom of the portfolio, it will be saved in the database and listed here.'
              : 'Try clearing your search term or switching the status filter.'}
          </p>
          {totalCount === 0 && (
            <button
              type="button"
              className="admin-btn-primary"
              onClick={onGoToContact}
            >
              Open contact form <ArrowUpRight size={14} />
            </button>
          )}
        </motion.div>
      ) : (
        <div className="admin-list">
          {contacts.map((item, idx) => (
            <InquiryCard
              key={item.id}
              item={item}
              index={idx}
              busyId={busyId}
              onStatusChange={onStatusChange}
              onSaveNotes={onSaveNotes}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </>
  );
}
