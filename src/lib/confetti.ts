import confetti from 'canvas-confetti';

export function triggerRewardConfetti() {
  try {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#3b82f6', '#8b5cf6', '#ec4899', '#eab308', '#10b981'],
    });
  } catch (e) {
    // Graceful fallback if canvas is restricted
  }
}

export function triggerLevelUpConfetti() {
  try {
    const duration = 2.5 * 1000;
    const animationEnd = Date.now() + duration;

    const frame = () => {
      try {
        confetti({
          particleCount: 4,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#a855f7', '#6366f1', '#ec4899'],
        });
        confetti({
          particleCount: 4,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#38bdf8', '#34d399', '#fbbf24'],
        });
      } catch (err) {}

      if (Date.now() < animationEnd) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  } catch (e) {}
}
