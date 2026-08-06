import React, { useEffect, useRef, useState, createContext, useContext } from 'react';

const AppContext = createContext();

const SearchIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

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

const Navbar = () => {
  const { isDark, toggleTheme, currentPage, setCurrentPage } = useContext(AppContext);
  
  const navItemClass = (page) => `transition-colors cursor-pointer ${
    currentPage === page 
      ? (isDark ? 'text-white font-semibold' : 'text-gray-900 font-semibold') 
      : (isDark ? 'text-neutral-400 hover:text-white' : 'text-gray-500 hover:text-gray-900')
  }`;

  return (
    <nav className="px-8 py-6 flex items-center justify-between sticky top-0 z-50 backdrop-blur-md bg-transparent">
      {/* Logo */}
      <div 
        onClick={() => setCurrentPage('home')}
        className={`font-serif text-2xl font-bold tracking-tighter cursor-pointer ${isDark ? 'text-white' : 'text-gray-900'}`}
      >
        AD<span className="text-teal-500">.</span>
      </div>
      
      {/* Links */}
      <div className="hidden md:flex items-center gap-8 text-sm font-medium">
        <span onClick={() => setCurrentPage('home')} className={navItemClass('home')}>Home</span>
        <span onClick={() => setCurrentPage('about')} className={navItemClass('about')}>About Me</span>
        <span onClick={() => setCurrentPage('projects')} className={navItemClass('projects')}>Projects</span>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        {/* Search Mockup */}
        <button className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm transition-colors ${isDark ? 'border-white/10 text-neutral-400 hover:bg-white/5 hover:text-white' : 'border-gray-300 text-gray-500 hover:bg-gray-100 hover:text-gray-900'}`}>
          <SearchIcon size={14} />
          <span>Search</span>
          <span className={`ml-2 px-1.5 py-0.5 rounded text-[10px] border ${isDark ? 'border-white/20 bg-white/5' : 'border-gray-300 bg-gray-200'}`}>Ctrl K</span>
        </button>

        {/* Theme Toggle Button */}
        <button 
          onClick={toggleTheme}
          className={`p-2 rounded-md border transition-all ${isDark ? 'border-white/10 text-neutral-400 hover:bg-white/5 hover:text-white' : 'border-gray-300 text-gray-500 hover:bg-gray-100 hover:text-gray-900'}`}
          aria-label="Toggle Theme"
        >
          {isDark ? <SunIcon size={16} /> : <MoonIcon size={16} />}
        </button>
      </div>
    </nav>
  );
};

const Hero = () => {
  const { isDark, setCurrentPage } = useContext(AppContext);
  
  return (
    <section className="px-8 pt-20 pb-16 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
      <div className="flex flex-col items-start gap-6">
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-sm font-medium ${isDark ? 'border-teal-500/30 bg-teal-500/10 text-teal-400' : 'border-teal-600/30 bg-teal-50 text-teal-700'}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${isDark ? 'bg-teal-400' : 'bg-teal-600'}`}></span>
          Software, Data & Business
        </div>
        
        <h1 className={`text-5xl lg:text-7xl font-serif leading-[1.1] tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Ich entwickle <span className="text-teal-500 italic">digitale Lösungen</span> an der Schnittstelle von IT & Business.
        </h1>
        
        <p className={`text-lg max-w-xl leading-relaxed ${isDark ? 'text-neutral-400' : 'text-gray-600'}`}>
          Wirtschaftsinformatik-Student mit Hands-on Erfahrung in Softwareentwicklung, Datenanalyse und Prozessautomatisierung. Ich baue Full-Stack Apps, ML-Pipelines und ERP-Lösungen, die messbar funktionieren.
        </p>
        
        <div className="flex flex-wrap items-center gap-4 pt-4">
          <button onClick={() => setCurrentPage('projects')} className={`px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2 ${isDark ? 'bg-white text-black hover:bg-gray-200' : 'bg-gray-900 text-white hover:bg-gray-800'}`}>
            Projekte ansehen
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>
          </button>
          <a href="https://github.com/teudogmo" target="_blank" rel="noreferrer" className={`px-6 py-3 rounded-lg border font-medium transition-colors flex items-center gap-2 ${isDark ? 'border-white/20 text-white hover:bg-white/5' : 'border-gray-300 text-gray-900 hover:bg-gray-50'}`}>
            GitHub Profil
          </a>
        </div>
      </div>
      
      <div className="w-full relative">
         <InteractiveGrid />
      </div>
    </section>
  );
};

const StatsCard = ({ label, value, subtitle }) => {
  const { isDark } = useContext(AppContext);
  return (
    <div className={`p-6 rounded-2xl border flex flex-col gap-2 transition-colors ${isDark ? 'border-white/5 bg-[#1a1a1a] hover:border-white/10' : 'border-gray-200 bg-white shadow-sm hover:border-gray-300'}`}>
      <div className={`text-xs font-semibold tracking-widest uppercase ${isDark ? 'text-neutral-500' : 'text-gray-400'}`}>{label}</div>
      <div className={`text-4xl font-serif ${isDark ? 'text-white' : 'text-gray-900'}`}>{value}</div>
      <div className={`text-sm ${isDark ? 'text-neutral-400' : 'text-gray-500'}`}>{subtitle}</div>
    </div>
  );
};

const Stats = () => (
  <section className="px-8 pb-16 grid grid-cols-2 lg:grid-cols-4 gap-4">
    <StatsCard label="Projekte" value="6+" subtitle="Full-Stack, Data & Mobile" />
    <StatsCard label="Tech-Stack" value="Breit" subtitle="Python, Flutter, React, SQL" />
    <StatsCard label="Status" value="B.Sc." subtitle="Wirtschaftsinformatik" />
    <StatsCard label="Fokus" value="Lösungen" subtitle="die messbar funktionieren" />
  </section>
);

const AboutMe = () => {
  const { isDark } = useContext(AppContext);
  
  return (
    <section className="px-8 py-16">
      <div className="flex items-center justify-between mb-16">
        <h2 className={`text-3xl font-serif ${isDark ? 'text-white' : 'text-gray-900'}`}>About Me</h2>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        {/* Linke Seite: Foto & Kurzprofil */}
        <div className="lg:col-span-4 flex flex-col items-center lg:items-start gap-6 text-center lg:text-left">
          <div className={`relative w-48 h-48 rounded-full overflow-hidden border-4 ${isDark ? 'border-white/10' : 'border-gray-200'} shadow-xl`}>
            {/* Bild-Platzhalter */}
            <img 
              src="https://ui-avatars.com/api/?name=Arnold+Dogmo&background=0D8ABC&color=fff&size=512" 
              alt="Arnold Dogmo" 
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>
          <div>
            <h3 className={`text-2xl font-serif font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Arnold Dogmo</h3>
            <p className={`text-sm font-mono mt-1 ${isDark ? 'text-teal-400' : 'text-teal-600'}`}>Wirtschaftsinformatik & Data Science</p>
          </div>
          <p className={`leading-relaxed text-sm ${isDark ? 'text-neutral-400' : 'text-gray-600'}`}>
            Analytisch denkender Student mit fundierter praktischer Erfahrung in der Einführung von ERP-Systemen und Prozessautomatisierung. 
            Mein Ziel: Data/ML Engineer. Ich verbinde komplexe betriebswirtschaftliche Logiken mit starken Programmierkenntnissen, um digitale Prozesse aktiv mitzugestalten.
          </p>
        </div>

        {/* Rechte Seite: Timeline / Stationen aus Lebenslauf */}
        <div className="lg:col-span-8 flex flex-col gap-10">
          <div className={`relative border-l-2 pl-8 ml-4 ${isDark ? 'border-teal-500/30' : 'border-teal-600/30'}`}>
            
            <div className="mb-10 relative group">
              <span className={`absolute -left-[41px] top-1 w-5 h-5 rounded-full bg-teal-500 border-4 transition-transform group-hover:scale-125 ${isDark ? 'border-[#0a0a0a]' : 'border-gray-50'}`}></span>
              <div className={`text-xs font-mono mb-2 ${isDark ? 'text-neutral-500' : 'text-gray-400'}`}>Aktuell</div>
              <h4 className={`text-xl font-serif ${isDark ? 'text-white' : 'text-gray-900'}`}>IT Business Analyst Intern - HR Digitalization</h4>
              <p className={`text-sm font-medium mb-3 ${isDark ? 'text-teal-400' : 'text-teal-600'}`}>John Deere</p>
              <p className={`text-sm leading-relaxed ${isDark ? 'text-neutral-400' : 'text-gray-600'}`}>
                Begleitung des System-Rollouts von UKG Pro. Aufbau digitaler Lösungen (Agentic AI, Dashboards, Automation, Sharepoint) und Requirement Engineering. Unterstützung bei Mitarbeiterschulungen und Wissenstransfer.
              </p>
            </div>

            <div className="mb-10 relative group">
              <span className={`absolute -left-[41px] top-1 w-5 h-5 rounded-full bg-teal-500/60 border-4 transition-transform group-hover:scale-125 ${isDark ? 'border-[#0a0a0a]' : 'border-gray-50'}`}></span>
              <div className={`text-xs font-mono mb-2 ${isDark ? 'text-neutral-500' : 'text-gray-400'}`}>Aktuell</div>
              <h4 className={`text-xl font-serif ${isDark ? 'text-white' : 'text-gray-900'}`}>Wissenschaftliche Hilfskraft</h4>
              <p className={`text-sm font-medium mb-3 ${isDark ? 'text-teal-400' : 'text-teal-600'}`}>Startup-Center, Hochschule Worms</p>
              <p className={`text-sm leading-relaxed ${isDark ? 'text-neutral-400' : 'text-gray-600'}`}>
                Pflege und Weiterentwicklung digitaler Ressourcen für studentische Gründungsprojekte. Technischer Support und Datenmanagement im hochschulinternen CRM. Visualisierung von Business Model Canvas für Startups.
              </p>
            </div>

            <div className="relative group">
              <span className={`absolute -left-[41px] top-1 w-5 h-5 rounded-full bg-teal-500/30 border-4 transition-transform group-hover:scale-125 ${isDark ? 'border-[#0a0a0a]' : 'border-gray-50'}`}></span>
              <div className={`text-xs font-mono mb-2 ${isDark ? 'text-neutral-500' : 'text-gray-400'}`}>Ehrenamt</div>
              <h4 className={`text-xl font-serif ${isDark ? 'text-white' : 'text-gray-900'}`}>Event-Koordinator</h4>
              <p className={`text-sm font-medium mb-3 ${isDark ? 'text-teal-400' : 'text-teal-600'}`}>Hult Prize Foundation</p>
              <p className={`text-sm leading-relaxed ${isDark ? 'text-neutral-400' : 'text-gray-600'}`}>
                Organisation und Begleitung von Workshops zu digitaler Bildung, "AI for Business", UX und agilen Methoden. Förderung von Diversity und Innovation in der Tech-Community.
              </p>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

const ProjectCard = ({ title, tags, description, link }) => {
  const { isDark } = useContext(AppContext);
  return (
    <div className={`group border-t py-10 flex flex-col md:flex-row gap-8 items-start justify-between transition-colors -mx-8 px-8 cursor-pointer ${isDark ? 'border-white/10 hover:bg-white/[0.02]' : 'border-gray-200 hover:bg-gray-50'}`}>
      <div className="w-full md:w-1/3 flex flex-col gap-4">
        <h3 className={`text-2xl font-serif transition-colors ${isDark ? 'text-white group-hover:text-teal-400' : 'text-gray-900 group-hover:text-teal-600'}`}>{title}</h3>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag, i) => (
            <span key={i} className={`text-xs px-2.5 py-1 rounded-md border ${isDark ? 'bg-white/5 text-neutral-300 border-white/10' : 'bg-gray-100 text-gray-600 border-gray-200'}`}>
              {tag}
            </span>
          ))}
        </div>
      </div>
      <div className="w-full md:w-1/2 flex flex-col items-start gap-4">
        <p className={`leading-relaxed ${isDark ? 'text-neutral-400' : 'text-gray-600'}`}>
          {description}
        </p>
        {link && (
          <span className={`text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all ${isDark ? 'text-teal-400' : 'text-teal-600'}`}>
            Details ansehen <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>
          </span>
        )}
      </div>
    </div>
  );
};

