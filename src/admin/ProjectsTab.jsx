import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { PROJECT_TYPES } from '../contactStore';

const VISUAL_THEMES = ['cafe', 'academy', 'fashion', 'supply'];

function createEmptyProjectForm(nextIndex) {
  return {
    id: '',
    code: String(nextIndex).padStart(2, '0'),
    slug: '',
    name: '',
    type: '',
    projectType: PROJECT_TYPES[0],
    tagline: '',
    description: '',
    url: '',
    adminUrl: '',
    image: '',
    stackText: 'React, Node.js',
    featuresText: '',
    outcome: '',
    color: 'cafe',
    visual: 'cafe',
    sortOrder: String(nextIndex),
    published: true,
  };
}

function projectToForm(project) {
  return {
    id: project.id,
    code: project.code || '01',
    slug: project.slug || '',
    name: project.name || '',
    type: project.type || '',
    projectType: project.projectType || PROJECT_TYPES[0],
    tagline: project.tagline || '',
    description: project.description || '',
    url: project.url || '',
    adminUrl: project.adminUrl || project.admin || '',
    image: project.image || '',
    stackText: Array.isArray(project.stack) ? project.stack.join(', ') : '',
    featuresText: Array.isArray(project.features) ? project.features.join('\n') : '',
    outcome: project.outcome || '',
    color: project.color || 'cafe',
    visual: project.visual || project.color || 'cafe',
    sortOrder: String(project.sortOrder ?? 1),
    published: project.published !== false,
  };
}

/**
 * Renders the Portfolio Projects CMS tab connected to /api/projects endpoints.
 */
