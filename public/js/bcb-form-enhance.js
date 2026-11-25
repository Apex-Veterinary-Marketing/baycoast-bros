/* Copied verbatim from https://baycoastbros.com (#bcb-form-enhance). */
(function(){
  function init(){
    var t0 = Date.now();
    function wire(form){
      var h = form.querySelector('input[name="bcb_elapsed"]');
      if(!h) return;
      var upd = function(){ h.value = Math.round((Date.now()-t0)/1000); };
      upd(); setInterval(upd, 1000);
      form.addEventListener('submit', upd, true);
      var btn = form.querySelector('[type="submit"]');
      if(btn){ btn.addEventListener('mousedown', upd, true); btn.addEventListener('click', upd, true); }
    }
    document.querySelectorAll('form.frm-fluent-form, .fluentform form').forEach(wire);
  }
  if(document.readyState!=='loading'){ init(); } else { document.addEventListener('DOMContentLoaded', init); }

  function ga4(){
    if(!window.jQuery) return;
    var lastPush = 0;
    jQuery(document).on('fluentform_submission_success', function(e, data){
      try{
        var now = Date.now();
        if(now - lastPush < 2000) return; // Fluent fires this event more than once per submit — dedupe so GA4 doesn't double-count
        lastPush = now;
        var fid = (data && (data.form_id || (data.config && data.config.id))) || '3';
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({event:'form_submit', form_name:'bay_coast_quote', form_id: String(fid)});
        if(typeof window.gtag === 'function'){ window.gtag('event','form_submit',{form_name:'bay_coast_quote', form_id: String(fid)}); }
      }catch(err){}
    });
  }
  if(window.jQuery){ ga4(); } else { document.addEventListener('DOMContentLoaded', ga4); }
})();
