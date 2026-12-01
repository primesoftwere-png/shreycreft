import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  animate,
  cancelFrame,
  frame,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import {
  ArrowDown,
  ArrowUpRight,
  CheckCircle2,
  Globe,
  Mail,
  MoveUpRight,
} from 'lucide-react';
import { FAQ_ITEMS, SERVICE_PACKAGES, projects as FALLBACK_PROJECTS } from './data';
import AdminPanel from './AdminPanel';
import { BrandMark } from './BrandLogo';
import {
  LEGACY_REDIRECTS,
  SITE_DOMAIN,
  SITE_URL,
  applyRouteSeo,
  normalizePathname,
  resolveCanonicalPath,
  resolveRouteSeo,
} from './seo';
import {
  OWNER_EMAIL,
  PROJECT_TYPES,
  buildMailtoHref,
  fetchAdminSession,
  fetchInquiries,
  fetchPortfolioData,
  subscribePortalEvents,
} from './contactStore';
import {
  AnimatedCounter,
  EASE_CURTAIN,
  EASE_OUT,
  Reveal,
  SectionHeading,
  VIEWPORT,
  isSsrOrStaticRender,
} from './components/MotionPrimitives';
import {
  CAPABILITIES,
  ContactForm,
  FaqSection,
  PROCESS_STEPS,
  ProjectCard,
  ServicesSection,
  SiteFooter,
  SiteHeader,
  TECH_CATEGORIES,
  isModifiedNavEvent,
} from './components/PortfolioBlocks';
import {
  ApproachPage,
  ContactPage,
  FaqPage,
  NotFoundPage,
  ProcessPage,
  ProjectDetailPage,
  ServicesPage,
  TechPage,
  WorkPage,
} from './pages/SubPages';

const HERO_PARTICLES = [
  { top: '20%', right: '18%', size: 3, duration: 7.5, delay: 0.2, dx: 10, dy: -28 },
  { top: '32%', right: '34%', size: 2, duration: 9.2, delay: 1.1, dx: -12, dy: -34 },
  { top: '46%', right: '11%', size: 3.5, duration: 8.4, delay: 0.6, dx: 8, dy: -24 },
  { top: '58%', right: '27%', size: 2, duration: 10.6, delay: 1.8, dx: -14, dy: -32 },
  { top: '70%', right: '19%', size: 2.5, duration: 7.8, delay: 0.9, dx: 12, dy: -26 },
  { top: '26%', right: '48%', size: 2, duration: 11.4, delay: 2.3, dx: -9, dy: -22 },
  { top: '76%', right: '38%', size: 3, duration: 8.9, delay: 1.4, dx: 11, dy: -30 },
  { top: '38%', right: '6%', size: 2.5, duration: 9.8, delay: 0.4, dx: -8, dy: -28 },
];