export default function ProjectsTab({
  projects,
  loading,
  busyId,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
}) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState(() => createEmptyProjectForm(projects.length + 1));
  const [formError, setFormError] = useState('');

  const openCreate = () => {
    setForm(createEmptyProjectForm(projects.length + 1));
    setFormError('');
    setEditorOpen(true);
  };

  const openEdit = (project) => {
    setForm(projectToForm(project));
    setFormError('');
    setEditorOpen(true);
  };

  const closeEditor = () => {
    setEditorOpen(false);
    setFormError('');
  };

  const updateField = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({
      ...prev,
      [field]: value,
      ...(field === 'color' ? { visual: value } : {}),
    }));
    if (formError) setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.type.trim() || !form.description.trim() || !form.url.trim()) {
      setFormError('Name, category, description, and live URL are required.');
      return;
    }

    const sortOrderNum = Number(form.sortOrder);
    if (!Number.isInteger(sortOrderNum) || sortOrderNum < 0) {
      setFormError('Sort order must be a non-negative whole number.');
      return;
    }

    const payload = {
      code: form.code.trim() || undefined,
      slug: form.slug.trim() || undefined,
      name: form.name.trim(),
      type: form.type.trim(),
      projectType: form.projectType,
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      url: form.url.trim(),
      adminUrl: form.adminUrl.trim(),
      image: form.image.trim(),
      stack: form.stackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      features: form.featuresText
        .split('\n')
        .map((f) => f.trim())
        .filter(Boolean),
      outcome: form.outcome.trim(),
      color: form.color,
      visual: form.visual || form.color,
      sortOrder: sortOrderNum,
      published: Boolean(form.published),
    };

    try {
      if (form.id) {
        await onUpdateProject(form.id, payload);
      } else {
        await onCreateProject(payload);
      }
      setEditorOpen(false);
    } catch (err) {
      setFormError(err.message || 'Unable to save project.');
    }
  };

  const publishedCount = projects.filter((p) => p.published !== false).length;

  return (
    <div className="admin-cms-wrap">
      <div className="admin-cms-bar">
        <div>
          <span className="admin-cms-summary">
            <FolderKanban size={14} /> {publishedCount} published · {projects.length - publishedCount} draft
          </span>
        </div>
        <button
          type="button"
          className="admin-btn-primary"
          onClick={openCreate}
        >
          <Plus size={14} /> Add project
        </button>
      </div>

      {editorOpen && (
        <motion.form
          className="admin-cms-form"
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="admin-cms-form-head">
            <h2>{form.id ? `Edit ${form.name}` : 'Create showcase project'}</h2>
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={closeEditor}
            >
              <X size={13} /> Cancel
            </button>
          </div>

          <div className="contact-form-grid">
            <div className="contact-field">
              <label htmlFor="proj-name">PROJECT NAME *</label>
              <input
                id="proj-name"
                value={form.name}
                onChange={updateField('name')}
                placeholder="e.g. Velvet Roast Café"
                required
              />
            </div>

            <div className="contact-field">
              <label htmlFor="proj-type">CATEGORY LABEL *</label>
              <input
                id="proj-type"
                value={form.type}
                onChange={updateField('type')}
                placeholder="e.g. Restaurant & Café"
                required
              />
            </div>

            <div className="contact-field">
              <label htmlFor="proj-project-type">SERVICE TYPE</label>
              <select
                id="proj-project-type"
                value={form.projectType}
                onChange={updateField('projectType')}
              >
                {PROJECT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="contact-field">
              <label htmlFor="proj-slug">URL SLUG (AUTO IF EMPTY)</label>
              <input
                id="proj-slug"
                value={form.slug}
                onChange={updateField('slug')}
                placeholder="velvet-roast-cafe"
              />
            </div>

            <div className="contact-field">
              <label htmlFor="proj-url">LIVE PROJECT URL *</label>
              <input
                id="proj-url"
                type="url"
                value={form.url}
                onChange={updateField('url')}
                placeholder="https://example.vercel.app/"
                required
              />
            </div>

            <div className="contact-field">
              <label htmlFor="proj-admin-url">ADMIN DEMO URL</label>
              <input
                id="proj-admin-url"
                type="url"
                value={form.adminUrl}
                onChange={updateField('adminUrl')}
                placeholder="https://example.vercel.app/admin"
              />
            </div>

            <div className="contact-field">
              <label htmlFor="proj-image">PREVIEW IMAGE URL</label>
              <input
                id="proj-image"
                type="url"
                value={form.image}
                onChange={updateField('image')}
                placeholder="https://images.unsplash.com/..."
              />
            </div>

            <div className="contact-field">
              <label htmlFor="proj-theme">VISUAL THEME &amp; CODE / ORDER</label>
              <div className="admin-inline-inputs">
                <select
                  id="proj-theme"
                  value={form.color}
                  onChange={updateField('color')}
                >
                  {VISUAL_THEMES.map((theme) => (
                    <option key={theme} value={theme}>
                      {theme}
                    </option>
                  ))}
                </select>
                <input
                  aria-label="Project code"
                  value={form.code}
                  onChange={updateField('code')}
                  placeholder="05"
                />
                <input
                  aria-label="Sort order"
                  type="number"
                  min={0}
                  value={form.sortOrder}
                  onChange={updateField('sortOrder')}
                  placeholder="Order"
                />
              </div>
            </div>

            <div className="contact-field contact-field-full">
              <label htmlFor="proj-tagline">TAGLINE</label>
              <input
                id="proj-tagline"
                value={form.tagline}
                onChange={updateField('tagline')}
                placeholder="Short one-line hook shown below title"
              />
            </div>

            <div className="contact-field contact-field-full">
              <label htmlFor="proj-desc">DESCRIPTION *</label>
              <textarea
                id="proj-desc"
                rows={3}
                value={form.description}
                onChange={updateField('description')}
                placeholder="Describe what the project solves and showcases..."
                required
              />
            </div>

            <div className="contact-field">
              <label htmlFor="proj-stack">TECH STACK (COMMA SEPARATED)</label>
              <input
                id="proj-stack"
                value={form.stackText}
                onChange={updateField('stackText')}
                placeholder="React, Node.js, SQLite"
              />
            </div>

            <div className="contact-field">
              <label htmlFor="proj-outcome">OUTCOME SUMMARY</label>
              <input
                id="proj-outcome"
                value={form.outcome}
                onChange={updateField('outcome')}
                placeholder="Business result achieved"
              />
            </div>

            <div className="contact-field contact-field-full">
              <label htmlFor="proj-features">KEY FEATURES (ONE PER LINE)</label>
              <textarea
                id="proj-features"
                rows={3}
                value={form.featuresText}
                onChange={updateField('featuresText')}
                placeholder="Editorial storefront&#10;Admin operations dashboard"
              />
            </div>
          </div>

          <label className="admin-checkbox-row">
            <input
              type="checkbox"
              checked={form.published}
              onChange={updateField('published')}
            />
            <span>Publish immediately on public portfolio website</span>
          </label>

          {formError && (
            <div className="contact-form-error" role="alert">
              {formError}
            </div>
          )}

          <div className="admin-cms-form-actions">
            <button
              type="submit"
              className="admin-btn-primary"
              disabled={busyId === 'project-save'}
            >
              <Save size={13} />{' '}
              {busyId === 'project-save'
                ? 'Saving...'
                : form.id
                  ? 'Save project changes'
                  : 'Create project'}
            </button>
          </div>
        </motion.form>
      )}

      {loading && projects.length === 0 ? (
        <div className="admin-empty">
          <h2>Loading projects...</h2>
        </div>
      ) : (
        <div className="admin-list">
          {projects.map((project) => {
            const isBusy = busyId === project.id;
            const isPublished = project.published !== false;
            return (
              <article key={project.id} className="admin-contact-card">
                <div className="admin-contact-head">
                  <div className="admin-contact-identity">
                    <span
                      className={`admin-status-badge ${
                        isPublished ? 'status-new' : 'status-reviewed'
                      }`}
                    >
                      <i /> {isPublished ? 'Published' : 'Draft'}
                    </span>
                    <h3>
                      {project.code} — {project.name}
                    </h3>
                    <span className="admin-type-tag">{project.type}</span>
                  </div>
                  <span className="admin-contact-date">
                    ORDER #{project.sortOrder ?? 0} · {project.projectType}
                  </span>
                </div>

                {project.tagline && (
                  <p className="admin-project-tagline">{project.tagline}</p>
                )}
                <p className="admin-contact-message">{project.description}</p>

                {Array.isArray(project.stack) && project.stack.length > 0 && (
                  <div className="admin-cms-tags">
                    {project.stack.map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>
                )}

                <div className="admin-contact-actions">
                  <div className="admin-card-btns">
                    <button
                      type="button"
                      className="admin-btn-secondary"
                      disabled={isBusy}
                      onClick={() =>
                        onUpdateProject(project.id, { published: !isPublished })
                      }
                    >
                      {isPublished ? <EyeOff size={13} /> : <Eye size={13} />}
                      {isPublished ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      className="admin-btn-secondary"
                      disabled={isBusy}
                      onClick={() => openEdit(project)}
                    >
                      <Edit3 size={13} /> Edit
                    </button>
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noreferrer"
                      className="admin-reply-btn"
                    >
                      Live <ExternalLink size={12} />
                    </a>
                  </div>

                  <button
                    type="button"
                    className="admin-delete-btn"
                    disabled={isBusy}
                    onClick={() => onDeleteProject(project.id)}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
