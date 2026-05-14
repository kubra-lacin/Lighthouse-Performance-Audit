/**
 * app.js — Good Version
 * ✅ Loaded with `defer` attribute — non-blocking
 * ✅ No synchronous operations
 * ✅ Uses modern event delegation instead of inline onclick handlers
 */

'use strict';

// ✅ Cart state managed in memory
const cart = [];

/**
 * Add item to cart
 * @param {string} title - Book title
 * @param {number} price - Book price
 */
function addToCart(title, price) {
  cart.push({ title, price, addedAt: Date.now() });
  showNotification(`"${title}" added to cart!`);
  updateCartCount();
}

/**
 * Show a brief toast notification (no alert() blocking the main thread)
 */
function showNotification(message) {
  const toast = document.createElement('div');
  toast.setAttribute('role', 'status');        // ✅ aria live region for screen readers
  toast.setAttribute('aria-live', 'polite');
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed; bottom: 24px; right: 24px; z-index: 1000;
    background: #1a1a2e; color: #f0ece4;
    padding: 12px 24px; border-radius: 8px;
    font-family: 'Source Serif 4', serif; font-size: 0.9rem;
    box-shadow: 0 4px 20px rgba(0,0,0,0.3);
    transform: translateY(100px); opacity: 0;
    transition: transform 0.3s, opacity 0.3s;
  `;
  document.body.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.style.transform = 'translateY(0)';
      toast.style.opacity = '1';
    });
  });

  // Auto-dismiss after 3 seconds
  setTimeout(() => {
    toast.style.transform = 'translateY(100px)';
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function updateCartCount() {
  // Would update a cart icon badge in a real implementation
  console.log(`[GOOD] Cart updated. Items: ${cart.length}`);
}

// ✅ Event delegation — one listener instead of many inline handlers
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.add-to-cart');
  if (!btn) return;

  const card = btn.closest('article.book-card');
  const title = card.querySelector('h2')?.textContent ?? 'Book';
  const priceText = card.querySelector('.price')?.textContent ?? '$0';
  const price = parseFloat(priceText.replace('$', ''));

  addToCart(title, price);
});

// ✅ Intersection Observer for scroll animations (GPU composited, no jank)
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      revealObserver.unobserve(entry.target); // Stop observing once revealed
    }
  });
}, observerOptions);

// Observe book cards for scroll reveal
document.querySelectorAll('.book-card').forEach(card => {
  card.style.cssText += 'opacity: 0; transform: translateY(20px); transition: opacity 0.4s, transform 0.4s;';
  revealObserver.observe(card);
});

console.log('[GOOD] app.js loaded non-blocking via defer ✅');
