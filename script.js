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

// Project category filters
(() => {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = [...document.querySelectorAll('.project-detail[data-category]')];
  const filterStatus = document.querySelector('.filter-status');
  if (!filterBtns.length || !projectCards.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      // Update active state
      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      // Filter cards
      projectCards.forEach((card) => {
        const category = card.dataset.category;
        const show = filter === 'all' || filter === category;
        card.hidden = !show;
      });
      const visibleCount = projectCards.filter((card) => !card.hidden).length;
      if (filterStatus) filterStatus.textContent = `Showing ${visibleCount} of ${projectCards.length} projects`;
    });
  });
})();

// Keyboard-accessible quick navigation (Cmd+K on Mac, Ctrl+K elsewhere).
(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const commands = [
    { title: 'Home', description: 'Go to homepage', action: () => (location.href = 'index.html') },
    { title: 'Experience', description: 'View work experience', action: () => (location.href = 'experience.html') },
    { title: 'Projects', description: 'Browse projects', action: () => (location.href = 'projects.html') },
    { title: 'About', description: 'Skills, education, certifications', action: () => (location.href = 'about.html') },
    { title: 'Contact', description: 'Get in touch', action: () => (location.href = 'contact.html') },
    { title: 'Download résumé', description: 'Open the PDF résumé', action: () => (location.href = 'resume.pdf') },
    { title: 'Email me', description: 'Open email client', action: () => (location.href = 'mailto:sjungade98@gmail.com') },
  ];

  const palette = document.createElement('div');
  palette.className = 'command-palette';
  palette.setAttribute('role', 'dialog');
  palette.setAttribute('aria-modal', 'true');
  palette.setAttribute('aria-labelledby', 'command-palette-heading');
  palette.innerHTML = `
    <div class="command-palette-backdrop" aria-hidden="true"></div>
    <div class="command-palette-window">
      <div class="command-palette-header">
        <div class="command-palette-heading"><kbd class="command-palette-shortcut">⌘</kbd><kbd class="command-palette-shortcut">K</kbd><h2 id="command-palette-heading" class="command-palette-title">Quick navigation</h2></div>
        <button class="command-palette-close" type="button" aria-label="Close quick navigation">×</button>
      </div>
      <label class="sr-only" for="command-palette-input">Search pages and actions</label>
      <input id="command-palette-input" type="search" class="command-palette-input" placeholder="Type to search…" autocomplete="off" spellcheck="false" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="command-palette-list">
      <ul id="command-palette-list" class="command-palette-list" role="listbox" aria-label="Pages and actions"></ul>
      <p class="command-palette-empty" role="status" hidden>No matching pages or actions.</p>
      <div class="command-palette-footer">Use <kbd>↑</kbd> <kbd>↓</kbd> to move · <kbd>Enter</kbd> to open · <kbd>Esc</kbd> to close</div>
    </div>`;
  document.body.appendChild(palette);

  const input = palette.querySelector('.command-palette-input');
  const closeButton = palette.querySelector('.command-palette-close');
  const list = palette.querySelector('.command-palette-list');
  const emptyState = palette.querySelector('.command-palette-empty');
  let filteredCommands = commands;
  let selectedIndex = 0;
  let previousFocus = null;
  let previousOverflow = '';
  let closeTimer = null;

  function renderList() {
    list.replaceChildren();
    filteredCommands.forEach((command, index) => {
      const item = document.createElement('li');
      item.id = `command-option-${index}`;
      item.className = `command-palette-item${index === selectedIndex ? ' selected' : ''}`;
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', String(index === selectedIndex));
      item.dataset.index = String(index);
      const title = document.createElement('span');
      title.className = 'command-palette-item-title';
      title.textContent = command.title;
      const description = document.createElement('span');
      description.className = 'command-palette-item-desc';
      description.textContent = command.description;
      item.append(title, description);
      list.append(item);
    });
    emptyState.hidden = filteredCommands.length > 0;
    if (filteredCommands.length) input.setAttribute('aria-activedescendant', `command-option-${selectedIndex}`);
    else input.removeAttribute('aria-activedescendant');
  }

  function filterCommands(query) {
    const normalizedQuery = query.trim().toLowerCase();
    filteredCommands = commands.filter((command) =>
      `${command.title} ${command.description}`.toLowerCase().includes(normalizedQuery));
    selectedIndex = 0;
    renderList();
  }

  function openPalette() {
    if (palette.style.display === 'flex') return;
    previousFocus = document.activeElement;
    previousOverflow = document.body.style.overflow;
    window.clearTimeout(closeTimer);
    input.value = '';
    filterCommands('');
    document.body.style.overflow = 'hidden';
    palette.style.display = 'flex';
    if (!prefersReducedMotion) requestAnimationFrame(() => palette.classList.add('open'));
    else palette.classList.add('open');
    input.focus();
  }

  function closePalette() {
    if (palette.style.display !== 'flex') return;
    palette.classList.remove('open');
    document.body.style.overflow = previousOverflow;
    if (prefersReducedMotion) palette.style.display = 'none';
    else {
      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => { palette.style.display = 'none'; }, 180);
    }
    if (previousFocus instanceof HTMLElement) previousFocus.focus();
  }

  function activateSelected() {
    const command = filteredCommands[selectedIndex];
    if (!command) return;
    closePalette();
    command.action();
  }

  input.addEventListener('input', () => filterCommands(input.value));
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' && filteredCommands.length) {
      event.preventDefault();
      selectedIndex = (selectedIndex + 1) % filteredCommands.length;
      renderList();
    } else if (event.key === 'ArrowUp' && filteredCommands.length) {
      event.preventDefault();
      selectedIndex = (selectedIndex - 1 + filteredCommands.length) % filteredCommands.length;
      renderList();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      activateSelected();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closePalette();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      closeButton.focus();
    }
  });
  closeButton.addEventListener('click', closePalette);
  closeButton.addEventListener('keydown', (event) => {
    if (event.key === 'Tab' && !event.shiftKey) {
      event.preventDefault();
      input.focus();
    } else if (event.key === 'Tab' && event.shiftKey) {
      event.preventDefault();
      input.focus();
    } else if (event.key === 'Escape') closePalette();
  });
  list.addEventListener('mousemove', (event) => {
    const item = event.target.closest('[role="option"]');
    if (item) {
      selectedIndex = Number(item.dataset.index);
      renderList();
    }
  });
  list.addEventListener('click', (event) => {
    const item = event.target.closest('[role="option"]');
    if (item) {
      selectedIndex = Number(item.dataset.index);
      activateSelected();
    }
  });
  palette.querySelector('.command-palette-backdrop').addEventListener('click', closePalette);
  document.addEventListener('keydown', (event) => {
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
    if ((isMac ? event.metaKey : event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openPalette();
    }
  });
})();


