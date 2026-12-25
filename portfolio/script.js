document.addEventListener('DOMContentLoaded', () => {
  // Menu mobile
  const btn = document.getElementById('nav-toggle');
  const nav = document.getElementById('main-nav');
  if (btn && nav) btn.addEventListener('click', () => nav.classList.toggle('open'));

  // Vidéos YouTube : les liens deviennent des lecteurs intégrés
  const ytId = url => (url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/) || [])[1];
  const player = id => {
    const box = document.createElement('div');
    box.className = 'yt-embed';
    // En ouvrant le fichier en local (file://), YouTube refuse le lecteur (erreur 153)
    if (location.protocol === 'file:') {
      box.innerHTML = `<a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">
        <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="Voir la vidéo sur YouTube"
          style="display:block;width:100%;height:100%;object-fit:cover"></a>`;
      return box;
    }
    box.innerHTML = `<iframe src="https://www.youtube.com/embed/${id}" title="Vidéo YouTube" loading="lazy"
      referrerpolicy="strict-origin-when-cross-origin"
      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    return box;
  };
  document.querySelectorAll('a[href*="youtu"]').forEach(link => {
    const id = ytId(link.href);
    if (!id) return;
    const frame = link.closest('.video-frame');
    const traces = link.closest('.trace-links');
    if (frame) frame.replaceWith(player(id));            // accueil
    else if (traces) { traces.before(player(id)); link.remove(); } // pages projet
    else if (link.querySelector('img')) link.replaceWith(player(id)); // apprentissage
  });

  // Bouton de contact flottant, sur toutes les pages
  const fab = document.createElement('a');
  fab.href = 'contact.html';
  fab.className = 'contact-fab';
  fab.setAttribute('aria-label', 'Me contacter');
  fab.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 7 9-7"/></svg><span>Contact</span>`;
  document.body.appendChild(fab);

  // Formulaire : ouvre la messagerie du visiteur (GitHub Pages n'a pas de serveur)
  const form = document.querySelector('.contact-form');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const value = id => document.getElementById(id).value;
    const subject = encodeURIComponent(`Portfolio : message de ${value('name')}`);
    const body = encodeURIComponent(`${value('message')}\n\n${value('name')} (${value('email')})`);
    window.location.href = `mailto:sophianalami.lpdg84@gmail.com?subject=${subject}&body=${body}`;
  });

  // Apparition au défilement
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0 });
  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

  // Inclinaison des cartes au survol
  document.querySelectorAll('.hover-tilt').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const y = 10 * ((e.clientX - r.left) / r.width - 0.5);
      const x = -10 * ((e.clientY - r.top) / r.height - 0.5);
      card.style.transform = `perspective(800px) scale(1.02) rotateX(${x}deg) rotateY(${y}deg)`;
    });
    card.addEventListener('mouseleave', () => card.style.transform = '');
  });

  // Accordéons
  document.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const content = header.nextElementSibling;
      item.classList.toggle('active');
      content.style.maxHeight = item.classList.contains('active') ? content.scrollHeight + 'px' : null;
    });
  });
});

// Âge, année d'études et année du pied de page, calculés à chaque visite
function infosDuJour(today) {
  let age = today.getFullYear() - 2006;                 // né le 29/03/2006
  if (today.getMonth() < 2 || (today.getMonth() === 2 && today.getDate() < 29)) age--;
  // L'année scolaire commence en septembre ; 3e année de BUT = 2026-2027
  const rentree = today.getFullYear() - (today.getMonth() < 8 ? 1 : 0);
  return { age, annee: rentree - 2023, civile: today.getFullYear() };
}

document.addEventListener('DOMContentLoaded', () => {
  const { age, annee, civile } = infosDuJour(new Date());
  const diplome = annee > 3;
  const remplacer = (selector, pairs) => document.querySelectorAll(selector).forEach(el => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      pairs.forEach(([avant, apres]) => node.textContent = node.textContent.replace(avant, apres));
    }
  });

  remplacer('.site-footer p', [[/© \d{4}/, `© ${civile}`]]);
  remplacer('.hero-text .subtitle', [
    [/j['’]ai \d+ ans/, `j’ai ${age} ans`],
    [/Actuellement en \S+ année de BUT Informatique/,
      diplome ? 'Diplômé du BUT Informatique' : `Actuellement en ${annee}e année de BUT Informatique`]
  ]);
  remplacer('.hero-text .eyebrow', [[/Étudiant en \S+ année de/,
    diplome ? 'Diplômé du' : `Étudiant en ${annee}e année de`]]);
});