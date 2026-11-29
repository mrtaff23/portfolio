import React, { useEffect, useRef, useState, createContext, useContext } from 'react';
import { PROFILE, EXPERIENCE, VOLUNTEERING, EDUCATION, PROJECTS, SKILLS, LANGUAGES, INTERESTS } from './data';

const AppContext = createContext();

const MoonIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
  </svg>
);

const SunIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5"></circle>
    <line x1="12" y1="1" x2="12" y2="3"></line>
    <line x1="12" y1="21" x2="12" y2="23"></line>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
    <line x1="1" y1="12" x2="3" y2="12"></line>
    <line x1="21" y1="12" x2="23" y2="12"></line>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
  </svg>
);

const InteractiveGrid = () => {
  const canvasRef = useRef(null);
  const quoteRef = useRef(null);
  const [tearProgress, setTearProgress] = useState(0);
  const { isDark } = useContext(AppContext);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let width, height;
    
    const spacing = 18; 
    const tearDistance = 25; 
    const hoverRadius = 120;  // ERHÖHT: Die Maus beeinflusst das Netz aus größerer Entfernung
    const gravity = 0.5; 
    const friction = 0.99; 
    
    let points = [];
    let constraints = [];
    let initialConstraintCount = 0;
    
    let mouse = { x: -1000, y: -1000, isDown: false, px: -1000, py: -1000 };

    class Point {
      constructor(x, y, isPinned) {
        this.x = x;
        this.y = y;
        this.px = x; 
        this.py = y;
        this.isPinned = isPinned;
      }
      
      update() {
        if (this.isPinned) return;
        let vx = (this.x - this.px) * friction;
        let vy = (this.y - this.py) * friction;
        
        this.px = this.x;
        this.py = this.y;
        
        this.x += vx;
        this.y += vy + gravity;
        
        if (this.y > height) {
            this.y = height;
            this.py = this.y + vy * 0.2; 
        }
      }
    }

    class Constraint {
      constructor(p1, p2) {
        this.p1 = p1;
        this.p2 = p2;
        this.length = spacing;
      }
      
      resolve() {
        let dx = this.p1.x - this.p2.x;
        let dy = this.p1.y - this.p2.y;
        let dist = Math.sqrt(dx * dx + dy * dy);
        let diff = (this.length - dist) / dist;
        
        let px = dx * diff * 0.5;
        let py = dy * diff * 0.5;
        
        if (!this.p1.isPinned) {
          this.p1.x += px;
          this.p1.y += py;
        }
        if (!this.p2.isPinned) {
          this.p2.x -= px;
          this.p2.y -= py;
        }
      }
    }

    const init = () => {
      const parent = canvas.parentElement;
      width = parent.clientWidth;
      height = parent.clientHeight || 400; 
      canvas.width = width;
      canvas.height = height;
      
      points = [];
      constraints = [];
      
      const cols = Math.floor(width / spacing);
      const rows = Math.floor(height / spacing) + 1; 
      
      const startX = (width - cols * spacing) / 2;
      
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x <= cols; x++) {
          const isPinned = y === 0;
          points.push(new Point(startX + x * spacing, y * spacing, isPinned));
        }
      }
      
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x <= cols; x++) {
          const i = y * (cols + 1) + x;
          if (x < cols) constraints.push(new Constraint(points[i], points[i + 1]));
          if (y < rows - 1) constraints.push(new Constraint(points[i], points[i + cols + 1]));
        }
      }
      
      initialConstraintCount = constraints.length;
    };

    const updateQuoteParallax = () => {
      if (quoteRef.current && width && height) {
        let tiltX = 0;
        let tiltY = 0;
        
        if (mouse.x !== -1000 && mouse.y !== -1000) {
          const dx = mouse.x - width / 2;
          const dy = mouse.y - height / 2;
          tiltX = (dy / height) * 15; 
          tiltY = -(dx / width) * 15;
        }
        
        const currentTorn = initialConstraintCount - constraints.length;
        const currentProgress = initialConstraintCount > 0 ? Math.min(100, Math.round((currentTorn / initialConstraintCount) * 200)) : 0;
        
        const scale = 0.9 + (currentProgress / 100) * 0.1; // Startet leicht verkleinert
        const opacity = (currentProgress / 100); // GEÄNDERT: Startet exakt bei 0 und wird erst beim Zerschneiden sichtbar
        
        quoteRef.current.style.transform = `scale(${scale}) perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
        quoteRef.current.style.opacity = opacity;
      }
    };

    const updateAndDraw = () => {
      ctx.clearRect(0, 0, width, height);
      
      points.forEach(p => p.update());
      
      for (let i = 0; i < 3; i++) {
        constraints.forEach(c => c.resolve());
      }
      
      if (mouse.isDown) {
        constraints = constraints.filter(c => {
          const cx = (c.p1.x + c.p2.x) / 2;
          const cy = (c.p1.y + c.p2.y) / 2;
          const distToMouse = Math.sqrt(Math.pow(cx - mouse.x, 2) + Math.pow(cy - mouse.y, 2));
          return distToMouse > tearDistance; 
        });
        
        const torn = initialConstraintCount - constraints.length;
        const progress = Math.min(100, Math.round((torn / initialConstraintCount) * 200)); 
        setTearProgress(progress);
      } else {
        points.forEach(p => {
          if (p.isPinned) return;
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < hoverRadius && dist > 0) {
            const force = (hoverRadius - dist) / hoverRadius;
            p.x += (dx / dist) * force * 6; // ERHÖHT: Stärkere Schubkraft der Maus auf das Netz
            p.y += (dy / dist) * force * 6; // ERHÖHT: Stärkere Schubkraft der Maus auf das Netz
          }
        });
      }
      
      updateQuoteParallax(); 

      ctx.beginPath();
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.12)';
      ctx.lineWidth = 1;
      
      constraints.forEach(c => {
        ctx.moveTo(c.p1.x, c.p1.y);
        ctx.lineTo(c.p2.x, c.p2.y);
      });
      ctx.stroke();
      
      ctx.fillStyle = '#2dd4bf'; 
      points.filter(p => p.isPinned).forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(updateAndDraw);
    };

    init();
    updateAndDraw();

    const updateMousePos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      mouse.x = clientX - rect.left;
      mouse.y = clientY - rect.top;
    };

    const handleDown = (e) => { mouse.isDown = true; updateMousePos(e); };
    const handleUp = () => { mouse.isDown = false; };
    const handleMove = (e) => { updateMousePos(e); };
    const handleLeave = () => { mouse.x = -1000; mouse.y = -1000; mouse.isDown = false; };

    canvas.addEventListener('mousedown', handleDown);
    canvas.addEventListener('mouseup', handleUp);
    canvas.addEventListener('mousemove', handleMove);
    canvas.addEventListener('mouseleave', handleLeave);
    
    canvas.addEventListener('touchstart', handleDown);
    canvas.addEventListener('touchend', handleUp);
    canvas.addEventListener('touchmove', handleMove);

    window.addEventListener('resize', init);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', init);
      if(canvas) {
        canvas.removeEventListener('mousedown', handleDown);
        canvas.removeEventListener('mouseup', handleUp);
        canvas.removeEventListener('mousemove', handleMove);
        canvas.removeEventListener('mouseleave', handleLeave);
        canvas.removeEventListener('touchstart', handleDown);
        canvas.removeEventListener('touchend', handleUp);
        canvas.removeEventListener('touchmove', handleMove);
      }
    };
  }, [isDark]);

  return (
    <div className={`relative w-full h-[400px] rounded-xl overflow-hidden border group select-none transition-colors duration-300 ${isDark ? 'bg-[#101010] border-white/5' : 'bg-gray-100 border-gray-200'}`}>
      
      {/* Background Quote Section */}
      <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center z-0 pointer-events-none transition-opacity duration-700 ease-out">
        <div ref={quoteRef} className="transition-transform duration-100 ease-out" style={{ opacity: 0, transform: 'scale(0.9)' }}>
          <blockquote className={`text-2xl md:text-3xl font-serif italic mb-4 max-w-lg ${isDark ? 'text-white' : 'text-gray-900'} drop-shadow-2xl`}>
            "Die Zukunft hängt davon ab, was du heute tust."
          </blockquote>
          <p className={`text-sm ${isDark ? 'text-teal-400' : 'text-teal-600'} font-mono uppercase tracking-widest font-bold`}>
            - Mahatma Gandhi
          </p>
        </div>
      </div>

      {/* Foreground Canvas */}
      <canvas 
        ref={canvasRef} 
        className="relative z-10 w-full h-full block touch-none cursor-crosshair"
      />
      
      {/* Progress Bar */}
      <div className="absolute bottom-4 right-4 z-20 flex flex-col items-end gap-2 pointer-events-none">
        <span className={`font-mono text-xs ${isDark ? 'text-neutral-500' : 'text-gray-400'}`}>
          {tearProgress}% torn
        </span>
        <div className={`w-32 h-1 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-gray-200'}`}>
          <div 
            className="h-full bg-teal-500 transition-all duration-300 ease-out"
            style={{ width: `${tearProgress}%` }}
          />
        </div>
      </div>
    </div>
  );
};

const ArrowIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>
);

const PAGES = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'Über mich' },
  { id: 'projects', label: 'Projekte' },
  { id: 'skills', label: 'Skills' },
];

// Small helpers that read the theme from context
const useTheme = () => {
  const { isDark } = useContext(AppContext);
  return {
    isDark,
    heading: isDark ? 'text-white' : 'text-gray-900',
    muted: isDark ? 'text-neutral-400' : 'text-gray-600',
    faint: isDark ? 'text-neutral-500' : 'text-gray-400',
    accent: isDark ? 'text-teal-400' : 'text-teal-600',
    card: isDark ? 'border-white/5 bg-[#141414]' : 'border-gray-200 bg-white shadow-sm',
    chip: isDark ? 'bg-white/5 text-neutral-300 border-white/10' : 'bg-gray-100 text-gray-600 border-gray-200',
  };
};

const SectionHeading = ({ eyebrow, children }) => {
  const t = useTheme();
  return (
    <div className="mb-10">
      {eyebrow && <div className={`text-xs font-mono uppercase tracking-widest mb-3 ${t.accent}`}>{eyebrow}</div>}
      <h2 className={`text-3xl md:text-4xl font-serif ${t.heading}`}>{children}</h2>
    </div>
  );
};

const Bullets = ({ points }) => {
  const t = useTheme();
  return (
    <ul className={`space-y-2 text-sm leading-relaxed ${t.muted}`}>
      {points.map((p, i) => (
        <li key={i} className="flex gap-3">
          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" />
          <span>{p}</span>
        </li>
      ))}
    </ul>
  );
};