function IntroOverlay({ onSkip }) {
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const controls = animate(0, 100, {
      duration: 0.5,
      ease: EASE_OUT,
      onUpdate: (latest) => setPercent(Math.round(latest)),
    });
    const onKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        onSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      controls.stop();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onSkip]);

  return (
    <motion.div
      className="intro-curtain"
      initial={{ y: '0%' }}
      exit={{
        y: '-100%',
        pointerEvents: 'none',
        transition: { duration: 0.56, ease: EASE_CURTAIN },
      }}
      onClick={onSkip}
      role="presentation"
    >
      <motion.div
        className="intro-inner"
        exit={{
          y: -28,
          opacity: 0,
          transition: { duration: 0.3, ease: EASE_OUT },
        }}
      >
        <div className="intro-brand-mask">
          <motion.div
            className="intro-brand"
            initial={{ y: '115%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
          >
            <motion.span
              className="intro-mark"
              initial={{ scale: 0.7, rotate: -18 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
            >
              <BrandMark size={38} />
            </motion.span>
            <span className="intro-name">
              SHREYCRAFT<span className="wordmark-dot">.</span>
            </span>
          </motion.div>
        </div>

        <motion.div
          className="intro-meta"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, delay: 0.1, ease: EASE_OUT }}
        >
          SELECTED WORK · 2026
        </motion.div>

        <div className="intro-track">
          <motion.div
            className="intro-bar"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
          />
        </div>

        <motion.div
          className="intro-count"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, delay: 0.06 }}
        >
          {String(percent).padStart(2, '0')}%
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function getBrowserInitialPath() {
  if (typeof window === 'undefined') return '/';
  if (window.location.hash === '#admin') return '/admin';
  return resolveCanonicalPath(window.location.pathname);
}

function isAdminPath(pathname) {
  const normalized = normalizePathname(pathname);
  return normalized === '/admin' || normalized.startsWith('/admin/');
}

function shouldSkipIntro(pathname, forceSkip = false) {
  if (forceSkip || isSsrOrStaticRender()) return true;
  if (normalizePathname(pathname) !== '/') return true;
  const deepLinked =
    window.scrollY > 40 || (window.location.hash && window.location.hash !== '#home');
  return Boolean(deepLinked);
}

function HomePageContent({
  portfolioData,
  skipInitial,
  heroReady,
  selectedScope,
  onNavigate,
  onSelectBriefScope,
  onAnchorClick,
  onSubmitted,
  onOpenAdmin,
  onActiveSectionChange,
}) {
  const heroRef = useRef(null);
  const manifestoRef = useRef(null);
  const contactRef = useRef(null);
  const staticMode = isSsrOrStaticRender();

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroInnerY = useTransform(heroProgress, [0, 1], [0, 52]);
  const heroInnerOpacity = useTransform(heroProgress, [0, 0.85], [1, 0.28]);
  const orbOneY = useTransform(heroProgress, [0, 1], [0, 95]);
  const orbTwoY = useTransform(heroProgress, [0, 1], [0, -60]);
  const orbThreeY = useTransform(heroProgress, [0, 1], [0, 34]);
  const stampY = useTransform(heroProgress, [0, 1], [0, 62]);
  const heroFootOpacity = useTransform(heroProgress, [0, 0.38], [1, 0]);

  const { scrollYProgress: manifestoProgress } = useScroll({
    target: manifestoRef,
    offset: ['start end', 'end start'],
  });
  const manifestoBgX = useTransform(manifestoProgress, [0, 1], [85, -85]);
  const manifestoBgY = useTransform(manifestoProgress, [0, 1], [-20, 20]);

  const { scrollYProgress: contactProgress } = useScroll({
    target: contactRef,
    offset: ['start end', 'end start'],
  });
  const contactGlowY = useTransform(contactProgress, [0, 1], [-40, 40]);
  const contactGlowScale = useTransform(contactProgress, [0, 0.5, 1], [0.92, 1.06, 0.96]);

  useEffect(() => {
    let rafId = 0;
    const sections = ['home', 'work', 'approach', 'tech', 'process', 'services', 'faq', 'contact'];

    const updateActive = () => {
      rafId = 0;
      let current = 'home';
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) {
          current = id;
        }
      }
      onActiveSectionChange?.(current);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateActive);
      }
    };

    updateActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [onActiveSectionChange]);

  const handlePageJump = (path) => (e) => {
    if (isModifiedNavEvent(e)) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <>
      <section className="hero" id="home" ref={heroRef}>
        {!staticMode && (
          <>
            <motion.div
              className="hero-grid"
              aria-hidden="true"
              initial={skipInitial ? false : { opacity: 0 }}
              animate={
                heroReady
                  ? { opacity: [0.55, 1, 0.55], y: [0, -10, 0] }
                  : { opacity: 0 }
              }
              transition={{
                opacity: { duration: 9, repeat: Infinity, ease: 'easeInOut' },
                y: { duration: 12, repeat: Infinity, ease: 'easeInOut' },
              }}
            />

            <motion.div
              className="hero-aurora aurora-one"
              aria-hidden="true"
              initial={skipInitial ? false : { opacity: 0, scale: 0.85 }}
              animate={
                heroReady
                  ? {
                      opacity: [0.55, 0.92, 0.6, 0.55],
                      scale: [1, 1.12, 0.96, 1],
                      x: [0, -32, 18, 0],
                      y: [0, -24, 20, 0],
                    }
                  : { opacity: 0, scale: 0.85 }
              }
              transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              className="hero-aurora aurora-two"
              aria-hidden="true"
              initial={skipInitial ? false : { opacity: 0, scale: 0.85 }}
              animate={
                heroReady
                  ? {
                      opacity: [0.45, 0.85, 0.5, 0.45],
                      scale: [1, 0.92, 1.09, 1],
                      x: [0, 26, -18, 0],
                      y: [0, 18, -18, 0],
                    }
                  : { opacity: 0, scale: 0.85 }
              }
              transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
            />

            <motion.div
              className="hero-beam"
              aria-hidden="true"
              animate={
                heroReady
                  ? { y: ['0vh', '100vh'], opacity: [0, 0.75, 0.75, 0] }
                  : { opacity: 0 }
              }
              transition={{
                duration: 9.5,
                repeat: Infinity,
                ease: 'easeInOut',
                times: [0, 0.15, 0.85, 1],
              }}
            />

            <div className="hero-particles" aria-hidden="true">
              {HERO_PARTICLES.map((pt, idx) => (
                <motion.span
                  key={idx}
                  className="hero-particle"
                  style={{
                    top: pt.top,
                    right: pt.right,
                    width: pt.size,
                    height: pt.size,
                  }}
                  initial={skipInitial ? false : { opacity: 0 }}
                  animate={
                    heroReady
                      ? {
                          opacity: [0.15, 0.75, 0.2, 0.15],
                          x: [0, pt.dx, -pt.dx * 0.6, 0],
                          y: [0, pt.dy, pt.dy * 0.4, 0],
                          scale: [1, 1.35, 0.9, 1],
                        }
                      : { opacity: 0 }
                  }
                  transition={{
                    duration: pt.duration,
                    delay: pt.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              ))}
            </div>

            <motion.div
              className="hero-orb orb-one"
              style={{ y: orbOneY }}
              initial={skipInitial ? false : { opacity: 0, scale: 0.84 }}
              animate={heroReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.84 }}
              transition={{ duration: 1.15, delay: 0.05, ease: EASE_OUT }}
            >
              <motion.div
                className="orb-rotor"
                animate={{ rotate: 360 }}
                transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
              >
                <span className="orb-arc" />
                <span className="orb-dot" />
                <span className="orb-dot orb-dot-alt" />
              </motion.div>
            </motion.div>

            <motion.div
              className="hero-orb orb-two"
              style={{ y: orbTwoY }}
              initial={skipInitial ? false : { opacity: 0, scale: 0.84 }}
              animate={heroReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.84 }}
              transition={{ duration: 1.15, delay: 0.14, ease: EASE_OUT }}
            >
              <motion.div
                className="orb-rotor orb-rotor-dashed"
                animate={{ rotate: -360 }}
                transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
              >
                <span className="orb-dot orb-dot-sm" />
              </motion.div>
            </motion.div>

            <motion.div
              className="hero-orb orb-three"
              style={{ y: orbThreeY }}
              initial={skipInitial ? false : { opacity: 0, scale: 0.84 }}
              animate={heroReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.84 }}
              transition={{ duration: 1.15, delay: 0.22, ease: EASE_OUT }}
            >
              <motion.div
                className="orb-rotor"
                animate={{ rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
              >
                <span className="orb-arc orb-arc-alt" />
                <motion.span
                  className="orb-core"
                  animate={{ scale: [0.92, 1.08, 0.92], opacity: [0.35, 0.8, 0.35] }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                />
              </motion.div>
            </motion.div>
          </>
        )}

        <motion.div
          className="hero-inner"
          style={staticMode ? undefined : { y: heroInnerY, opacity: heroInnerOpacity }}
        >
          <div className="availability">
            <span /> INDEPENDENT WEB DEVELOPER <i>·</i> AVAILABLE FOR SELECT PROJECTS
          </div>

          <h1>
            <span className="hero-line-mask">
              {staticMode ? (
                <span className="hero-line">I build digital</span>
              ) : (
                <motion.span
                  className="hero-line"
                  initial={skipInitial ? false : { y: '110%', opacity: 0 }}
                  animate={heroReady ? { y: '0%', opacity: 1 } : { y: '110%', opacity: 0 }}
                  transition={{ duration: 0.72, delay: 0.1, ease: EASE_OUT }}
                >
                  I build digital
                </motion.span>
              )}
            </span>{' '}
            <span className="hero-line-mask">
              {staticMode ? (
                <span className="hero-line">experiences that</span>
              ) : (
                <motion.span
                  className="hero-line"
                  initial={skipInitial ? false : { y: '110%', opacity: 0 }}
                  animate={heroReady ? { y: '0%', opacity: 1 } : { y: '110%', opacity: 0 }}
                  transition={{ duration: 0.72, delay: 0.18, ease: EASE_OUT }}
                >
                  experiences that
                </motion.span>
              )}
            </span>{' '}
            <span className="hero-line-mask">
              {staticMode ? (
                <span className="hero-line">
                  <em>move business.</em>
                </span>
              ) : (
                <motion.span
                  className="hero-line"
                  initial={skipInitial ? false : { y: '110%', opacity: 0 }}
                  animate={heroReady ? { y: '0%', opacity: 1 } : { y: '110%', opacity: 0 }}
                  transition={{ duration: 0.72, delay: 0.26, ease: EASE_OUT }}
                >
                  <em>move business.</em>
                </motion.span>
              )}
            </span>
          </h1>

          <div className="hero-bottom">
            <p>
              From first impression to daily operations — explore a collection of
              business website concepts, e-commerce experiences and custom admin
              dashboards.
            </p>
            <div className="hero-actions">
              <a
                href="#contact-form"
                className="hero-primary-cta"
                onClick={(e) => onAnchorClick(e, '#contact-form')}
              >
                Start a project <ArrowUpRight size={15} />
              </a>
              <a
                href="#work"
                className="hero-link"
                onClick={(e) => onAnchorClick(e, '#work')}
              >
                Explore selected work{' '}
                <span>
                  <span className="hero-link-arrow">
                    <ArrowDown size={16} />
                  </span>
                </span>
              </a>
            </div>
          </div>

          <div className="hero-stamp" aria-hidden="true">
            <motion.div
              className="hero-stamp-rotor"
              style={staticMode ? undefined : { y: stampY }}
              animate={staticMode ? undefined : { rotate: 360 }}
              transition={staticMode ? undefined : { duration: 32, repeat: Infinity, ease: 'linear' }}
            >
              <svg viewBox="0 0 120 120">
                <defs>
                  <path
                    id="circlePath"
                    d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0"
                  />
                </defs>
                <text>
                  <textPath href="#circlePath">
                    DESIGN · DEVELOP · DELIVER · DESIGN · DEVELOP ·
                  </textPath>
                </text>
              </svg>
              <span className="hero-stamp-center">
                <MoveUpRight />
              </span>
            </motion.div>
          </div>
        </motion.div>

        <motion.div
          className="hero-foot"
          style={staticMode ? undefined : { opacity: heroFootOpacity }}
        >
          <span>PORTFOLIO / 2026</span>
          <span>SCROLL TO EXPLORE ↓</span>
          <span>AHMEDABAD, INDIA</span>
        </motion.div>
      </section>

      <section className="work-section" id="work">
        <div className="section-intro">
          <Reveal y={26}>
            <div className="eyebrow">
              <span>01</span> / SELECTED WORK
            </div>
            <SectionHeading
              lines={[
                'Four ideas.',
                <React.Fragment key="em">
                  <em>Built to work.</em>
                </React.Fragment>,
              ]}
            />
          </Reveal>
          <Reveal delay={0.12} y={26}>
            <p>
              Each demo is a different business experience — designed to show what a
              focused website and a useful admin system can do together.
            </p>
            <div className="work-count">
              <AnimatedCounter to={portfolioData.projects.length} padStart={2} />{' '}
              <span>LIVE WEBSITE CONCEPTS</span>
            </div>
            <a href="/work" className="section-page-link" onClick={handlePageJump('/work')}>
              Explore all projects &amp; case studies <ArrowUpRight size={14} />
            </a>
          </Reveal>
        </div>
        <div className="project-grid">
          {portfolioData.projects.map((p, i) => (
            <ProjectCard
              key={p.id || p.slug}
              project={p}
              index={i}
              totalProjects={portfolioData.projects.length}
              onNavigate={onNavigate}
              onBuildSimilar={(proj) =>
                onSelectBriefScope(proj.projectType, `${proj.name} style build`)
              }
            />
          ))}
        </div>
      </section>

      <section className="manifesto" id="approach" ref={manifestoRef}>
        <motion.div
          className="manifesto-bg"
          style={staticMode ? undefined : { x: manifestoBgX, y: manifestoBgY }}
        >
          BUILD
        </motion.div>
        <div className="manifesto-inner">
          <Reveal y={28}>
            <div className="eyebrow">
              <span>02</span> / WHAT I BUILD
            </div>
            <SectionHeading
              lines={[
                'Not just a website.',
                <React.Fragment key="em">
                  <em>A better way to run it.</em>
                </React.Fragment>,
              ]}
            />
            <p className="manifesto-lead">
              A strong digital product should look considered on the outside and work
              hard behind the scenes.
            </p>
            <a href="/approach" className="section-page-link" onClick={handlePageJump('/approach')}>
              Read full capabilities &amp; standards <ArrowUpRight size={14} />
            </a>
          </Reveal>
          <div className="capability-grid">
            {CAPABILITIES.map((item, i) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={i * 0.08} y={32}>
                  <div className="capability-icon">
                    <Icon />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </Reveal>
              );
            })}
          </div>
          <Reveal delay={0.18} y={22} className="tech-line">
            <span>TOOLKIT</span>
            <div>
              REACT <i>✳</i> NEXT.JS <i>✳</i> NODE.JS <i>✳</i> EXPRESS <i>✳</i>{' '}
              MONGODB <i>✳</i> TAILWIND CSS <i>✳</i> REST APIS
            </div>
          </Reveal>
        </div>
      </section>

      <section className="tech-section" id="tech">
        <div className="section-intro">
          <Reveal y={26}>
            <div className="eyebrow">
              <span>03</span> / TECH STACK &amp; ARCHITECTURE
            </div>
            <SectionHeading
              lines={[
                'Modern tools.',
                <React.Fragment key="em">
                  <em>Production scale.</em>
                </React.Fragment>,
              ]}
            />
          </Reveal>
          <Reveal delay={0.12} y={26}>
            <p>
              A disciplined full-stack engineering stack designed for performance,
              modularity, and rapid product development.
            </p>
            <div className="work-count">
              <AnimatedCounter to={100} suffix="%" />{' '}
              <span>TYPE &amp; PERFORMANCE DRIVEN</span>
            </div>
            <a href="/tech" className="section-page-link" onClick={handlePageJump('/tech')}>
              Explore stack architecture &amp; benchmarks <ArrowUpRight size={14} />
            </a>
          </Reveal>
        </div>
        <div className="tech-categories-grid">
          {TECH_CATEGORIES.map((cat, i) => {
            const Icon = cat.icon;
            return (
              <Reveal
                key={cat.title}
                delay={(i % 2) * 0.1}
                y={36}
                scale={0.985}
                className="tech-cat-card"
                whileHover={{ y: -3, transition: { duration: 0.22, ease: EASE_OUT } }}
              >
                <div className="tech-cat-top">
                  <span className="tech-cat-icon">
                    <Icon size={20} />
                  </span>
                  <span className="tech-cat-badge">{cat.badge}</span>
                </div>
                <h3>{cat.title}</h3>
                <p>{cat.body}</p>
                <div className="tech-tags">
                  {cat.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </Reveal>
            );
          })}
        </div>
        <Reveal delay={0.18} y={28} className="tech-metrics-bar">
          <div className="metric-item">
            <strong>&lt; 1.0s</strong>
            <span>Average Page Load</span>
          </div>
          <div className="metric-sep" />
          <div className="metric-item">
            <strong>
              <AnimatedCounter to={99.9} decimals={1} suffix="%" />
            </strong>
            <span>Uptime Architecture</span>
          </div>
          <div className="metric-sep" />
          <div className="metric-item">
            <strong>
              <AnimatedCounter to={100} suffix="%" />
            </strong>
            <span>Mobile Responsive</span>
          </div>
          <div className="metric-sep" />
          <div className="metric-item">
            <strong>A+</strong>
            <span>Security &amp; Code Quality</span>
          </div>
        </Reveal>
      </section>

      <section className="process-section" id="process">
        <div className="section-intro">
          <Reveal y={26}>
            <div className="eyebrow">
              <span>04</span> / DEVELOPMENT PROCESS
            </div>
            <SectionHeading
              lines={[
                'From architecture',
                <React.Fragment key="em">
                  <em>to production.</em>
                </React.Fragment>,
              ]}
            />
          </Reveal>
          <Reveal delay={0.12} y={26}>
            <p>
              Every digital product follows an agile, transparent development cycle
              engineered to minimize friction and deliver results.
            </p>
            <div className="work-count">
              <AnimatedCounter to={4} padStart={2} /> <span>CORE PHASES</span>
            </div>
            <a href="/process" className="section-page-link" onClick={handlePageJump('/process')}>
              See full launch &amp; SEO checklist <ArrowUpRight size={14} />
            </a>
          </Reveal>
        </div>
        <div className="process-grid">
          {PROCESS_STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <Reveal
                key={step.num}
                delay={i * 0.08}
                y={38}
                scale={0.985}
                className="process-card"
                whileHover={{ y: -4, transition: { duration: 0.22, ease: EASE_OUT } }}
              >
                <div className="process-num">{step.num}</div>
                <div className="process-icon">
                  <Icon size={18} />
                </div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                <ul className="process-list">
                  {step.items.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={12} /> {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
            );
          })}
        </div>
      </section>

      <ServicesSection
        packages={portfolioData.packages}
        onNavigate={onNavigate}
        showPageLink
        onSelectPackage={(pkg) =>
          onSelectBriefScope(pkg.projectType, pkg.title)
        }
      />

      <FaqSection
        faqs={portfolioData.faqs}
        onNavigate={onNavigate}
        showPageLink
        onStartProject={() => onAnchorClick({ preventDefault: () => {} }, '#contact-form')}
      />

      <section className="contact-section" id="contact" ref={contactRef}>
        <motion.div
          className="contact-glow"
          style={staticMode ? undefined : { y: contactGlowY, scale: contactGlowScale }}
        />
        <div className="contact-inner">
          <Reveal y={30}>
            <div className="eyebrow">
              <span>07</span> / HAVE A PROJECT IN MIND?
            </div>
            <SectionHeading
              lines={[
                "Let's make",
                <React.Fragment key="em">
                  something <em>useful.</em>
                </React.Fragment>,
              ]}
            />
            <p>
              Have a business idea, need a website, or want a custom admin dashboard?
              Let&apos;s talk about what you want to build.
            </p>
            <div className="contact-cta-row">
              <a
                href={buildMailtoHref({
                  to: portfolioData.site?.ownerEmail || OWNER_EMAIL,
                  subject: "Let's build something",
                })}
                className="contact-button"
              >
                Tell me about your project <ArrowUpRight />
              </a>
              <a
                href={buildMailtoHref({
                  to: portfolioData.site?.ownerEmail || OWNER_EMAIL,
                  subject: 'Project inquiry — SHREYCRAFT',
                })}
                className="contact-secondary-btn"
              >
                <Mail size={14} /> Send me email <ArrowUpRight size={14} />
              </a>
              <a
                href="/contact"
                className="section-page-link"
                onClick={handlePageJump('/contact')}
              >
                Dedicated contact page <ArrowUpRight size={14} />
              </a>
            </div>
          </Reveal>
          <Reveal delay={0.14} y={34} scale={0.97} className="contact-side">
            <div className="contact-card">
              <span className="contact-card-icon">
                <Mail />
              </span>
              <small>EMAIL</small>
              <a href={`mailto:${portfolioData.site?.ownerEmail || OWNER_EMAIL}`}>
                {portfolioData.site?.ownerEmail || OWNER_EMAIL} <ArrowUpRight size={14} />
              </a>
              <a
                href={buildMailtoHref({
                  to: portfolioData.site?.ownerEmail || OWNER_EMAIL,
                  subject: "Let's build something",
                })}
                className="send-email-btn"
              >
                <Mail size={12} /> Send me email <ArrowUpRight size={12} />
              </a>
              <div className="contact-divider" />
              <small>DOMAIN</small>
              <a href={portfolioData.site?.url || SITE_URL} rel="noreferrer">
                <Globe size={13} /> {portfolioData.site?.domain || SITE_DOMAIN} <ArrowUpRight size={13} />
              </a>
              <div className="contact-divider" />
              <small>BASED IN</small>
              <b>{portfolioData.site?.location || 'Ahmedabad, India · Working worldwide'}</b>
              <div className="contact-divider" />
              <small>PROJECT AVAILABILITY</small>
              <b>
                <i className="green-dot" /> {portfolioData.site?.availability || 'Open to selected projects'}
              </b>
            </div>
          </Reveal>
        </div>
        <ContactForm
          selectedScope={selectedScope}
          projectTypes={portfolioData.projectTypes}
          ownerEmail={portfolioData.site?.ownerEmail || OWNER_EMAIL}
          onSubmitted={onSubmitted}
          onOpenAdmin={onOpenAdmin}
        />
      </section>
    </>
  );
}

