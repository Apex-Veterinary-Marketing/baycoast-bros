/* Copied verbatim from https://baycoastbros.com (inline script). */
(function () {
        function initBcbReviews(root) {
            var track = root.querySelector('.bcb-reviews-track');
            var cards = root.querySelectorAll('.bcb-review-card');
            var prev = root.querySelector('.bcb-nav-prev');
            var next = root.querySelector('.bcb-nav-next');
            if (!track || !cards.length || !prev || !next) return;
            var index = 0;
            function perView() {
                var w = root.querySelector('.bcb-reviews-viewport').offsetWidth;
                if (w < 700) return 1;
                if (w < 860) return 2;
                return 3;
            }
            function update() {
                var pv = perView();
                var maxIndex = Math.max(0, cards.length - pv);
                if (index > maxIndex) index = maxIndex;
                var cardWidth = cards[0].getBoundingClientRect().width;
                var gap = 18;
                var offset = index * (cardWidth + gap);
                track.style.transform = 'translateX(-' + offset + 'px)';
            }
            prev.addEventListener('click', function () {
                var pv = perView();
                var maxIndex = Math.max(0, cards.length - pv);
                index = (index <= 0) ? maxIndex : index - 1;
                update();
            });
            next.addEventListener('click', function () {
                var pv = perView();
                var maxIndex = Math.max(0, cards.length - pv);
                index = (index >= maxIndex) ? 0 : index + 1;
                update();
            });
            window.addEventListener('resize', update);
            update();
        }
        function initAll() {
            document.querySelectorAll('[data-bcb-reviews]').forEach(initBcbReviews);
        }
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initAll);
        } else {
            initAll();
        }
    })();
