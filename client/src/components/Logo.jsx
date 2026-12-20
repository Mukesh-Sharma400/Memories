/* A photo hanging from a line */
const Logo = () => (
  <svg viewBox="0 0 64 56" width="40" height="35" aria-hidden="true">
    <path d="M0 10q32 9 64 0" className="logo-line" />
    <rect x="14" y="14" width="36" height="38" rx="3" className="logo-print" />
    <rect x="18" y="18" width="28" height="24" className="logo-photo" />
    <path
      d="M32 38l-7.200-7a4.700 4.700 0 0 1 7.200-6 4.700 4.700 0 0 1 7.200 6z"
      className="logo-heart"
    />
    <rect x="29" y="7" width="6" height="13" rx="2" className="logo-peg" />
  </svg>
);

export default Logo;
