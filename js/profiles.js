/**
 * TercihAtlas — v47 Multi-User Profile System (Yusuf & Çağan + Custom Profiles)
 * Provides complete localStorage + Firebase Realtime Database room + AI Studio isolation per user.
 */

import { escapeHtml, formatRank } from './utils.js?v=40';

const PROFILES_STORAGE_KEY = 'tercihatlas_profiles_v1';
const AUTO_PROFILE_STORAGE_KEY = 'tercihatlas_auto_profile_v1';
const SESSION_PROFILE_KEY = 'tercihatlas_session_profile_v1';

export const BUILTIN_PROFILES = [
  {
    id: 'yusuf',
    name: 'Yusuf',
    initials: 'Y',
    subtitle: 'YKS 2027 · Ana Profil',
    room: 'main',
    stateKey: 'tercihatlas_state_v1',
    aiPrefix: '',
    tone: 'ink',
    builtIn: true,
  },
  {
    id: 'cagan',
    name: 'Çağan',
    initials: 'Ç',
    subtitle: 'YKS 2027 · Kişisel Alan',
    room: 'cagan',
    stateKey: 'tercihatlas_state_u_cagan',
    aiPrefix: 'u_cagan_',
    tone: 'stone',
    builtIn: true,
  },
];

function slugifyProfileId(raw) {
  const trMap = { ç: 'c', ğ: 'g', ı: 'i', İ: 'i', ö: 'o', ş: 's', ü: 'u' };
  const ascii = String(raw || '')
    .trim()
    .replace(/[çğıİöşüÇĞÖŞÜ]/g, (ch) => trMap[ch.toLowerCase()] || ch.toLowerCase())
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
  return ascii || `user-${Date.now().toString(36).slice(-4)}`;
}

export function getInitialsFromName(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 1).toLocaleUpperCase('tr');
  return (parts[0][0] + parts[1][0]).toLocaleUpperCase('tr');
}

export function loadProfiles() {
  let custom = [];
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        custom = parsed.filter(
          (p) =>
            p &&
            typeof p.id === 'string' &&
            typeof p.name === 'string' &&
            !BUILTIN_PROFILES.some((b) => b.id === p.id),
        );
      }
    }
  } catch {
    custom = [];
  }
  return [...BUILTIN_PROFILES, ...custom];
}

function saveCustomProfiles(allProfiles) {
  try {
    const customOnly = (allProfiles || []).filter((p) => !p.builtIn);
    localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(customOnly));
  } catch {
    /* ignore */
  }
}

export function addCustomProfile(rawName) {
  const name = String(rawName || '').trim().slice(0, 28);
  if (!name) return null;
  const profiles = loadProfiles();
  let id = slugifyProfileId(name);
  let suffix = 2;
  while (profiles.some((p) => p.id === id)) {
    id = `${slugifyProfileId(name)}-${suffix++}`;
  }
  const profile = {
    id,
    name,
    initials: getInitialsFromName(name),
    subtitle: 'YKS 2027 · Kişisel Alan',
    room: `u_${id.replace(/-/g, '_')}`,
    stateKey: `tercihatlas_state_u_${id}`,
    aiPrefix: `u_${id}_`,
    tone: 'sand',
    builtIn: false,
  };
  profiles.push(profile);
  saveCustomProfiles(profiles);
  return profile;
}

export function removeCustomProfile(profileId) {
  const profiles = loadProfiles();
  const target = profiles.find((p) => p.id === profileId);
  if (!target || target.builtIn) return false;
  const remaining = profiles.filter((p) => p.id !== profileId);
  saveCustomProfiles(remaining);
  if (getAutoLoginProfileId() === profileId) setAutoLoginProfileId('');
  return true;
}

export function getProfileById(profileId) {
  const profiles = loadProfiles();
  return profiles.find((p) => p.id === profileId) || profiles[0];
}

