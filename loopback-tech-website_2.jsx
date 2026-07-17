import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import {
  Cpu, Smartphone, Battery, Laptop, Recycle, Truck, Cloud, ShieldCheck,
  QrCode, Gift, Users, Building2, School, Landmark, HeartHandshake,
  Factory, Globe2, ArrowRight, ChevronDown, Sun, Moon, Menu, X, Leaf,
  PackageCheck, MapPin, BarChart3, Mail, Github, Linkedin, Zap, Radio,
  ScanLine, DatabaseZap, Route, Sparkles, CircuitBoard, Component,
  AlertTriangle, Scale, Plane, Building, Weight,
} from "lucide-react";

/* ---------------------------------------------------------------
   DESIGN TOKENS
   Emerald  #0E7C4F   Cyan #17B7C7   Navy #071C2C
   Paper (light bg) #F7F8F4   Ink #0B1B18   Stone #5B6B66
   Display: Space Grotesk · Body: Inter · Data: IBM Plex Mono
----------------------------------------------------------------*/

const THEME = {
  light: {
    bg: "#F7F8F4",
    bgAlt: "#EFF3EC",
    surface: "#FFFFFF",
    ink: "#0B1B18",
    stone: "#5B6B66",
    line: "rgba(11,27,24,0.10)",
    navy: "#071C2C",
  },
  dark: {
    bg: "#071C2C",
    bgAlt: "#0B2438",
    surface: "#0E2C42",
    ink: "#F2F6F3",
    stone: "#9FB2AC",
    line: "rgba(255,255,255,0.10)",
    navy: "#F7F8F4",
  },
};
const EMERALD = "#0E7C4F";
const CYAN = "#17B7C7";
const EMERALD_SOFT = "#DCEFE3";
const CYAN_SOFT = "#DCF3F4";

/* ---------------------------------------------------------------
   HOOKS
----------------------------------------------------------------*/

function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.unobserve(el);
        }
      },
      { threshold: 0.18 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, visible];
}

function useCounter(target, visible, duration = 1400, decimals = 0) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!visible) return;
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible, target, duration]);
  return decimals > 0 ? val.toFixed(decimals) : Math.round(val);
}

function useScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = null;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const doc = document.documentElement;
        const scrollTop = window.scrollY;
        const height = doc.scrollHeight - window.innerHeight;
        setP(height > 0 ? Math.min(1, scrollTop / height) : 0);
        raf = null;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return p;
}

/* ---------------------------------------------------------------
   THREE.JS CIRCUIT GLOBE
----------------------------------------------------------------*/

function CircuitGlobe() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const width = mount.clientWidth;
    const height = mount.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 6.4;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Core wireframe sphere - emerald
    const coreGeo = new THREE.IcosahedronGeometry(2.05, 3);
    const coreMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(EMERALD),
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    // Outer shell - cyan, slightly larger, counter-rotating
    const shellGeo = new THREE.IcosahedronGeometry(2.35, 1);
    const shellMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(CYAN),
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const shell = new THREE.Mesh(shellGeo, shellMat);
    group.add(shell);

    // Scattered "solder point" nodes
    const nodeGeo = new THREE.SphereGeometry(0.028, 6, 6);
    const nodeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(CYAN) });
    const nodeCount = 60;
    for (let i = 0; i < nodeCount; i++) {
      const phi = Math.acos(-1 + (2 * i) / nodeCount);
      const theta = Math.sqrt(nodeCount * Math.PI) * phi;
      const r = 2.05;
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(
        r * Math.cos(theta) * Math.sin(phi),
        r * Math.sin(theta) * Math.sin(phi),
        r * Math.cos(phi)
      );
      core.add(node);
    }

    let frame;
    const animate = () => {
      core.rotation.y += 0.0016;
      core.rotation.x += 0.0004;
      shell.rotation.y -= 0.0009;
      shell.rotation.x -= 0.0003;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    };
    animate();

    const onResize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      mount.removeChild(renderer.domElement);
      coreGeo.dispose();
      coreMat.dispose();
      shellGeo.dispose();
      shellMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}

/* ---------------------------------------------------------------
   SMALL PRIMITIVES
----------------------------------------------------------------*/

function Eyebrow({ children, dot = EMERALD }) {
  return (
    <div className="lb-eyebrow">
      <span className="lb-eyebrow-dot" style={{ background: dot }} />
      {children}
    </div>
  );
}

function SectionHeading({ eyebrow, title, sub, align = "left" }) {
  return (
    <div className={`lb-heading ${align === "center" ? "lb-heading-center" : ""}`}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="lb-h2">{title}</h2>
      {sub && <p className="lb-sub">{sub}</p>}
    </div>
  );
}

