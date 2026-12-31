(() => {
  'use strict';
  const id = 'G-5RGSXM8FXQ';
  const key = 'sid.analytics.v1';
  const production = ['sidindubai.com', 'www.sidindubai.com'].includes(location.hostname);
  const settings = document.querySelector('[data-analytics-settings]');
  const panel = document.createElement('section');
  panel.setAttribute('aria-label', 'Optional analytics');
  panel.id = 'sid-analytics';
  panel.innerHTML = `
    <style>
      #sid-analytics {position:fixed;z-index:10000;bottom:14px;left:14px;width:min(370px,calc(100vw - 28px));box-sizing:border-box;padding:18px;background:#fffdf6;color:#201e19;border:1px solid #ded9c8;border-radius:18px;box-shadow:0 6px 28px #18110022;font:15px/1.45 system-ui,sans-serif;text-align:left;max-height:85vh;overflow:auto}
      #sid-analytics[hidden]{display:none}
      #sid-analytics div{display:flex;gap:10px;margin-top:12px}
      #sid-analytics button{flex:1;background:#ffcf45;color:#201e19;border:0;border-radius:24px;min-height:44px;font:600 15px system-ui;cursor:pointer;padding:8px}
      #sid-analytics button:hover{background:#ffbf12}
      [data-analytics-settings]{display:block;margin:16px auto;background:white;color:#222;border:1px solid #ccc;border-radius:24px;font:14px system-ui;text-decoration:underline;padding:10px 16px;cursor:pointer}
      @media print{#sid-analytics,[data-analytics-settings]{display:none}}
    </style>
    <strong>Help me improve Sid in Dubai</strong><br>
    May I use Google Analytics cookies to see which pages and links people use? You can change your choice at the bottom of any page.
    <div><button type="button">Decline</button><button type="button">Allow</button></div>`;
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  panel.hidden = choice === 'yes' || choice === 'no';
  document.body.append(panel);
  const [decline, allow] = panel.querySelectorAll('button');
  let loaded = false;
  function gtag() { window.dataLayer.push(arguments); }

  function start() {
    if (!production || loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = gtag;
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    const page = new URL(location.pathname, location.origin);
    const query = new URLSearchParams(location.search);
    for (const name of ['utm_source', 'utm_medium', 'utm_campaign']) {
      const value = query.get(name);
      if (value && /^[a-z0-9_-]{1,64}$/i.test(value)) page.searchParams.set(name, value);
    }
    gtag('config', id, {
      page_location: page.href,
      page_referrer: document.referrer ? new URL(document.referrer).origin : '',
      allow_google_signals: false, allow_ad_personalization_signals: false
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }

  function choose(value, save) {
    choice = value;
    if (save) {
      try { localStorage.setItem(key, value); } catch {}
    }
    panel.hidden = true;
    if (value === 'yes') {
      window['ga-disable-' + id] = false;
      if (loaded) gtag('consent', 'update', {analytics_storage: 'granted'});
      else start();
    } else {
      window['ga-disable-' + id] = true;
      if (loaded) gtag('consent', 'update', {analytics_storage: 'denied'});
      for (const cookie of ['_ga', '_ga_' + id.slice(2)]) {
        for (const domain of ['', '; Domain=sidindubai.com']) {
          document.cookie = cookie + '=; Max-Age=0; Path=/' + domain;
        }
      }
    }
  }
  settings.onclick = () => {
    settings.closest('dialog')?.close();
    panel.hidden = false;
    (choice === 'yes' ? allow : decline).focus();
  };
  decline.onclick = () => choose('no', true);
  allow.onclick = () => choose('yes', true);
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) choose(e.newValue === 'yes' ? 'yes' : 'no', false);
  });
  if (choice === 'yes') start();

  const services = {
    '/sidindxb': 'profile', '/sidindxb/1083712': 'cv_linkedin_review',
    '/sidindxb/1084041': 'job_offer_check', '/sidindxb/1084060': 'relocation_help'
  };
  document.addEventListener('click', event => {
    if (!loaded || choice !== 'yes') return;
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    const url = new URL(link.href, location.href);
    const host = url.hostname.replace(/^www\./, '');
    const path = url.pathname.replace(/\/$/, '');
    if (host === 'topmate.io' && services[path]) {
      gtag('event', 'topmate_click', {service_name: services[path]});
    } else if (host === 'youtube.com' && path === '/watch') {
      const videos = {
        J1Xj2BaNxac: 'dubai_software_jobs', tVFwCICGLRY: 'applying_from_india',
        'bZz8Z-jSSmE': 'seven_dubai_jobs', ckCFVUSKMbc: 'visit_visa_budget',
        kwPd_wVcEDA: 'cost_of_living'
      };
      const video = url.searchParams.get('v');
      if (Object.hasOwn(videos, video)) gtag('event', 'video_click', {video_name: videos[video]});
    } else if (['youtube.com','instagram.com','linkedin.com'].includes(host)) {
      gtag('event', 'social_click', {network: host});
    } else if (host === 'sidindubai.com' && (path === '/book' || url.hash === '#calls')) {
      gtag('event', 'booking_interest');
    } else if (host === 'sidindubai.com' && /^\/tools\/(mortgage-calculator|dubai-vs-india-salary)$/.test(path)) {
      gtag('event', 'calculator_open', {calculator_name: path.split('/').pop()});
    }
  }, true);
})();
