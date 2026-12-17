(() => {
  'use strict';

  const isEnglish = document.documentElement.lang === 'en';
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#nav');

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? (isEnglish ? 'Close menu' : 'Fermer le menu') : (isEnglish ? 'Open menu' : 'Ouvrir le menu'));
      toggle.textContent = open ? '×' : '☰';
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', isEnglish ? 'Open menu' : 'Ouvrir le menu');
        toggle.textContent = '☰';
        toggle.focus();
      }
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', isEnglish ? 'Open menu' : 'Ouvrir le menu');
      toggle.setAttribute('aria-label', isEnglish ? 'Open menu' : 'Ouvrir le menu');
      toggle.textContent = '☰';
    }));
  }

  const search = document.querySelector('#release-search');
  const filter = document.querySelector('#release-filter');
  const releaseGrid = document.querySelector('#release-grid');
  let releaseCards = releaseGrid ? [...releaseGrid.querySelectorAll('article')] : [];

  function filterReleases() {
    const locale = isEnglish ? 'en' : 'fr';
    const query = (search?.value || '').trim().toLocaleLowerCase(locale);
    const kind = filter?.value || 'all';
    releaseCards.forEach(card => {
      const title = (card.dataset.title || card.textContent || '').toLocaleLowerCase(locale);
      card.hidden = !title.includes(query) || (kind !== 'all' && card.dataset.type !== kind);
    });
  }
  search?.addEventListener('input', filterReleases);
  filter?.addEventListener('change', filterReleases);

  const config = window.ANTIQUITE_SUPABASE_CONFIG || {};
  const form = document.querySelector('#contact-form');

  // Keep a working email fallback if the hosted database or SDK is not configured.
  if (!config.url || !config.anonKey || !window.supabase) {
    form?.addEventListener('submit', event => {
      event.preventDefault();
      const values = new FormData(form);
      const subject = encodeURIComponent('Contact — Antiquité School / ' + values.get('type'));
      const body = encodeURIComponent(
        'Nom : ' + values.get('name') + '\nE-mail : ' + values.get('email') +
        '\nType : ' + values.get('type') + '\n\nMessage :\n' + values.get('message')
      );
      const note = document.querySelector('#form-note');
      if (note) note.textContent = isEnglish
        ? 'Your email application will open with the message pre-filled.'
        : 'Votre application e-mail va s’ouvrir avec le message prérempli.';
      window.location.href = 'mailto:luqmanafrika@gmail.com?subject=' + subject + '&body=' + body;
    });
    return;
  }

  const db = window.supabase.createClient(config.url, config.anonKey);
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const safeUrl = value => {
    try {
      const url = new URL(value);
      return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
    } catch {
      return '';
    }
  };

  if (form) {
    form.addEventListener('submit', async event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      const note = document.querySelector('#form-note');
      const submit = form.querySelector('[type="submit"]');
      const values = new FormData(form);
      const payload = {
        name: String(values.get('name') || '').trim(),
        email: String(values.get('email') || '').trim(),
        request_type: String(values.get('type') || '').trim(),
        message: String(values.get('message') || '').trim()
      };

      if (submit) submit.disabled = true;
      if (note) note.textContent = isEnglish ? 'Sending your message…' : 'Envoi de votre message…';

      try {
        const { error } = await db.from('contact_messages').insert(payload);
        if (error) throw error;
        if (note) note.textContent = isEnglish
          ? 'Thank you. Your message has been sent to Antiquité School.'
          : 'Merci ! Votre message a bien été transmis à Antiquité School.';
        form.reset();
      } catch (error) {
        console.error('Antiquité School contact form:', error);
        if (note) note.textContent = isEnglish
          ? 'Your message could not be sent right now. Please email luqmanafrika@gmail.com.'
          : 'Votre message ne peut pas être envoyé pour le moment. Écrivez à luqmanafrika@gmail.com.';
      } finally {
        if (submit) submit.disabled = false;
      }
    }, true);
  }

  (async () => {
    try {
      const { data: artists, error: artistError } = await db
        .from('artists')
        .select('name,genre,bio,image_url,instagram_url,spotify_url')
        .eq('status', 'published')
        .order('created_at', { ascending: false });
      if (artistError) throw artistError;

      if (artists?.length) {
        const grid = document.querySelector('#artist-grid');
        if (grid) {
          grid.innerHTML = artists.map(artist => {
            const image = safeUrl(artist.image_url);
            const instagram = safeUrl(artist.instagram_url);
            const spotify = safeUrl(artist.spotify_url);
            return '<article class="artist-card"><div class="artist-art artist-a">' +
              (image ? '<img class="artist-photo" src="' + escapeHtml(image) + '" alt="' + escapeHtml(artist.name) + '" loading="lazy">' : '<span>AS✳</span>') +
              '</div><div class="artist-info"><span class="tag">' + escapeHtml(artist.genre || (isEnglish ? 'ANTIQUITÉ SCHOOL ARTIST' : 'ARTISTE ANTIQUITÉ SCHOOL')) +
              '</span><h3>' + escapeHtml(artist.name) + '</h3><p>' + escapeHtml(artist.bio || (isEnglish ? 'Official Antiquité School artist profile.' : 'Profil officiel Antiquité School.')) + '</p>' +
              (instagram ? '<a class="under-link" href="' + escapeHtml(instagram) + '" target="_blank" rel="noopener noreferrer">Instagram ↗</a>' : '') +
              (spotify ? '<a class="under-link" href="' + escapeHtml(spotify) + '" target="_blank" rel="noopener noreferrer">' + (isEnglish ? 'Listen ↗' : 'Écouter ↗') + '</a>' : '') +
              '</div></article>';
          }).join('');
        }
      }

      const { data: releases, error: releaseError } = await db
        .from('releases')
        .select('title,artist_name,format,release_date,cover_url,streaming_url,description')
        .eq('status', 'published')
        .order('release_date', { ascending: false });
      if (releaseError) throw releaseError;

      if (releases?.length && releaseGrid) {
        releaseGrid.innerHTML = releases.map(release => {
          const cover = safeUrl(release.cover_url);
          const streaming = safeUrl(release.streaming_url);
          const date = release.release_date
            ? new Date(release.release_date + 'T00:00:00').toLocaleDateString(isEnglish ? 'en-GB' : 'fr-FR')
            : '';
          return '<article data-title="' + escapeHtml(release.title + ' ' + release.artist_name) + '" data-type="' + escapeHtml(release.format) +
            '"><div class="cover release-cover">' + (cover
              ? '<img src="' + escapeHtml(cover) + '" alt="' + escapeHtml(isEnglish ? 'Cover for ' : 'Pochette de ') + escapeHtml(release.title) + '" loading="lazy">'
              : '<b>' + escapeHtml(release.title) + '</b>') +
            '</div><h3>' + escapeHtml(release.title) + '</h3><p><strong>' + escapeHtml(release.artist_name) + '</strong>' +
            (release.description ? ' — ' + escapeHtml(release.description) : '') + '</p><span class="release-type">' +
            escapeHtml(release.format.toUpperCase()) + (date ? ' · ' + escapeHtml(date) : '') + '</span>' +
            (streaming ? '<p><a class="under-link" href="' + escapeHtml(streaming) + '" target="_blank" rel="noopener noreferrer">' +
              (isEnglish ? 'Listen ↗' : 'Écouter ↗') + '</a></p>' : '') + '</article>';
        }).join('');
        releaseCards = [...releaseGrid.querySelectorAll('article')];
        filterReleases();
      }
    } catch (error) {
      console.warn('Antiquité School public data could not be loaded:', error);
    }
  })();
})();