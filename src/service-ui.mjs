export function createServiceUI(node) {
  function summary(entries) {
    const summary = node('dl', 'service-summary');
    for (const [label, value] of entries) {
      const metric = node('div', 'service-metric');
      metric.append(node('dt', '', label), node('dd', '', value));
      summary.append(metric);
    }
    return summary;
  }

  function shelf(title, rows, className = '') {
    const section = node('section', `service-shelf ${className}`.trim());
    const list = node('ul', 'service-list');
    list.append(...rows);
    section.append(node('h3', 'service-heading', title), list);
    return section;
  }

  function card({ title, detail, meta, flavor, action, state, key, visual }) {
    const row = node('li', 'campaign-row service-card');
    if (state) row.dataset.state = state;
    if (key) {
      row.dataset.serviceKey = key;
      row.tabIndex = -1;
    }
    const copy = node('div', 'service-card-copy');
    const heading = node('div', 'service-card-heading');
    heading.append(node('strong', '', title));
    if (meta) heading.append(node('span', 'service-meta', meta));
    copy.append(heading);
    if (detail) copy.append(node('span', 'service-effect', detail));
    if (flavor) copy.append(node('p', 'service-flavor', flavor));
    if (visual) {
      visual.setAttribute('aria-hidden', 'true');
      row.classList.add('service-card-visual');
      row.append(visual);
    }
    row.append(copy);
    if (action) {
      action.classList.add('service-card-action');
      row.append(action);
    }
    return row;
  }

  function actions(...buttons) {
    const group = node('div', 'service-actions');
    group.append(...buttons);
    return group;
  }

  return { summary, shelf, card, actions };
}
