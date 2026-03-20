/* ═══════════════════════════════════════════════════════════════════════
   app.js — Godspeed Digital Interactive Logic
   Handles: Custom cursor, scroll reveals, and form interactions
   ═══════════════════════════════════════════════════════════════════════ */

'use strict';

(function () {

  /* ── Custom Cursor (Only on Desktop/Precise Pointers) ──────────────── */
  const cursorOuter = document.getElementById('cursorOuter');
  const cursorInner = document.getElementById('cursorInner');
  const isTouchDevice = !window.matchMedia('(pointer: fine)').matches;

  if (isTouchDevice) {
    cursorOuter.style.display = 'none';
    cursorInner.style.display = 'none';
  } else {
    initCursor();
  }

  function initCursor() {
    let mouseX = 0, mouseY = 0;
    let outerX = 0, outerY = 0;

    // Track mouse
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      // Immediate inner move
      cursorInner.style.left = mouseX + 'px';
      cursorInner.style.top  = mouseY + 'px';
    });

    // Smooth trailing outer cursor
    function animateCursor() {
      outerX += (mouseX - outerX) * 0.15;
      outerY += (mouseY - outerY) * 0.15;
      
      cursorOuter.style.left = outerX + 'px';
      cursorOuter.style.top  = outerY + 'px';
      
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover reactive state
    const links = document.querySelectorAll('a, button, input, textarea');
    links.forEach(link => {
      link.addEventListener('mouseenter', () => {
        cursorOuter.style.transform = 'translate(-50%, -50%) scale(1.5)';
        cursorOuter.style.borderColor = 'rgba(255, 255, 255, 0.6)';
        cursorInner.style.transform = 'translate(-50%, -50%) scale(0)';
      });
      link.addEventListener('mouseleave', () => {
        cursorOuter.style.transform = 'translate(-50%, -50%) scale(1)';
        cursorOuter.style.borderColor = 'rgba(255, 255, 255, 0.25)';
        cursorInner.style.transform = 'translate(-50%, -50%) scale(1)';
      });
    });
  }

  /* ── Scroll Reveal ────────────────────────────────────────────────── */
  const revealCallback = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  };

  const observer = new IntersectionObserver(revealCallback, {
    threshold: 0.1
  });

  document.querySelectorAll('section, .glass-card, .service-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(40px)';
    el.style.transition = 'opacity 0.8s ease-out, transform 0.8s ease-out';
    observer.observe(el);
  });

  // Global styles for revealed
  const style = document.createElement('style');
  style.innerHTML = `
    .revealed {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
  `;
  document.head.appendChild(style);

  /* ── Theme Switcher ───────────────────────────────────────────────── */
  const themeToggle = document.getElementById('themeToggle');

  // Set initial theme
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);

  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  });

  /* ── Form Feedback (Satisfying AJAX) ─────────────────────────────────── */
  const contactForm = document.getElementById('contactForm');
  const submitBtn  = document.getElementById('submitBtn');

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // Prevent standard redirect
    
    submitBtn.disabled = true;
    submitBtn.innerHTML = 'Sending...';
    submitBtn.style.opacity = '0.7';

    const formData = new FormData(contactForm);
    
    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        // SUCCESS: Satisfying Fade-out
        contactForm.style.transition = 'opacity 0.5s ease-out, transform 0.5s ease-out';
        contactForm.style.opacity = '0';
        contactForm.style.transform = 'translateY(-20px)';
        
        setTimeout(() => {
          contactForm.innerHTML = `
            <div class="success-message reveal-text">
              <div class="vibe-icon" style="font-size: 3rem; margin-bottom: 24px;">✨</div>
              <h3 style="font-family: var(--font-hero); font-size: 2rem; margin-bottom: 8px;">Inquiry Sent.</h3>
              <p style="color: var(--text-sub);">We've received your vision. Expect to hear from us within 24 hours.</p>
            </div>
          `;
          contactForm.style.opacity = '1';
          contactForm.style.transform = 'translateY(0)';
        }, 500);
      } else {
        throw new Error('Formspree error');
      }
    } catch (err) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Error. Try again?';
      console.error(err);
    }
  });

})();
