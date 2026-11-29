import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  animate,
  cancelFrame,
  frame,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import {
  ArrowDown,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  GitBranch,
  Layers3,
  Mail,
  Menu,
  MoveUpRight,
  PanelTop,
  Server,
  Terminal,
  Workflow,
  X,
  Zap,
} from 'lucide-react';
import { projects } from './data';

const EASE_OUT = [0.22, 1, 0.36, 1];
const EASE_CURTAIN = [0.76, 0, 0.24, 1];
const VIEWPORT = { once: true, amount: 0.08 };

function formatCounterValue(value, decimals, padStart, suffix) {
  const formatted = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
  const padded = padStart > 0 ? formatted.padStart(padStart, '0') : formatted;
  return `${padded}${suffix}`;
}

function AnimatedCounter({ to, decimals = 0, padStart = 0, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(() =>
    formatCounterValue(shouldReduceMotion ? to : 0, decimals, padStart, suffix)
  );

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplay(formatCounterValue(to, decimals, padStart, suffix));
      return;
    }
    if (!inView) return;

    const controls = animate(0, to, {
      duration: 1.05,
      ease: EASE_OUT,
      onUpdate: (latest) => {
        setDisplay(formatCounterValue(latest, decimals, padStart, suffix));
      },
      onComplete: () => {
        setDisplay(formatCounterValue(to, decimals, padStart, suffix));
      },
    });

    return () => controls.stop();
  }, [inView, shouldReduceMotion, to, decimals, padStart, suffix]);

  return <span ref={ref}>{display}</span>;
}

function Reveal({
  children,
  delay = 0,
  y = 32,
  scale = 1,
  className = '',
  ...props
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, scale }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.72, delay, ease: EASE_OUT }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

