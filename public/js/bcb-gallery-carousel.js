/* Copied verbatim from https://baycoastbros.com (inline script). */
(function() {
        function initCarousel(root) {
            var viewport = root.querySelector('.bcb-carousel__viewport');
            var track = root.querySelector('[data-bcb-track]');
            var prevBtn = root.querySelector('[data-bcb-prev]');
            var nextBtn = root.querySelector('[data-bcb-next]');
            var originals = Array.prototype.slice.call(track.children);
            var N = originals.length;
            if (!N || !viewport) return null;

            var preClones = originals.map(function(el) { return el.cloneNode(true); });
            var postClones = originals.map(function(el) { return el.cloneNode(true); });
            track.innerHTML = '';
            preClones.forEach(function(el) { track.appendChild(el); });
            originals.forEach(function(el) { track.appendChild(el); });
            postClones.forEach(function(el) { track.appendChild(el); });

            var allItems = Array.prototype.slice.call(track.children);
            var step = 0;        // item width + gap, measured once per layout (no per-tap layout reads)
            var li = N;          // last settled index
            var target = null;   // in-flight target while a smooth scroll is running

            function measure() {
                var style = window.getComputedStyle(track);
                var gap = parseFloat(style.columnGap || style.gap || '0') || 0;
                step = allItems[0].getBoundingClientRect().width + gap;
                return step;
            }
            function currentIndex() {
                return step ? Math.round(viewport.scrollLeft / step) : li;
            }
            function jumpTo(newLi) {
                li = newLi;
                target = null;
                viewport.style.scrollBehavior = 'auto';
                viewport.scrollLeft = li * step;
                viewport.style.scrollBehavior = '';
            }
            function moveTo(newLi) {
                if (!step) measure();
                newLi = Math.max(0, Math.min(allItems.length - 1, newLi));
                target = newLi;
                if ('scrollBehavior' in document.documentElement.style) {
                    viewport.scrollTo({ left: newLi * step, behavior: 'smooth' });
                } else {
                    jumpTo(newLi);
                }
            }
            // Seamless loop: once a scroll settles inside a clone zone, hop
            // by ±N instantly (clones are pixel-identical so it is invisible).
            function settle() {
                var i = currentIndex();
                if (i >= 2 * N) { jumpTo(i - N); }
                else if (i < N) { jumpTo(i + N); }
                else { li = i; target = null; }
            }
            if ('onscrollend' in window) {
                viewport.addEventListener('scrollend', settle, { passive: true });
            } else {
                var settleTimer = null;
                viewport.addEventListener('scroll', function() {
                    if (settleTimer) clearTimeout(settleTimer);
                    settleTimer = setTimeout(settle, 120);
                }, { passive: true });
            }

            if (prevBtn) prevBtn.addEventListener('click', function() { moveTo((target === null ? currentIndex() : target) - 1); });
            if (nextBtn) nextBtn.addEventListener('click', function() { moveTo((target === null ? currentIndex() : target) + 1); });

            var resizeTimer = null;
            window.addEventListener('resize', function() {
                if (resizeTimer) clearTimeout(resizeTimer);
                resizeTimer = setTimeout(function() {
                    if (viewport.offsetParent === null) return; // panel hidden; resync() handles it
                    var i = currentIndex();
                    measure();
                    jumpTo(i);
                }, 150);
            }, { passive: true });

            measure();
            jumpTo(N);

            return { resync: function() { measure(); jumpTo(li); } };
        }

        function initToggle(root, carousels) {
            var toggle = root.querySelector('.bcb-gallery__toggle');
            var tabs = root.querySelectorAll('[data-bcb-tab]');
            var panels = root.querySelectorAll('[data-bcb-panel]');
            tabs.forEach(function(tab) {
                tab.addEventListener('click', function() {
                    var target = tab.getAttribute('data-bcb-tab');
                    toggle.classList.toggle('bcb-mode-pairs', target === 'pairs');
                    tabs.forEach(function(t) {
                        t.classList.toggle('bcb-is-active', t === tab);
                        t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
                    });
                    panels.forEach(function(p) {
                        var match = p.getAttribute('data-bcb-panel') === target;
                        p.classList.toggle('bcb-is-active', match);
                        if (match) {
                            p.removeAttribute('hidden');
                            var ctrl = carousels[target];
                            if (ctrl) { ctrl.resync(); }
                        } else {
                            p.setAttribute('hidden', '');
                        }
                    });
                });
            });
        }

        function initAll() {
            document.querySelectorAll('.bcb-gallery').forEach(function(root) {
                var carousels = {};
                root.querySelectorAll('[data-bcb-panel]').forEach(function(panel) {
                    var key = panel.getAttribute('data-bcb-panel');
                    var carouselEl = panel.querySelector('[data-bcb-carousel]');
                    if (carouselEl) { carousels[key] = initCarousel(carouselEl); }
                });
                initToggle(root, carousels);
            });
        }
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initAll);
        } else {
            initAll();
        }
    })();