function PortfolioShell({ initialPath }) {
  const [currentPath, setCurrentPath] = useState(initialPath);
  const [menu, setMenu] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [hasVisitedApp, setHasVisitedApp] = useState(() => initialPath !== '/');
  const [skipInitial] = useState(() => shouldSkipIntro(initialPath, false));
  const [showIntro, setShowIntro] = useState(!skipInitial);
  const [heroReady, setHeroReady] = useState(skipInitial);
  const [newInquiryCount, setNewInquiryCount] = useState(0);
  const [selectedScope, setSelectedScope] = useState(null);
  const [portfolioData, setPortfolioData] = useState(() => ({
    site: {
      ownerEmail: OWNER_EMAIL,
      domain: SITE_DOMAIN,
      url: SITE_URL,
      location: 'Ahmedabad, India · Working worldwide',
      availability: 'Open to selected projects',
    },
    projectTypes: PROJECT_TYPES,
    projects: FALLBACK_PROJECTS,
    packages: SERVICE_PACKAGES,
    faqs: FAQ_ITEMS,
  }));

  const lenisRef = useRef(null);
  const staticMode = isSsrOrStaticRender();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 30,
    restDelta: 0.001,
  });

  const routeInfo = useMemo(
    () => resolveRouteSeo(currentPath, portfolioData.projects),
    [currentPath, portfolioData.projects]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const raw = normalizePathname(window.location.pathname);
    if (LEGACY_REDIRECTS[raw] && window.location.hash !== '#admin') {
      window.history.replaceState(null, '', LEGACY_REDIRECTS[raw]);
      setCurrentPath(LEGACY_REDIRECTS[raw]);
    }
  }, []);

  useEffect(() => {
    applyRouteSeo(currentPath, portfolioData.projects);
  }, [currentPath, portfolioData.projects]);

  useEffect(() => {
    const syncRoute = () => {
      const next = getBrowserInitialPath();
      setCurrentPath(next);
      setHasVisitedApp(true);
      setShowIntro(false);
      setHeroReady(true);
      setMenu(false);
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const skipIntro = useCallback(() => {
    setShowIntro(false);
    setHeroReady(true);
  }, []);

  useEffect(() => {
    if (!showIntro) return;
    const timer = window.setTimeout(() => {
      setShowIntro(false);
      setHeroReady(true);
    }, 540);
    return () => window.clearTimeout(timer);
  }, [showIntro]);

  useEffect(() => {
    if (staticMode || isAdminPath(currentPath)) {
      return undefined;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
      syncTouch: false,
      autoResize: true,
      autoRaf: false,
      anchors: false,
      respectReducedMotion: true,
    });

    lenisRef.current = lenis;
    if (showIntro) {
      lenis.stop();
    }

    const update = ({ timestamp }) => {
      lenis.raf(timestamp);
    };
    frame.update(update, true);

    return () => {
      cancelFrame(update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [staticMode, currentPath]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (showIntro) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [showIntro]);

  const refreshPortfolio = useCallback(async () => {
    try {
      const payload = await fetchPortfolioData();
      setPortfolioData((prev) => ({
        site: payload.site || prev.site,
        projectTypes:
          Array.isArray(payload.projectTypes) && payload.projectTypes.length
            ? payload.projectTypes
            : prev.projectTypes,
        projects: Array.isArray(payload.projects) ? payload.projects : prev.projects,
        packages:
          Array.isArray(payload.packages) && payload.packages.length
            ? payload.packages
            : prev.packages,
        faqs:
          Array.isArray(payload.faqs) && payload.faqs.length ? payload.faqs : prev.faqs,
      }));
      window.requestAnimationFrame(() => lenisRef.current?.resize());
    } catch {}
  }, []);

  const refreshInquiryCount = useCallback(async () => {
    try {
      const session = await fetchAdminSession();
      if (!session.authenticated) {
        setNewInquiryCount(0);
        return;
      }
      const { inquiries, counts } = await fetchInquiries();
      const newTotal =
        typeof counts?.New === 'number'
          ? counts.New
          : inquiries.filter((c) => c.status === 'New').length;
      setNewInquiryCount(newTotal);
    } catch {}
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    refreshPortfolio();
    refreshInquiryCount();
    return subscribePortalEvents((eventType) => {
      if (eventType === 'projects-updated') {
        refreshPortfolio();
      } else {
        refreshInquiryCount();
      }
    });
  }, [refreshPortfolio, refreshInquiryCount]);

  const scrollToSelector = useCallback((selector) => {
    const lenis = lenisRef.current;
    if (lenis?.isStopped) {
      lenis.start();
    }

    if (!selector || selector === '#home' || selector === '#top' || selector === '#') {
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.1 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const targetEl = document.querySelector(selector);
    if (!targetEl) return;

    if (lenis) {
      lenis.scrollTo(targetEl, { duration: 1.1 });
    } else {
      targetEl.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const navigateTo = useCallback((targetPath, options = {}) => {
    const resolved = resolveCanonicalPath(targetPath);
    setHasVisitedApp(true);
    setShowIntro(false);
    setHeroReady(true);
    setMenu(false);
    setCurrentPath(resolved);

    if (typeof window !== 'undefined' && normalizePathname(window.location.pathname) !== resolved) {
      window.history.pushState(null, '', resolved);
    }

    if (options.scrollSelector) {
      window.setTimeout(() => {
        scrollToSelector(options.scrollSelector);
      }, 60);
    } else if (typeof window !== 'undefined') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo(0, 0);
      }
      window.requestAnimationFrame(() => lenisRef.current?.resize());
    }
  }, [scrollToSelector]);

  const handleAnchorClick = useCallback(
    (e, href) => {
      if (!href || !href.startsWith('#')) return;
      e?.preventDefault?.();
      setMenu(false);
      scrollToSelector(href);
    },
    [scrollToSelector]
  );

  const handleSelectBriefScope = useCallback(
    (projectType, label) => {
      setSelectedScope({ projectType, label, nonce: Date.now() });
      setMenu(false);
      if (normalizePathname(currentPath) === '/') {
        scrollToSelector('#contact-form');
      } else {
        navigateTo('/contact', { scrollSelector: '#contact-form' });
      }
    },
    [currentPath, navigateTo, scrollToSelector]
  );

  if (routeInfo.routeKey === 'admin') {
    return (
      <AdminPanel
        onBackHome={() => navigateTo('/')}
        onGoToContact={() => navigateTo('/contact', { scrollSelector: '#contact-form' })}
      />
    );
  }

  const renderPageBody = () => {
    switch (routeInfo.routeKey) {
      case 'home':
        return (
          <HomePageContent
            portfolioData={portfolioData}
            skipInitial={skipInitial || hasVisitedApp}
            heroReady={heroReady}
            selectedScope={selectedScope}
            onNavigate={navigateTo}
            onSelectBriefScope={handleSelectBriefScope}
            onAnchorClick={handleAnchorClick}
            onSubmitted={() => {
              refreshInquiryCount();
              window.requestAnimationFrame(() => lenisRef.current?.resize());
            }}
            onOpenAdmin={() => navigateTo('/admin')}
            onActiveSectionChange={setActiveSection}
          />
        );
      case 'work':
        return (
          <WorkPage
            portfolioData={portfolioData}
            onNavigate={navigateTo}
            onBuildSimilar={(proj) =>
              handleSelectBriefScope(proj.projectType, `${proj.name} style build`)
            }
          />
        );
      case 'project':
        return (
          <ProjectDetailPage
            slug={routeInfo.projectSlug}
            portfolioData={portfolioData}
            onNavigate={navigateTo}
            onBuildSimilar={(proj) =>
              handleSelectBriefScope(proj.projectType, `${proj.name} style build`)
            }
          />
        );
      case 'services':
        return (
          <ServicesPage
            portfolioData={portfolioData}
            onNavigate={navigateTo}
            onSelectPackage={(pkg) =>
              handleSelectBriefScope(pkg.projectType, pkg.title)
            }
          />
        );
      case 'approach':
        return <ApproachPage onNavigate={navigateTo} />;
      case 'tech':
        return <TechPage onNavigate={navigateTo} />;
      case 'process':
        return <ProcessPage onNavigate={navigateTo} />;
      case 'faq':
        return <FaqPage portfolioData={portfolioData} onNavigate={navigateTo} />;
      case 'contact':
        return (
          <ContactPage
            portfolioData={portfolioData}
            selectedScope={selectedScope}
            onNavigate={navigateTo}
            onOpenAdmin={() => navigateTo('/admin')}
            onSubmitted={() => {
              refreshInquiryCount();
              window.requestAnimationFrame(() => lenisRef.current?.resize());
            }}
          />
        );
      default:
        return <NotFoundPage onNavigate={navigateTo} />;
    }
  };

  return (
    <>
      {!staticMode && (
        <AnimatePresence>
          {showIntro && <IntroOverlay key="intro" onSkip={skipIntro} />}
        </AnimatePresence>
      )}

      {!staticMode && <motion.div className="scroll-progress" style={{ scaleX }} />}
      <div className="grain" aria-hidden="true" />

      <SiteHeader
        currentPath={currentPath}
        activeSection={activeSection}
        menu={menu}
        setMenu={setMenu}
        onNavigate={navigateTo}
        onStartProject={() => scrollToSelector('#contact-form')}
        skipInitial={skipInitial || hasVisitedApp}
        heroReady={heroReady}
      />

      <main>{renderPageBody()}</main>

      <SiteFooter
        projects={portfolioData.projects}
        newInquiryCount={newInquiryCount}
        onNavigate={navigateTo}
        onOpenAdmin={() => navigateTo('/admin')}
        onBackTop={() => scrollToSelector('#top')}
      />
    </>
  );
}

function App({ initialPathname = '' }) {
  const initialPath = useMemo(() => {
    if (initialPathname) return resolveCanonicalPath(initialPathname);
    return getBrowserInitialPath();
  }, [initialPathname]);

  return (
    <MotionConfig reducedMotion="user">
      <PortfolioShell initialPath={initialPath} />
    </MotionConfig>
  );
}

export default App;
