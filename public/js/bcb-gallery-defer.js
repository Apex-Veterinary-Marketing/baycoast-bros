/* Copied verbatim from https://baycoastbros.com (inline script). */
(function(){
  function loadAll(root){
    root.querySelectorAll('img[data-bcb-src]').forEach(function(img){
      if(img.getAttribute('data-bcb-srcset')){ img.setAttribute('srcset', img.getAttribute('data-bcb-srcset')); }
      img.setAttribute('src', img.getAttribute('data-bcb-src'));
      img.removeAttribute('data-bcb-src'); img.removeAttribute('data-bcb-srcset');
    });
  }
  function init(){
    if(!('IntersectionObserver' in window)){ loadAll(document); return; }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting){ io.unobserve(e.target); loadAll(e.target); } });
    }, { rootMargin: '1000px 0px' });
    document.querySelectorAll('.bcb-gallery').forEach(function(g){ io.observe(g); });
    /* a tile outside a .bcb-gallery wrapper is never left blank: it loads once the page is idle */
    window.addEventListener('load', function(){ setTimeout(function(){
      document.querySelectorAll('img[data-bcb-src]').forEach(function(img){ if(!img.closest('.bcb-gallery')){ loadAll(img.parentNode); } });
    }, 3000); });
  }
  if(document.readyState === 'loading'){ document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
