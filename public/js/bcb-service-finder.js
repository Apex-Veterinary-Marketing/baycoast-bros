/* Copied verbatim from https://baycoastbros.com (inline script). */
(function () {
  var quiz = document.getElementById('bcb-service-finder');
  if (!quiz) return;

  var selections = {};
  var result = document.getElementById('bcb-quiz-result');

  var mapping = {
    overall: [
      { label: 'House Washing', href: '/house-washing-in-land-o-lakes-fl/' },
      { label: 'Soft Wash', href: '/soft-wash-in-land-o-lakes-fl/' }
    ],
    surfaces: [
      { label: 'Pressure Washing', href: '/pressure-washing-in-land-o-lakes-fl/' },
      { label: 'Paver Sealing', href: '/paver-sealing-in-land-o-lakes-fl/' }
    ],
    windows: [
      { label: 'Window Cleaning', href: '/window-cleaning-in-land-o-lakes-fl/' },
      { label: 'Screen Enclosure Cleaning', href: '/screen-enclosure-cleaning-in-land-o-lakes-fl/' }
    ]
  };

  function allAnswered() {
    return selections.property && selections.goal && selections.concern && selections.timeline;
  }

  function renderResult() {
    if (!allAnswered()) {
      result.innerHTML =
        '<h3>Your Recommended Starting Services</h3>' +
        '<p>Select one option in each step above to get a tailored recommendation.</p>';
      return;
    }

    var picks = mapping[selections.goal] || mapping.overall;
    if (selections.property === 'commercial' && picks[0].label === 'House Washing') {
      picks = [
        { label: 'Commercial Exterior Cleaning', href: '/commercial-exterior-cleaning-in-land-o-lakes-fl/' },
        { label: 'Pressure Washing', href: '/pressure-washing-in-land-o-lakes-fl/' }
      ];
    }

    if (selections.concern === 'protect') {
      picks = [
        { label: 'Paver Sealing', href: '/paver-sealing-in-land-o-lakes-fl/' },
        picks[0]
      ];
    }

    result.innerHTML =
      '<h3>Your Recommended Starting Services</h3>' +
      '<p>Based on your answers, these are the best pages to review first:</p>' +
      '<div class="bcb-quiz-links">' +
      picks.map(function (p) { return '<a href="' + p.href + '">' + p.label + '</a>'; }).join('') +
      '</div>' +
      '<div class="bcb-quiz-cta"><a href="/contact/">Submit a Quote Request</a></div>';
  }

  quiz.querySelectorAll('.bcb-quiz-options').forEach(function (group) {
    var step = group.getAttribute('data-step');
    group.querySelectorAll('.bcb-quiz-option').forEach(function (btn) {
      btn.addEventListener('click', function () {
        group.querySelectorAll('.bcb-quiz-option').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        selections[step] = btn.getAttribute('data-value');
        renderResult();
      });
    });
  });
})();
