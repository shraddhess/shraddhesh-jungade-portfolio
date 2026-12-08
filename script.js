// Reveal sections as they enter the viewport. Keep the page readable without JS.
(() => {
  document.documentElement.classList.add('js');
  const projectExplorer = document.querySelector('.project-explorer');
  const projectFilters = document.querySelector('.project-filters');
  const projectFilterStatus = document.querySelector('.project-filter-status');
  const projectCards = Array.from(document.querySelectorAll('.project-detail[data-project-category]'));

  if (projectExplorer && projectFilters && projectFilterStatus && projectCards.length > 0) {
    const filterButtons = Array.from(projectFilters.querySelectorAll('button[data-project-filter]'));
    if (filterButtons.length > 0) {
      projectExplorer.hidden = false;

      const applyProjectFilter = (selectedButton) => {
        const category = selectedButton.dataset.projectFilter || 'all';
        const categoryLabel = selectedButton.textContent.trim();
        let visibleCount = 0;

        projectCards.forEach((card) => {
          const matches = category === 'all' || card.dataset.projectCategory === category;
          card.hidden = !matches;
          if (matches) visibleCount += 1;
        });

        filterButtons.forEach((button) => {
          button.setAttribute('aria-pressed', String(button === selectedButton));
        });

        projectFilterStatus.textContent = visibleCount === 0
          ? `No projects match ${categoryLabel}.`
          : category === 'all'
            ? `Showing all ${visibleCount} projects.`
            : `Showing ${visibleCount} ${visibleCount === 1 ? 'project' : 'projects'} in ${categoryLabel}.`;
      };

      projectFilters.addEventListener('click', (event) => {
        if (!(event.target instanceof Element)) return;
        const selectedButton = event.target.closest('button[data-project-filter]');
        if (!selectedButton || !projectFilters.contains(selectedButton)) return;
        applyProjectFilter(selectedButton);
      });

      projectFilterStatus.hidden = false;
      applyProjectFilter(filterButtons.find((button) => button.getAttribute('aria-pressed') === 'true') || filterButtons[0]);
    }
  }

  const sections = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || prefersReducedMotion) {
    sections.forEach((section) => section.classList.add('is-visible'));
    return;
  }

  document.querySelectorAll('.page-card-grid, .project-page-grid, .impact-list, .about-values, .skill-page-grid, .background-grid').forEach((group) => {
    Array.from(group.children).forEach((item, index) => {
      item.style.setProperty('--stagger-delay', `${Math.min(index * 60, 360)}ms`);
    });
  });

  const observer = new IntersectionObserver((entries, activeObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        activeObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

  sections.forEach((section) => observer.observe(section));

  const hero = document.querySelector('.home-hero');
  if (hero) {
    let heroInView = false;
    const updateHeroMotion = () => hero.classList.toggle('motion-active', heroInView && !document.hidden);
    const heroObserver = new IntersectionObserver(([entry]) => {
      heroInView = entry.isIntersecting;
      if (heroInView) hero.classList.add('motion-seen');
      updateHeroMotion();
    }, { threshold: 0.1 });

    heroObserver.observe(hero);
    document.addEventListener('visibilitychange', updateHeroMotion);
  }
})();