function SectionHeading({ lines, delay = 0 }) {
  return (
    <h2>
      {lines.map((line, i) => (
        <span className="section-line-mask" key={i}>
          <motion.span
            className="section-line"
            initial={{ y: '108%', opacity: 0 }}
            whileInView={{ y: '0%', opacity: 1 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.78, delay: delay + i * 0.09, ease: EASE_OUT }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </h2>
  );
}

function IntroOverlay({ onSkip }) {
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const controls = animate(0, 100, {
      duration: 0.85,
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
        transition: { duration: 0.68, ease: EASE_CURTAIN },
      }}
      onClick={onSkip}
      role="presentation"
    >
      <motion.div
        className="intro-inner"
        exit={{
          y: -28,
          opacity: 0,
          transition: { duration: 0.35, ease: EASE_OUT },
        }}
      >
        <div className="intro-brand-mask">
          <motion.div
            className="intro-brand"
            initial={{ y: '115%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{ duration: 0.58, ease: EASE_OUT }}
          >
            <motion.span
              className="intro-mark"
              initial={{ scale: 0.7, rotate: -18 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
            >
              <Boxes size={20} />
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
          transition={{ duration: 0.45, delay: 0.14, ease: EASE_OUT }}
        >
          SELECTED WORK · 2026
        </motion.div>

        <div className="intro-track">
          <motion.div
            className="intro-bar"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.85, ease: EASE_OUT }}
          />
        </div>

        <motion.div
          className="intro-count"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.08 }}
        >
          {String(percent).padStart(2, '0')}%
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function ProjectVisual({ project, imageParallaxY }) {
  return (
    <div className={`project-visual ${project.visual}`}>
      <motion.div
        className="visual-browser"
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.72, ease: EASE_OUT }}
      >
        <div className="browser-top">
          <span />
          <span />
          <span />
          <small>{project.name.toLowerCase().replaceAll(' ', '')}.com</small>
          <i>↗</i>
        </div>
        {project.image ? (
          <div className="browser-screen">
            <motion.div
              className="browser-img-parallax"
              style={{ y: imageParallaxY, scale: 1.07 }}
            >
              <img
                src={project.image}
                alt={`${project.name} page preview`}
                className="browser-img"
                loading="lazy"
              />
            </motion.div>
            <div className="browser-overlay">
              <span className="browser-tag">{project.type}</span>
              <b className="browser-heading">{project.name}</b>
            </div>
          </div>
        ) : project.visual === 'cafe' ? (
          <div className="mock-cafe">
            <div className="mock-cafe-text">
              <small>MAISON CAFÉ</small>
              <b>
                Good food,
                <br />
                <i>good mood.</i>
              </b>
              <span>FRESH · LOCAL · MADE WITH LOVE</span>
            </div>
            <div className="coffee-cup">☕</div>
            <div className="plate">◉</div>
          </div>
        ) : project.visual === 'academy' ? (
          <div className="mock-academy">
            <div className="academy-nav">
              BRIGHTPATH <span>LEARN · GROW · ACHIEVE</span>
            </div>
            <div className="academy-content">
              <small>YOUR FUTURE STARTS HERE</small>
              <b>
                Make your
                <br />
                <i>next move.</i>
              </b>
              <div className="academy-cards">
                <span>
                  01
                  <br />
                  LEARN
                </span>
                <span>
                  02
                  <br />
                  PRACTICE
                </span>
                <span>
                  03
                  <br />
                  ACHIEVE
                </span>
              </div>
            </div>
          </div>
        ) : project.visual === 'fashion' ? (
          <div className="mock-fashion">
            <div className="fashion-head">
              ATELIER NOVA <span>COLLECTION 01 — 26</span>
            </div>
            <div className="fashion-figure">
              <div className="figure-head" />
              <div className="figure-body" />
              <div className="figure-coat" />
            </div>
            <div className="fashion-caption">
              <b>
                NEW SEASON,
                <br />
                <i>NEW PERSPECTIVE.</i>
              </b>
              <span>DISCOVER THE COLLECTION ↗</span>
            </div>
          </div>
        ) : (
          <div className="mock-supply">
            <div className="supply-head">
              NORTHSTAR <span>SUPPLY CO.</span>
            </div>
            <div className="supply-copy">
              <small>WHOLESALE, WITHOUT THE COMPLEXITY</small>
              <b>
                Good business
                <br />
                starts with <i>reliable supply.</i>
              </b>
              <span>PRODUCTS · PROCUREMENT · DISTRIBUTION</span>
            </div>
            <div className="supply-boxes">
              <i />
              <i />
              <i />
            </div>
          </div>
        )}
      </motion.div>
      <div className="visual-label">
        <span>LIVE PROJECT PREVIEW</span>
        <span>0{project.id} / 04</span>
      </div>
    </div>
  );
}

function ProjectCard({ project, index }) {
  const cardRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });
  const imageParallaxY = useTransform(scrollYProgress, [0, 1], [-18, 18]);

  return (
    <motion.div
      ref={cardRef}
      className={`project-card ${project.color}`}
      initial={{ opacity: 0, y: 44, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.75, delay: (index % 2) * 0.11, ease: EASE_OUT }}
    >
      <div className="project-topline">
        <span>
          {project.id} — {project.type}
        </span>
        <span className="project-live">
          <i /> LIVE DEMO
        </span>
      </div>
      <ProjectVisual project={project} imageParallaxY={imageParallaxY} />
      <div className="project-content">
        <div className="project-title-row">
          <h3>{project.name}</h3>
          <a
            className="round-link"
            href={project.url}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open ${project.name}`}
          >
            <ArrowUpRight />
          </a>
        </div>
        <p className="project-tagline">{project.tagline}</p>
        <p className="project-description">{project.description}</p>
        <div className="feature-list">
          {project.features.map((f) => (
            <span key={f}>
              <i /> {f}
            </span>
          ))}
        </div>
        <div className="project-stack">
          {project.stack.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
        <div className="project-actions">
          <a
            href={project.url}
            target="_blank"
            rel="noreferrer"
            className="main-project-link"
          >
            View live website <ExternalLink size={15} />
          </a>
          <a
            href={project.admin}
            target="_blank"
            rel="noreferrer"
            className="admin-project-link"
          >
            <PanelTop size={15} /> Open admin <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </motion.div>
  );
}

const CAPABILITIES = [
  {
    icon: Layers3,
    title: 'Brand-led websites',
    body: 'Distinctive, responsive interfaces that communicate value and turn visitors into enquiries.',
  },
  {
    icon: Workflow,
    title: 'Business workflows',
    body: 'Practical flows for catalogues, bookings, enquiries, orders and customer operations.',
  },
  {
    icon: PanelTop,
    title: 'Admin dashboards',
    body: 'Useful control panels for managing products, customers, orders, content and business data.',
  },
  {
    icon: Code2,
    title: 'Full-stack development',
    body: 'Modern frontend and backend foundations built to be maintainable and ready to grow.',
  },
];

const TECH_CATEGORIES = [
  {
    icon: Cpu,
    badge: 'CLIENT & UI',
    title: 'Frontend Engineering',
    body: 'Building reactive, accessible, high-performance interfaces with component architecture and fluid animations.',
    tags: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Vite'],
  },
  {
    icon: Server,
    badge: 'SERVER & APIS',
    title: 'Backend Architecture',
    body: 'Developing robust RESTful APIs, microservices, auth flows, and middleware built for stability under load.',
    tags: ['Node.js', 'Express.js', 'REST APIs', 'JWT & Auth', 'WebSockets', 'Microservices'],
  },
  {
    icon: Database,
    badge: 'DATA LAYER',
    title: 'Databases & Storage',
    body: 'Designing structured schemas, relational integrity, document stores, and lightning-fast memory caching.',
    tags: ['MongoDB', 'PostgreSQL', 'Redis', 'Prisma ORM', 'Mongoose', 'Cloud Storage'],
  },
  {
    icon: GitBranch,
    badge: 'DEVOPS & TOOLS',
    title: 'DevOps & Deployment',
    body: 'Automating build pipelines, zero-downtime rollouts, containerization, and monitoring in the cloud.',
    tags: ['Docker', 'Vercel', 'Git & GitHub', 'CI / CD', 'AWS / S3', 'Postman'],
  },
];

const PROCESS_STEPS = [
  {
    num: '01',
    icon: Terminal,
    title: 'Discovery & System Design',
    body: 'Clarifying business goals, defining data models, mapping user flows, and establishing technical requirements before writing code.',
    items: ['Scope & schema definition', 'API endpoint contracts', 'Tech stack selection'],
  },
  {
    num: '02',
    icon: Layers3,
    title: 'Frontend Engineering',
    body: 'Developing modular components, responsive layouts, and interactive animations tailored for delightful user experiences.',
    items: ['Pixel-perfect UI implementation', 'Mobile & tablet responsiveness', 'Micro-interactions & animations'],
  },
  {
    num: '03',
    icon: Server,
    title: 'Backend & Data Logic',
    body: 'Building secure APIs, connecting databases, implementing role-based authentication, and testing business logic thoroughly.',
    items: ['REST / GraphQL API endpoints', 'Secure Auth & JWT sessions', 'Admin dashboards & CRUD'],
  },
  {
    num: '04',
    icon: Zap,
    title: 'Testing & Cloud Deployment',
    body: 'Conducting performance audits, cross-browser testing, SEO optimization, and deploying live with CI/CD automation.',
    items: ['Lighthouse & Core Web Vitals', 'CI/CD & production deployment', 'Post-launch monitoring & support'],
  },
];

function shouldSkipIntro() {
  if (typeof window === 'undefined') return true;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const deepLinked =
    window.scrollY > 40 || (window.location.hash && window.location.hash !== '#home');
  return Boolean(reduced || deepLinked);
}

function PortfolioApp() {
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState('home');
  const [skipInitial] = useState(shouldSkipIntro);
  const [showIntro, setShowIntro] = useState(!skipInitial);
  const [heroReady, setHeroReady] = useState(skipInitial);

  const lenisRef = useRef(null);
  const heroRef = useRef(null);
  const manifestoRef = useRef(null);
  const contactRef = useRef(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 30,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroInnerY = useTransform(heroProgress, [0, 1], [0, 52]);
  const heroInnerOpacity = useTransform(heroProgress, [0, 0.85], [1, 0.28]);
  const orbOneY = useTransform(heroProgress, [0, 1], [0, 95]);
  const orbTwoY = useTransform(heroProgress, [0, 1], [0, -60]);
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

  const skipIntro = useCallback(() => {
    setShowIntro(false);
    setHeroReady(true);
  }, []);

  useEffect(() => {
    if (!showIntro) return;
    const timer = window.setTimeout(() => {
      setShowIntro(false);
      setHeroReady(true);
    }, 920);
    return () => window.clearTimeout(timer);
  }, [showIntro]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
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
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (showIntro) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [showIntro]);

  useEffect(() => {
    let rafId = 0;
    const sections = ['home', 'work', 'approach', 'tech', 'process', 'contact'];

    const updateActive = () => {
      rafId = 0;
      let current = 'home';
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) {
          current = id;
        }
      }
      setActive((prev) => (prev === current ? prev : current));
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
  }, []);

  const handleAnchorClick = useCallback((e, href) => {
    if (!href || !href.startsWith('#')) return;
    e.preventDefault();
    setMenu(false);

    const lenis = lenisRef.current;
    if (lenis?.isStopped) {
      lenis.start();
    }

    if (href === '#home' || href === '#') {
      if (lenis) {
        lenis.scrollTo(0, { duration: 1.25 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const targetEl = document.querySelector(href);
    if (!targetEl) return;

    if (lenis) {
      lenis.scrollTo(targetEl, { duration: 1.15 });
    } else {
      targetEl.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <>
      <AnimatePresence>
        {showIntro && <IntroOverlay key="intro" onSkip={skipIntro} />}
      </AnimatePresence>

      <motion.div className="scroll-progress" style={{ scaleX }} />
      <div className="grain" />

      <motion.header
        className="header"
        initial={skipInitial ? false : { opacity: 0, y: -16 }}
        animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: -16 }}
        transition={{ duration: 0.72, delay: 0.04, ease: EASE_OUT }}
      >
        <a
          href="#home"
          className="wordmark"
          onClick={(e) => handleAnchorClick(e, '#home')}
        >
          <span className="mark">
            <Boxes size={19} />
          </span>
          SHREYCRAFT<span className="wordmark-dot">.</span>
        </a>
        <nav className={menu ? 'nav nav-open' : 'nav'}>
          {[
            ['work', 'Selected work'],
            ['approach', 'What I build'],
            ['tech', 'Tech stack'],
            ['process', 'Process'],
            ['contact', 'Contact'],
          ].map(([id, label]) => (
            <a
              key={id}
              className={active === id ? 'nav-active' : ''}
              href={`#${id}`}
              onClick={(e) => handleAnchorClick(e, `#${id}`)}
            >
              {label}
            </a>
          ))}
        </nav>
        <a
          href="#contact"
          className="header-cta"
          onClick={(e) => handleAnchorClick(e, '#contact')}
        >
          Start a project <ArrowUpRight size={15} />
        </a>
        <button
          className="menu-toggle"
          onClick={() => setMenu(!menu)}
          aria-label={menu ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </motion.header>

      <main>
        <section className="hero" id="home" ref={heroRef}>
          <motion.div
            className="hero-orb orb-one"
            style={{ y: orbOneY }}
            initial={skipInitial ? false : { opacity: 0, scale: 0.84 }}
            animate={heroReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.84 }}
            transition={{ duration: 1.15, delay: 0.05, ease: EASE_OUT }}
          />
          <motion.div
            className="hero-orb orb-two"
            style={{ y: orbTwoY }}
            initial={skipInitial ? false : { opacity: 0, scale: 0.84 }}
            animate={heroReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.84 }}
            transition={{ duration: 1.15, delay: 0.14, ease: EASE_OUT }}
          />

          <motion.div
            className="hero-inner"
            style={{ y: heroInnerY, opacity: heroInnerOpacity }}
          >
            <motion.div
              className="availability"
              initial={skipInitial ? false : { opacity: 0, y: 18 }}
              animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.68, delay: 0.1, ease: EASE_OUT }}
            >
              <motion.span
                animate={{ opacity: [1, 0.45, 1], scale: [1, 1.18, 1] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              />{' '}
              INDEPENDENT WEB DEVELOPER <i>·</i> AVAILABLE FOR SELECT PROJECTS
            </motion.div>

            <h1>
              <span className="hero-line-mask">
                <motion.span
                  className="hero-line"
                  initial={skipInitial ? false : { y: '110%', opacity: 0 }}
                  animate={heroReady ? { y: '0%', opacity: 1 } : { y: '110%', opacity: 0 }}
                  transition={{ duration: 0.85, delay: 0.15, ease: EASE_OUT }}
                >
                  I build digital
                </motion.span>
              </span>
              <span className="hero-line-mask">
                <motion.span
                  className="hero-line"
                  initial={skipInitial ? false : { y: '110%', opacity: 0 }}
                  animate={heroReady ? { y: '0%', opacity: 1 } : { y: '110%', opacity: 0 }}
                  transition={{ duration: 0.85, delay: 0.25, ease: EASE_OUT }}
                >
                  experiences that
                </motion.span>
              </span>
              <span className="hero-line-mask">
                <motion.span
                  className="hero-line"
                  initial={skipInitial ? false : { y: '110%', opacity: 0 }}
                  animate={heroReady ? { y: '0%', opacity: 1 } : { y: '110%', opacity: 0 }}
                  transition={{ duration: 0.85, delay: 0.35, ease: EASE_OUT }}
                >
                  <em>move business.</em>
                </motion.span>
              </span>
            </h1>

            <motion.div
              className="hero-bottom"
              initial={skipInitial ? false : { opacity: 0, y: 24 }}
              animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
              transition={{ duration: 0.78, delay: 0.44, ease: EASE_OUT }}
            >
              <p>
                From first impression to daily operations — explore a collection of
                business website concepts, e-commerce experiences and custom admin
                dashboards.
              </p>
              <a
                href="#work"
                className="hero-link"
                onClick={(e) => handleAnchorClick(e, '#work')}
              >
                Explore selected work{' '}
                <span>
                  <ArrowDown size={16} />
                </span>
              </a>
            </motion.div>

            <motion.div
              className="hero-stamp"
              style={{ y: stampY }}
              initial={skipInitial ? false : { opacity: 0, scale: 0.72 }}
              animate={heroReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.72 }}
              transition={{ duration: 0.85, delay: 0.48, ease: EASE_OUT }}
            >
              <motion.div
                className="hero-stamp-rotor"
                animate={{ rotate: 360 }}
                transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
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
            </motion.div>
          </motion.div>

          <motion.div
            className="hero-foot"
            style={{ opacity: heroFootOpacity }}
            initial={skipInitial ? false : { y: 12 }}
            animate={heroReady ? { y: 0 } : { y: 12 }}
            transition={{ duration: 0.7, delay: 0.56, ease: EASE_OUT }}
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
                <AnimatedCounter to={4} padStart={2} /> <span>LIVE WEBSITE CONCEPTS</span>
              </div>
            </Reveal>
          </div>
          <div className="project-grid">
            {projects.map((p, i) => (
              <ProjectCard key={p.id} project={p} index={i} />
            ))}
          </div>
        </section>

        <section className="manifesto" id="approach" ref={manifestoRef}>
          <motion.div
            className="manifesto-bg"
            style={{ x: manifestoBgX, y: manifestoBgY }}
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
                <span>03</span> / TECH STACK & ARCHITECTURE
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
                <span>TYPE & PERFORMANCE DRIVEN</span>
              </div>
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
              <span>Security & Code Quality</span>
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

        <section className="contact-section" id="contact" ref={contactRef}>
          <motion.div
            className="contact-glow"
            style={{ y: contactGlowY, scale: contactGlowScale }}
          />
          <div className="contact-inner">
            <Reveal y={30}>
              <div className="eyebrow">
                <span>05</span> / HAVE A PROJECT IN MIND?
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
                Let's talk about what you want to build.
              </p>
              <a
                href="mailto:hello@shreycraft.com?subject=Let's%20build%20something"
                className="contact-button"
              >
                Tell me about your project <ArrowUpRight />
              </a>
            </Reveal>
            <Reveal delay={0.14} y={34} scale={0.97} className="contact-side">
              <div className="contact-card">
                <span className="contact-card-icon">
                  <Mail />
                </span>
                <small>EMAIL</small>
                <a href="mailto:hello@shreycraft.com">
                  hello@shreycraft.com <ArrowUpRight size={14} />
                </a>
                <div className="contact-divider" />
                <small>BASED IN</small>
                <b>Ahmedabad, India · Working worldwide</b>
                <div className="contact-divider" />
                <small>PROJECT AVAILABILITY</small>
                <b>
                  <i className="green-dot" /> Open to selected projects
                </b>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <motion.footer
        className="footer"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.62, ease: EASE_OUT }}
      >
        <a
          href="#home"
          className="wordmark"
          onClick={(e) => handleAnchorClick(e, '#home')}
        >
          <span className="mark">
            <Boxes size={18} />
          </span>
          SHREYCRAFT<span className="wordmark-dot">.</span>
        </a>
        <span>DESIGNED & BUILT WITH INTENTION.</span>
        <a href="#home" onClick={(e) => handleAnchorClick(e, '#home')}>
          BACK TO TOP ↑
        </a>
        <small>© 2026 SHREYCRAFT. ALL RIGHTS RESERVED.</small>
      </motion.footer>
    </>
  );
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PortfolioApp />
    </MotionConfig>
  );
}

export default App;