const Chip = ({ children }) => {
  const t = useTheme();
  return <span className={`text-xs px-2.5 py-1 rounded-md border ${t.chip}`}>{children}</span>;
};

const Navbar = () => {
  const { isDark, toggleTheme, currentPage, setCurrentPage } = useContext(AppContext);

  const navItemClass = (page) => `transition-colors cursor-pointer whitespace-nowrap ${
    currentPage === page
      ? (isDark ? 'text-white font-semibold' : 'text-gray-900 font-semibold')
      : (isDark ? 'text-neutral-400 hover:text-white' : 'text-gray-500 hover:text-gray-900')
  }`;

  const links = PAGES.map((p) => (
    <button key={p.id} onClick={() => setCurrentPage(p.id)} className={navItemClass(p.id)}>{p.label}</button>
  ));

  return (
    <nav className={`px-6 md:px-8 py-5 sticky top-0 z-50 backdrop-blur-md ${isDark ? 'bg-[#0a0a0a]/70' : 'bg-gray-50/70'}`}>
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentPage('home')}
          className={`font-serif text-2xl font-bold tracking-tighter ${isDark ? 'text-white' : 'text-gray-900'}`}
        >
          AD<span className="text-teal-500">.</span>
        </button>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium">{links}</div>

        <div className="flex items-center gap-3">
          <a
            href={`mailto:${PROFILE.email}`}
            className={`hidden sm:inline-flex px-4 py-1.5 rounded-lg border text-sm font-medium transition-colors ${isDark ? 'border-white/10 text-neutral-300 hover:bg-white/5 hover:text-white' : 'border-gray-300 text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
          >
            Kontakt
          </a>
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-md border transition-all ${isDark ? 'border-white/10 text-neutral-400 hover:bg-white/5 hover:text-white' : 'border-gray-300 text-gray-500 hover:bg-gray-100 hover:text-gray-900'}`}
            aria-label="Farbschema wechseln"
          >
            {isDark ? <SunIcon size={16} /> : <MoonIcon size={16} />}
          </button>
        </div>
      </div>
      {/* Mobile navigation */}
      <div className="md:hidden flex gap-6 text-sm font-medium mt-4 overflow-x-auto">{links}</div>
    </nav>
  );
};