const Projects = () => {
  const { isDark } = useContext(AppContext);
  return (
    <section className="px-8 py-16">
      <div className="flex items-center justify-between mb-12">
        <h2 className={`text-3xl font-serif ${isDark ? 'text-white' : 'text-gray-900'}`}>Ausgewählte Projekte</h2>
        <a href="#" className={`text-sm transition-colors flex items-center gap-1 ${isDark ? 'text-teal-400 hover:text-teal-300' : 'text-teal-600 hover:text-teal-700'}`}>
          Alle Projekte <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>
        </a>
      </div>
      
      <div className="flex flex-col">
        <ProjectCard 
          title="AI Underwriting Assistant" 
          tags={['Python', 'FastAPI', 'Scikit-Learn', 'Docker']}
          description="Entwicklung einer ML-Pipeline für automatisierte Risikoprüfung in der Versicherungsbranche. Inklusive skalierbarer REST-API für Echtzeit-Vorhersagen und interaktivem Dashboard zur Modell-Performance-Überwachung."
          link="#"
        />
        <ProjectCard 
          title="Mini-CRM-System" 
          tags={['Flutter', 'Dart', 'Firebase', 'Mobile App']}
          description="Entwicklung einer mobilen CRM-Applikation zur Kundenverwaltung, Segmentierung und Interaktionshistorie. Fokus auf Skalierbarkeit, Benutzerfreundlichkeit und Echtzeit-Datensynchronisation."
          link="#"
        />
        <ProjectCard 
          title="Lagerverwaltungs-Tool" 
          tags={['PHP', 'MySQL', 'JavaScript', 'Web']}
          description="Webbasierte Anwendung zur Verwaltung von Lagerbeständen. Automatisierung von Bestellvorschlägen und Erstellung von KPI-Reports zur Effizienzsteigerung."
          link="#"
        />
      </div>
    </section>
  );
};