function Reveal({ children, className = "", delay = 0 }) {
  const [ref, visible] = useReveal();
  return (
    <div
      ref={ref}
      className={`lb-reveal ${visible ? "lb-reveal-in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------
   MAIN APP
----------------------------------------------------------------*/

const NAV_ITEMS = [
  { id: "platform", label: "Platform" },
  { id: "technology", label: "Technology" },
  { id: "impact", label: "Impact" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

export default function App() {
  const [dark, setDark] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const scrollProgress = useScrollProgress();
  const t = dark ? THEME.dark : THEME.light;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div
      className={`lb-root ${dark ? "lb-dark" : "lb-light"}`}
      style={{
        "--bg": t.bg,
        "--bg-alt": t.bgAlt,
        "--surface": t.surface,
        "--ink": t.ink,
        "--stone": t.stone,
        "--line": t.line,
        "--navy": t.navy,
        "--emerald": EMERALD,
        "--cyan": CYAN,
      }}
    >
      <GlobalStyles />

      {/* Scroll progress spine (desktop) */}
      <div className="lb-spine">
        <div className="lb-spine-track">
          <div className="lb-spine-fill" style={{ height: `${scrollProgress * 100}%` }} />
        </div>
      </div>

      {/* NAV */}
      <header className={`lb-nav ${scrolled ? "lb-nav-scrolled" : ""}`}>
        <div className="lb-nav-inner">
          <div className="lb-logo" onClick={() => scrollTo("home")}>
            <span className="lb-logo-mark">
              <Recycle size={18} strokeWidth={2.4} color={EMERALD} />
            </span>
            <span className="lb-logo-text">
              LoopBack <span style={{ color: CYAN }}>Tech</span>
            </span>
          </div>

          <nav className="lb-nav-links">
            <button className="lb-nav-link" onClick={() => scrollTo("home")}>Home</button>
            {NAV_ITEMS.map((n) => (
              <button key={n.id} className="lb-nav-link" onClick={() => scrollTo(n.id)}>
                {n.label}
              </button>
            ))}
          </nav>

          <div className="lb-nav-actions">
            <button
              aria-label="Toggle theme"
              className="lb-icon-btn"
              onClick={() => setDark((d) => !d)}
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button className="lb-btn lb-btn-primary lb-nav-cta" onClick={() => scrollTo("contact")}>
              Schedule Pickup
            </button>
            <button className="lb-icon-btn lb-menu-btn" onClick={() => setMenuOpen((m) => !m)}>
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="lb-mobile-menu">
            <button onClick={() => scrollTo("home")}>Home</button>
            {NAV_ITEMS.map((n) => (
              <button key={n.id} onClick={() => scrollTo(n.id)}>{n.label}</button>
            ))}
            <button className="lb-btn lb-btn-primary" onClick={() => scrollTo("contact")}>
              Schedule Pickup
            </button>
          </div>
        )}
      </header>

      <main>
        <Hero scrollTo={scrollTo} />
        <EnvironmentalImpactSection />
        <SolutionSection />
        <FeaturesSection />
        <HowItWorksSection />
        <TechnologySection />
        <DashboardSection />
        <ImpactSection />
        <IndustriesSection />
        <BusinessModelSection />
        <RoadmapSection />
        <CTASection scrollTo={scrollTo} />
        <ContactSection />
      </main>

      <Footer scrollTo={scrollTo} />
    </div>
  );
}

/* ---------------------------------------------------------------
   HERO
----------------------------------------------------------------*/

const ORBIT_OLD = [
  { Icon: Laptop, angle: 20, r: 42 },
  { Icon: Smartphone, angle: 95, r: 38 },
  { Icon: Battery, angle: 165, r: 45 },
  { Icon: Cpu, angle: 230, r: 40 },
  { Icon: CircuitBoard, angle: 300, r: 44 },
];
const ORBIT_NEW = [
  { Icon: Leaf, angle: 20, r: 42 },
  { Icon: Sparkles, angle: 95, r: 38 },
  { Icon: PackageCheck, angle: 165, r: 45 },
  { Icon: Recycle, angle: 230, r: 40 },
  { Icon: Component, angle: 300, r: 44 },
];

function Hero({ scrollTo }) {
  const heroRef = useRef(null);
  const [morph, setMorph] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = heroRef.current;
      if (!h) return;
      const rect = h.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -rect.top / (rect.height * 0.9)));
      setMorph(p);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section id="home" ref={heroRef} className="lb-hero">
      <div className="lb-hero-bg" />
      <div className="lb-hero-globe-wrap">
        <CircuitGlobe />
        <div className="lb-orbit-layer">
          {ORBIT_OLD.map((o, i) => (
            <OrbitIcon key={"old" + i} {...o} opacity={1 - morph} scaleDown={morph} />
          ))}
          {ORBIT_NEW.map((o, i) => (
            <OrbitIcon key={"new" + i} {...o} opacity={morph} scaleDown={1 - morph} />
          ))}
        </div>
      </div>

      <div className="lb-hero-content">
        <Eyebrow dot="#C7524A">62 million tonnes a year — and rising</Eyebrow>
        <h1 className="lb-h1">
          Every Discarded Device
          <br />
          Is a Cost the Planet Pays
        </h1>
        <p className="lb-hero-sub">
          E-waste is the fastest-growing waste stream on Earth. LoopBack Tech uses AI-powered
          collection and circular recycling to keep it out of landfills — and back in the loop.
        </p>
        <div className="lb-hero-actions">
          <button className="lb-btn lb-btn-primary lb-btn-lg" onClick={() => scrollTo("contact")}>
            Schedule Pickup <ArrowRight size={16} />
          </button>
          <button className="lb-btn lb-btn-ghost lb-btn-lg" onClick={() => scrollTo("problem")}>
            See the Impact
          </button>
        </div>
        <LiveTicker />
        <div className="lb-hero-morph-label">
          <span style={{ opacity: 1 - morph }}>e-waste</span>
          <ArrowRight size={13} />
          <span style={{ opacity: morph }}>renewed devices</span>
        </div>
      </div>

      <button className="lb-scroll-cue" onClick={() => scrollTo("problem")} aria-label="Scroll down">
        <ChevronDown size={20} />
      </button>
    </section>
  );
}

// ~62 Mt / year worldwide ≈ 1.966 kg generated every second, globally.
const KG_PER_SECOND = 1.966;

function LiveTicker() {
  const [kg, setKg] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let raf;
    const tick = (now) => {
      setKg(((now - start) / 1000) * KG_PER_SECOND);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div className="lb-live-ticker">
      <span className="lb-live-dot" />
      <span>
        <strong>{kg.toFixed(1)} kg</strong> of e-waste generated worldwide since you opened this page
      </span>
    </div>
  );
}

function OrbitIcon({ Icon, angle, r, opacity, scaleDown }) {
  const rad = (angle * Math.PI) / 180;
  const x = 50 + r * Math.cos(rad);
  const y = 50 + r * Math.sin(rad) * 0.72;
  return (
    <div
      className="lb-orbit-icon"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        opacity,
        transform: `translate(-50%,-50%) scale(${1 - scaleDown * 0.35})`,
      }}
    >
      <Icon size={22} strokeWidth={1.8} />
    </div>
  );
}

/* ---------------------------------------------------------------
   PROBLEM SECTION
----------------------------------------------------------------*/

const PROBLEM_STATS = [
  { label: "Generated globally in 2024", target: 62, suffix: "Mt", digit: 0 },
  { label: "Properly collected & recycled", target: 22.3, suffix: "%", digit: 1 },
  { label: "Toxic materials released untreated", target: 58, suffix: "Mt", digit: 0 },
  { label: "Projected volume by 2030", target: 82, suffix: "Mt", digit: 0 },
];

// UN Global E-waste Monitor style trajectory (illustrative)
const GROWTH_DATA = [
  { year: "2014", generated: 44.4, recycled: 8.2 },
  { year: "2016", generated: 47.8, recycled: 8.9 },
  { year: "2018", generated: 51.3, recycled: 9.9 },
  { year: "2020", generated: 54.6, recycled: 11.2 },
  { year: "2022", generated: 59.4, recycled: 12.8 },
  { year: "2024", generated: 62.0, recycled: 13.8 },
  { year: "2026", generated: 68.5, recycled: 16.9 },
  { year: "2028", generated: 75.2, recycled: 19.4 },
  { year: "2030", generated: 82.0, recycled: 22.8 },
];

const MATERIAL_DATA = [
  { name: "Metals (iron, copper, aluminium)", value: 48, color: EMERALD },
  { name: "Plastics", value: 21, color: CYAN },
  { name: "Glass & ceramics", value: 13, color: "#7FBFA0" },
  { name: "Hazardous components", value: 9, color: "#C7524A" },
  { name: "Precious & rare-earth metals", value: 5, color: "#0B4F32" },
  { name: "Other", value: 4, color: "#9FB2AC" },
];

const EQUIVALENCE = [
  { Icon: Building, title: "≈ 5,500 Eiffel Towers", body: "The total mass of e-waste generated worldwide in a single year." },
  { Icon: Plane, title: "≈ 1 million loaded jumbo jets", body: "That's how much steel, plastic, and circuitry the world throws away annually." },
  { Icon: AlertTriangle, title: "16 kg per person", body: "The average amount of e-waste generated by every person on Earth each year." },
  { Icon: Scale, title: "78% never properly tracked", body: "Most discarded devices are undocumented — dumped, traded informally, or hoarded, with no environmental safeguard." },
];

function EnvironmentalImpactSection() {
  const [chartRef, chartVisible] = useReveal();
  return (
    <section className="lb-section lb-section-alt" id="problem">
      <div className="lb-container">
        <Reveal>
          <SectionHeading
            eyebrow="The environmental crisis"
            title="E-waste is the world's fastest-growing waste stream"
            sub="Generation is outpacing recycling every single year. Left unmanaged, it means lost resources, poisoned soil and water, and a climate cost we can't recycle our way out of later."
          />
        </Reveal>

        <div className="lb-stats-grid">
          {PROBLEM_STATS.map((s, i) => (
            <StatCard key={i} {...s} delay={i * 90} />
          ))}
        </div>

        <div className="lb-impact-charts">
          <Reveal className="lb-chart-panel" delay={60}>
            <div className="lb-chart-panel-head">
              <TrendingUpIcon />
              <div>
                <h4>Generation is outrunning recycling</h4>
                <p>Million tonnes per year, 2014 – 2030 (projected)</p>
              </div>
            </div>
            <div ref={chartRef} className="lb-chart-wrap">
              {chartVisible && (
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={GROWTH_DATA} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="genGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#C7524A" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="#C7524A" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="recGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={EMERALD} stopOpacity={0.55} />
                        <stop offset="100%" stopColor={EMERALD} stopOpacity={0.03} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                    <XAxis dataKey="year" tick={{ fontSize: 11, fill: "var(--stone)" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "var(--stone)" }} axisLine={false} tickLine={false} width={34} />
                    <Tooltip
                      contentStyle={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 10, fontSize: 12.5 }}
                      labelStyle={{ color: "var(--ink)", fontWeight: 600 }}
                    />
                    <Area type="monotone" dataKey="generated" name="Generated" stroke="#C7524A" fill="url(#genGrad)" strokeWidth={2.2} />
                    <Area type="monotone" dataKey="recycled" name="Properly recycled" stroke={EMERALD} fill="url(#recGrad)" strokeWidth={2.2} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="lb-chart-legend">
              <span><i style={{ background: "#C7524A" }} /> Generated</span>
              <span><i style={{ background: EMERALD }} /> Properly recycled</span>
            </div>
          </Reveal>

          <Reveal className="lb-chart-panel" delay={140}>
            <div className="lb-chart-panel-head">
              <div>
                <h4>What's actually inside it</h4>
                <p>Material composition of global e-waste</p>
              </div>
            </div>
            <div className="lb-chart-wrap">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={MATERIAL_DATA} dataKey="value" nameKey="name" innerRadius={54} outerRadius={84} paddingAngle={2}>
                    {MATERIAL_DATA.map((m, i) => (
                      <Cell key={i} fill={m.color} stroke="var(--surface)" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 10, fontSize: 12.5 }}
                    formatter={(v, n) => [`${v}%`, n]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="lb-pie-legend">
              {MATERIAL_DATA.map((m, i) => (
                <li key={i}><i style={{ background: m.color }} />{m.name}<strong>{m.value}%</strong></li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div className="lb-cards-grid lb-cards-grid-4">
          {EQUIVALENCE.map((c, i) => (
            <Reveal key={i} delay={i * 80}>
              <div className="lb-mini-card lb-equiv-card">
                <c.Icon size={20} color="#C7524A" strokeWidth={1.8} />
                <h4>{c.title}</h4>
                <p>{c.body}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <p className="lb-statement">There is a better way.</p>
        </Reveal>
      </div>
    </section>
  );
}

function TrendingUpIcon() {
  return (
    <div className="lb-chart-icon">
      <AlertTriangle size={18} color="#C7524A" strokeWidth={1.9} />
    </div>
  );
}

function StatCard({ label, target, suffix, digit, delay }) {
  const [ref, visible] = useReveal();
  const val = useCounter(target, visible, 1500, digit);
  return (
    <div ref={ref} className={`lb-stat-card lb-reveal ${visible ? "lb-reveal-in" : ""}`} style={{ transitionDelay: `${delay}ms` }}>
      <div className="lb-stat-num">
        {val}
        <span className="lb-stat-suffix">{suffix}</span>
      </div>
      <div className="lb-stat-label">{label}</div>
    </div>
  );
}

/* ---------------------------------------------------------------
   SOLUTION — LOOP WORKFLOW
----------------------------------------------------------------*/

const LOOP_STAGES = [
  { Icon: Users, title: "Consumer", body: "Anyone with a device to retire — a person, a business, an institution." },
  { Icon: MapPin, title: "Smart Bin / Pickup", body: "Drop it at a connected smart bin or schedule a doorstep collection." },
  { Icon: ScanLine, title: "AI Device Analysis", body: "Computer vision identifies device type, model, and condition on the spot." },
  { Icon: Cloud, title: "Cloud Platform", body: "Every device gets a digital record that follows it through the loop." },
  { Icon: Route, title: "Reverse Logistics", body: "Optimized routes carry devices to the right facility, fast." },
  { Icon: ShieldCheck, title: "Refurbishment", body: "Repairable devices are restored to a second useful life." },
  { Icon: Recycle, title: "Responsible Recycling", body: "Unsalvageable units are broken down by certified recyclers." },
  { Icon: Factory, title: "Manufacturers", body: "Recovered materials re-enter component and device manufacturing." },
  { Icon: Sparkles, title: "New Products", body: "Circular materials become tomorrow's electronics." },
  { Icon: Users, title: "Back to Consumer", body: "The loop closes — and begins again." },
];

function SolutionSection() {
  const [active, setActive] = useState(null);
  return (
    <section className="lb-section" id="platform">
      <div className="lb-container">
        <Reveal>
          <SectionHeading
            eyebrow="The LoopBack solution"
            title="A closed loop, end to end"
            sub="One connected system carries every device from first pickup to second life. Hover a stage to see how it works."
            align="center"
          />
        </Reveal>

        <div className="lb-loop">
          <div className="lb-loop-line" />
          {LOOP_STAGES.map((s, i) => (
            <Reveal key={i} delay={i * 60} className="lb-loop-item-wrap">
              <div
                className={`lb-loop-item ${active === i ? "lb-loop-item-active" : ""}`}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
              >
                <div className="lb-loop-node">
                  <s.Icon size={18} strokeWidth={1.9} />
                </div>
                <div className="lb-loop-text">
                  <span className="lb-loop-index">{String(i + 1).padStart(2, "0")}</span>
                  <h4>{s.title}</h4>
                  <p className={active === i ? "lb-loop-body-show" : "lb-loop-body-hide"}>{s.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------
   FEATURES
----------------------------------------------------------------*/

const FEATURES = [
  { Icon: ScanLine, title: "AI Device Classification", body: "Identifies device type, model, and condition from a single image." },
  { Icon: Radio, title: "IoT Smart Collection", body: "Connected bins report fill level and trigger pickups automatically." },
  { Icon: QrCode, title: "QR & Barcode Scanning", body: "Every device is tagged and tracked from the first scan." },
  { Icon: Route, title: "Reverse Logistics", body: "Route optimization gets devices to the right facility efficiently." },
  { Icon: BarChart3, title: "Real-Time Status Tracking", body: "Know exactly where a device is in the loop, at any moment." },
  { Icon: Gift, title: "Reward System", body: "Earn points for every device responsibly returned to the loop." },
  { Icon: Cloud, title: "Cloud Processing", body: "A resilient backend handles classification and logistics at scale." },
  { Icon: ShieldCheck, title: "Secure Authentication", body: "Enterprise-grade access control protects every account and record." },
  { Icon: Smartphone, title: "Mobile Experience", body: "Schedule, scan, and track — all from a pocket-sized app." },
];

function FeaturesSection() {
  return (
    <section className="lb-section lb-section-alt">
      <div className="lb-container">
        <Reveal>
          <SectionHeading eyebrow="Core features" title="Everything the loop needs to run itself" align="center" />
        </Reveal>
        <div className="lb-cards-grid lb-cards-grid-3">
          {FEATURES.map((f, i) => (
            <Reveal key={i} delay={(i % 3) * 90}>
              <div className="lb-feature-card">
                <div className="lb-feature-icon">
                  <f.Icon size={20} strokeWidth={1.8} />
                </div>
                <h4>{f.title}</h4>
                <p>{f.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------
   HOW IT WORKS
----------------------------------------------------------------*/

const HOW_STEPS = [
  { n: "01", title: "Submit a device", body: "Use the mobile app or a nearby smart collection bin." },
  { n: "02", title: "Scan & log", body: "A quick QR scan or manual entry logs the device into the system." },
  { n: "03", title: "AI assessment", body: "The model reads category and condition in seconds." },
  { n: "04", title: "Decision engine routes it", body: "Reusable → Refurbishment · Partially damaged → Component recovery · Beyond repair → Safe recycling" },
  { n: "05", title: "Assigned to nearest center", body: "The closest certified refurbishment or recycling facility is selected." },
  { n: "06", title: "Real-time updates", body: "Track progress and collect reward points as the device moves through the loop." },
];

function HowItWorksSection() {
  return (
    <section className="lb-section" id="how-it-works">
      <div className="lb-container">
        <Reveal>
          <SectionHeading eyebrow="How it works" title="From doorstep to decision, in six steps" align="left" />
        </Reveal>
        <div className="lb-timeline">
          {HOW_STEPS.map((s, i) => (
            <Reveal key={i} delay={i * 70} className="lb-timeline-row">
              <div className="lb-timeline-marker">
                <span className="lb-timeline-num">{s.n}</span>
                <span className="lb-timeline-dot" />
                {i < HOW_STEPS.length - 1 && <span className="lb-timeline-connector" />}
              </div>
              <div className="lb-timeline-content">
                <h4>{s.title}</h4>
                <p>{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------
   TECHNOLOGY
----------------------------------------------------------------*/

const TECH_CARDS = [
  { Icon: Cpu, title: "AI", items: ["Intelligent device classification", "Condition assessment", "Material estimation", "Decision engine"] },
  { Icon: Radio, title: "IoT", items: ["Smart bins", "QR scanner", "Weight sensors", "Cloud connectivity"] },
  { Icon: Cloud, title: "Cloud Platform", items: ["Secure database", "Real-time processing", "User authentication", "API integration"] },
  { Icon: Truck, title: "Reverse Logistics", items: ["Pickup scheduling", "Route optimization", "Live tracking", "Delivery to certified recyclers"] },
];

function TechnologySection() {
  return (
    <section className="lb-section lb-section-alt" id="technology">
      <div className="lb-container">
        <Reveal>
          <SectionHeading eyebrow="Technology" title="Four systems, one platform" align="center" />
        </Reveal>
        <div className="lb-cards-grid lb-cards-grid-4">
          {TECH_CARDS.map((c, i) => (
            <Reveal key={i} delay={i * 90}>
              <div className="lb-tech-card">
                <div className="lb-tech-icon">
                  <c.Icon size={22} strokeWidth={1.8} />
                </div>
                <h4>{c.title}</h4>
                <ul>
                  {c.items.map((it, j) => (
                    <li key={j}>{it}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------
   DASHBOARD PREVIEW
----------------------------------------------------------------*/

const OVERVIEW_STATS = [
  { Icon: Laptop, label: "Devices Collected", target: 48210, pct: 82 },
  { Icon: Recycle, label: "Devices Recycled", target: 31980, pct: 66 },
  { Icon: ShieldCheck, label: "Devices Refurbished", target: 14640, pct: 74 },
  { Icon: Leaf, label: "CO₂ Prevented (t)", target: 2860, pct: 58 },
];

const JOURNEY_STEPS = ["Pickup Scheduled", "Collected", "AI Classified", "Refurbished / Recycled", "Completed"];

const IMPACT_RINGS = [
  { label: "Carbon Saved", pct: 74, color: EMERALD },
  { label: "Materials Recovered", pct: 61, color: CYAN },
  { label: "Diverted From Landfill", pct: 88, color: EMERALD },
];

const ACTIVITY = [
  { Icon: Laptop, text: "Laptop collected · Pune" },
  { Icon: Smartphone, text: "Phone refurbished · Mumbai" },
  { Icon: Battery, text: "Battery recycled · Pimpri-Chinchwad" },
  { Icon: Gift, text: "Reward points issued · 120 pts" },
  { Icon: PackageCheck, text: "Pickup completed · Bengaluru" },
];

function DashboardSection() {
  return (
    <section className="lb-section">
      <div className="lb-container">
        <Reveal>
          <SectionHeading eyebrow="Platform dashboard" title="One clear view of every device" sub="No clutter, no complex tables — just what matters." align="center" />
        </Reveal>

        <div className="lb-dash">
          <div className="lb-dash-grid">
            {OVERVIEW_STATS.map((s, i) => (
              <OverviewCard key={i} {...s} delay={i * 80} />
            ))}
          </div>

          <div className="lb-dash-lower">
            <Reveal className="lb-dash-panel">
              <h4 className="lb-dash-panel-title">Device Journey</h4>
              <div className="lb-journey">
                {JOURNEY_STEPS.map((step, i) => (
                  <div className="lb-journey-step" key={i}>
                    <span className={`lb-journey-dot ${i <= 2 ? "lb-journey-dot-done" : ""}`} />
                    <span>{step}</span>
                    {i < JOURNEY_STEPS.length - 1 && <span className="lb-journey-line" />}
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal className="lb-dash-panel" delay={100}>
              <h4 className="lb-dash-panel-title">Environmental Impact</h4>
              <div className="lb-rings">
                {IMPACT_RINGS.map((r, i) => (
                  <RingStat key={i} {...r} />
                ))}
              </div>
            </Reveal>

            <Reveal className="lb-dash-panel" delay={180}>
              <h4 className="lb-dash-panel-title">Recent Activity</h4>
              <ul className="lb-activity">
                {ACTIVITY.map((a, i) => (
                  <li key={i}>
                    <a.Icon size={15} color={EMERALD} />
                    <span>{a.text}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

function OverviewCard({ Icon, label, target, pct, delay }) {
  const [ref, visible] = useReveal();
  const val = useCounter(target, visible, 1600, 0);
  return (
    <div ref={ref} className={`lb-overview-card lb-reveal ${visible ? "lb-reveal-in" : ""}`} style={{ transitionDelay: `${delay}ms` }}>
      <Icon size={18} color={EMERALD} strokeWidth={1.8} />
      <div className="lb-overview-num">{val.toLocaleString()}</div>
      <div className="lb-overview-label">{label}</div>
      <div className="lb-overview-bar">
        <div className="lb-overview-bar-fill" style={{ width: visible ? `${pct}%` : "0%" }} />
      </div>
    </div>
  );
}

function RingStat({ label, pct, color }) {
  const [ref, visible] = useReveal();
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div ref={ref} className="lb-ring">
      <svg width="88" height="88" viewBox="0 0 88 88">
        <circle cx="44" cy="44" r={r} fill="none" stroke="var(--line)" strokeWidth="7" />
        <circle
          cx="44" cy="44" r={r} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={visible ? c - (pct / 100) * c : c}
          transform="rotate(-90 44 44)"
          style={{ transition: "stroke-dashoffset 1.3s cubic-bezier(.22,.9,.3,1)" }}
        />
      </svg>
      <div className="lb-ring-label">
        <strong>{pct}%</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------
   SUSTAINABILITY IMPACT
----------------------------------------------------------------*/

const IMPACT_METRICS = [
  { label: "Devices Collected", target: 210000, suffix: "+" },
  { label: "Devices Recycled", target: 138000, suffix: "+" },
  { label: "Materials Recovered (t)", target: 940, suffix: "+" },
  { label: "Carbon Emissions Reduced (t)", target: 6200, suffix: "+" },
];

function ImpactSection() {
  return (
    <section className="lb-section lb-section-dark" id="impact">
      <div className="lb-container">
        <Reveal>
          <SectionHeading eyebrow="Sustainability impact" title="Numbers that compound with every pickup" align="center" />
        </Reveal>
        <div className="lb-stats-grid">
          {IMPACT_METRICS.map((m, i) => (
            <ImpactStat key={i} {...m} delay={i * 90} />
          ))}
        </div>
        <Reveal>
          <div className="lb-manufacturing-bar">
            <span>Circular manufacturing adoption</span>
            <div className="lb-manufacturing-track">
              <div className="lb-manufacturing-fill" />
            </div>
            <span className="lb-manufacturing-pct">47%</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ImpactStat({ label, target, suffix, delay }) {
  const [ref, visible] = useReveal();
  const val = useCounter(target, visible, 1700, 0);
  return (
    <div ref={ref} className={`lb-stat-card lb-stat-card-dark lb-reveal ${visible ? "lb-reveal-in" : ""}`} style={{ transitionDelay: `${delay}ms` }}>
      <div className="lb-stat-num">
        {val.toLocaleString()}
        <span className="lb-stat-suffix">{suffix}</span>
      </div>
      <div className="lb-stat-label">{label}</div>
    </div>
  );
}

/* ---------------------------------------------------------------
   INDUSTRIES
----------------------------------------------------------------*/

const INDUSTRIES = [
  { Icon: Users, title: "Individuals" },
  { Icon: Building2, title: "Businesses" },
  { Icon: School, title: "Educational Institutions" },
  { Icon: Landmark, title: "Corporate Offices" },
  { Icon: Component, title: "Electronics Retailers" },
  { Icon: Landmark, title: "Government" },
  { Icon: HeartHandshake, title: "NGOs" },
  { Icon: Factory, title: "Manufacturers" },
];

function IndustriesSection() {
  return (
    <section className="lb-section" id="about">
      <div className="lb-container">
        <Reveal>
          <SectionHeading eyebrow="Who we serve" title="Built for every point in the loop" align="center" />
        </Reveal>
        <div className="lb-cards-grid lb-cards-grid-4">
          {INDUSTRIES.map((ind, i) => (
            <Reveal key={i} delay={(i % 4) * 70}>
              <div className="lb-industry-card">
                <ind.Icon size={22} strokeWidth={1.7} color={EMERALD} />
                <span>{ind.title}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------
   BUSINESS MODEL
----------------------------------------------------------------*/

const REVENUE = [
  { Icon: HeartHandshake, title: "Recycling Partnerships", body: "Certified recycler network fees and revenue share." },
  { Icon: Building2, title: "Enterprise Pickup Plans", body: "Scheduled reverse logistics for offices and institutions." },
  { Icon: Laptop, title: "Refurbished Electronics", body: "Resale of quality-checked, restored devices." },
  { Icon: DatabaseZap, title: "Material Recovery", body: "Sale of recovered metals and components to manufacturers." },
  { Icon: BarChart3, title: "Sustainability Reporting", body: "ESG and compliance dashboards for corporate partners." },
];

function BusinessModelSection() {
  return (
    <section className="lb-section lb-section-alt">
      <div className="lb-container">
        <Reveal>
          <SectionHeading eyebrow="Business model" title="Revenue built into every stage of the loop" align="left" />
        </Reveal>
        <div className="lb-cards-grid lb-cards-grid-3">
          {REVENUE.map((r, i) => (
            <Reveal key={i} delay={(i % 3) * 90}>
              <div className="lb-mini-card">
                <r.Icon size={20} color={EMERALD} strokeWidth={1.8} />
                <h4>{r.title}</h4>
                <p>{r.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------
   ROADMAP
----------------------------------------------------------------*/

const ROADMAP = [
  { p: "Phase 1", title: "Smart Collection" },
  { p: "Phase 2", title: "Multi-City Expansion" },
  { p: "Phase 3", title: "Advanced AI Automation" },
  { p: "Phase 4", title: "Agentic AI Integration" },
  { p: "Phase 5", title: "Smart Cities" },
  { p: "Phase 6", title: "Global Circular Economy Network" },
];

function RoadmapSection() {
  return (
    <section className="lb-section">
      <div className="lb-container">
        <Reveal>
          <SectionHeading eyebrow="Future vision" title="Where the loop is headed" align="center" />
        </Reveal>
        <div className="lb-roadmap">
          {ROADMAP.map((r, i) => (
            <Reveal key={i} delay={i * 80} className="lb-roadmap-item-wrap">
              <div className="lb-roadmap-item">
                <span className="lb-roadmap-phase">{r.p}</span>
                <span className="lb-roadmap-dot" />
                <h4>{r.title}</h4>
              </div>
              {i < ROADMAP.length - 1 && <span className="lb-roadmap-arrow"><ArrowRight size={16} /></span>}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------
   CTA
----------------------------------------------------------------*/

function CTASection({ scrollTo }) {
  return (
    <section className="lb-section lb-cta-section">
      <div className="lb-container">
        <Reveal className="lb-cta">
          <h2 className="lb-h2">Join the Circular Economy</h2>
          <p className="lb-sub">Help reduce electronic waste and build a sustainable future.</p>
          <div className="lb-hero-actions">
            <button className="lb-btn lb-btn-primary lb-btn-lg" onClick={() => scrollTo("contact")}>
              Schedule Pickup <ArrowRight size={16} />
            </button>
            <button className="lb-btn lb-btn-ghost lb-btn-lg" onClick={() => scrollTo("contact")}>
              Become a Partner
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------
   CONTACT
----------------------------------------------------------------*/

function ContactSection() {
  const [form, setForm] = useState({ name: "", email: "", org: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <section className="lb-section lb-section-alt" id="contact">
      <div className="lb-container lb-container-narrow">
        <Reveal>
          <SectionHeading eyebrow="Contact" title="Let's close the loop together" align="center" />
        </Reveal>
        <Reveal>
          {sent ? (
            <div className="lb-form-success">
              <ShieldCheck size={22} color={EMERALD} />
              <p>Thanks — your message is in. Our team will follow up shortly.</p>
            </div>
          ) : (
            <form className="lb-form" onSubmit={handleSubmit}>
              <div className="lb-form-row">
                <label>
                  Name
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
                </label>
                <label>
                  Email
                  <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" />
                </label>
              </div>
              <label>
                Organization
                <input value={form.org} onChange={(e) => setForm({ ...form, org: e.target.value })} placeholder="Optional" />
              </label>
              <label>
                Message
                <textarea rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us what you need" />
              </label>
              <div className="lb-form-actions">
                <button type="submit" className="lb-btn lb-btn-primary">Request Demo</button>
                <button type="button" className="lb-btn lb-btn-ghost" onClick={handleSubmit}>Become a Partner</button>
                <button type="button" className="lb-btn lb-btn-ghost" onClick={handleSubmit}>Schedule Pickup</button>
              </div>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------
   FOOTER
----------------------------------------------------------------*/

function Footer({ scrollTo }) {
  return (
    <footer className="lb-footer">
      <div className="lb-container lb-footer-inner">
        <div className="lb-footer-brand">
          <div className="lb-logo">
            <span className="lb-logo-mark">
              <Recycle size={16} strokeWidth={2.4} color={EMERALD} />
            </span>
            <span className="lb-logo-text">
              LoopBack <span style={{ color: CYAN }}>Tech</span>
            </span>
          </div>
          <p>Bringing electronics back into the loop.</p>
        </div>
        <nav className="lb-footer-links">
          <button onClick={() => scrollTo("home")}>Home</button>
          <button onClick={() => scrollTo("platform")}>Platform</button>
          <button onClick={() => scrollTo("technology")}>Technology</button>
          <button onClick={() => scrollTo("impact")}>Impact</button>
          <button onClick={() => scrollTo("about")}>About</button>
          <button onClick={() => scrollTo("contact")}>Contact</button>
          <button onClick={() => {}}>Privacy Policy</button>
        </nav>
        <div className="lb-footer-social">
          <a href="#" aria-label="GitHub"><Github size={17} /></a>
          <a href="#" aria-label="LinkedIn"><Linkedin size={17} /></a>
          <a href="#" aria-label="Email"><Mail size={17} /></a>
        </div>
      </div>
      <div className="lb-footer-bottom">© {new Date().getFullYear()} LoopBack Tech. All rights reserved.</div>
    </footer>
  );
}

/* ---------------------------------------------------------------
   GLOBAL STYLES
----------------------------------------------------------------*/

function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500&display=swap');

      .lb-root {
        --radius: 20px;
        background: var(--bg);
        color: var(--ink);
        font-family: 'Inter', sans-serif;
        min-height: 100vh;
        overflow-x: hidden;
        position: relative;
        transition: background 0.4s ease, color 0.4s ease;
      }
      .lb-root * { box-sizing: border-box; }

      .lb-container { max-width: 1160px; margin: 0 auto; padding: 0 28px; }
      .lb-container-narrow { max-width: 680px; }

      /* ---------- Nav ---------- */
      .lb-nav {
        position: sticky; top: 0; z-index: 50;
        padding: 22px 0;
        transition: padding 0.3s ease, background 0.3s ease, box-shadow 0.3s ease;
      }
      .lb-nav-scrolled {
        padding: 12px 0;
        background: color-mix(in srgb, var(--bg) 82%, transparent);
        backdrop-filter: blur(14px);
        box-shadow: 0 1px 0 var(--line);
      }
      .lb-nav-inner {
        max-width: 1160px; margin: 0 auto; padding: 0 28px;
        display: flex; align-items: center; justify-content: space-between;
      }
      .lb-logo { display: flex; align-items: center; gap: 9px; cursor: pointer; }
      .lb-logo-mark {
        width: 30px; height: 30px; border-radius: 9px;
        display: flex; align-items: center; justify-content: center;
        background: ${EMERALD_SOFT};
      }
      .lb-dark .lb-logo-mark { background: rgba(14,124,79,0.22); }
      .lb-logo-text { font-family: 'Space Grotesk', sans-serif; font-weight: 700; font-size: 17px; letter-spacing: -0.01em; }

      .lb-nav-links { display: flex; gap: 30px; }
      .lb-nav-link {
        background: none; border: none; font-family: inherit; font-size: 14.5px; font-weight: 500;
        color: var(--ink); opacity: 0.72; cursor: pointer; padding: 6px 0; position: relative;
      }
      .lb-nav-link:hover { opacity: 1; }
      .lb-nav-link:hover::after {
        content: ""; position: absolute; left: 0; right: 0; bottom: -2px; height: 2px; background: ${EMERALD};
        border-radius: 2px;
      }

      .lb-nav-actions { display: flex; align-items: center; gap: 12px; }
      .lb-icon-btn {
        width: 36px; height: 36px; border-radius: 10px; border: 1px solid var(--line);
        background: var(--surface); display: flex; align-items: center; justify-content: center;
        cursor: pointer; color: var(--ink);
      }
      .lb-menu-btn { display: none; }
      .lb-nav-cta { padding: 9px 18px; font-size: 14px; }

      .lb-mobile-menu {
        display: none;
      }

      @media (max-width: 880px) {
        .lb-nav-links { display: none; }
        .lb-nav-cta { display: none; }
        .lb-menu-btn { display: flex; }
        .lb-mobile-menu {
          display: flex; flex-direction: column; gap: 4px;
          max-width: 1160px; margin: 14px auto 0; padding: 16px 28px;
          background: var(--surface); border-top: 1px solid var(--line);
        }
        .lb-mobile-menu button {
          background: none; border: none; text-align: left; padding: 10px 0; font-size: 15px;
          font-family: inherit; color: var(--ink); cursor: pointer; border-bottom: 1px solid var(--line);
        }
      }

      /* ---------- Scroll spine ---------- */
      .lb-spine { position: fixed; left: 18px; top: 0; bottom: 0; width: 2px; z-index: 40; display: none; }
      @media (min-width: 1240px) { .lb-spine { display: block; } }
      .lb-spine-track { position: absolute; top: 96px; bottom: 96px; left: 0; width: 2px; background: var(--line); border-radius: 2px; }
      .lb-spine-fill {
        position: absolute; top: 0; left: 0; width: 2px; border-radius: 2px;
        background: linear-gradient(180deg, ${EMERALD}, ${CYAN});
        transition: height 0.1s linear;
      }

      /* ---------- Typography ---------- */
      .lb-eyebrow {
        display: inline-flex; align-items: center; gap: 8px; font-family: 'IBM Plex Mono', monospace;
        font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--stone);
        margin-bottom: 14px;
      }
      .lb-eyebrow-dot { width: 6px; height: 6px; border-radius: 50%; }

      .lb-h1 {
        font-family: 'Space Grotesk', sans-serif; font-weight: 700; letter-spacing: -0.02em;
        font-size: clamp(38px, 6vw, 68px); line-height: 1.04; margin: 0 0 20px;
      }
      .lb-h2 {
        font-family: 'Space Grotesk', sans-serif; font-weight: 600; letter-spacing: -0.015em;
        font-size: clamp(28px, 4vw, 40px); line-height: 1.12; margin: 0 0 12px;
      }
      .lb-sub { font-size: 16.5px; line-height: 1.6; color: var(--stone); max-width: 560px; margin: 0; }
      .lb-heading { margin-bottom: 44px; }
      .lb-heading-center { text-align: center; }
      .lb-heading-center .lb-sub { margin: 0 auto; }

      .lb-statement {
        font-family: 'Space Grotesk', sans-serif; font-weight: 600; font-size: clamp(26px, 4vw, 36px);
        text-align: center; margin: 56px 0 0; color: var(--ink);
      }

      /* ---------- Buttons ---------- */
      .lb-btn {
        font-family: 'Inter', sans-serif; font-weight: 600; font-size: 14.5px;
        padding: 12px 20px; border-radius: 12px; border: 1px solid transparent; cursor: pointer;
        display: inline-flex; align-items: center; gap: 8px; transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
      }
      .lb-btn:active { transform: scale(0.97); }
      .lb-btn-primary { background: ${EMERALD}; color: white; box-shadow: 0 8px 22px -10px rgba(14,124,79,0.55); }
      .lb-btn-primary:hover { box-shadow: 0 10px 26px -8px rgba(14,124,79,0.65); }
      .lb-btn-ghost { background: transparent; color: var(--ink); border-color: var(--line); }
      .lb-btn-ghost:hover { border-color: ${EMERALD}; }
      .lb-btn-lg { padding: 14px 24px; font-size: 15px; }

      /* ---------- Reveal ---------- */
      .lb-reveal { opacity: 0; transform: translateY(22px); transition: opacity 0.7s cubic-bezier(.2,.7,.2,1), transform 0.7s cubic-bezier(.2,.7,.2,1); }
      .lb-reveal-in { opacity: 1; transform: translateY(0); }
      @media (prefers-reduced-motion: reduce) {
        .lb-reveal { opacity: 1; transform: none; transition: none; }
      }

      /* ---------- Sections ---------- */
      .lb-section { padding: 96px 0; position: relative; }
      .lb-section-alt { background: var(--bg-alt); }
      .lb-section-dark { background: var(--navy); color: #F2F6F3; }
      .lb-section-dark .lb-sub, .lb-section-dark .lb-eyebrow { color: rgba(242,246,243,0.62); }
      .lb-section-dark .lb-stat-card-dark { background: rgba(255,255,255,0.05); border-color: rgba(255,255,255,0.09); }

      /* ---------- Hero ---------- */
      .lb-hero {
        position: relative; min-height: 100vh; display: flex; flex-direction: column;
        align-items: center; justify-content: center; text-align: center; padding: 120px 24px 60px;
        overflow: hidden;
      }
      .lb-hero-bg {
        position: absolute; inset: 0; z-index: 0;
        background:
          radial-gradient(1000px 600px at 50% -10%, ${EMERALD_SOFT}, transparent 60%),
          radial-gradient(800px 500px at 85% 20%, ${CYAN_SOFT}, transparent 60%);
        opacity: 0.9;
      }
      .lb-dark .lb-hero-bg {
        background:
          radial-gradient(1000px 600px at 50% -10%, rgba(14,124,79,0.28), transparent 60%),
          radial-gradient(800px 500px at 85% 20%, rgba(23,183,199,0.2), transparent 60%);
      }
      .lb-hero-globe-wrap {
        position: relative; width: min(560px, 90vw); height: min(560px, 90vw); margin-bottom: -40px; z-index: 1;
      }
      .lb-orbit-layer { position: absolute; inset: 0; pointer-events: none; }
      .lb-orbit-icon {
        position: absolute; width: 44px; height: 44px; border-radius: 12px;
        display: flex; align-items: center; justify-content: center;
        background: var(--surface); border: 1px solid var(--line); color: ${EMERALD};
        box-shadow: 0 10px 24px -12px rgba(11,27,24,0.25);
        transition: opacity 0.4s ease, transform 0.4s ease;
        animation: lb-float 5s ease-in-out infinite;
      }
      @keyframes lb-float { 0%,100% { margin-top: 0px; } 50% { margin-top: -10px; } }

      .lb-hero-content { position: relative; z-index: 2; max-width: 760px; margin-top: -30px; }
      .lb-hero-sub { font-size: 17.5px; color: var(--stone); line-height: 1.6; max-width: 540px; margin: 0 auto 32px; }
      .lb-hero-actions { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }
      .lb-hero-morph-label {
        margin-top: 18px; display: inline-flex; align-items: center; gap: 8px;
        font-family: 'IBM Plex Mono', monospace; font-size: 12.5px; color: var(--stone);
      }
      .lb-hero-morph-label span { transition: opacity 0.3s ease; position: relative; }

      .lb-live-ticker {
        margin-top: 28px; display: inline-flex; align-items: center; gap: 9px;
        background: var(--surface); border: 1px solid var(--line); border-radius: 999px;
        padding: 9px 18px; font-size: 13px; color: var(--stone);
      }
      .lb-live-ticker strong { font-family: 'IBM Plex Mono', monospace; color: #C7524A; font-weight: 500; }
      .lb-live-dot {
        width: 7px; height: 7px; border-radius: 50%; background: #C7524A; flex-shrink: 0;
        animation: lb-pulse 1.4s ease-in-out infinite;
      }
      @keyframes lb-pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }

      .lb-scroll-cue {
        position: absolute; bottom: 28px; left: 50%; transform: translateX(-50%);
        width: 40px; height: 40px; border-radius: 50%; border: 1px solid var(--line);
        background: var(--surface); display: flex; align-items: center; justify-content: center;
        cursor: pointer; color: var(--stone); z-index: 2;
        animation: lb-bob 2.2s ease-in-out infinite;
      }
      @keyframes lb-bob { 0%,100% { transform: translateX(-50%) translateY(0); } 50% { transform: translateX(-50%) translateY(6px); } }

      /* ---------- Stat cards ---------- */
      .lb-stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; margin-bottom: 52px; }
      @media (max-width: 800px) { .lb-stats-grid { grid-template-columns: repeat(2, 1fr); } }
      .lb-stat-card {
        background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius);
        padding: 26px 22px;
      }
      .lb-stat-num {
        font-family: 'Space Grotesk', sans-serif; font-weight: 700; font-size: 32px; color: ${EMERALD};
        display: flex; align-items: baseline; gap: 3px;
      }
      .lb-section-dark .lb-stat-num { color: ${CYAN}; }
      .lb-stat-suffix { font-size: 17px; font-weight: 600; }
      .lb-stat-label { font-size: 13.5px; color: var(--stone); margin-top: 8px; line-height: 1.4; }

      /* ---------- Impact charts ---------- */
      .lb-impact-charts { display: grid; grid-template-columns: 1.4fr 1fr; gap: 18px; margin-bottom: 40px; }
      @media (max-width: 900px) { .lb-impact-charts { grid-template-columns: 1fr; } }
      .lb-chart-panel { background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); padding: 24px; }
      .lb-chart-panel-head { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 6px; }
      .lb-chart-icon {
        width: 36px; height: 36px; border-radius: 10px; background: rgba(199,82,74,0.12);
        display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .lb-chart-panel-head h4 { font-family: 'Space Grotesk', sans-serif; font-size: 15.5px; margin: 0 0 3px; }
      .lb-chart-panel-head p { font-size: 12.5px; color: var(--stone); margin: 0; }
      .lb-chart-wrap { margin-top: 4px; }
      .lb-chart-legend { display: flex; gap: 18px; justify-content: center; margin-top: 4px; font-size: 12px; color: var(--stone); }
      .lb-chart-legend span { display: flex; align-items: center; gap: 6px; }
      .lb-chart-legend i { width: 9px; height: 9px; border-radius: 3px; display: inline-block; }
      .lb-pie-legend { list-style: none; margin: 6px 0 0; padding: 0; display: flex; flex-direction: column; gap: 7px; }
      .lb-pie-legend li { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--stone); }
      .lb-pie-legend i { width: 9px; height: 9px; border-radius: 3px; flex-shrink: 0; }
      .lb-pie-legend strong { margin-left: auto; color: var(--ink); font-family: 'IBM Plex Mono', monospace; font-weight: 500; }
      .lb-equiv-card h4 { color: #B84540; }

      /* ---------- Cards grids ---------- */
      .lb-cards-grid { display: grid; gap: 18px; }
      .lb-cards-grid-4 { grid-template-columns: repeat(4, 1fr); }
      .lb-cards-grid-3 { grid-template-columns: repeat(3, 1fr); }
      @media (max-width: 900px) { .lb-cards-grid-4 { grid-template-columns: repeat(2, 1fr); } .lb-cards-grid-3 { grid-template-columns: repeat(2, 1fr); } }
      @media (max-width: 560px) { .lb-cards-grid-4, .lb-cards-grid-3 { grid-template-columns: 1fr; } }

      .lb-mini-card {
        background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius);
        padding: 24px; height: 100%; transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
      }
      .lb-mini-card:hover { transform: translateY(-4px); box-shadow: 0 16px 32px -18px rgba(11,27,24,0.25); border-color: ${EMERALD}; }
      .lb-mini-card h4 { font-family: 'Space Grotesk', sans-serif; font-size: 16px; margin: 14px 0 6px; }
      .lb-mini-card p { font-size: 14px; color: var(--stone); line-height: 1.55; margin: 0; }

      .lb-feature-card {
        background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius);
        padding: 26px; height: 100%; transition: transform 0.25s ease, box-shadow 0.25s ease;
      }
      .lb-feature-card:hover { transform: translateY(-4px); box-shadow: 0 16px 32px -18px rgba(11,27,24,0.25); }
      .lb-feature-icon {
        width: 42px; height: 42px; border-radius: 12px; background: ${EMERALD_SOFT}; color: ${EMERALD};
        display: flex; align-items: center; justify-content: center; margin-bottom: 16px;
      }
      .lb-dark .lb-feature-icon { background: rgba(14,124,79,0.2); }
      .lb-feature-card h4 { font-family: 'Space Grotesk', sans-serif; font-size: 16px; margin: 0 0 6px; }
      .lb-feature-card p { font-size: 14px; color: var(--stone); line-height: 1.55; margin: 0; }

      .lb-tech-card {
        background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); padding: 28px;
      }
      .lb-tech-icon {
        width: 46px; height: 46px; border-radius: 13px; background: ${CYAN_SOFT}; color: ${CYAN};
        display: flex; align-items: center; justify-content: center; margin-bottom: 16px;
      }
      .lb-dark .lb-tech-icon { background: rgba(23,183,199,0.2); }
      .lb-tech-card h4 { font-family: 'Space Grotesk', sans-serif; font-size: 17px; margin: 0 0 12px; }
      .lb-tech-card ul { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 8px; }
      .lb-tech-card li { font-size: 13.5px; color: var(--stone); padding-left: 16px; position: relative; }
      .lb-tech-card li::before { content: "—"; position: absolute; left: 0; color: ${EMERALD}; }

      .lb-industry-card {
        background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius);
        padding: 22px; display: flex; flex-direction: column; gap: 12px; align-items: flex-start;
        font-family: 'Space Grotesk', sans-serif; font-size: 14.5px; font-weight: 600;
        transition: border-color 0.2s ease, transform 0.2s ease;
      }
      .lb-industry-card:hover { border-color: ${CYAN}; transform: translateY(-3px); }

      /* ---------- Loop workflow ---------- */
      .lb-loop { position: relative; display: flex; flex-direction: column; gap: 8px; max-width: 640px; margin: 0 auto; }
      .lb-loop-line { position: absolute; left: 20px; top: 8px; bottom: 8px; width: 2px; background: var(--line); }
      .lb-loop-item-wrap { position: relative; }
      .lb-loop-item { display: flex; gap: 18px; padding: 14px 8px; border-radius: 14px; cursor: default; transition: background 0.2s ease; }
      .lb-loop-item-active { background: var(--surface); }
      .lb-loop-node {
        width: 42px; height: 42px; min-width: 42px; border-radius: 50%; background: var(--bg);
        border: 2px solid ${EMERALD}; color: ${EMERALD}; display: flex; align-items: center; justify-content: center; z-index: 1;
      }
      .lb-loop-item-active .lb-loop-node { background: ${EMERALD}; color: white; }
      .lb-loop-index { font-family: 'IBM Plex Mono', monospace; font-size: 11.5px; color: var(--stone); }
      .lb-loop-text h4 { font-family: 'Space Grotesk', sans-serif; font-size: 15.5px; margin: 2px 0 4px; }
      .lb-loop-body-hide { max-height: 0; opacity: 0; overflow: hidden; margin: 0; font-size: 13.5px; color: var(--stone); transition: max-height 0.3s ease, opacity 0.2s ease; }
      .lb-loop-body-show { max-height: 60px; opacity: 1; margin: 0; font-size: 13.5px; color: var(--stone); transition: max-height 0.3s ease, opacity 0.3s ease 0.05s; }

      /* ---------- How it works timeline ---------- */
      .lb-timeline { display: flex; flex-direction: column; max-width: 640px; }
      .lb-timeline-row { display: flex; gap: 20px; }
      .lb-timeline-marker { display: flex; flex-direction: column; align-items: center; }
      .lb-timeline-num { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--stone); margin-bottom: 6px; }
      .lb-timeline-dot { width: 12px; height: 12px; border-radius: 50%; background: ${EMERALD}; }
      .lb-timeline-connector { width: 2px; flex: 1; background: var(--line); margin: 6px 0; }
      .lb-timeline-content { padding-bottom: 30px; }
      .lb-timeline-content h4 { font-family: 'Space Grotesk', sans-serif; font-size: 16.5px; margin: -2px 0 6px; }
      .lb-timeline-content p { font-size: 14px; color: var(--stone); line-height: 1.55; margin: 0; max-width: 480px; }

      /* ---------- Dashboard ---------- */
      .lb-dash { background: var(--surface); border: 1px solid var(--line); border-radius: 28px; padding: 32px; }
      .lb-dash-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
      @media (max-width: 800px) { .lb-dash-grid { grid-template-columns: repeat(2, 1fr); } }
      .lb-overview-card { background: var(--bg-alt); border-radius: 16px; padding: 20px; }
      .lb-overview-num { font-family: 'Space Grotesk', sans-serif; font-weight: 700; font-size: 24px; margin: 10px 0 4px; }
      .lb-overview-label { font-size: 12.5px; color: var(--stone); margin-bottom: 12px; }
      .lb-overview-bar { height: 5px; background: var(--line); border-radius: 4px; overflow: hidden; }
      .lb-overview-bar-fill { height: 100%; background: ${EMERALD}; border-radius: 4px; transition: width 1.4s cubic-bezier(.2,.7,.2,1); }

      .lb-dash-lower { display: grid; grid-template-columns: 1.2fr 1fr 1fr; gap: 16px; }
      @media (max-width: 900px) { .lb-dash-lower { grid-template-columns: 1fr; } }
      .lb-dash-panel { background: var(--bg-alt); border-radius: 16px; padding: 20px; }
      .lb-dash-panel-title { font-family: 'Space Grotesk', sans-serif; font-size: 14.5px; margin: 0 0 16px; }

      .lb-journey-step { display: flex; align-items: center; gap: 10px; font-size: 13px; position: relative; padding-bottom: 18px; }
      .lb-journey-dot { width: 9px; height: 9px; border-radius: 50%; background: var(--line); flex-shrink: 0; }
      .lb-journey-dot-done { background: ${EMERALD}; }
      .lb-journey-line { position: absolute; left: 4px; top: 14px; width: 1px; height: 18px; background: var(--line); }

      .lb-rings { display: flex; gap: 12px; justify-content: space-between; }
      .lb-ring { display: flex; flex-direction: column; align-items: center; text-align: center; }
      .lb-ring-label { margin-top: 6px; display: flex; flex-direction: column; }
      .lb-ring-label strong { font-family: 'Space Grotesk', sans-serif; font-size: 15px; }
      .lb-ring-label span { font-size: 10.5px; color: var(--stone); max-width: 90px; }

      .lb-activity { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 12px; }
      .lb-activity li { display: flex; align-items: center; gap: 10px; font-size: 13px; }

      /* ---------- Manufacturing bar ---------- */
      .lb-manufacturing-bar { display: flex; align-items: center; gap: 16px; margin-top: 20px; font-size: 13.5px; }
      .lb-manufacturing-track { flex: 1; height: 6px; background: rgba(255,255,255,0.12); border-radius: 4px; overflow: hidden; }
      .lb-manufacturing-fill { width: 47%; height: 100%; background: linear-gradient(90deg, ${EMERALD}, ${CYAN}); border-radius: 4px; }
      .lb-manufacturing-pct { font-family: 'IBM Plex Mono', monospace; color: ${CYAN}; }

      /* ---------- Roadmap ---------- */
      .lb-roadmap { display: flex; align-items: stretch; gap: 4px; overflow-x: auto; padding-bottom: 12px; }
      .lb-roadmap-item-wrap { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
      .lb-roadmap-item {
        background: var(--surface); border: 1px solid var(--line); border-radius: 16px;
        padding: 20px 22px; min-width: 190px; display: flex; flex-direction: column; gap: 10px;
      }
      .lb-roadmap-phase { font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--stone); }
      .lb-roadmap-dot { width: 8px; height: 8px; border-radius: 50%; background: ${CYAN}; }
      .lb-roadmap-item h4 { font-family: 'Space Grotesk', sans-serif; font-size: 15px; margin: 0; }
      .lb-roadmap-arrow { color: var(--stone); flex-shrink: 0; }

      /* ---------- CTA ---------- */
      .lb-cta-section { background: linear-gradient(135deg, ${EMERALD} 0%, #0B6944 60%, ${CYAN} 140%); color: white; }
      .lb-cta { text-align: center; max-width: 640px; margin: 0 auto; }
      .lb-cta .lb-h2 { color: white; }
      .lb-cta .lb-sub { color: rgba(255,255,255,0.85); margin: 0 auto 28px; }
      .lb-cta .lb-btn-ghost { color: white; border-color: rgba(255,255,255,0.4); }
      .lb-cta .lb-btn-primary { background: white; color: ${EMERALD}; }

      /* ---------- Contact form ---------- */
      .lb-form { background: var(--surface); border: 1px solid var(--line); border-radius: 24px; padding: 32px; display: flex; flex-direction: column; gap: 16px; }
      .lb-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
      @media (max-width: 560px) { .lb-form-row { grid-template-columns: 1fr; } }
      .lb-form label { display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: var(--stone); }
      .lb-form input, .lb-form textarea {
        font-family: inherit; font-size: 14.5px; padding: 11px 13px; border-radius: 10px;
        border: 1px solid var(--line); background: var(--bg); color: var(--ink); resize: vertical;
      }
      .lb-form input:focus, .lb-form textarea:focus { outline: 2px solid ${EMERALD}; outline-offset: 1px; }
      .lb-form-actions { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 6px; }
      .lb-form-success {
        background: var(--surface); border: 1px solid var(--line); border-radius: 24px; padding: 40px;
        display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center;
      }

      /* ---------- Footer ---------- */
      .lb-footer { background: var(--navy); color: rgba(242,246,243,0.85); padding: 48px 0 0; }
      .lb-footer-inner { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 28px; padding-bottom: 32px; border-bottom: 1px solid rgba(255,255,255,0.1); }
      .lb-footer-brand p { font-size: 13px; color: rgba(242,246,243,0.55); margin: 10px 0 0; }
      .lb-footer .lb-logo-text { color: #F2F6F3; }
      .lb-footer-links { display: flex; gap: 20px; flex-wrap: wrap; }
      .lb-footer-links button { background: none; border: none; color: rgba(242,246,243,0.7); font-size: 13.5px; cursor: pointer; font-family: inherit; }
      .lb-footer-links button:hover { color: white; }
      .lb-footer-social { display: flex; gap: 12px; }
      .lb-footer-social a { width: 34px; height: 34px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.15); display: flex; align-items: center; justify-content: center; color: rgba(242,246,243,0.8); }
      .lb-footer-bottom { text-align: center; font-size: 12px; color: rgba(242,246,243,0.4); padding: 20px 0; }
    `}</style>
  );
}