const Hero = () => {
  const { isDark, setCurrentPage } = useContext(AppContext);
  const t = useTheme();

  return (
    <section className="px-6 md:px-8 pt-12 md:pt-20 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
      <div className="lg:col-span-7 flex flex-col items-start gap-6">
        <div className="flex flex-wrap gap-2">
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-sm font-medium ${isDark ? 'border-teal-500/30 bg-teal-500/10 text-teal-400' : 'border-teal-600/30 bg-teal-50 text-teal-700'}`}>
            <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${isDark ? 'bg-teal-400' : 'bg-teal-600'}`}></span>
            Offen für eine Bachelorarbeit
          </div>
          <div className={`inline-flex items-center px-3 py-1 rounded-full border text-sm ${isDark ? 'border-white/10 text-neutral-400' : 'border-gray-300 text-gray-500'}`}>
            Software, Data & Business
          </div>
        </div>

        <h1 className={`text-5xl lg:text-7xl font-serif leading-[1.1] tracking-tight ${t.heading}`}>
          Ich entwickle <span className="text-teal-500 italic">digitale Lösungen</span> an der Schnittstelle von IT & Business.
        </h1>

        <p className={`text-lg max-w-xl leading-relaxed ${t.muted}`}>
          Ich bin {PROFILE.name}, Wirtschaftsinformatik-Student an der Hochschule Worms und Intern bei John Deere.
          Ich baue ML-Pipelines, KI-Agenten und Apps, die echten wirtschaftlichen Mehrwert bieten. Mein Ziel: <span className={t.heading}>ML Engineer</span>.
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <button onClick={() => setCurrentPage('projects')} className={`px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 ${isDark ? 'bg-white text-black hover:bg-gray-200' : 'bg-gray-900 text-white hover:bg-gray-800'}`}>
            Projekte ansehen <ArrowIcon />
          </button>
          <button onClick={() => setCurrentPage('about')} className={`px-6 py-3 rounded-lg border font-medium transition-colors ${isDark ? 'border-white/20 text-white hover:bg-white/5' : 'border-gray-300 text-gray-900 hover:bg-gray-100'}`}>
            Lebenslauf
          </button>
          <a href={PROFILE.github} target="_blank" rel="noreferrer" className={`px-2 py-3 font-medium transition-colors ${isDark ? 'text-neutral-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>
            GitHub ↗
          </a>
        </div>
      </div>

      <div className="lg:col-span-5 relative">
        <div className={`relative rounded-2xl overflow-hidden border aspect-[4/5] ${isDark ? 'border-white/10' : 'border-gray-200'} shadow-2xl`}>
          <img src={PROFILE.portrait} alt={`Porträt von ${PROFILE.name}`} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
            <div className="text-xs font-mono uppercase tracking-widest text-teal-300 mb-1">Aktuell</div>
            <div className="font-serif text-xl">IT & Automation Intern</div>
            <div className="text-sm text-white/80">John Deere · Smart Connected Factory</div>
          </div>
        </div>
      </div>
    </section>
  );
};

const StatsCard = ({ label, value, subtitle }) => {
  const { isDark } = useContext(AppContext);
  return (
    <div className={`p-6 rounded-2xl border flex flex-col gap-2 transition-colors ${isDark ? 'border-white/5 bg-[#1a1a1a] hover:border-white/10' : 'border-gray-200 bg-white shadow-sm hover:border-gray-300'}`}>
      <div className={`text-xs font-semibold tracking-widest uppercase ${isDark ? 'text-neutral-500' : 'text-gray-400'}`}>{label}</div>
      <div className={`text-3xl md:text-4xl font-serif ${isDark ? 'text-white' : 'text-gray-900'}`}>{value}</div>
      <div className={`text-sm ${isDark ? 'text-neutral-400' : 'text-gray-500'}`}>{subtitle}</div>
    </div>
  );
};

const Stats = () => (
  <section className="px-6 md:px-8 pb-16 grid grid-cols-2 lg:grid-cols-4 gap-4">
    <StatsCard label="Projekte" value={PROJECTS.length} subtitle="KI, Data, Mobile & Web" />
    <StatsCard label="Praxis" value="John Deere" subtitle="2 Rollen seit März 2026" />
    <StatsCard label="Sprachen" value="3 × C1" subtitle="Deutsch, Englisch, Französisch" />
    <StatsCard label="Ziel" value="ML Engineer" subtitle="LLMs & Agentic AI" />
  </section>
);

const FeaturedProjects = () => {
  const { setCurrentPage } = useContext(AppContext);
  const t = useTheme();
  return (
    <section className="px-6 md:px-8 pb-20">
      <div className="flex items-end justify-between gap-4 mb-8">
        <SectionHeading eyebrow="Auswahl">Aktuelle Projekte</SectionHeading>
        <button onClick={() => setCurrentPage('projects')} className={`mb-10 text-sm flex items-center gap-1 shrink-0 ${t.accent}`}>
          Alle Projekte <ArrowIcon size={14} />
        </button>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {PROJECTS.slice(0, 3).map((p) => (
          <button key={p.title} onClick={() => setCurrentPage('projects')} className={`text-left flex flex-col justify-start p-6 rounded-2xl border transition-colors group ${t.card} ${t.isDark ? 'hover:border-teal-500/40' : 'hover:border-teal-600/40'}`}>
            <div className={`text-xs font-mono uppercase tracking-widest mb-3 ${t.faint}`}>{p.category}</div>
            <h3 className={`text-xl font-serif mb-2 transition-colors ${t.heading} group-hover:text-teal-500`}>{p.title}</h3>
            <p className={`text-sm leading-relaxed ${t.muted}`}>{p.description}</p>
          </button>
        ))}
      </div>
    </section>
  );
};

const Playground = () => {
  const t = useTheme();
  return (
    <section className="px-6 md:px-8 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
      <div className="lg:col-span-4">
        <SectionHeading eyebrow="Kleines Experiment">Zerreiß das Netz</SectionHeading>
        <p className={`leading-relaxed ${t.muted}`}>
          Eine Stoffsimulation, die ich mit Verlet-Integration auf einem Canvas gebaut habe. Halte die Maus gedrückt
          (oder wische auf dem Handy) und zieh durch das Netz – dahinter wartet ein Zitat.
        </p>
      </div>
      <div className="lg:col-span-8">
        <InteractiveGrid />
      </div>
    </section>
  );
};

const ContactCta = () => {
  const t = useTheme();
  return (
    <section className="px-6 md:px-8 pb-20">
      <div className={`rounded-2xl border p-8 md:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6 ${t.card}`}>
        <div>
          <h2 className={`text-2xl md:text-3xl font-serif mb-2 ${t.heading}`}>Suchen Sie einen Partner für eine Abschlussarbeit?</h2>
          <p className={t.muted}>Ich freue mich über Themen rund um KI, Machine Learning und Prozessautomatisierung.</p>
        </div>
        <a href={`mailto:${PROFILE.email}`} className="shrink-0 px-6 py-3 rounded-lg font-medium bg-teal-500 text-black hover:bg-teal-400 transition-colors inline-flex items-center gap-2">
          Kontakt aufnehmen <ArrowIcon />
        </a>
      </div>
    </section>
  );
};

const TimelineItem = ({ period, title, org, points, dot = 'bg-teal-500' }) => {
  const t = useTheme();
  return (
    <div className="mb-10 last:mb-0 relative group">
      <span className={`absolute -left-[41px] top-1 w-5 h-5 rounded-full ${dot} border-4 transition-transform group-hover:scale-125 ${t.isDark ? 'border-[#0a0a0a]' : 'border-gray-50'}`}></span>
      <div className={`text-xs font-mono mb-2 ${t.faint}`}>{period}</div>
      <h4 className={`text-xl font-serif ${t.heading}`}>{title}</h4>
      <p className={`text-sm font-medium mb-3 ${t.accent}`}>{org}</p>
      <Bullets points={points} />
    </div>
  );
};

const Timeline = ({ children }) => {
  const { isDark } = useContext(AppContext);
  return <div className={`relative border-l-2 pl-8 ml-2 ${isDark ? 'border-teal-500/30' : 'border-teal-600/30'}`}>{children}</div>;
};

const AboutMe = () => {
  const t = useTheme();

  return (
    <section className="px-6 md:px-8 py-10 md:py-16 space-y-20">
      {/* Banner */}
      <div className={`relative rounded-2xl overflow-hidden border aspect-[16/9] md:aspect-[21/9] ${t.isDark ? 'border-white/10' : 'border-gray-200'}`}>
        <img src={PROFILE.lounge} alt={PROFILE.name} className="w-full h-full object-cover object-[50%_60%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <div className="absolute bottom-0 left-0 p-6 md:p-10 text-white">
          <div className="text-xs font-mono uppercase tracking-widest text-teal-300 mb-2">Über mich</div>
          <h1 className="text-3xl md:text-5xl font-serif">{PROFILE.name}</h1>
          <p className="text-white/80 mt-1">{PROFILE.role}</p>
        </div>
      </div>

      {/* Profile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 space-y-4">
          <SectionHeading eyebrow="Kurzprofil">Analytisch, praxisnah, KI-begeistert.</SectionHeading>
          <p className={`text-lg leading-relaxed ${t.muted}`}>{PROFILE.summary}</p>
          <p className={`text-lg leading-relaxed ${t.muted}`}>{PROFILE.goal}</p>
        </div>
        <div className={`lg:col-span-5 rounded-2xl border p-6 space-y-5 self-start ${t.card}`}>
          <div>
            <div className={`text-xs font-mono uppercase tracking-widest mb-1 ${t.faint}`}>Standort</div>
            <div className={t.heading}>{PROFILE.location}</div>
          </div>
          <div>
            <div className={`text-xs font-mono uppercase tracking-widest mb-1 ${t.faint}`}>E-Mail</div>
            <a href={`mailto:${PROFILE.email}`} className={`${t.accent} hover:underline break-all`}>{PROFILE.email}</a>
          </div>
          <div>
            <div className={`text-xs font-mono uppercase tracking-widest mb-2 ${t.faint}`}>Sprachen</div>
            <div className="flex flex-wrap gap-2">
              {LANGUAGES.map((l) => (
                <span key={l.name} className={`text-sm px-3 py-1 rounded-full border ${t.chip}`}>
                  {l.name} <span className={`font-semibold ${t.accent}`}>{l.level}</span>
                </span>
              ))}
            </div>
          </div>
          <div className="flex gap-4 pt-2">
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className={`text-sm ${t.muted} hover:text-teal-500`}>GitHub ↗</a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className={`text-sm ${t.muted} hover:text-teal-500`}>LinkedIn ↗</a>
          </div>
        </div>
      </div>

      {/* Experience */}
      <div>
        <SectionHeading eyebrow="Berufserfahrung">Praktische Tätigkeiten</SectionHeading>
        <Timeline>
          {EXPERIENCE.map((e, i) => (
            <TimelineItem key={e.title} {...e} dot={i < 2 ? 'bg-teal-500' : 'bg-teal-500/60'} />
          ))}
        </Timeline>
      </div>

      {/* Education */}
      <div>
        <SectionHeading eyebrow="Bildung">Studium & Schule</SectionHeading>
        <div className="grid md:grid-cols-3 gap-4">
          {EDUCATION.map((e) => (
            <div key={e.school} className={`rounded-2xl border p-6 ${t.card}`}>
              <div className={`text-xs font-mono mb-2 ${t.faint}`}>{e.period}</div>
              <h3 className={`text-xl font-serif ${t.heading}`}>{e.degree}</h3>
              <p className={`text-sm font-medium mb-4 ${t.accent}`}>{e.school}</p>
              <div className={`text-xs uppercase tracking-widest mb-2 ${t.faint}`}>Relevante Kurse</div>
              <div className="flex flex-wrap gap-1.5">
                {e.courses.map((c) => <Chip key={c}>{c}</Chip>)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Volunteering & Interests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        <div>
          <SectionHeading eyebrow="Engagement">Ehrenamtliche Tätigkeiten</SectionHeading>
          <Timeline>
            {VOLUNTEERING.map((v) => (
              <TimelineItem key={v.title} period="Ehrenamt" {...v} dot="bg-teal-500/40" />
            ))}
          </Timeline>
        </div>
        <div>
          <SectionHeading eyebrow="Persönlich">Interessen & Hobbys</SectionHeading>
          <div className={`rounded-2xl border p-6 ${t.card}`}>
            <Bullets points={INTERESTS} />
          </div>
        </div>
      </div>
    </section>
  );
};

const ProjectCard = ({ project, isOpen, onToggle }) => {
  const t = useTheme();
  return (
    <div className={`border-t transition-colors -mx-6 md:-mx-8 px-6 md:px-8 ${t.isDark ? 'border-white/10 hover:bg-white/[0.02]' : 'border-gray-200 hover:bg-gray-50'}`}>
      <button onClick={onToggle} aria-expanded={isOpen} className="group w-full text-left py-10 flex flex-col md:flex-row gap-6 md:gap-8 items-start justify-between">
        <div className="w-full md:w-1/3 flex flex-col gap-3">
          <div className={`text-xs font-mono uppercase tracking-widest ${t.faint}`}>{project.category} · {project.type}</div>
          <h3 className={`text-2xl font-serif transition-colors ${t.heading} ${t.isDark ? 'group-hover:text-teal-400' : 'group-hover:text-teal-600'}`}>{project.title}</h3>
          <div className="flex flex-wrap gap-2">
            {project.tags.map((tag) => <Chip key={tag}>{tag}</Chip>)}
          </div>
        </div>
        <div className="w-full md:w-1/2 flex flex-col items-start gap-4">
          <p className={`leading-relaxed ${t.muted}`}>{project.description}</p>
          <span className={`text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all ${t.accent}`}>
            {isOpen ? 'Weniger anzeigen' : 'Mein Beitrag'}
            <span className={`transition-transform ${isOpen ? 'rotate-90' : ''}`}><ArrowIcon size={14} /></span>
          </span>
        </div>
      </button>

      {isOpen && (
        <div className="pb-10 md:ml-auto md:w-1/2 space-y-4">
          <Bullets points={project.contributions} />
          {project.badge && (
            <div className={`inline-flex items-center gap-2 text-sm px-3 py-1.5 rounded-full border ${t.isDark ? 'border-teal-500/30 bg-teal-500/10 text-teal-300' : 'border-teal-600/30 bg-teal-50 text-teal-700'}`}>
              🏅 {project.badge}
            </div>
          )}
          {project.link && (
            <div>
              <a href={project.link.url} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg border transition-colors ${t.isDark ? 'border-white/20 text-white hover:bg-white/5' : 'border-gray-300 text-gray-900 hover:bg-gray-100'}`}>
                {project.link.label} ↗
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const Projects = () => {
  const [open, setOpen] = useState(0);
  const [filter, setFilter] = useState('Alle');
  const t = useTheme();
  const categories = ['Alle', ...new Set(PROJECTS.map((p) => p.category))];
  const visible = filter === 'Alle' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  return (
    <section className="px-6 md:px-8 py-10 md:py-16">
      <SectionHeading eyebrow={`${PROJECTS.length} Projekte`}>Projekte</SectionHeading>
      <div className="flex flex-wrap gap-2 mb-10">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => { setFilter(c); setOpen(null); }}
            className={`px-4 py-1.5 rounded-full border text-sm transition-colors ${
              filter === c
                ? 'bg-teal-500 border-teal-500 text-black font-medium'
                : t.isDark ? 'border-white/10 text-neutral-400 hover:text-white' : 'border-gray-300 text-gray-500 hover:text-gray-900'
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="flex flex-col">
        {visible.map((p, i) => (
          <ProjectCard key={p.title} project={p} isOpen={open === i} onToggle={() => setOpen(open === i ? null : i)} />
        ))}
      </div>
    </section>
  );
};

const Skills = () => {
  const t = useTheme();
  return (
    <section className="px-6 md:px-8 py-10 md:py-16">
      <SectionHeading eyebrow="Fähigkeiten & Kenntnisse">Skills & Tools</SectionHeading>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SKILLS.map((s) => (
          <div key={s.group} className={`rounded-2xl border p-6 ${t.card}`}>
            <h3 className={`text-lg font-serif mb-4 ${t.heading}`}>{s.group}</h3>
            <div className="flex flex-wrap gap-2">
              {s.items.map((i) => <Chip key={i}>{i}</Chip>)}
            </div>
          </div>
        ))}
        <div className={`rounded-2xl border p-6 ${t.card}`}>
          <h3 className={`text-lg font-serif mb-4 ${t.heading}`}>Sprachen</h3>
          <div className="space-y-3">
            {LANGUAGES.map((l) => (
              <div key={l.name} className="flex items-center justify-between">
                <span className={t.muted}>{l.name}</span>
                <span className={`font-mono text-sm ${t.accent}`}>{l.level}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  const { isDark } = useContext(AppContext);
  return (
    <footer className={`px-6 md:px-8 py-12 border-t flex flex-col md:flex-row items-center justify-between gap-4 text-sm transition-colors ${isDark ? 'border-white/5 text-neutral-500' : 'border-gray-200 text-gray-500'}`}>
      <p>© {new Date().getFullYear()} {PROFILE.name}. Alle Rechte vorbehalten.</p>
      <div className="flex items-center gap-6">
        <a href={`mailto:${PROFILE.email}`} className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-gray-900'}`}>E-Mail</a>
        <a href={PROFILE.github} target="_blank" rel="noreferrer" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-gray-900'}`}>GitHub</a>
        <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-gray-900'}`}>LinkedIn</a>
      </div>
    </footer>
  );
};

export default function PortfolioApp() {
  const [isDark, setIsDark] = useState(true);
  const [currentPage, setCurrentPage] = useState('home');

  const toggleTheme = () => setIsDark(!isDark);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  let content;
  switch (currentPage) {
    case 'about':
      content = <AboutMe />;
      break;
    case 'projects':
      content = <Projects />;
      break;
    case 'skills':
      content = <Skills />;
      break;
    case 'home':
    default:
      content = (
        <>
          <Hero />
          <Stats />
          <FeaturedProjects />
          <Playground />
          <ContactCta />
        </>
      );
      break;
  }

  return (
    <AppContext.Provider value={{ isDark, toggleTheme, currentPage, setCurrentPage }}>
      <div className={`min-h-screen font-sans transition-colors duration-300 selection:bg-teal-500/30 ${isDark ? 'bg-[#0a0a0a] text-gray-200' : 'bg-gray-50 text-gray-800'}`}>
        <div className="max-w-[1400px] mx-auto flex flex-col min-h-screen">
          <Navbar />
          <main key={currentPage} className="flex-grow animate-[fadeIn_0.5s_ease-out]">
            {content}
          </main>
          <Footer />
        </div>
      </div>
    </AppContext.Provider>
  );
}
