export default function ArchitectureDiagram() {
  const nodes = [
    { x: 20, title: "CLIENT", sub: "REQUEST", icon: "01" },
    { x: 175, title: "DNS / LB", sub: "ROUTING", icon: "02" },
    { x: 325, title: "WEB × 2", sub: "ACTIVE / ACTIVE", icon: "03" },
    { x: 475, title: "APP", sub: "BUSINESS LOGIC", icon: "04" },
    { x: 635, title: "DB", sub: "PERSISTENCE", icon: "05" },
  ];
  return (
    <div className="architecture-visual">
      <div className="architecture-visual-top"><span><i className="status-dot" /> SYSTEM BLUEPRINT</span><span>FIG. 01 / CONCEPT</span></div>
      <svg className="architecture-svg" viewBox="0 0 760 330" role="img" aria-labelledby="architecture-title architecture-desc">
        <title id="architecture-title">Web application infrastructure architecture</title>
        <desc id="architecture-desc">Client requests flow through DNS and load balancing, two active web servers, an application server and a database. Monitoring observes the system.</desc>
        <defs>
          <linearGradient id="flow-gradient" x1="0" x2="1"><stop offset="0%" stopColor="#b9a98f" stopOpacity=".2"/><stop offset="50%" stopColor="#b9a98f"/><stop offset="100%" stopColor="#b9a98f" stopOpacity=".2"/></linearGradient>
          <filter id="node-shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#161816" floodOpacity=".08"/></filter>
        </defs>
        <g fill="none" stroke="url(#flow-gradient)" strokeWidth="2"><path d="M120 150 H175 M275 150 H325 M425 150 H475 M575 150 H635"/><path d="M375 190 V245 H515 V190" strokeDasharray="4 6" opacity=".7"/><path d="M375 110 V62 H515 V110" strokeDasharray="4 6" opacity=".7"/></g>
        <g><circle r="4" fill="#c3ad8c"><animateMotion dur="3.8s" repeatCount="indefinite" path="M120 150 H635"/></circle><circle r="3" fill="#c3ad8c"><animateMotion dur="4.8s" repeatCount="indefinite" path="M375 190 V245 H515 V190"/></circle></g>
        {nodes.map((node) => <g key={node.title} transform={`translate(${node.x} 110)`} filter="url(#node-shadow)"><rect width="100" height="80" rx="5" fill="#f8f7f2" stroke="#d4d0c6"/><text x="12" y="20" fill="#a29580" fontSize="8" letterSpacing="1.5">{node.icon}</text><text x="50" y="44" textAnchor="middle" fill="#242522" fontSize="11" fontWeight="700" letterSpacing=".8">{node.title}</text><text x="50" y="60" textAnchor="middle" fill="#858176" fontSize="7" letterSpacing=".7">{node.sub}</text></g>)}
        <g transform="translate(285 258)"><rect width="180" height="42" rx="4" fill="#e8e5dc" stroke="#d4d0c6"/><circle cx="17" cy="21" r="4" fill="#8d9b81"/><text x="30" y="18" fill="#55564f" fontSize="8" letterSpacing="1">MONITORING</text><text x="30" y="30" fill="#858176" fontSize="7">HEALTH / METRICS / LOGS</text></g>
        <text x="380" y="25" textAnchor="middle" fill="#918b7f" fontSize="8" letterSpacing="2">REQUEST FLOW</text>
      </svg>
      <div className="architecture-legend"><span><i className="legend-dot live"/> REQUEST PATH</span><span><i className="legend-dot monitor"/> OBSERVABILITY</span><span>AVAILABILITY / SECURITY / OPERABILITY</span></div>
    </div>
  );
}
