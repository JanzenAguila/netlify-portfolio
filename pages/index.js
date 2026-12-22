import Head from 'next/head';
import Image from 'next/image';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { FaChevronLeft, FaChevronRight, FaFacebookF, FaGithub, FaLinkedinIn, FaMailBulk, FaMoon, FaSun } from 'react-icons/fa';
import styles from '@styles/Portfolio.module.css';
import ProfileChat from '@components/ProfileChat';

const experiences = require('components/JSONFiles/Experience.json');
const projects = require('components/JSONFiles/Projects.json');
const education = require('components/JSONFiles/Education.json');
const affiliations = require('components/JSONFiles/Affiliations.json');
const contacts = require('components/JSONFiles/ContactInfo.json');

const OFFICIAL_EXCLUDE_IDS = new Set(['/#freelance', '/#ics-uplb']);
const RESUME_DOWNLOAD_PATH = '/docs/JCDAguila_Resume.pdf';
const CV_DOWNLOAD_PATH = '/docs/JCDAguila_CV.pdf';

function formatDate(dateObj) {
  if (!dateObj) return 'Present';
  return `${dateObj.month} ${dateObj.year}`;
}

function formatDateRange(start, end) {
  return `${formatDate(start)} - ${formatDate(end)}`;
}

function getExperienceYears() {
  const officialExperiences = experiences.filter((item) => !OFFICIAL_EXCLUDE_IDS.has(item.id));
  const earliestYear = officialExperiences
    .map((item) => item?.start?.year)
    .filter(Boolean)
    .reduce((minYear, currentYear) => Math.min(minYear, currentYear), new Date().getFullYear());

  return Math.max(1, new Date().getFullYear() - earliestYear);
}

function getTopSkills(limit = 12) {
  const counts = {};

  experiences.forEach((item) => {
    (item.technologies || []).forEach((tech) => {
      counts[tech] = (counts[tech] || 0) + 1;
    });
  });

  projects.forEach((item) => {
    (item.technologies || []).forEach((tech) => {
      counts[tech] = (counts[tech] || 0) + 1;
    });
  });

  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([tech]) => tech);
}

const professionalProjects = projects.filter(project => project.category === 'professional');
const sanriogotchi = projects.find(project => project.name === 'Sanriogotchi');

function ProjectSource({ repo, name }) {
  return (
    <a className={styles.projectSource} href={`https://github.com/JanzenAguila/${repo}`} aria-label={`View ${name} on GitHub`}>
      <FaGithub aria-hidden="true" />
      <span aria-hidden="true">View on GitHub</span>
    </a>
  );
}

const engineScreens = [
  ['textsimengine-story-map', 'Story map', 'Follow the connections between scenes to see how the story branches.'],
  ['textsimengine-scene-editor', 'Scene editor', 'Write the text for a scene and define the choices available to the player.'],
  ['textsimengine-playtest', 'Playtest', 'Read the story as a player and try a choice to see where it leads.'],
];

const gachaScreens = [
  ['enterprise-spawn', 'Enterprise spawn', 'Enterprise from Azur Lane appears as a common character in Discord.'],
  ['command-help', 'Command help', 'SilverHairBot lists commands for music playback and daily rewards.'],
  ['ai-reply', 'AI reply', 'Mention SilverHairBot to get a three-step checklist for hosting a Discord game night.'],
];

const portfolioScreens = [
  ['Portfolio-Homepage', 'Homepage', 'The portfolio introduces my work and lets visitors ask about my experience.'],
  ['Portfolio-Featured-Projects', 'Featured projects', 'Browse project screenshots and follow links to source code and demos.'],
  ['Portfolio-Experience', 'Recent experience', 'Explore my roles, responsibilities, and technology stacks in the experience timeline.'],
];