export function getAutoLoginProfileId() {
  try {
    return (localStorage.getItem(AUTO_PROFILE_STORAGE_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function setAutoLoginProfileId(profileId) {
  try {
    const id = String(profileId || '').trim();
    if (!id) localStorage.removeItem(AUTO_PROFILE_STORAGE_KEY);
    else localStorage.setItem(AUTO_PROFILE_STORAGE_KEY, id);
  } catch {
    /* ignore */
  }
}

export function getSessionProfileId() {
  try {
    return (sessionStorage.getItem(SESSION_PROFILE_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function setSessionProfileId(profileId) {
  try {
    const id = String(profileId || '').trim();
    if (!id) sessionStorage.removeItem(SESSION_PROFILE_KEY);
    else sessionStorage.setItem(SESSION_PROFILE_KEY, id);
  } catch {
    /* ignore */
  }
}

export function resolveInitialProfileFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const u = (params.get('user') || params.get('u') || '').trim().toLowerCase();
    if (!u) return null;
    const profiles = loadProfiles();
    const hit = profiles.find((p) => p.id === u || slugifyProfileId(p.name) === u);
    return hit ? hit.id : null;
  } catch {
    return null;
  }
}

export function readProfilePreviewStats(profile) {
  try {
    const raw = localStorage.getItem(profile.stateKey);
    if (!raw) return { programCount: 0, targetRank: null, examCount: 0, hasLocal: false };
    const data = JSON.parse(raw);
    const activeSc = Array.isArray(data?.scenarios)
      ? data.scenarios.find((s) => s.id === data.activeScenarioId) || data.scenarios[0]
      : null;
    const progs = activeSc?.programs || data?.programs || [];
    return {
      programCount: Array.isArray(progs) ? progs.length : 0,
      targetRank: Number(activeSc?.targetRank || data?.targetRank) || null,
      examCount: Array.isArray(data?.examHistory) ? data.examHistory.length : 0,
      hasLocal: true,
    };
  } catch {
    return { programCount: 0, targetRank: null, examCount: 0, hasLocal: false };
  }
}

export function renderProfileGateHtml({
  profiles = [],
  activeProfileId = null,
  autoLoginEnabled = false,
  canDismiss = false,
  addFormOpen = false,
} = {}) {
  const cardsHtml = profiles
    .map((p) => {
      const st = readProfilePreviewStats(p);
      const isActive = canDismiss && activeProfileId === p.id;
      const statLine = st.programCount
        ? `${st.programCount} tercih${st.targetRank ? ` · Hedef ${formatRank(st.targetRank)}` : ''}`
        : st.examCount
          ? `${st.examCount} deneme kayıtlı`
          : 'Bulut & yerel alan hazır';

      return `
        <div class="profile-card-wrap">
          <button type="button" class="profile-card tone-${escapeHtml(p.tone || 'ink')} ${isActive ? 'is-current' : ''}" data-select-profile="${escapeHtml(p.id)}">
            <div class="profile-avatar-sq">${escapeHtml(p.initials || getInitialsFromName(p.name))}</div>
            <div class="profile-card-body">
              <div class="profile-card-name-row">
                <strong>${escapeHtml(p.name)}</strong>
                ${isActive ? `<span class="profile-current-tag">Aktif</span>` : ''}
              </div>
              <span class="profile-card-sub">${escapeHtml(p.subtitle || 'YKS 2027')}</span>
              <span class="profile-card-meta tabular">${escapeHtml(statLine)}</span>
            </div>
            <span class="profile-card-arrow" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
            </span>
          </button>
          ${!p.builtIn
            ? `<button type="button" class="profile-del-btn" data-delete-profile="${escapeHtml(p.id)}" title="Profili kaldır" aria-label="${escapeHtml(p.name)} profilini kaldır">×</button>`
            : ''}
        </div>`;
    })
    .join('');

  return `
    <div class="profile-gate-card" role="dialog" aria-modal="true" aria-labelledby="profileGateTitle">
      ${canDismiss
        ? `<button type="button" class="btn btn-ghost btn-icon btn-sm profile-gate-close" id="closeProfileGateBtn" aria-label="Kapat">
            <svg class="sf-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>`
        : ''}

      <div class="profile-gate-head">
        <img src="icon-192.png?v=44" alt="TercihAtlas" class="profile-gate-logo" />
        <h2 id="profileGateTitle">${canDismiss ? 'Kullanıcı Değiştir' : 'TercihAtlas'}</h2>
        <p>${canDismiss ? 'Farklı bir profile geç. Her kullanıcının tercih listesi, netleri, AI sohbetleri ve bulut eşitlemesi tamamen ayrıdır.' : 'Devam etmek için profilini seç. Her kullanıcının verileri ve bulut senkronizasyonu kendi alanında saklanır.'}</p>
      </div>

      <div class="profile-cards-grid">
        ${cardsHtml}
      </div>

      <div class="profile-gate-extra">
        ${addFormOpen
          ? `<form class="profile-add-form" id="profileAddForm">
              <input class="input" id="profileNewNameInput" type="text" maxlength="28" placeholder="Yeni kullanıcı adı (örn: Kerem)" autocomplete="off" required />
              <button class="ai-ink-btn" type="submit">Oluştur</button>
              <button class="btn btn-sm" type="button" id="profileAddCancelBtn">Vazgeç</button>
            </form>`
          : `<button type="button" class="profile-add-trigger" id="profileAddToggleBtn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
              <span>Yeni Kullanıcı Ekle</span>
            </button>`}

        <label class="profile-remember-row">
          <input type="checkbox" id="profileAutoLoginChk" ${autoLoginEnabled ? 'checked' : ''} />
          <span>Seçtiğim kullanıcıyı bu cihazda otomatik aç</span>
        </label>
      </div>
    </div>
  `;
}