const Footer = () => {
  const { isDark } = useContext(AppContext);
  return (
    <footer className={`px-8 py-12 border-t flex flex-col md:flex-row items-center justify-between text-sm transition-colors ${isDark ? 'border-white/5 text-neutral-500' : 'border-gray-200 text-gray-500'}`}>
      <p>© {new Date().getFullYear()} Arnold Dogmo. Alle Rechte vorbehalten.</p>
      <div className="flex items-center gap-6 mt-4 md:mt-0">
        <a href="mailto:teudogmo@gmail.com" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-gray-900'}`}>Email</a>
        <a href="https://github.com/mrtaff23" target="_blank" rel="noreferrer" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-gray-900'}`}>GitHub</a>
        <a href="https://www.linkedin.com/in/arnolddogmo" target="_blank" rel="noreferrer" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-gray-900'}`}>LinkedIn</a>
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
    case 'home':
    default:
      content = (
        <>
          <Hero />
          <Stats />
        </>
      );
      break;
  }

  return (
    <AppContext.Provider value={{ isDark, toggleTheme, currentPage, setCurrentPage }}>
      <div className={`min-h-screen font-sans transition-colors duration-300 selection:bg-teal-500/30 ${isDark ? 'bg-[#0a0a0a] text-gray-200' : 'bg-gray-50 text-gray-800'}`}>
        <div className="max-w-[1400px] mx-auto flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-grow animate-[fadeIn_0.5s_ease-out]">
            {content}
          </main>
          <Footer />
        </div>
      </div>
    </AppContext.Provider>
  );
}