function GalleryImage({ src, alt, loading }) {
  const [pending, setPending] = useState(true);
  const checkImage = useCallback((image) => {
    if (image?.complete) setPending(false);
  }, []);

  return (
    <span className={styles.galleryImage} data-pending={pending} aria-busy={pending}>
      <img
        ref={checkImage}
        src={src}
        alt={alt}
        loading={loading}
        onLoad={() => setPending(false)}
        onError={() => setPending(false)}
      />
    </span>
  );
}

function ProjectGallery({ name, repo, folder, screens, demoUrl, demoLabel }) {
  const [screenIndex, setScreenIndex] = useState(0);
  const screenshotDialog = useRef(null);
  const titleId = useId();
  const [screenFile, screenTitle, screenDescription] = screens[screenIndex];
  const screenshot = `/images/projects/${folder}/${screenFile}.jpg`;
  const imageAlt = `${name}: ${screenTitle}`;
  const changeScreen = (step) => setScreenIndex(current => (current + step + screens.length) % screens.length);

  return (
    <>
      <div className={styles.projectGallery}>
        <button type="button" aria-label="Previous screenshot" onClick={() => changeScreen(-1)}><FaChevronLeft aria-hidden="true" /></button>
        <button type="button" className={styles.thumbnail} aria-haspopup="dialog" aria-label={`Enlarge ${screenTitle}`} onClick={() => screenshotDialog.current.showModal()}>
          <GalleryImage key={screenshot} src={screenshot} alt={imageAlt} loading="lazy" />
        </button>
        <button type="button" aria-label="Next screenshot" onClick={() => changeScreen(1)}><FaChevronRight aria-hidden="true" /></button>
        <small aria-live="polite">{screenTitle} · {screenIndex + 1} / {screens.length}</small>
      </div>
      <dialog ref={screenshotDialog} className={styles.screenshotDialog} aria-labelledby={titleId}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            changeScreen(event.key === 'ArrowLeft' ? -1 : 1);
          }
        }}>
        <form method="dialog"><button className={styles.pdfControlButton}>Close</button></form>
        <div className={styles.projectGallery}>
          <button type="button" aria-label="Previous screenshot" onClick={() => changeScreen(-1)}><FaChevronLeft aria-hidden="true" /></button>
          <GalleryImage key={screenshot} src={screenshot} alt={imageAlt} />
          <button type="button" aria-label="Next screenshot" onClick={() => changeScreen(1)}><FaChevronRight aria-hidden="true" /></button>
        </div>
        <h3 id={titleId} aria-live="polite">{screenTitle}</h3>
        <p>{screenDescription}</p>
        <div className={styles.screenLinks}>
          <a href={`https://github.com/JanzenAguila/${repo}`}>View project on GitHub</a>
          {demoUrl && <a href={demoUrl}>{demoLabel}</a>}
        </div>
      </dialog>
    </>
  );
}