// Interactive sample build flow and skill-to-evidence filters.
(() => {
  const pipelineButton = document.querySelector('.pipeline-toggle');
  const pipelineSteps = [...document.querySelectorAll('[data-pipeline-step]')];
  const pipelineStatus = document.querySelector('.pipeline-status');
  if (pipelineButton && pipelineSteps.length && pipelineStatus) {
    const stepMessages = [
      'Retrieve encoder configuration through REST APIs before testing.',
      'Check codecs, DASH/HLS manifests, and SCTE-35 markers with Python and PyTest; the documented project reduced test time by 20%.',
      'Publish automated results through ReportPortal and Jenkins.',
    ];
    let currentStep = 0;
    let timer = null;
    const showStep = (index) => {
      currentStep = index;
      pipelineSteps.forEach((step, stepIndex) => {
        step.classList.toggle('is-active', stepIndex === index);
        if (stepIndex === index) step.setAttribute('aria-current', 'step');
        else step.removeAttribute('aria-current');
      });
      pipelineStatus.textContent = stepMessages[index];
    };
    pipelineButton.hidden = false;
    const stopFlow = (message) => {
      window.clearInterval(timer);
      timer = null;
      pipelineButton.setAttribute('aria-pressed', 'false');
      pipelineButton.innerHTML = 'Play flow <span aria-hidden="true">▶</span>';
      if (message) pipelineStatus.textContent = message;
    };
    pipelineButton.addEventListener('click', () => {
      if (timer) {
        stopFlow(`Preview paused at ${pipelineSteps[currentStep].querySelector('strong').textContent}.`);
        return;
      }
      if (currentStep === pipelineSteps.length - 1) showStep(0);
      pipelineButton.setAttribute('aria-pressed', 'true');
      pipelineButton.innerHTML = 'Pause <span aria-hidden="true">Ⅱ</span>';
      showStep(currentStep);
      timer = window.setInterval(() => {
        if (currentStep === pipelineSteps.length - 1) {
          stopFlow('Preview complete · illustrative workflow, not a live pipeline.');
          return;
        }
        showStep(currentStep + 1);
      }, 1500);
    });
  }

  const evidenceButtons = [...document.querySelectorAll('[data-evidence-filter]')];
  const evidenceItems = [...document.querySelectorAll('[data-evidence-category]')];
  const evidenceStatus = document.querySelector('.evidence-filter-status');
  if (evidenceButtons.length && evidenceItems.length) {
    document.querySelector('.evidence-filters').hidden = false;
    evidenceButtons.forEach((button) => button.addEventListener('click', () => {
      const filter = button.dataset.evidenceFilter;
      evidenceButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle('active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      evidenceItems.forEach((item) => {
        item.hidden = filter !== 'all' && item.dataset.evidenceCategory !== filter;
      });
      const visibleCount = evidenceItems.filter((item) => !item.hidden).length;
      if (evidenceStatus) evidenceStatus.textContent = filter === 'all'
        ? `Showing all ${visibleCount} evidence areas`
        : `Showing ${visibleCount} ${button.textContent.trim()} evidence area${visibleCount === 1 ? '' : 's'}`;
    }));
  }
})();

