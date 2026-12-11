/** Decorative CSS orb (used by the 404 page). Follows the active theme colour via CSS variables. */
export function CssOrb() {
  return (
    <div className="relative mx-auto aspect-square w-[78%]" aria-hidden>
      <div className="absolute inset-[18%] animate-float-slow rounded-full"
        style={{
          background: 'radial-gradient(circle at 35% 30%, #ffffff 0%, rgb(var(--c-accent2)) 30%, rgb(var(--c-accent)) 62%, rgb(var(--c-fg) / .9) 100%)',
          boxShadow: '0 0 120px 30px rgb(var(--c-accent) / .35)',
        }} />
      {[0, 1, 2].map((i) => (
        <div key={i} className="absolute inset-0 rounded-full border" style={{ borderColor: 'rgb(var(--c-accent) / .32)', transform: `rotateX(72deg) rotateZ(${-20 + i * 6}deg) scale(${1 - i * 0.08})` }} />
      ))}
    </div>
  );
}