export default function Home() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [visibleSections, setVisibleSections] = useState({});
  const [activeDocument, setActiveDocument] = useState(null);
  const [expanded, setExpanded] = useState({
    experience: {},
    projects: {},
    education: {},
    affiliations: {},
  });
  const sectionRefs = useRef({});

  const yearsOfExperience = getExperienceYears();
  const coreRolesCount = experiences.filter((item) => !OFFICIAL_EXCLUDE_IDS.has(item.id)).length;
  const topSkills = useMemo(() => {
    const prioritizedStrengths = [
      'Java',
      'ReactJS',
      'Vite',
      'SQL',
      'Backend API Development',
      'NodeJS',
      'JavaScript',
      'Python',
      'OpenAI API Integration',
      'RAG Workflows',
      'GenAI Automation',
      'API Integration',
      'GraphQL',
      'SQL',
      'ReactJS',
      'Automation Consulting',
      'Jest',
      'E2E/CVT Testing',
      'SuiteScript 2.x',
      'Oracle NetSuite',
    ];

    return [...new Set([...prioritizedStrengths, ...getTopSkills(24)])].slice(0, 16);
  }, []);
  const timelineExperiences = useMemo(
    () =>
      [...experiences].sort((a, b) => {
        const yearDiff = (b.start?.year || 0) - (a.start?.year || 0);
        if (yearDiff !== 0) return yearDiff;

        const monthA = new Date(`${a.start?.month || 'January'} 1, 2000`).getMonth();
        const monthB = new Date(`${b.start?.month || 'January'} 1, 2000`).getMonth();
        return monthB - monthA;
      }),
    []
  );

  const primaryLinks = {
    email: contacts.find((item) => item.name === 'Email')?.url || 'mailto:janzenaguila@gmail.com',
    linkedin: contacts.find((item) => item.name === 'LinkedIn')?.url || 'https://www.linkedin.com/in/janzenaguila/',
    github: contacts.find((item) => item.name === 'GitHub')?.url || 'https://github.com/JanzenAguila',
  };
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const profileTitle = 'Janzen Aguila | Software Engineer';
  const roleLine = 'AI-Native Software Engineer at Asurion | Backend API & Automation Developer';
  const seoDescription =
    'Portfolio of Janzen Aguila, an AI-Native Software Engineer at Asurion with experience in backend APIs, automation, and enterprise applications.';
  const ogImagePath = '/janzen-aguila.png';
  const canonicalUrl = siteUrl ? `${siteUrl.replace(/\/$/, '')}/` : null;
  const ogImageUrl = siteUrl ? `${siteUrl.replace(/\/$/, '')}${ogImagePath}` : null;
  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Janzen Christian Aguila',
    jobTitle: 'AI-Native Software Engineer',
    description: seoDescription,
    url: canonicalUrl || undefined,
    sameAs: [primaryLinks.linkedin, primaryLinks.github].filter(Boolean),
    knowsAbout: ['Software Engineering', 'Java', 'React', 'SQL', 'Automation Consulting', 'SuiteScript', 'API Development', 'Generative AI'],
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const savedTheme = window.localStorage.getItem('site-theme');
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
    }
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const nextTheme = isDarkMode ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', nextTheme);
    document.body.setAttribute('data-theme', nextTheme);
    window.localStorage.setItem('site-theme', nextTheme);
  }, [isDarkMode]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (!activeDocument) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [activeDocument]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!activeDocument) return;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setActiveDocument(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDocument]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-reveal-id');
            if (!id) return;
            setVisibleSections((prev) => ({ ...prev, [id]: true }));
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -8% 0px' }
    );

    Object.values(sectionRefs.current).forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, []);

  const iconPicker = (icon, size = 20) => {
    if (icon === 'FaMailBulk') return <FaMailBulk size={size} />;
    if (icon === 'FaGithub') return <FaGithub size={size} />;
    if (icon === 'FaLinkedinIn') return <FaLinkedinIn size={size} />;
    if (icon === 'FaFacebookF') return <FaFacebookF size={size} />;
    return null;
  };

  const revealClass = (id) => `${styles.reveal} ${visibleSections[id] ? styles.inView : ''}`;
  const registerReveal = (id) => (node) => {
    if (node) {
      sectionRefs.current[id] = node;
    }
  };

  const heroActions = useMemo(
    () => (
      <div className={styles.heroActionGroups}>
        <div className={styles.heroActions}>
          <a className={styles.primaryAction} href={primaryLinks.email}>
            Email Me
          </a>
          <a className={styles.secondaryAction} href={primaryLinks.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a className={styles.secondaryAction} href={primaryLinks.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </div>
        <div className={styles.documentActions}>
          <div className={styles.documentActionRow}>
            <button
              type="button"
              className={`${styles.secondaryAction} ${styles.actionButton}`}
              onClick={() => {
                setActiveDocument({ key: 'resume', title: 'Resume', url: RESUME_DOWNLOAD_PATH });
              }}
            >
              View Resume
            </button>
          </div>
          <div className={styles.documentActionRow}>
            <button
              type="button"
              className={`${styles.secondaryAction} ${styles.actionButton}`}
              onClick={() => {
                setActiveDocument({ key: 'cv', title: 'CV', url: CV_DOWNLOAD_PATH });
              }}
            >
              View CV
            </button>
          </div>
        </div>
      </div>
    ),
    [primaryLinks.email, primaryLinks.github, primaryLinks.linkedin]
  );

  const handleBackgroundMove = (event) => {
    const container = event.currentTarget;
    const rect = container.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    container.style.setProperty('--mx', `${Math.max(0, Math.min(100, x))}%`);
    container.style.setProperty('--my', `${Math.max(0, Math.min(100, y))}%`);
  };

  const toggleExpanded = (group, key) => {
    setExpanded((prev) => ({
      ...prev,
      [group]: {
        ...prev[group],
        [key]: !prev[group][key],
      },
    }));
  };

  const pdfFrameSrc = activeDocument ? activeDocument.url : '';

  return (
    <>
      <Head>
        <title>{profileTitle}</title>
        <meta name="description" content={seoDescription} />
        <meta name="robots" content="index,follow,max-image-preview:large" />
        <meta name="author" content="Janzen Christian Aguila" />
        <meta name="keywords" content="Software Engineer, Automation Consultant, SuiteScript, API Developer, GenAI, Portfolio" />
        {canonicalUrl ? <link rel="canonical" href={canonicalUrl} /> : null}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={profileTitle} />
        <meta property="og:description" content={seoDescription} />
        {canonicalUrl ? <meta property="og:url" content={canonicalUrl} /> : null}
        {ogImageUrl ? <meta property="og:image" content={ogImageUrl} /> : null}
        <meta property="og:site_name" content="Janzen Aguila Portfolio" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={profileTitle} />
        <meta name="twitter:description" content={seoDescription} />
        {ogImageUrl ? <meta name="twitter:image" content={ogImageUrl} /> : null}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personSchema),
          }}
        />
      </Head>

      <button
        type="button"
        className={styles.themePin}
        onClick={() => setIsDarkMode((prev) => !prev)}
        aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        <span className={styles.themePinBalloon}>
          <FaSun className={`${styles.themeIcon} ${styles.sunIcon} ${!isDarkMode ? styles.iconVisible : ''}`} />
          <FaMoon className={`${styles.themeIcon} ${styles.moonIcon} ${isDarkMode ? styles.iconVisible : ''}`} />
        </span>
        <span className={styles.themePinLabel}>{isDarkMode ? 'Switch to Light mode' : 'Switch to Dark mode'}</span>
      </button>

      <div
        className={styles.page}
        data-theme={isDarkMode ? 'dark' : 'light'}
        onMouseMove={handleBackgroundMove}
      >
        <main className={styles.main}>
          <section
            ref={registerReveal('hero')}
            data-reveal-id="hero"
            className={`${styles.hero} ${revealClass('hero')}`}
          >
            <div className={styles.heroIntro}>
              <p className={styles.kicker}>{roleLine}</p>
              <h1>Janzen Christian Aguila</h1>
              <p className={styles.heroCopy}>
                I build enterprise applications at Asurion using Java, React, Vite, and SQL. My earlier work spans
                Oracle NetSuite SuiteApps, backend development, and AI-enabled automation for global clients.
              </p>
              {heroActions}
            </div>
            <div className={styles.heroImageWrap}>
              <Image
                className={styles.heroImage}
                src="/profile.jpg"
                alt="Janzen Aguila portrait"
                width={700}
                height={700}
                priority
                sizes="(max-width: 640px) 270px, (max-width: 960px) 320px, 350px"
              />
            </div>
          </section>

          <section
            ref={registerReveal('stats')}
            data-reveal-id="stats"
            className={`${styles.stats} ${revealClass('stats')}`}
          >
            <article style={{ '--delay': '40ms' }}>
              <h2>{yearsOfExperience}+</h2>
              <p>years of professional software experience</p>
            </article>
            <article style={{ '--delay': '120ms' }}>
              <h2>{coreRolesCount}</h2>
              <p>core full-time roles (excluding internship and freelance)</p>
            </article>
            <article style={{ '--delay': '200ms' }}>
              <h2>Cross-Industry</h2>
              <p>delivery spanning media, enterprise, and consulting</p>
            </article>
          </section>

          <section id="personal-projects" className={styles.section} aria-labelledby="personal-title">
            <h2 id="personal-title">Personal Projects</h2>
            <div className={styles.featureGrid}>
              <article className={styles.card}>
                <h3>SilverHairBot <ProjectSource name="SilverHairBot" repo="silverhairbot" /></h3>
                <ProjectGallery
                  name="SilverHairBot"
                  repo="silverhairbot"
                  folder="gachawaif"
                  screens={gachaScreens}
                  demoUrl="/images/projects/gachawaif/discord-demo.webm"
                  demoLabel="Watch the Discord demo"
                />
                <p>I built SilverHairBot for a Discord server I share with friends. Mention the bot, or reply to it with the mention enabled, to ask its AI a question using the recent conversation as context.</p>
                <ul className={styles.commandList}>
                  <li><code>/remember</code> submits a fact or link for later recall. Ask about the topic again in your own words.</li>
                  <li><code>/spawn</code> reveals a random character. Use <code>/negotiate</code> to offer another collector coins for one of theirs.</li>
                  <li><code>/play</code> requests a song, and <code>/queue</code> shows what’s coming up.</li>
                </ul>
              </article>
              <article className={styles.card}>
                <h3>TextSimEngine <ProjectSource name="TextSimEngine" repo="textsimengine-reloaded" /></h3>
                <ProjectGallery
                  name="TextSimEngine"
                  repo="textsimengine-reloaded"
                  folder="textsimengine"
                  screens={engineScreens}
                  demoUrl="https://textsimengine-reloaded-production.up.railway.app/"
                  demoLabel="Open live demo"
                />
                <p>I built this web-based game engine so writers can map branching stories, edit scenes, and playtest choices with little coding experience.</p>
              </article>
              <article className={styles.card}>
                <h3>{sanriogotchi.name} <ProjectSource name={sanriogotchi.name} repo="sanriogotchi" /></h3>
                <ProjectGallery
                  name={sanriogotchi.name}
                  repo="sanriogotchi"
                  folder="sanriogotchi"
                  screens={[
                    ['pet', 'Pochacco’s greeting', 'Tap Pochacco to receive a greeting that uses your chosen name.'],
                    ['welcome', 'Welcome screen', 'The game asks for your name before you meet Pochacco.'],
                  ]}
                  demoUrl="https://sanriogotchi.vercel.app/"
                  demoLabel="Play Sanriogotchi"
                />
                <p className={styles.tags}>{sanriogotchi.technologies.join(' · ')}</p>
                {sanriogotchi.description_detailed.map(line => <p key={line}>{line}</p>)}
              </article>
              <article className={styles.card}>
                <h3>Interactive portfolio <ProjectSource name="Interactive portfolio" repo="netlify-portfolio" /></h3>
                <ProjectGallery
                  name="Interactive portfolio"
                  repo="netlify-portfolio"
                  folder="portfolio"
                  screens={portfolioScreens}
                />
                <p>Use the “Ask about Janzen” chat on this page to explore my experience and projects.</p>
              </article>
            </div>
          </section>

          <section ref={registerReveal('skills')} data-reveal-id="skills" className={`${styles.section} ${revealClass('skills')}`}>
            <h2>Core Strengths</h2>
            <p className={styles.sectionLead}>
              I work best at the intersection of software engineering, process automation, and cross-functional
              delivery.
            </p>
            <div className={styles.skillCloud}>
              {topSkills.map((skill, idx) => (
                <span key={skill} className={styles.skillChip} style={{ '--delay': `${idx * 45}ms` }}>
                  {skill}
                </span>
              ))}
            </div>
          </section>

          <section
            ref={registerReveal('experience')}
            data-reveal-id="experience"
            className={`${styles.section} ${revealClass('experience')}`}
          >
            <h2>Recent Experience</h2>
            <div className={styles.timeline}>
              {timelineExperiences.map((item, idx) => (
                <div className={styles.timelineRow} key={item.id}>
                  <span className={styles.timelineYear}>{item.start?.year}</span>
                  <span className={styles.timelineMarker} aria-hidden="true" />
                  <article className={styles.card} style={{ '--delay': `${idx * 90}ms` }}>
                    <div className={styles.cardHeader}>
                      <div>
                        <h3>{item.role}</h3>
                        <p>
                          <strong>{item.name}</strong>
                        </p>
                        <p className={styles.subtle}>{formatDateRange(item.start, item.end)}</p>
                      </div>
                      {item.logo ? (
                        <div className={`${styles.companyLogoFrame} ${item.id === '/#asurion' ? styles.asurionLogoFrame : ''}`}>
                          <Image
                            src={`/${item.logo}`}
                            alt={`${item.name} logo`}
                            className={`${styles.companyLogo} ${item.id === '/#asurion' ? styles.asurionLogo : ''}`}
                            width={item.id === '/#asurion' ? 112 : 62}
                            height={item.id === '/#asurion' ? 45 : 62}
                            sizes={item.id === '/#asurion' ? '112px' : '62px'}
                            loading={item.id === '/#asurion' ? 'eager' : 'lazy'}
                          />
                        </div>
                      ) : null}
                    </div>
                    <ul>
                      {(item.description || []).map((line) => (
                        <li key={line}>
                          <span dangerouslySetInnerHTML={{ __html: line }} />
                        </li>
                      ))}
                    </ul>
                    <p className={styles.tags}>{(item.technologies || []).slice(0, 8).join(' | ')}</p>
                  </article>
                </div>
              ))}
            </div>
          </section>

          <section
            id="featured-projects"
            aria-labelledby="professional-title"
            ref={registerReveal('projects')}
            data-reveal-id="projects"
            className={`${styles.section} ${revealClass('projects')}`}
          >
            <h2 id="professional-title">Professional Projects</h2>
            <div className={styles.cardGrid}>
              {professionalProjects.map((project, idx) => (
                <article
                  key={project.name}
                  className={`${styles.card} ${styles.expandableItem} ${expanded.projects[project.name] ? styles.isExpanded : styles.isCollapsed}`}
                  style={{ '--delay': `${idx * 90}ms` }}
                >
                  <h3>{project.name}</h3>
                  {project.description ? <p className={styles.subtle}>{project.description}</p> : null}
                  <button
                    type="button"
                    className={styles.expandButton}
                    onClick={() => toggleExpanded('projects', project.name)}
                    aria-expanded={!!expanded.projects[project.name]}
                  >
                    {expanded.projects[project.name] ? 'Hide details' : 'View details'}
                  </button>
                  {expanded.projects[project.name] ? (
                    <>
                      <ul>
                        {(project.description_detailed || []).map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                      <p className={styles.tags}>{(project.technologies || []).slice(0, 6).join(' | ')}</p>
                      {project.demoVideo && (
                        <figure className={styles.projectDemo}>
                          <figcaption>{project.demoVideo.title}</figcaption>
                          <video controls playsInline preload="metadata" aria-label={project.demoVideo.title} src={project.demoVideo.src} />
                        </figure>
                      )}
                    </>
                  ) : null}
                </article>
              ))}
            </div>
          </section>

          <section
            ref={registerReveal('edu')}
            data-reveal-id="edu"
            className={`${styles.splitSection} ${revealClass('edu')}`}
          >
            <article className={styles.panel} style={{ '--delay': '20ms' }}>
              <h2>Education</h2>
              {education.map((item, idx) => (
                <div
                  key={item.id}
                  className={`${styles.listItem} ${styles.expandableItem} ${expanded.education[item.id] ? styles.isExpanded : styles.isCollapsed}`}
                  style={{ '--delay': `${(idx + 1) * 60}ms` }}
                >
                  <div className={styles.listWithLogo}>
                    <img
                      src={`/${item.logo}`}
                      alt={`${item.name} logo`}
                      className={styles.listLogo}
                      width={56}
                      height={56}
                      loading="lazy"
                    />
                    <div>
                      <p>
                        <strong>{item.name}</strong>
                      </p>
                      <p>{item.degree}</p>
                      <button
                        type="button"
                        className={styles.expandButtonInline}
                        onClick={() => toggleExpanded('education', item.id)}
                        aria-expanded={!!expanded.education[item.id]}
                      >
                        {expanded.education[item.id] ? 'Hide details' : 'View details'}
                      </button>
                      {expanded.education[item.id] ? (
                        <p className={styles.subtle}>{formatDateRange(item.start, item.end)}</p>
                      ) : null}
                    </div>
                  </div>
                </div>
              ))}
            </article>

            <article className={styles.panel} style={{ '--delay': '110ms' }}>
              <h2>Leadership & Affiliations</h2>
              {affiliations.map((group, idx) => (
                <div
                  key={group.id}
                  className={`${styles.listItem} ${styles.expandableItem} ${expanded.affiliations[group.id] ? styles.isExpanded : styles.isCollapsed}`}
                  style={{ '--delay': `${(idx + 1) * 70}ms` }}
                >
                  <div className={styles.listWithLogo}>
                    <img
                      src={`/${group.logo}`}
                      alt={`${group.name} logo`}
                      className={styles.listLogo}
                      width={56}
                      height={56}
                      loading="lazy"
                    />
                    <div>
                      <p>
                        <strong>{group.acronym || group.name}</strong>
                      </p>
                      <button
                        type="button"
                        className={styles.expandButtonInline}
                        onClick={() => toggleExpanded('affiliations', group.id)}
                        aria-expanded={!!expanded.affiliations[group.id]}
                      >
                        {expanded.affiliations[group.id] ? 'Hide details' : 'View details'}
                      </button>
                      {expanded.affiliations[group.id]
                        ? (group.positions || []).map((role) => (
                            <p key={`${group.id}-${role.position}`} className={styles.subtle}>
                              {role.position} ({formatDateRange(role.duration?.start, role.duration?.end)})
                            </p>
                          ))
                        : null}
                    </div>
                  </div>
                </div>
              ))}
            </article>
          </section>

          <section
            ref={registerReveal('contact')}
            data-reveal-id="contact"
            className={`${styles.contactSection} ${revealClass('contact')}`}
          >
            <h2>Let's Build Something Useful</h2>
            <p>
              If your team needs someone who can turn messy requirements into reliable software and automation
              workflows, I would love to connect.
            </p>
            <div className={styles.contactRow}>
              {contacts.map((item, idx) => (
                <a
                  key={item.name}
                  href={item.url}
                  target={item.url.startsWith('mailto:') ? undefined : '_blank'}
                  rel={item.url.startsWith('mailto:') ? undefined : 'noreferrer'}
                  aria-label={item.description}
                  title={item.description}
                  className={styles.iconButton}
                  style={{ '--delay': `${idx * 60}ms` }}
                >
                  <span className={styles.iconGlyph}>{iconPicker(item.icon)}</span>
                  <span className={styles.iconLabel}>{item.name}</span>
                </a>
              ))}
            </div>
          </section>
        </main>
        <ProfileChat />
      </div>

      {activeDocument ? (
        <div className={styles.modalBackdrop} role="presentation" onClick={() => setActiveDocument(null)}>
          <div
            className={styles.pdfModal}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeDocument.title} viewer`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.pdfModalHeader}>
              <h3>{activeDocument.title}</h3>
              <div className={styles.pdfControlRow}>
                <a className={styles.pdfDownload} href={activeDocument.url} download>
                  Download
                </a>
                <button
                  type="button"
                  className={styles.pdfControlButton}
                  onClick={() => setActiveDocument(null)}
                >
                  Close
                </button>
              </div>
            </div>
            <div className={styles.pdfViewport}>
              <iframe className={styles.pdfFrame} src={pdfFrameSrc} title={activeDocument.title} />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