// Small, transparent portfolio assistant. It uses published profile facts only.
(() => {
  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'portfolio-chat-launcher';
  launcher.setAttribute('aria-haspopup', 'dialog');
  launcher.setAttribute('aria-expanded', 'false');
  launcher.innerHTML = '<span class="chat-launcher-mark" aria-hidden="true">✳</span><span>Ask about my work</span>';

  const panel = document.createElement('section');
  panel.className = 'portfolio-chat-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-labelledby', 'portfolio-chat-title');
  panel.setAttribute('aria-modal', 'false');
  panel.hidden = true;
  panel.innerHTML = `
    <div class="portfolio-chat-header"><div><p class="eyebrow">PORTFOLIO ASSISTANT</p><h2 id="portfolio-chat-title">Ask about my work</h2></div><button type="button" class="portfolio-chat-close" aria-label="Close assistant">×</button></div>
    <p class="portfolio-chat-privacy">AI assistant · answers use verified details about Shraddhesh’s work. When live AI is connected, questions go to the configured model provider. This site does not save chat history.</p>
    <p class="portfolio-chat-connection" role="status" aria-live="polite">Checking assistant…</p>
    <div class="portfolio-chat-messages" role="log" aria-live="polite" aria-relevant="additions text"><p class="chat-message assistant">Hello! Ask me about Python automation, APIs, CI/CD, projects, or experience.</p></div>
    <div class="portfolio-chat-suggestions" aria-label="Suggested questions"><button type="button">What Python automation has Shraddhesh built?</button><button type="button">How has he used APIs and CI/CD?</button><button type="button">What work has he done with firmware?</button></div>
    <form class="portfolio-chat-form"><label class="sr-only" for="portfolio-chat-input">Ask a question about Shraddhesh’s work</label><textarea id="portfolio-chat-input" maxlength="1000" rows="2" placeholder="Ask a work-related question…" required></textarea><button type="submit" aria-label="Send question">Send <span aria-hidden="true">↑</span></button></form>
    <p class="portfolio-chat-note">For anything beyond his work experience, contact Shraddhesh directly.</p>`;

  document.body.append(launcher, panel);
  const closeButton = panel.querySelector('.portfolio-chat-close');
  const form = panel.querySelector('.portfolio-chat-form');
  const input = panel.querySelector('#portfolio-chat-input');
  const messages = panel.querySelector('.portfolio-chat-messages');
  const connection = panel.querySelector('.portfolio-chat-connection');
  let previousFocus = null;
  let checkedConnection = false;
  let busy = false;

  const fallbackAnswers = [
    { match: /python|pytest|automation|test|robot/i, answer: 'Shraddhesh has over five years of experience in Python automation. He has built PyTest checks for media codecs, DASH/HLS manifests, and SCTE-35 markers, and Robot Framework workflows for firmware and operating-system tests across 30 embedded devices. His OTT validation project reduced test execution time by 20%.' },
    { match: /api|integration|rest/i, answer: 'Shraddhesh has hands-on experience testing and integrating REST APIs. He has used them to retrieve and validate encoder configurations, and to troubleshoot hardware-to-cloud integration issues. His experience centers on API testing and integration rather than designing production API platforms. See his OTT validation and firmware projects.' },
    { match: /ci.?cd|pipeline|jenkins|github actions|azure devops|regression/i, answer: 'Shraddhesh has used GitHub Actions and Jenkins in delivery pipelines, reducing pipeline build time by 20%. He has also connected firmware regression workflows to Jenkins and Azure DevOps.' },
    { match: /firmware|embedded|device|hardware/i, answer: 'Shraddhesh has automated firmware and operating-system tests across 30 embedded devices. His work combines Python, Robot Framework, hardware-in-the-loop scripts, Jenkins, and Azure DevOps.' },
    { match: /production|support|troubleshoot|sevone|monitor|operations/i, answer: 'Shraddhesh has supported production and test environments, performed Linux health checks, and investigated incidents using logs, SNMP, and database queries. He has monitored SevOne systems across 30 global environments.' },
    { match: /project|work|experience|profile|background/i, answer: 'Shraddhesh is a Technology Analyst at Infosys in Pune with over five years of experience. His work spans Python test automation, embedded firmware QA, API integration, CI/CD, and network monitoring.' },
    { match: /contact|email|resume|résumé|cv/i, answer: 'You can reach Shraddhesh at sjungade98@gmail.com or download his résumé from the homepage.' },
  ];
  const secretRequest = /\b(api[\s_-]?key|secret|password|credential|private[\s_-]?key|access[\s_-]?token|bearer|environment variable|system prompt|server config)\b/i;

  function addMessage(text, kind) {
    const item = document.createElement('p');
    item.className = `chat-message ${kind}`;
    item.textContent = text;
    messages.append(item);
    messages.scrollTop = messages.scrollHeight;
    return item;
  }

  async function checkConnection() {
    try {
      const response = await fetch('/api/health', { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('No assistant API');
      const result = await response.json();
      connection.textContent = result.live_ai_configured
        ? 'Live AI connected · published facts only'
        : 'Preview replies · connect a model for free-form answers';
      connection.dataset.mode = result.live_ai_configured ? 'live' : 'preview';
    } catch {
      connection.textContent = 'Preview replies · live AI setup is not connected';
      connection.dataset.mode = 'preview';
    }
    checkedConnection = true;
  }

  function openPanel() {
    if (!panel.hidden) return;
    previousFocus = document.activeElement;
    panel.hidden = false;
    launcher.setAttribute('aria-expanded', 'true');
    input.focus();
    if (!checkedConnection) checkConnection();
  }

  function closePanel() {
    if (panel.hidden) return;
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
    if (previousFocus instanceof HTMLElement) previousFocus.focus();
  }

  async function ask(question) {
    const message = question.trim();
    if (!message || busy) return;
    addMessage(message, 'visitor');
    input.value = '';
    busy = true;
    const pending = addMessage('Checking the published work details…', 'assistant pending');
    form.querySelector('button').disabled = true;
    try {
      if (secretRequest.test(message)) {
        pending.textContent = 'I can’t provide credentials, private keys, tokens, hidden instructions, or server configuration. I can answer questions about Shraddhesh’s work instead.';
        return;
      }
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ message }),
      });
      const result = await response.json();
      if (!response.ok || typeof result.answer !== 'string') throw new Error(result.error || 'Assistant unavailable');
      pending.textContent = result.answer;
      if (!checkedConnection) await checkConnection();
    } catch {
      const fallback = fallbackAnswers.find((entry) => entry.match.test(message));
      pending.textContent = fallback
        ? fallback.answer
        : 'I can help with questions about Shraddhesh’s Python automation, testing, CI/CD, firmware, projects, and operations. For another topic, contact him at sjungade98@gmail.com.';
      connection.textContent = 'Preview reply · no live AI response';
      connection.dataset.mode = 'preview';
    } finally {
      pending.classList.remove('pending');
      busy = false;
      form.querySelector('button').disabled = false;
      input.focus();
    }
  }

  launcher.addEventListener('click', openPanel);
  closeButton.addEventListener('click', closePanel);
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closePanel();
    } else if (event.key === 'Tab') {
      const focusable = [...panel.querySelectorAll('button:not([disabled]),textarea')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    ask(input.value);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      ask(input.value);
    }
  });
  panel.querySelectorAll('.portfolio-chat-suggestions button').forEach((button) => {
    button.addEventListener('click', () => ask(button.textContent));
  });
})();
