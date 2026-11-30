/* Progressive case-study navigation. Existing content and charts stay available. */
(() => {
  const body = document.querySelector('.case-body');
  if (body) {
    let section;
    for (const node of [...body.childNodes]) {
      if (node.nodeType === 3 && !node.textContent.trim()) continue;
      if (node.nodeType === 1 && node.tagName === 'SECTION') { section = null; continue; }
      if (node.nodeType === 1 && node.tagName === 'H2') {
        section = document.createElement('section');
        body.insertBefore(section, node);
      } else if (!section) {
        section = document.createElement('section');
        section.className = 'case-context';
        body.insertBefore(section, node);
      }
      section.append(node);
    }
    body.querySelectorAll(':scope > section').forEach(section => {
      if (section.querySelector('table, figure, pre') || section.classList.contains('proposed-action')) section.classList.add('project-wide');
    });
    body.classList.add('is-grouped');
  }

  document.querySelectorAll('.project-walkthrough').forEach((walkthrough, instance) => {
    const steps = [...walkthrough.querySelectorAll('.workflow-steps > li')];
    walkthrough.querySelector('.workflow-steps').setAttribute('role', 'presentation');
    const tabs = document.createElement('div');
    tabs.className = 'workflow-tabs';
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Analysis walkthrough');
    const buttons = steps.map((step, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.id = `workflow-${instance}-tab-${index}`;
      button.textContent = step.dataset.label;
      button.setAttribute('role', 'tab');
      step.id = `workflow-${instance}-panel-${index}`;
      button.setAttribute('aria-controls', step.id);
      step.setAttribute('role', 'tabpanel');
      step.setAttribute('aria-labelledby', button.id);
      step.tabIndex = 0;
      tabs.append(button);
      return button;
    });
    const select = (selected, focus = false) => {
      buttons.forEach((button, index) => {
        button.setAttribute('aria-selected', String(index === selected));
        button.tabIndex = index === selected ? 0 : -1;
        steps[index].hidden = index !== selected;
      });
      if (focus) buttons[selected].focus();
    };
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => select(index));
      button.addEventListener('keydown', event => {
        const next = event.key === 'ArrowRight' ? (index + 1) % steps.length
          : event.key === 'ArrowLeft' ? (index + steps.length - 1) % steps.length
          : event.key === 'Home' ? 0 : event.key === 'End' ? steps.length - 1 : null;
        if (next !== null) { event.preventDefault(); select(next, true); }
      });
    });
    walkthrough.querySelector('.workflow-steps').before(tabs);
    select(0);
  });

  const sectionLinks = [...document.querySelectorAll('.project-sections a')];
  document.querySelectorAll('.table-scroll').forEach((region, index) => {
    region.setAttribute('role', 'region');
    if (!region.hasAttribute('aria-label')) region.setAttribute('aria-label', `Scrollable project data table ${index + 1}`);
    region.tabIndex = 0;
  });
  if ('IntersectionObserver' in window && sectionLinks.length) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        sectionLinks.forEach(link => {
          if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      }
    }, { rootMargin: '-10% 0px -60% 0px' });
    sectionLinks.forEach(link => { const target = document.getElementById(link.hash.slice(1)); if (target) observer.observe(target); });
  }

  // The plot reads the existing published table, so it cannot diverge from its figures.
  const table = document.querySelector('[data-result-explorer]');
  if (table) {
    const headings = [...table.querySelectorAll('thead th')].map(cell => cell.textContent.trim());
    const rows = [...table.querySelectorAll('tbody tr')].map(row => [...row.cells].map(cell => cell.textContent.trim()));
    const explorer = document.createElement('div'); explorer.className = 'result-explorer';
    const label = document.createElement('label'); label.textContent = 'Compare a result';
    const select = document.createElement('select'); select.setAttribute('aria-label', 'Classification result measure');
    headings.slice(1).forEach((heading, index) => { const option = document.createElement('option'); option.value = index + 1; option.textContent = heading; select.append(option); });
    label.append(select); explorer.append(label);
    const bars = document.createElement('div'); bars.className = 'result-bars'; bars.setAttribute('aria-live', 'polite'); explorer.append(bars);
    const note = document.createElement('p'); note.textContent = 'The exact results remain in the table below. High benchmark accuracy does not establish safety for identifying edible mushrooms.'; explorer.append(note);
    const render = () => {
      bars.replaceChildren();
      const column = Number(select.value);
      const values = rows.map(row => Number(row[column].replace('%', '')));
      const maximum = headings[column].includes('negatives') ? Math.max(1, ...values) : 100;
      rows.forEach((row, index) => {
        const item = document.createElement('div');
        const caption = document.createElement('div'); caption.className = 'result-bar-label';
        const name = document.createElement('span'); name.textContent = row[0];
        const value = document.createElement('strong'); value.textContent = row[column]; caption.append(name, value);
        const track = document.createElement('div'); track.className = 'result-bar-track'; track.setAttribute('aria-hidden', 'true');
        const fill = document.createElement('div'); fill.className = 'result-bar-fill'; fill.style.width = Math.max(0, values[index] / maximum * 100) + '%'; track.append(fill); item.append(caption, track); bars.append(item);
      });
    };
    select.addEventListener('change', render); render();
    table.parentElement.before(explorer);
  }
})();
