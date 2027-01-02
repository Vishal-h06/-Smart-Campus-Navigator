/**
 * Attaches a lightweight, 60fps compositor-only click ripple effect to buttons
 * across the app without altering button overflow, positioning, or DOM children.
 */
export function installGlobalButtonRipple(): () => void {
  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handlePointerDown = (event: PointerEvent) => {
    if (event.button !== 0 || prefersReducedMotion()) return;
    const target = event.target as HTMLElement | null;
    if (!target) return;

    const button = target.closest('button') as HTMLButtonElement | null;
    if (!button || button.disabled || button.dataset.noRipple === 'true') return;
    if (button.closest('.leaflet-control, .leaflet-popup-close-button')) return;

    const rect = button.getBoundingClientRect();
    if (rect.width < 12 || rect.height < 12) return;

    const styles = window.getComputedStyle(button);
    const radius = styles.borderRadius || '8px';

    const host = document.createElement('span');
    host.setAttribute('aria-hidden', 'true');
    host.className = 'amc-ripple-host';
    host.style.left = `${rect.left}px`;
    host.style.top = `${rect.top}px`;
    host.style.width = `${rect.width}px`;
    host.style.height = `${rect.height}px`;
    host.style.borderRadius = radius;

    const size = Math.max(rect.width, rect.height) * 2.1;
    const wave = document.createElement('span');
    wave.className = 'amc-ripple-wave';
    wave.style.width = `${size}px`;
    wave.style.height = `${size}px`;
    wave.style.left = `${event.clientX - rect.left - size / 2}px`;
    wave.style.top = `${event.clientY - rect.top - size / 2}px`;

    // Use a soft light wave on dark/accent buttons and sky tint on light buttons
    const isDarkTheme = document.documentElement.classList.contains('dark');
    wave.style.background = isDarkTheme
      ? 'rgba(186, 230, 253, 0.34)'
      : 'rgba(14, 165, 233, 0.22)';

    host.appendChild(wave);
    document.body.appendChild(host);

    window.setTimeout(() => {
      host.remove();
    }, 560);
  };

  document.addEventListener('pointerdown', handlePointerDown, { passive: true });
  return () => {
    document.removeEventListener('pointerdown', handlePointerDown);
  };
}
