import {
  escapeHtml,
  extractProgramCodes,
  formatRank,
  formatScore,
  formatNet,
  formatCurrency,
  formatRelativeTime,
  suggestRisk,
  RISK_META,
  getUniInitials,
  TYT_FIELDS,
  getAytFieldsForScoreType,
  generateSyncKey,
  exportProgramsToCsv,
} from './utils.js?v=40';
import {
  getApiBase,
  setCustomApiBase,
  hasConfiguredApi,
  isLocalDev,
  getLogoUrl,
  checkApiHealth,
  fetchProgramFromApi,
  searchProgramsFromApi,
  createShareSnapshot,
  fetchShareSnapshot,
} from './api.js?v=129';
import {
  pushUserStateToCloud,
  pushUserProfileToCloud,
  pullUserStateOnce,
  deleteUserCloudData,
  startUserLiveSync,
  stopFirebaseLiveSync,
} from './firebase-sync.js?v=136';
import {
  initAuthListener,
  getCurrentAuthUser,
  translateAuthError,
  signUpWithEmail,
  signInWithEmail,
  sendPasswordReset,
  resendVerificationEmail,
  updateAuthDisplayName,
  signOutAccount,
  deleteCurrentAccount,
} from './firebase-auth.js?v=147';
import {
  renderWelcomeOnboardingHtml,
  renderAuthModalHtml,
  renderMergeConflictModalHtml,
  renderDeleteAccountModalHtml,
} from './auth-ui.js?v=143';
import {
  evaluateOsymGuards,
  renderOsymGuardMiniPillsHtml,
  renderOsymGuardBannerHtml,
  renderDgsTransitionCardHtml,
  generate24OsymDraftPlan,
  renderDraft24ModalHtml,
} from './yks-intelligence.js?v=176';
import {
  renderSparkline,
  renderDetailTrendChart,
  renderRankSpectrum,
  renderExamProgressionChart,
  renderMiniNetSparkline,
  renderAppleActivityRings,
  renderCompareRadarChart,
} from './charts.js?v=169';
import {
  compute2027Projection,
  compareWithMyNets,
  analyzePreferenceHealth,
  openPrintableReport,
  estimateYksRankFromNets,
  isProgramCurrentlyReachable,
  DEFAULT_DECISION_WEIGHTS,
  computeDecisionScores,
  analyzeSubjectLeverage,
  computeGoalRingsAndWeeklyPlan,
  compareScenarios,
  computeExamPersonalRecords,
  diffProgramLists,
  simulateOsymPlacement,
  auditPreferenceOrder,
  SUBJECT_BOOST_PRESETS,
  simulateSubjectNetBoost,
} from './analytics.js?v=104';
import { parseExamPdfFile } from './pdf-parser.js?v=187';
import { openPdfReviewModal } from './pdf-review-modal.js?v=187';
import {
  renderTurkeyCampusMap,
  renderCostCalculator,
  buildTimelineEvents,
  renderTimelineView,
  downloadTimelineIcs,
} from './map-cost.js?v=172';
import {
  findSimilarProgramsInCatalog,
  findGapFillersInCatalog,
  lookupProgramInCatalog,
  searchProgramsInCatalog,
} from './catalog.js?v=129';
import {
  EA_ATLAS_DEPTS,
  EA_UNI_TYPE_OPTIONS,
  EA_SCHOLARSHIP_OPTIONS,
  EA_LANGUAGE_OPTIONS,
  EA_EDU_TYPE_OPTIONS,
  EA_QUICK_PRESETS,
  EA_OPPORTUNITY_FLAGS,
  getScoreTypeAllDepts,
  getScoreTypeDeptRibbon,
  loadEaAtlas,
  getCachedEaAtlas,
  createDefaultEaAtlasFilters,
  getEaAtlasUniversities,
  filterEaAtlasPrograms,
  countActiveEaFilters,
  countDetailedEaFilters,
  matchEaOptionSearch,
  formatMultiTriggerSummary,
  eaAtlasProgramToFullProgram,
  resolveOfficialProgramFromAtlas,
  resolveUniversityIdFromAtlas,
  renderEaMiniActiveChipsHtml,
  renderEaAtlasWidgetHtml,
  renderEaAtlasResultsHtml,
  parseRankFilterDigits,
  renderEaCompareDockHtml,
  renderEaCompareModalHtml,
} from './ea-yokatlas.js?v=194';
import {
  adjustNetForPersonalObp,
  computeSubjectRoiCompass,
  renderSubjectRoiCompassHtml,
  computeListInsuranceReport,
  renderListInsuranceCardHtml,
  estimateReal4YearBudget,
  renderProgramOutcomeCardHtml,
  parseNaturalSpotlightCommands,
} from './apple-intelligence-v101.js?v=129';
import {
  getCompactTuitionBadge,
  renderTuitionAndUolpDetailHtml,
  renderTuitionShockSimBodyHtml,
} from './uolp-tuition-guide.js?v=179';
import { getCompactDormSummary, renderCampusAndLivingCardHtml } from './campus-living-guide.js?v=176';
import { SF_SYM } from './sf-symbols.js?v=196';
import { renderUniLifeGuideCardHtml } from './uni-life-guide.js?v=120';
import {
  extractLogoAmbientColor,
  getDaysUntil,
  renderRoadmapPanelHtml,
  exportSummaryPngCard,
} from './v21-extras.js?v=181';
import {
  DEFAULT_YKS_CALC_INPUT,
  CALC_TYT_FIELDS,
  CALC_AYT_FIELDS,
  normalizeCalcInput,
  getEffectiveSubjectCoefficients,
  sanitizeFieldPair,
  calculateYksResults,
  buildCalcInputFromMyNets,
  renderYksCalculatorPanel,
  renderYksResultsBlockHtml,
} from './yks-calculator.js?v=172';
import {
  translateBkCondition,
  deriveProgramBkTags,
  isNewProgram,
  getQuotaChangeInfo,
  computeThreeYearTrend,
  computeMatrixRanking,
  renderCompareDecisionMatrix,
  encodeListToShareParam,
  decodeListFromShareParam,
  buildOsymOfficialTableText,
  openOfficialOsymPrintWindow,
} from './dss-tools.js?v=40';
import { createLiquidGlassTabBar, enhanceLiquidGlassSegmented, LG_ICONS } from './liquid-glass-tabs.js?v=144';
import { renderSettingsViewHtml } from './settings-view.js?v=197';
import { openAisCodeAssistant, countAisEnteredForPrograms, setAisUserScope } from './ais-assistant.js?v=191';
import {
  renderWeeklyFitnessRingsCardHtml,
  loadWeeklyYksGoals,
  saveWeeklyYksGoals,
  setWeeklyGoalsUserScope,
} from './fitness-rings.js?v=191';
import { openStoryCardModal } from './story-card.js?v=189';
import {
  renderWhatIfSimulatorPanelHtml,
  computeWhatIfSimulation,
  renderWhatIfResultBodyHtml,
} from './whatif-simulator.js?v=185';
import {
  PRO_PAYWALL_ENABLED,
  getCachedProStatus,
  isProFeatureLocked,
  renderProBadgeHtml,
  guardProFeature,
  refreshStoreKitEntitlement,
  openTercihAtlasProModal,
} from './pro-paywall.js?v=197';
import {
  FREE_MISTAKE_LIMIT,
  setErrorNotebookUserScope,
  loadMistakesList,
  saveMistakesList,
  saveMistakePhoto,
  compressQuestionImage,
  createMistakeRecord,
  advanceMistakeReview,
  removeMistakeRecord,
  renderErrorNotebookViewHtml,
  hydrateErrorNotebookThumbnails,
  openMistakePhotoLightbox,
} from './error-notebook.js?v=191';
import { renderPlacementProbabilityCardHtml } from './placement-probability.js?v=186';
import { launchGlassSplash } from './glass-splash.js?v=167';
import {
  isHapticsEnabled,
  setHapticsEnabled,
  playHapticTick,
  animateNumberRoll,
  enhanceLiquidGlassSliders,
  initDesktopGlassPhysics,
  triggerCelebrationSpark,
} from './apple-craft.js?v=145';
import {
  initIosNativeBridge,
  shareNativeContent,
  setNativeStatusBarTheme,
  isYksNotificationsEnabled,
  scheduleYks2027Reminders,
  cancelYks2027Reminders,
  sendTestYksNotification,
  getTimelineReminderMap,
  toggleTimelineMilestoneReminder,
  scheduleAllTimelineMilestones,
  scheduleMistakeReviewReminder,
  maybePromptNativeAppReview,
} from './ios-native-bridge.js?v=195';
import {
  FOCUS_MODES,
  createInitialFocusTimerState,
  getFocusElapsedSec,
  formatClockMmSs,
  recordFocusSession,
  renderFocusPomodoroPanelHtml,
  setFocusLogUserScope,
} from './pomodoro-focus.js?v=196';
import { openPreferenceQrShareModal } from './qr-share.js?v=195';
import {
  renderReadinessChecklistHtml,
  toggleReadinessItem,
  setReadinessChecklistUserScope,
} from './exam-checklist.js?v=195';
import { renderHomeCityImpactBannerHtml, renderTurkeyRankMapViewHtml } from './turkey-map-guide.js?v=179';
import {
  EXAM_TIMER_PRESETS,
  loadExamTimerState,
  saveExamTimerState,
  getEffectiveRemainingSec,
  playTimerCompletionTone,
  renderExamTimerPanelHtml,
  updateExamTimerLiveDom,
} from './exam-timer.js?v=163';
import { shareParentReportCard } from './parent-report-card.js?v=189';
import { renderCareerAndTransferCardHtml } from './career-transfer-guide.js?v=164';
import {
  isLiveActivityEnabled,
  setLiveActivityEnabled,
  computeLiveActivityData,
  renderLiveActivityStrip,
  matchSpotlightCommands,
  renderWalletCardModalHtml,
  initWalletCard3DPhysics,
  exportWalletCardPng,
  bindJigglePointerReorder,
} from './v35-features.js?v=136';
import {
  pushUndoSnapshot,
  popUndoSnapshot,
  renderQuickLookHtml,
  renderCompareDockHtml,
  initScrollEdgeFades,
} from './apple-signature.js?v=106';
import {
  computeActivityRings,
  createStandbyController,
  renderStageManagerHtml,
  renderSplitViewHtml,
  bindSplitDivider,
  bindSwipeActions,
  closeActiveSwipe,
} from './apple-os-suite.js?v=94';
import {
  DEFAULT_WIDGET_PREFS,
  loadWidgetPrefs,
  saveWidgetPrefs,
  renderWidgetStudioModalHtml,
  renderBentoCockpitHtml,
  computeCardReadiness,
  renderReadinessBarHtml,
  analyzePreferenceIntelligence,
  renderIntelligenceDoctorHtml,
  renderProsConsBalanceHtml,
  renderMasterDetailViewHtml,
  buildProgressionThresholds,
  renderThresholdUnlockStripHtml,
} from './apple-redesign.js?v=136';
import {
  countActiveAdvancedFilters,
  renderFilterPopoverHtml,
  ANALYSIS_PILLARS,
  renderGroupedAnalysisHeaderHtml,
  computeExamDayStressTest,
  renderExamDayStressTestHtml,
  generateSmartWizardPlan,
  renderWizardModalHtml,
  createTournamentEngine,
  renderTournamentModalHtml,
  computeWeeklyPaceAndEta,
  renderQuickExamBarHtml,
} from './apple-v39.js?v=186';
import {
  getStoredGeminiKey,
  setStoredGeminiKey,
  getStoredGeminiModel,
  setStoredGeminiModel,
  loadChannelsStore,
  saveChannelsStore,
  clearChannelMessages,
  loadStudyPlan,
  saveStudyPlan,
  normalizeDayName,
  compressImageFileToJpeg,
  parseAiActions,
  buildTercihAtlasAiContext,
  renderAiMarkdown,
  streamGeminiReply,
  renderGeminiSheetHtml,
  mountMagicPlaceholder,
} from './gemini-assistant.js?v=129';
import {
  YKS_TOPICS_CATALOG,
  computeTopicStats,
  summarizeTopicsForAi,
  renderTopicTrackerViewHtml,
  buildInterviewPrompt,
  parseInterviewMatrixResult,
  renderInterviewModalHtml,
} from './study-topics-interview.js?v=142';
import {
  summarizeMemoriesForAi,
  stopAiSpeech,
  getActiveSpeakKey,
  toggleAiSpeech,
  findTopicMetaById,
  buildTopicQuizPrompt,
  parseAiQuizJson,
  buildProgramResearchPrompt,
  parseProgramProsConsJson,
  buildWeeklyCoachPrompt,
  buildRootCausePrompt,
  buildExamTacticsPrompt,
} from './ai-coach-suite.js?v=52';

const APP_STORE_AI_ENABLED = false; // Hidden for App Store v1.0; ready to re-enable in v2.0
const GUEST_STATE_KEY = 'tercihatlas_guest_state_v2';
const ONBOARDING_DONE_KEY = 'tercihatlas_onboarded_v2';
const SYNC_KEY_STORAGE = 'tercihatlas_sync_key';
const THEME_STORAGE = 'tercihatlas_theme_v2';
const ACCENT_STORAGE = 'tercihatlas_accent_v1';
const SURFACE_STORAGE = 'tercihatlas_surface_v1';

let authUser = null;
const authUi = {
  welcomeOpen: false,
  authOpen: false,
  authMode: 'signin', // 'signin' | 'signup' | 'reset'
  authBusy: false,
  authError: '',
  authInfo: '',
  authEmail: '',
  deleteOpen: false,
  deleteBusy: false,
  deleteError: '',
  mergeOpen: false,
  reconcilingAuth: false,
  splashFinished: false,
  authReady: false,
  pendingWelcomeAfterSplash: false,
};

function getCurrentStateKey() {
  return authUser?.uid ? `tercihatlas_user_state_${authUser.uid}` : GUEST_STATE_KEY;
}

function getCurrentAiPrefix() {
  return authUser?.uid ? `u_${authUser.uid}_` : 'guest_';
}

function syncAuxiliaryUserScopes(uid) {
  const scopedUid = uid || null;
  setErrorNotebookUserScope(scopedUid);
  setAisUserScope(scopedUid);
  setWeeklyGoalsUserScope(scopedUid);
  setFocusLogUserScope(scopedUid);
  setReadinessChecklistUserScope(scopedUid);
}

function syncMistakesFromStateIfNeeded() {
  try {
    const localList = loadMistakesList();
    const stateList = Array.isArray(state?.mistakes) ? state.mistakes : [];
    if (!localList.length && stateList.length) {
      saveMistakesList(stateList);
    } else if (localList.length && !stateList.length) {
      state.mistakes = localList;
    }
  } catch {
    /* ignore */
  }
}

function hasCompletedOnboarding() {
  try {
    return localStorage.getItem(ONBOARDING_DONE_KEY) === '1';
  } catch {
    return false;
  }
}

function markOnboardingDone() {
  try {
    localStorage.setItem(ONBOARDING_DONE_KEY, '1');
  } catch {
    /* ignore */
  }
}

const PROGRAM_CHECKLIST_ITEMS = [
  { key: 'mufredat', label: 'Ders Müfredatı' },
  { key: 'kampusYurt', label: 'Kampüs & Yurt' },
  { key: 'mezun', label: 'Mezun Yorumları' },
  { key: 'erasmus', label: 'Erasmus & Staj' },
];

const PROGRAM_SUBRATING_ITEMS = [
  { key: 'academic', label: 'Akademik Kadro' },
  { key: 'campus', label: 'Kampüs & Şehir' },
  { key: 'career', label: 'Kariyer & Staj' },
  { key: 'living', label: 'Yurt & Ulaşım' },
];

const QUICK_PRO_CHIPS = [
  'Güçlü akademik kadro',
  'Merkezi konum',
  'Yurt imkânı geniş',
  'Erasmus & yurt dışı',
  'İngilizce eğitim',
  'Burs / kariyer ağı',
];

const QUICK_CON_CHIPS = [
  'Ulaşım uzun',
  'Yüksek yaşam maliyeti',
  'Şehir dışı kampüs',
  'Yurt kontenjanı kısıtlı',
  'Yüksek harç / ücret',
];

const DEFAULT_MY_NETS = {
  obp: null,
  tyt: { turkce: null, matematik: null, sosyal: null, fen: null },
  ayt: {
    matematik: null,
    fizik: null,
    kimya: null,
    biyoloji: null,
    edebiyat: null,
    tarih1: null,
    cografya1: null,
    tarih2: null,
    cografya2: null,
    felsefe: null,
    din: null,
  },
  ydt: null,
};

const DEFAULT_COST_SETTINGS = {
  usdTry: 38,
  eurTry: 41,
  monthlyIstanbul: 22000,
  monthlyMetro: 17000,
  monthlyOther: 13000,
  monthsPerYear: 9,
};

const DEFAULT_STATE = {
  version: 3,
  studentName: '',
  preferredScoreType: 'EA',
  homeCity: '',
  activeScenarioId: 'plan-a',
  scenarios: [
    { id: 'plan-a', name: 'Plan A (Ana Liste)', targetRank: 15000, programs: [], compareCodes: [] },
  ],
  targetRank: 15000,
  updatedAt: null,
  programs: [],
  compareCodes: [],
  myNets: structuredClone(DEFAULT_MY_NETS),
  examHistory: [],
  snapshots: [],
  abroadPrograms: [],
  abroadTools: {},
  costSettings: structuredClone(DEFAULT_COST_SETTINGS),
  decisionWeights: structuredClone(DEFAULT_DECISION_WEIGHTS),
  roadmapChecks: {},
  topicProgress: {},
  aiMemories: [],
  mistakeBook: [],
  examTactics: null,
  customMilestones: [],
  yksCalculator: structuredClone(DEFAULT_YKS_CALC_INPUT),
};

// Uniform SF Symbols-style inline SVGs
const SF = {
  close: `<svg class="sf-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
  plus: `<svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
  check: `<svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
  up: `<svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`,
  down: `<svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
  refresh: `<svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>`,
  external: `<svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>`,
  copy: `<svg class="sf-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  share: `<svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/></svg>`,
  note: `<svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></svg>`,
  print: `<svg class="sf-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M8 14h8v7H8z"/></svg>`,
  upload: `<svg class="sf-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/></svg>`,
  grip: `<svg class="sf-icon" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg>`,
  starFilled: (size = 13) =>
    `<svg class="sf-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.4l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.3l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.4z"/></svg>`,
  starEmpty: (size = 13) =>
    `<svg class="sf-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2.4l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.3l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.4z"/></svg>`,
  trash: `<svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`,
  arrowUpRight: `<svg class="sf-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>`,
  arrowDownRight: `<svg class="sf-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m7 7 10 10"/><path d="M17 8v9H8"/></svg>`,
  chevronRight: `<svg class="sf-icon row-chevron" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
  listBadge: `<svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>`,
  pieBadge: `<svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 4v8l5.5 3.5"/></svg>`,
  chartBadge: `<svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18 9 13l4 3 7-8"/></svg>`,
  targetBadge: `<svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/></svg>`,
  clock: `<svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  warn: `<svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>`,
  sparkles: `<svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/></svg>`,
  keyboard: `<svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/></svg>`,
  shield: `<svg class="sf-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.8-3 8.8-7 10-4-1.2-7-5.2-7-10V6l7-3z"/></svg>`,
  lockOpen: `<svg class="sf-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 7.6-1.7"/></svg>`,
  checkCircle: `<svg class="sf-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8.5 12.2 2.4 2.4 4.8-5"/></svg>`,
  trendDown: `<svg class="sf-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7l6 6 4-4 8 8"/><path d="M16 17h5v-5"/></svg>`,
  share: `<svg class="sf-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 8 5-5 5 5"/><path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>`,
};

const ui = {
  region: 'TR',
  tab: 'preferences',
  analysisSubTab: 'progression', // 'progression' | 'calculator' | 'topics' | 'overview' | 'simulator' | 'decision' | 'profiles' | 'discover' | 'map' | 'cost' | 'timeline'
  topicExamFilter: 'all',
  topicStatusFilter: 'all',
  topicSubjectFilter: 'all',
  drawerAiResearch: {}, // { [code]: { loading, rawText, applied } }
  progressionType: 'TYT',
  progressionMetric: 'total', // 'total' | 'rank' | 'subject'
  progressionSubject: 'matematik',
  examListFilter: 'ALL',
  examCmpA: null,
  examCmpB: null,
  quickExamFormOpen: false,
  weeklyRingsEditOpen: false,
  whatIfDeltas: {},
  mistakeFilter: 'active',
  mistakeSubject: 'ALL',
  mistakeFormOpen: false,
  pendingMistakePhoto: null,
  progPdfMessageHtml: '',
  profileCompareTargetId: null,
  profileCompareCache: {},
  profileCompareLoading: false,
  compareMode: 'programs', // 'programs' | 'scenarios'
  compareSubTab: 'table', // 'table' | 'radar' | 'matrix'
  abroadTab: 'programs', // 'programs' | 'tools'
  cmpScenarioA: null,
  cmpScenarioB: null,
  jiggleMode: false,
  walletFinish: 'titanium',
  quickLookCode: null,
  fitnessExpanded: false,
  splitLeftCode: null,
  splitRightCode: null,
  widgetPrefs: loadWidgetPrefs(),
  aiDoctorCollapsed: true,
  masterDetailCode: null,
  discover: {
    dept: '',
    city: '',
    q: '',
    rank: null,
    puanTuru: '',
    uniTuru: '',
    loading: false,
    error: '',
    bands: null, // { hayal: [], hedef: [], guvenli: [], usedRank }
  },
  refreshBusy: false,
  refreshProgressText: '',
  refreshDiff: null, // { updatedCount, failCount, changes: [] }
  selectedMapCity: null,
  trMapScoreType: null,
  trMapDept: 'ALL',
  trMapSelectedCity: 'ISTANBUL',
  simTytBoost: 0,
  simAytBoost: 0,
  simPlacementRank: null,
  subjectBoostDeltas: {},
  subjectBoostScoreType: null,
  selectMode: false,
  selectedCodes: new Set(),
  kbdFocusCode: null,
  viewMode: localStorage.getItem('tercihatlas_view_mode') || 'cards',
  search: '',
  filterRisk: 'all',
  filterReachable: false,
  filterNewOnly: false,
  filterQuotaUp: false,
  filterCalcRank: null, // { rank, scoreType, year }
  filterScoreType: 'all',
  filterCity: 'all',
  filterUniType: 'all',
  filterLanguage: 'all',
  filterMaxRank: null,
  filterPopoverOpen: false,
  wizardForm: { puanTuru: 'SAY', targetRank: 15000, query: 'Bilgisayar', uniTuru: '', city: '', mode: 'balanced' },
  tournamentEngine: null,
  sortBy: 'manual',
  abroadFilter: 'ALL',
  editingAbroadId: null,
  drawerCode: null,
  drawerTab: 'overview',
  drawerChartMode: 'rank',
  drawerNetYear: null,
  compareOnlyDiff: false,
  previewProgram: null,
  previewPool: [],
  eaAtlasFilters: createDefaultEaAtlasFilters(),
  eaAtlasResults: [],
  eaCompareCodes: [],
  eaBulkSelectMode: false,
  eaBulkSelectedCodes: [],
  eaFiltersPanelOpen: false,
  readinessGroup: 'exam',
  personalObpMode: 'auto', // 'auto' | 'standard' | 'custom'
  personalObpDiploma: null,
  personalObpBroken: false,
  campusLivingMode: 'dorm', // 'family' | 'dorm' | 'private'
  campusLivingPrep: null, // null = auto (5 for English, 4 for TR), true = 5, false = 4
  tuitionShockInfl: 50,
  tuitionShockFx: null, // null = auto USD/EUR default
  tuitionShockPrep: null, // null = auto by program language
  listInsuranceExpanded: false,
  syncStatus: 'local',
  syncMessage: 'Yerel',
  lastSyncedAt: null,
  dragCode: null,
  osymCopiedCodes: new Set(),
  lastShareUrl: '',
  spotlightIdx: -1,
  readOnlyShare: null, // { title, ownerName, sharedAt } when viewing ?share=...
};

let state = loadLocalState();
let syncTimer = null;

// ============================================================================
// State Normalization & Multi-Scenario Engine
// ============================================================================
function normalizeState(parsed) {
  const base = {
    ...structuredClone(DEFAULT_STATE),
    ...(parsed || {}),
    studentName: typeof parsed?.studentName === 'string' ? parsed.studentName : '',
    preferredScoreType: ['EA', 'SAY', 'SÖZ', 'DİL', 'TYT'].includes(parsed?.preferredScoreType)
      ? parsed.preferredScoreType
      : 'EA',
    homeCity: typeof parsed?.homeCity === 'string' ? parsed.homeCity.trim().slice(0, 40) : '',
    abroadPrograms: Array.isArray(parsed?.abroadPrograms) ? parsed.abroadPrograms : [],
    abroadTools: parsed?.abroadTools && typeof parsed.abroadTools === 'object' ? { ...parsed.abroadTools } : {},
    examHistory: Array.isArray(parsed?.examHistory) ? parsed.examHistory : [],
    snapshots: Array.isArray(parsed?.snapshots) ? parsed.snapshots : [],
    costSettings: { ...structuredClone(DEFAULT_COST_SETTINGS), ...(parsed?.costSettings || {}) },
    decisionWeights: { ...structuredClone(DEFAULT_DECISION_WEIGHTS), ...(parsed?.decisionWeights || {}) },
    roadmapChecks: parsed?.roadmapChecks && typeof parsed.roadmapChecks === 'object' ? { ...parsed.roadmapChecks } : {},
    topicProgress: parsed?.topicProgress && typeof parsed.topicProgress === 'object' ? { ...parsed.topicProgress } : {},
    aiMemories: Array.isArray(parsed?.aiMemories) ? parsed.aiMemories : [],
    mistakeBook: Array.isArray(parsed?.mistakeBook) ? parsed.mistakeBook : [],
    mistakes: Array.isArray(parsed?.mistakes) ? parsed.mistakes : [],
    examTactics: parsed?.examTactics && typeof parsed.examTactics === 'object' ? parsed.examTactics : null,
    customMilestones: Array.isArray(parsed?.customMilestones) ? parsed.customMilestones : [],
    yksCalculator: normalizeCalcInput(parsed?.yksCalculator),
    myNets: {
      ...structuredClone(DEFAULT_MY_NETS),
      ...(parsed?.myNets || {}),
      tyt: { ...structuredClone(DEFAULT_MY_NETS.tyt), ...(parsed?.myNets?.tyt || {}) },
      ayt: { ...structuredClone(DEFAULT_MY_NETS.ayt), ...(parsed?.myNets?.ayt || {}) },
    },
  };

  // Migrate legacy flat state into scenarios seamlessly
  if (!Array.isArray(parsed?.scenarios) || !parsed.scenarios.length) {
    base.scenarios = [
      {
        id: 'plan-a',
        name: 'Plan A (Ana Liste)',
        targetRank: parsed?.targetRank ?? 15000,
        programs: Array.isArray(parsed?.programs) ? parsed.programs : [],
        compareCodes: Array.isArray(parsed?.compareCodes) ? parsed.compareCodes : [],
      },
    ];
    base.activeScenarioId = 'plan-a';
  } else {
    base.scenarios = parsed.scenarios.map((sc, i) => ({
      id: sc.id || `plan-${i + 1}`,
      name: sc.name || `Plan ${i + 1}`,
      targetRank: sc.targetRank ?? 15000,
      programs: Array.isArray(sc.programs) ? sc.programs : [],
      compareCodes: Array.isArray(sc.compareCodes) ? sc.compareCodes : [],
    }));
    if (!base.scenarios.some((s) => s.id === base.activeScenarioId)) {
      base.activeScenarioId = base.scenarios[0].id;
    }
  }

  // Mirror active scenario onto top-level pointers for clean compatibility
  const active = base.scenarios.find((s) => s.id === base.activeScenarioId) || base.scenarios[0];
  base.programs = active.programs;
  base.compareCodes = active.compareCodes;
  base.targetRank = active.targetRank;
  return base;
}

function getActiveScenario() {
  return state.scenarios.find((s) => s.id === state.activeScenarioId) || state.scenarios[0];
}

function syncActiveScenarioPointers() {
  const sc = getActiveScenario();
  if (!sc) return;
  sc.programs = state.programs;
  sc.compareCodes = state.compareCodes;
  sc.targetRank = state.targetRank;
}

function switchScenario(id) {
  syncActiveScenarioPointers();
  const target = state.scenarios.find((s) => s.id === id);
  if (!target) return;
  state.activeScenarioId = target.id;
  state.programs = target.programs;
  state.compareCodes = target.compareCodes;
  state.targetRank = target.targetRank;
  ui.selectedMapCity = null;
  saveState();
  renderAll();
}

async function createScenario({ duplicateCurrent = false } = {}) {
  const defaultName = duplicateCurrent
    ? `${getActiveScenario().name} (Kopya)`
    : `Plan ${String.fromCharCode(65 + (state.scenarios.length % 26))}`;
  const res = await applePrompt({
    title: duplicateCurrent ? 'Planı Kopyala' : 'Yeni Senaryo Oluştur',
    message: 'Tercih senaryona kısa bir ad ver (ör. İstanbul Ağırlıklı).',
    fields: [{ id: 'name', label: 'Senaryo Adı', value: defaultName, placeholder: 'Plan B' }],
    confirmLabel: 'Oluştur',
  });
  const name = res?.name?.trim();
  if (!name) return;
  syncActiveScenarioPointers();
  const cur = getActiveScenario();
  const id = `sc-${Date.now()}`;
  const next = {
    id,
    name,
    targetRank: cur.targetRank,
    programs: duplicateCurrent ? structuredClone(cur.programs) : [],
    compareCodes: duplicateCurrent ? [...cur.compareCodes] : [],
  };
  state.scenarios.push(next);
  switchScenario(id);
  showToast(`"${next.name}" senaryosu oluşturuldu.`, 'success');
}

async function renameActiveScenario() {
  const cur = getActiveScenario();
  const res = await applePrompt({
    title: 'Senaryoyu Yeniden Adlandır',
    fields: [{ id: 'name', label: 'Yeni Ad', value: cur.name, placeholder: 'Plan A' }],
    confirmLabel: 'Kaydet',
  });
  const name = res?.name?.trim();
  if (!name) return;
  cur.name = name;
  saveState();
  renderAll();
  showToast('Senaryo adı güncellendi.', 'success');
}

async function deleteActiveScenario() {
  if (state.scenarios.length <= 1) {
    showToast('En az bir senaryo kalmalıdır.', 'error');
    return;
  }
  const cur = getActiveScenario();
  const ok = await appleConfirm({
    title: `"${cur.name}" silinsin mi?`,
    message: `Bu senaryodaki ${cur.programs.length} tercih kalıcı olarak kaldırılır.`,
    confirmLabel: 'Sil',
    destructive: true,
  });
  if (!ok) return;
  state.scenarios = state.scenarios.filter((s) => s.id !== cur.id);
  switchScenario(state.scenarios[0].id);
  showToast(`"${cur.name}" silindi.`);
}

// ============================================================================
// Persistence & Cloud Sync
// ============================================================================
function loadLocalState() {
  try {
    const raw = localStorage.getItem(getCurrentStateKey());
    if (!raw) return normalizeState(null);
    return normalizeState(JSON.parse(raw));
  } catch {
    return normalizeState(null);
  }
}

function isStateMeaningful(st) {
  if (!st) return false;
  const hasProgs = (st.programs?.length || 0) > 0 || (st.scenarios || []).some((sc) => (sc.programs?.length || 0) > 0);
  const hasAbroad = (st.abroadPrograms?.length || 0) > 0;
  const hasExams = (st.examHistory?.length || 0) > 0;
  const hasSnaps = (st.snapshots?.length || 0) > 0;
  const mn = st.myNets || {};
  const hasNets =
    mn.obp != null ||
    mn.ydt != null ||
    Object.values(mn.tyt || {}).some((v) => v != null) ||
    Object.values(mn.ayt || {}).some((v) => v != null);
  return hasProgs || hasAbroad || hasExams || hasSnaps || hasNets;
}

function saveState({ triggerCloud = true } = {}) {
  if (ui.readOnlyShare) return; // Never overwrite local/cloud state in read-only share mode
  syncActiveScenarioPointers();
  state.updatedAt = new Date().toISOString();
  localStorage.setItem(getCurrentStateKey(), JSON.stringify(state));
  if (triggerCloud) {
    scheduleCloudPush();
  }
}

function updateSyncIndicator(status, label) {
  ui.syncStatus = status;
  ui.syncMessage = label;
  const dotClass = 'status-dot' + (status === 'synced' ? ' synced' : status === 'syncing' ? ' syncing' : status === 'error' ? ' error' : '');
  const el = document.getElementById('syncDot');
  if (el) el.className = dotClass;
  const lbl = document.getElementById('syncLabel');
  if (lbl) lbl.textContent = label;
}

const PENDING_OFFLINE_SYNC_KEY = 'tercihatlas_pending_sync_v1';

function markPendingOfflineSync(pending) {
  try {
    if (pending) localStorage.setItem(PENDING_OFFLINE_SYNC_KEY, '1');
    else localStorage.removeItem(PENDING_OFFLINE_SYNC_KEY);
  } catch {
    /* ignore */
  }
}

function hasPendingOfflineSync() {
  try {
    return localStorage.getItem(PENDING_OFFLINE_SYNC_KEY) === '1';
  } catch {
    return false;
  }
}

function scheduleCloudPush() {
  if (!authUser?.uid || ui.readOnlyShare) return;
  clearTimeout(syncTimer);
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    markPendingOfflineSync(true);
    updateSyncIndicator('error', 'Çevrimdışı · Kaydedildi');
    return;
  }
  updateSyncIndicator('syncing', 'Eşitleniyor');
  syncTimer = setTimeout(() => syncPushNow({ silent: true }), 450);
}

function isFirebaseSyncBlockedLocally() {
  return false; // Authenticated writes are strictly isolated to users/{uid}; guest mode never writes to cloud
}

async function syncPushNow({ silent = false } = {}) {
  if (ui.readOnlyShare) return false;
  if (!authUser?.uid) {
    updateSyncIndicator('local', 'Yalnızca Cihazda');
    return false;
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    markPendingOfflineSync(true);
    updateSyncIndicator('error', 'Çevrimdışı · Kaydedildi');
    return false;
  }
  try {
    syncActiveScenarioPointers();
    updateSyncIndicator('syncing', 'Eşitleniyor');
    const env = await pushUserStateToCloud(authUser.uid, state);
    ui.lastSyncedAt = env.updatedAt || new Date().toISOString();
    markPendingOfflineSync(false);
    updateSyncIndicator('synced', 'Bulut Aktif');
    if (!silent) showToast('Verilerin bulut hesabına kaydedildi.', 'success');
    return true;
  } catch (err) {
    markPendingOfflineSync(true);
    updateSyncIndicator('error', 'Çevrimdışı');
    if (!silent) showToast(err.message || 'Bulut bağlantısı başarısız.', 'error');
    return false;
  }
}

function healMissingProgramUniversityIds({ pushIfHealed = false } = {}) {
  const atlas = getCachedEaAtlas();
  if (!atlas) return false;
  let healed = false;
  const codeRemap = new Map();
  const staffSum = (s) => (s?.prof || 0) + (s?.doc || 0) + (s?.drOgr || 0) + (s?.arGor || 0);

  const patchList = (arr) => {
    if (!Array.isArray(arr)) return;
    for (const p of arr) {
      if (!p) continue;
      const official = resolveOfficialProgramFromAtlas(p);
      if (!p.universityId) {
        const uid = official?.universityId || resolveUniversityIdFromAtlas(p);
        if (uid) {
          p.universityId = uid;
          healed = true;
        }
      }
      if (!official) continue;

      const full = eaAtlasProgramToFullProgram(official, atlas.conditions || {});
      if (!full) continue;

      // Fix invalid/legacy code (not found in official byCode) to the real 9-digit ÖSYM code
      if (p.code && !atlas.byCode?.has(String(p.code)) && full.code && full.code !== p.code) {
        codeRemap.set(String(p.code), full.code);
        p.code = full.code;
        healed = true;
      }

      if (full.universityType && p.universityType !== full.universityType) {
        p.universityType = full.universityType;
        healed = true;
      }
      if (full.faculty && !p.faculty) {
        p.faculty = full.faculty;
        healed = true;
      }
      if (full.district && !p.district) {
        p.district = full.district;
        healed = true;
      }
      if (Number.isFinite(Number(full.tuition)) && Number(full.tuition) > 0 && Number(p.tuition) !== Number(full.tuition)) {
        p.tuition = full.tuition;
        healed = true;
      }
      if (full.tuitionEur && p.tuitionEur !== full.tuitionEur) {
        p.tuitionEur = full.tuitionEur;
        healed = true;
      }
      if (!Array.isArray(p.history) || p.history.length === 0) {
        if (full.history?.length) {
          p.history = full.history;
          p.latestYear = full.latestYear;
          p.latestRank = full.latestRank;
          p.latestScore = full.latestScore;
          p.quota = full.quota;
          p.placed = full.placed;
          p.rankTrendDelta = full.rankTrendDelta;
          healed = true;
        }
      }
      if (p.placed == null && full.placed != null) {
        p.placed = full.placed;
        healed = true;
      }
      if (!Array.isArray(p.nets) || p.nets.length === 0) {
        if (full.nets?.length) {
          p.nets = full.nets;
          healed = true;
        }
      }
      if (staffSum(p.academicStaff) === 0 && staffSum(full.academicStaff) > 0) {
        p.academicStaff = { ...full.academicStaff };
        healed = true;
      }
      if (!Array.isArray(p.conditions) || p.conditions.length === 0) {
        if (full.conditions?.length) {
          p.conditions = full.conditions;
          healed = true;
        }
      }
      if (!p.accreditation && full.accreditation) {
        p.accreditation = full.accreditation;
        healed = true;
      }
      if (!p.yokAtlasUrl && full.yokAtlasUrl) {
        p.yokAtlasUrl = full.yokAtlasUrl;
        healed = true;
      }
    }
  };

  patchList(state.programs);
  if (Array.isArray(state.scenarios)) {
    for (const sc of state.scenarios) patchList(sc?.programs);
  }
  if (codeRemap.size) {
    if (Array.isArray(state.compareCodes)) {
      state.compareCodes = [...new Set(state.compareCodes.map((c) => codeRemap.get(String(c)) || c))];
    }
    if (ui.drawerCode && codeRemap.has(String(ui.drawerCode))) {
      ui.drawerCode = codeRemap.get(String(ui.drawerCode));
    }
  }

  if (healed) {
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(getCurrentStateKey(), JSON.stringify(state));
    } catch {
      /* ignore quota */
    }
    if (pushIfHealed && !ui.readOnlyShare && authUser?.uid) {
      scheduleCloudPush();
    }
  }
  return healed;
}

function startRealtimeFirebaseSync({ skipInitialReconcile = false } = {}) {
  if (ui.readOnlyShare) return;
  if (!authUser?.uid) {
    stopFirebaseLiveSync();
    updateSyncIndicator('local', 'Yalnızca Cihazda');
    return;
  }
  startUserLiveSync({
    uid: authUser.uid,
    skipInitialReconcile,
    getLocalState: () => {
      syncActiveScenarioPointers();
      return state;
    },
    isLocalMeaningful: isStateMeaningful,
    onRemoteState: (remoteData, meta) => {
      state = normalizeState(remoteData);
      syncMistakesFromStateIfNeeded();
      healMissingProgramUniversityIds({ pushIfHealed: true });
      localStorage.setItem(getCurrentStateKey(), JSON.stringify(state));
      ui.lastSyncedAt = meta?.updatedAt || new Date().toISOString();
      updateTopbarProfileBadge();
      renderAll();
      if (ui.drawerCode) renderDrawer();
      if (!meta?.initial) {
        showToast('Diğer cihazdaki değişiklik canlı eşitlendi.', 'success');
      }
    },
    onStatus: (status, label) => {
      if (status === 'synced') ui.lastSyncedAt = ui.lastSyncedAt || new Date().toISOString();
      updateSyncIndicator(status, label);
      if (ui.tab === 'settings') renderAll();
    },
  });
}

// ============================================================================
// Theme (Light / OLED Dark / System), macOS Accent Color & Floating Pill Toast
// ============================================================================
let systemDarkMq = null;

function getSavedThemePref() {
  const saved = localStorage.getItem(THEME_STORAGE);
  return saved === 'dark' || saved === 'system' || saved === 'light' ? saved : 'light';
}

function initTheme() {
  const savedTheme = getSavedThemePref();
  const savedAccent = localStorage.getItem(ACCENT_STORAGE) || 'blue';
  const savedSurface = localStorage.getItem(SURFACE_STORAGE) || 'classic';
  applyThemeMode(savedTheme);
  applyAccent(savedAccent);
  applySurfaceStyle(savedSurface);
  if (!systemDarkMq && typeof window !== 'undefined' && window.matchMedia) {
    systemDarkMq = window.matchMedia('(prefers-color-scheme: dark)');
    systemDarkMq.addEventListener?.('change', () => {
      if (getSavedThemePref() === 'system') applyThemeMode('system');
    });
  }
}

function applyThemeMode(mode = getSavedThemePref()) {
  const pref = mode === 'dark' || mode === 'system' ? mode : 'light';
  localStorage.setItem(THEME_STORAGE, pref);
  const sysDark = typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const effective = pref === 'system' ? (sysDark ? 'dark' : 'light') : pref;
  const isDark = effective === 'dark';
  document.documentElement.setAttribute('data-theme', effective);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', isDark ? '#000000' : '#F2F2F7');
  const statusMeta = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
  if (statusMeta) statusMeta.setAttribute('content', isDark ? 'black-translucent' : 'default');
  setNativeStatusBarTheme(isDark);
  initSlidingSegmentedControls();
}

function applyAccent(accent) {
  const valid = ['blue', 'indigo', 'purple', 'rose', 'orange', 'green', 'graphite'];
  const chosen = valid.includes(accent) ? accent : 'blue';
  localStorage.setItem(ACCENT_STORAGE, chosen);
  if (chosen === 'blue') {
    document.documentElement.removeAttribute('data-accent');
  } else {
    document.documentElement.setAttribute('data-accent', chosen);
  }
  document.querySelectorAll('#accentSwatches [data-accent-pick]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.accentPick === chosen);
  });
}

function applySurfaceStyle(surface) {
  const valid = ['classic', 'aurora', 'contrast'];
  const chosen = valid.includes(surface) ? surface : 'classic';
  localStorage.setItem(SURFACE_STORAGE, chosen);
  if (chosen === 'classic') {
    document.documentElement.removeAttribute('data-surface');
  } else {
    document.documentElement.setAttribute('data-surface', chosen);
  }
  document.querySelectorAll('#surfaceStyleSegmented [data-surface-pick]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.surfacePick === chosen);
  });
  initSlidingSegmentedControls();
}

function setPresentationMode(enabled) {
  document.body.classList.toggle('presentation-mode', Boolean(enabled));
  renderCompareDock();
  if (enabled) {
    showToast('Sunum modu açıldı. Çıkmak için sağ üstteki Çık veya Esc kullan.', 'info');
  }
}

function closeAppearancePopover() {
  const pop = document.getElementById('appearancePopover');
  if (!pop) return;
  pop.classList.remove('open');
  pop.setAttribute('aria-hidden', 'true');
}

function syncHapticsUI() {
  const on = isHapticsEnabled();
  document.querySelectorAll('#hapticsSegmented [data-haptics-pick]').forEach((btn) => {
    btn.classList.toggle('active', (btn.dataset.hapticsPick === 'on') === on);
  });
}

function syncLiveActivityUI() {
  const on = isLiveActivityEnabled();
  document.querySelectorAll('#liveActivitySegmented [data-live-pick]').forEach((btn) => {
    btn.classList.toggle('active', (btn.dataset.livePick === 'on') === on);
  });
}

function updateCollapsedBrandTitle() {
  const lbl = document.getElementById('brandCollapsedLabel');
  if (!lbl) return;
  if (ui.tab === 'settings') {
    lbl.textContent = 'Ayarlar';
  } else if (ui.tab === 'compare') {
    lbl.textContent = `Karşılaştır · ${state.compareCodes.length}/4`;
  } else if (ui.tab === 'analysis') {
    const names = {
      overview: 'Analiz',
      calculator: 'Puan Hesapla',
      progression: 'Gelişim',
      discover: 'Keşfet',
      decision: 'Karar Skoru',
      map: 'Harita',
      simulator: 'Simülatör',
      cost: 'Maliyet',
      timeline: 'Takvim',
    };
    lbl.textContent = names[ui.analysisSubTab] || 'Analiz';
  } else {
    lbl.textContent = `Tercihlerim · ${state.programs.length}/24`;
  }
}

function performUndo() {
  const snap = popUndoSnapshot();
  if (!snap) {
    showToast('Geri alınacak işlem yok.');
    return false;
  }
  const prevRects = captureProgramRects();
  state.programs = snap.programs;
  state.compareCodes = snap.compareCodes;
  if (snap.targetRank !== undefined) state.targetRank = snap.targetRank;
  saveState();
  renderAll();
  animateProgramFlip(prevRects);
  playHapticTick('commit');
  showToast(`Geri alındı: ${snap.label}`, 'success');
  return true;
}

function showUndoToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  playHapticTick('tick');
  while (container.children.length >= 2) container.firstElementChild?.remove();

  const el = document.createElement('div');
  el.className = 'toast dynamic-island-toast toast-undo';
  el.innerHTML = `
    <span class="undo-ring-wrap" aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="2.4"/>
        <circle class="undo-ring-progress" cx="12" cy="12" r="9" fill="none" stroke="var(--accent)" stroke-width="2.4"
          stroke-linecap="round" stroke-dasharray="56.55" stroke-dashoffset="0" transform="rotate(-90 12 12)"/>
      </svg>
    </span>
    <span class="toast-msg">${escapeHtml(message)}</span>
    <button class="undo-pill-btn" type="button">Geri Al</button>
  `;
  container.appendChild(el);

  let dismissed = false;
  let timerId = null;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    if (timerId) clearTimeout(timerId);
    el.classList.add('toast-leaving');
    setTimeout(() => el.remove(), 250);
  };

  el.querySelector('.undo-pill-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    dismiss();
    performUndo();
  });

  timerId = setTimeout(dismiss, 5200);
}

function openQuickLook(code) {
  const p = state.programs.find((item) => item.code === code);
  const overlay = document.getElementById('quickLookOverlay');
  const host = document.getElementById('quickLookHost');
  if (!p || !overlay || !host) return;

  ui.quickLookCode = code;
  const idx = state.programs.findIndex((item) => item.code === code);
  const proj = compute2027Projection(p);
  const gap = compareWithMyNets(p, state.myNets);
  const isCompared = state.compareCodes.includes(code);

  host.innerHTML = renderQuickLookHtml(p, {
    proj,
    gap,
    trendHtml: renderTrendBadge(p),
    isCompared,
    orderIndex: idx,
    readOnlyShare: ui.readOnlyShare,
  });

  document.getElementById('closeQuickLookBtn')?.addEventListener('click', closeQuickLook);
  document.getElementById('qlOpenDrawerBtn')?.addEventListener('click', () => {
    closeQuickLook();
    openDrawer(code);
  });
  document.getElementById('qlCompareBtn')?.addEventListener('click', () => {
    toggleCompare(code);
    openQuickLook(code);
  });
  document.getElementById('qlMoveTopBtn')?.addEventListener('click', () => {
    closeQuickLook();
    moveProgramToTop(code);
  });

  playHapticTick('step');
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
}

function closeQuickLook() {
  ui.quickLookCode = null;
  const overlay = document.getElementById('quickLookOverlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
}

function renderCompareDock() {
  const dock = document.getElementById('compareDock');
  if (!dock) return;
  const selected = state.compareCodes.map((c) => state.programs.find((p) => p.code === c)).filter(Boolean);
  const eaDockActive = ui.region === 'TR' && ui.tab === 'preferences' && ui.eaCompareCodes.length > 0;
  const shouldShow =
    selected.length >= 1 &&
    ui.region === 'TR' &&
    ui.tab !== 'compare' &&
    !ui.selectMode &&
    !eaDockActive &&
    !document.body.classList.contains('presentation-mode');

  if (!shouldShow) {
    dock.classList.remove('open');
    dock.setAttribute('aria-hidden', 'true');
    return;
  }

  dock.innerHTML = renderCompareDockHtml(selected);
  dock.classList.add('open');
  dock.setAttribute('aria-hidden', 'false');

  dock.querySelectorAll('[data-dock-remove]').forEach((btn) => {
    btn.addEventListener('click', () => toggleCompare(btn.dataset.dockRemove));
  });
  document.getElementById('cmpDockGoBtn')?.addEventListener('click', () => {
    ui.region = 'TR';
    ui.tab = 'compare';
    ui.compareMode = 'programs';
    renderAll();
  });
  document.getElementById('cmpDockClearBtn')?.addEventListener('click', () => {
    state.compareCodes = [];
    saveState();
    renderAll();
  });
}

let standbyCtrl = null;

function ensureStandbyController() {
  if (!standbyCtrl) {
    standbyCtrl = createStandbyController({
      getState: () => state,
      compareWithMyNets,
      onToast: showToast,
    });
  }
  return standbyCtrl;
}

function openStandbyMode(opts = {}) {
  ensureStandbyController().open(opts);
}

function closeStandbyMode() {
  standbyCtrl?.close();
}

function openStageManager() {
  const overlay = document.getElementById('stageManagerOverlay');
  const host = document.getElementById('stageManagerHost');
  if (!overlay || !host) return;
  host.innerHTML = renderStageManagerHtml(state);
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  playHapticTick('step');

  host.querySelector('#closeStageManagerBtn')?.addEventListener('click', closeStageManager);
  host.querySelectorAll('[data-stage-switch]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.stageSwitch;
      closeStageManager();
      if (id !== state.activeScenarioId) {
        switchScenario(id);
        playHapticTick('commit');
      }
    });
  });
  host.querySelectorAll('[data-stage-pick]').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      const id = card.dataset.stagePick;
      closeStageManager();
      if (id !== state.activeScenarioId) {
        switchScenario(id);
        playHapticTick('commit');
      }
    });
  });
  host.querySelectorAll('[data-stage-dup]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.stageDup;
      if (id !== state.activeScenarioId) switchScenario(id);
      closeStageManager();
      createScenario({ duplicateCurrent: true });
    });
  });
  host.querySelector('#stageNewScenarioBtn')?.addEventListener('click', () => {
    closeStageManager();
    createScenario({ duplicateCurrent: false });
  });
}

function closeStageManager() {
  const overlay = document.getElementById('stageManagerOverlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
}

function openSplitView(leftCode = null, rightCode = null) {
  if (state.programs.length < 2) {
    showToast('Split View için listende en az 2 tercih olmalı.', 'info');
    return;
  }
  const overlay = document.getElementById('splitViewOverlay');
  const host = document.getElementById('splitViewHost');
  if (!overlay || !host) return;

  const first = leftCode || ui.splitLeftCode || state.compareCodes[0] || state.programs[0].code;
  const second =
    rightCode ||
    (ui.splitRightCode && ui.splitRightCode !== first ? ui.splitRightCode : null) ||
    state.compareCodes.find((c) => c !== first) ||
    state.programs.find((p) => p.code !== first)?.code ||
    state.programs[0].code;

  ui.splitLeftCode = first;
  ui.splitRightCode = second;

  const renderSplit = () => {
    const prevPanes = Array.from(host.querySelectorAll('.split-pane')).map((el) => el.scrollTop);
    host.innerHTML = renderSplitViewHtml(state.programs, ui.splitLeftCode, ui.splitRightCode, {
      myNets: state.myNets,
      compute2027Projection,
      compareWithMyNets,
    });
    const newPanes = host.querySelectorAll('.split-pane');
    prevPanes.forEach((top, i) => {
      if (top > 0 && newPanes[i]) newPanes[i].scrollTop = top;
    });
    host.querySelector('#closeSplitViewBtn')?.addEventListener('click', closeSplitView);
    host.querySelectorAll('[data-split-select]').forEach((sel) => {
      sel.addEventListener('change', () => {
        if (sel.dataset.splitSelect === 'left') ui.splitLeftCode = sel.value;
        else ui.splitRightCode = sel.value;
        playHapticTick('step');
        renderSplit();
      });
    });
    bindSplitDivider(host.querySelector('#splitViewStage'), host.querySelector('#splitViewDivider'));
  };

  renderSplit();
  playHapticTick('commit');
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
}

function closeSplitView() {
  const overlay = document.getElementById('splitViewOverlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
}

function cycleProgramRisk(code) {
  const p = state.programs.find((item) => item.code === code);
  if (!p) return;
  const order = ['hayal', 'hedef', 'guvenli'];
  const next = order[(order.indexOf(p.risk || 'hedef') + 1) % order.length];
  p.risk = next;
  saveState();
  renderAll();
  playHapticTick('step');
  showToast(`${p.university} → ${RISK_META[next].label} olarak güncellendi.`, 'success');
}

// Feature 2 (v38): Live #1 University Adaptive Mesh Gradient Atmosphere
let lastAmbientUniKey = '';
function applyTopUniAmbientMesh() {
  const rootEl = document.documentElement;
  if (!ui.widgetPrefs?.ambientMesh || !state.programs?.length) {
    rootEl.removeAttribute('data-ambient-uni');
    rootEl.style.removeProperty('--ambient-uni-rgb');
    lastAmbientUniKey = '';
    return;
  }
  const top = state.programs[0];
  const logoSrc = getProgramLogoUrl(top);
  const key = `${top.universityId || top.code}:${logoSrc || ''}`;
  if (key === lastAmbientUniKey && rootEl.getAttribute('data-ambient-uni') === '1') return;
  lastAmbientUniKey = key;

  if (!logoSrc) {
    rootEl.removeAttribute('data-ambient-uni');
    return;
  }
  extractLogoAmbientColor(logoSrc)
    .then((col) => {
      if (!col?.rgb || !ui.widgetPrefs?.ambientMesh) return;
      rootEl.style.setProperty('--ambient-uni-rgb', col.rgb);
      rootEl.setAttribute('data-ambient-uni', '1');
    })
    .catch(() => {});
}

// Feature 8 (v38): iOS Dashboard Widget Studio Modal
function openWidgetStudio() {
  closeAppearancePopover();
  const overlay = document.getElementById('widgetStudioModalOverlay');
  const body = document.getElementById('widgetStudioModalBody');
  if (!overlay || !body) return;

  const renderStudio = () => {
    withPreservedModalScroll(body, () => {
      body.innerHTML = renderWidgetStudioModalHtml(ui.widgetPrefs);
    });
    body.querySelectorAll('[data-widget-toggle]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const k = inp.dataset.widgetToggle;
        ui.widgetPrefs = saveWidgetPrefs({ ...ui.widgetPrefs, [k]: inp.checked });
        if (k === 'liveActivity') {
          setLiveActivityEnabled(inp.checked);
          syncLiveActivityUI();
        }
        playHapticTick('step');
        applyTopUniAmbientMesh();
        renderAll();
      });
    });
    body.querySelector('#resetWidgetPrefsBtn')?.addEventListener('click', () => {
      ui.widgetPrefs = saveWidgetPrefs({ ...DEFAULT_WIDGET_PREFS });
      setLiveActivityEnabled(true);
      syncLiveActivityUI();
      playHapticTick('commit');
      applyTopUniAmbientMesh();
      renderStudio();
      renderAll();
      showToast('Ana ekran widget düzeni varsayılana sıfırlandı.', 'success');
    });
    body.querySelector('#doneWidgetStudioBtn')?.addEventListener('click', closeWidgetStudio);
  };

  renderStudio();
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
}

function closeWidgetStudio() {
  const overlay = document.getElementById('widgetStudioModalOverlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
}

// Feature 3 (v143): All-YKS 24-Slot Official ÖSYM Balanced Draft Preference Builder (21,493 Programs, 0ms)
let wizardPreviewItems = null;
let wizardSelectedCodes = new Set();
function requirePro(featureLabel) {
  return guardProFeature(featureLabel, {
    playHapticFn: playHapticTick,
    showToastFn: showToast,
    onOpenPrivacy: () => {
      ui.tab = 'settings';
      renderAll();
      document.getElementById('settingsPrivacyBtn')?.click();
    },
    onEntitlementChange: () => renderAll(),
  });
}

function openWizardModal(presetMode = null) {
  if (!requirePro('24’lü Resmi ÖSYM Taslak Sihirbazı')) return;
  const overlay = document.getElementById('wizardModalOverlay');
  const body = document.getElementById('wizardModalBody');
  const titleEl = document.getElementById('wizardModalTitle');
  if (!overlay || !body) return;
  if (titleEl) titleEl.textContent = '24’lü ÖSYM Taslak Liste Sihirbazı';

  const activePt =
    (ui.eaAtlasFilters?.scoreType && ui.eaAtlasFilters.scoreType !== 'ALL' ? ui.eaAtlasFilters.scoreType : null) ||
    state.preferredScoreType ||
    state.programs[0]?.scoreType ||
    'EA';

  const draftForm = {
    scoreType: ['EA', 'SAY', 'SÖZ', 'DİL', 'TYT'].includes(activePt) ? activePt : 'EA',
    targetRank: state.targetRank || 25000,
    budget: 'all',
    selectedDepts: [],
    deptQuery: '',
    cities: [],
    strategy: presetMode === 'safety' ? 'safe' : 'balanced',
  };
  wizardPreviewItems = null;
  wizardSelectedCodes = new Set();

  const renderWizard = (busy = false) => {
    withPreservedModalScroll(body, () => {
      body.innerHTML = renderDraft24ModalHtml(draftForm, wizardPreviewItems, wizardSelectedCodes, busy, escapeHtml);
    });
    initSlidingSegmentedControls();

    body.querySelectorAll('[data-d24-pt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draftForm.scoreType = btn.dataset.d24Pt || 'EA';
        draftForm.selectedDepts = [];
        wizardPreviewItems = null;
        wizardSelectedCodes = new Set();
        playHapticTick('step');
        renderWizard();
      });
    });

    body.querySelectorAll('[data-d24-dept]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = btn.dataset.d24Dept;
        if (!d) return;
        const idx = draftForm.selectedDepts.indexOf(d);
        if (idx === -1) draftForm.selectedDepts.push(d);
        else draftForm.selectedDepts.splice(idx, 1);
        playHapticTick('step');
        renderWizard();
      });
    });

    body.querySelectorAll('[data-d24-city]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const c = btn.dataset.d24City;
        if (!c) return;
        const idx = draftForm.cities.indexOf(c);
        if (idx === -1) draftForm.cities.push(c);
        else draftForm.cities.splice(idx, 1);
        playHapticTick('step');
        renderWizard();
      });
    });

    body.querySelectorAll('[data-d24-strat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draftForm.strategy = btn.dataset.d24Strat || 'balanced';
        playHapticTick('step');
        renderWizard();
      });
    });

    body.querySelector('#d24RankInput')?.addEventListener('input', (e) => {
      const v = Number(e.target.value);
      if (Number.isFinite(v) && v > 0) draftForm.targetRank = Math.round(v);
    });
    body.querySelector('#d24BudgetSelect')?.addEventListener('change', (e) => {
      draftForm.budget = e.target.value || 'all';
    });
    body.querySelector('#d24DeptQuery')?.addEventListener('input', (e) => {
      draftForm.deptQuery = e.target.value || '';
    });

    body.querySelector('#draft24Form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      draftForm.targetRank = Math.max(1, Number(body.querySelector('#d24RankInput')?.value) || draftForm.targetRank || 25000);
      draftForm.budget = body.querySelector('#d24BudgetSelect')?.value || 'all';
      draftForm.deptQuery = body.querySelector('#d24DeptQuery')?.value.trim() || '';
      renderWizard(true);
      try {
        const atlas = await loadEaAtlas();
        wizardPreviewItems = generate24OsymDraftPlan(atlas, draftForm);
        wizardSelectedCodes = new Set(wizardPreviewItems.map((p) => p.code));
        playHapticTick('commit');
      } catch {
        wizardPreviewItems = [];
        wizardSelectedCodes = new Set();
      }
      renderWizard(false);
    });

    body.querySelectorAll('[data-d24-toggle]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const code = chk.dataset.d24Toggle;
        if (chk.checked) wizardSelectedCodes.add(code);
        else wizardSelectedCodes.delete(code);
        renderWizard();
      });
    });

    const buildSelectedPrograms = () => {
      const atlas = getCachedEaAtlas();
      const condDict = atlas?.conditions || {};
      return (wizardPreviewItems || [])
        .filter((item) => wizardSelectedCodes.has(item.code))
        .map((item) => {
          const full = eaAtlasProgramToFullProgram(item, condDict) || structuredClone(item);
          return {
            ...full,
            risk: item._draftRisk || suggestRisk(full.latestRank, draftForm.targetRank),
            rating: 0,
            subRatings: {},
            pros: [],
            cons: [],
            notes: '',
            checklist: {},
            links: [],
            questions: [],
            addedAt: new Date().toISOString(),
          };
        });
    };

    body.querySelector('#d24SaveNewScenarioBtn')?.addEventListener('click', () => {
      const chosen = buildSelectedPrograms();
      if (!chosen.length) return;
      const newId = `wiz-${Date.now()}`;
      const labelBase = draftForm.selectedDepts[0] || draftForm.deptQuery.split(',')[0]?.trim() || draftForm.scoreType;
      const planName = `${labelBase} (${formatRank(draftForm.targetRank)})`.slice(0, 32);
      state.scenarios.push({
        id: newId,
        name: planName,
        targetRank: draftForm.targetRank,
        programs: chosen,
        compareCodes: [],
      });
      state.activeScenarioId = newId;
      state.targetRank = draftForm.targetRank;
      state.preferredScoreType = draftForm.scoreType;
      state.programs = chosen;
      state.compareCodes = [];
      saveState();
      closeWizardModal();
      ui.region = 'TR';
      ui.tab = 'preferences';
      renderAll();
      playHapticTick('commit');
      showToast(`"${planName}" 24’lü taslak planı oluşturuldu (${chosen.length} bölüm)!`, 'success');
    });

    body.querySelector('#d24AppendActiveBtn')?.addEventListener('click', () => {
      const chosen = buildSelectedPrograms();
      if (!chosen.length) return;
      pushUndoSnapshot('24’lü sihirbaz ekleme', state);
      let added = 0;
      const existing = new Set(state.programs.map((p) => p.code));
      for (const prog of chosen) {
        if (!existing.has(prog.code)) {
          state.programs.push(prog);
          existing.add(prog.code);
          added++;
        }
      }
      saveState();
      closeWizardModal();
      ui.region = 'TR';
      ui.tab = 'preferences';
      renderAll();
      playHapticTick('commit');
      showUndoToast(`${added} bölüm aktif tercih listene eklendi.`);
    });
  };

  renderWizard();
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
}

function closeWizardModal() {
  const overlay = document.getElementById('wizardModalOverlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
}

// Feature 5 (v39): Pairwise Tournament Ranker ("Hangisi Üste Yazılmalı?")
function openTournamentModal() {
  if (ui.readOnlyShare) return;
  if (state.programs.length < 2) {
    showToast('Turnuva sıralayıcı için listende en az 2 tercih olmalı.', 'info');
    return;
  }
  const overlay = document.getElementById('tournamentModalOverlay');
  const body = document.getElementById('tournamentModalBody');
  if (!overlay || !body) return;

  ui.tournamentEngine = createTournamentEngine(state.programs);

  const renderTour = () => {
    withPreservedModalScroll(body, () => {
      body.innerHTML = renderTournamentModalHtml(ui.tournamentEngine);
    });
    body.querySelectorAll('[data-tour-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playHapticTick('step');
        ui.tournamentEngine.choose(btn.dataset.tourPick);
        if (ui.tournamentEngine.done) playHapticTick('commit');
        renderTour();
      });
    });
    body.querySelector('#tourRestartBtn')?.addEventListener('click', () => {
      ui.tournamentEngine = createTournamentEngine(state.programs);
      renderTour();
    });
    body.querySelector('#tourApplyOrderBtn')?.addEventListener('click', () => {
      const sorted = ui.tournamentEngine?.sorted || [];
      if (!sorted.length) return;
      pushUndoSnapshot('Turnuva Sıralaması', state);
      const prevRects = captureProgramRects();
      const map = new Map(state.programs.map((p) => [p.code, p]));
      state.programs = sorted.map((it) => map.get(it.code)).filter(Boolean);
      ui.sortBy = 'manual';
      saveState();
      closeTournamentModal();
      closeInterviewModal();
      ui.region = 'TR';
      ui.tab = 'preferences';
      renderAll();
      animateProgramFlip(prevRects);
      playHapticTick('commit');
      showUndoToast('Turnuva öncelik sırası tercih listene uygulandı.');
    });
  };

  renderTour();
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
}

function closeTournamentModal() {
  ui.tournamentEngine = null;
  const overlay = document.getElementById('tournamentModalOverlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
}

// ============================================================================
// v51: AI Tercih Mülakatı (5-Question Indecision Solver -> Auto Decision Matrix)
// ============================================================================
const interviewUi = {
  selectedCodes: [],
  answers: {},
  extraNote: '',
  step: 'setup',
  streaming: false,
  rawReply: '',
  applied: false,
  abortCtrl: null,
};

function renderInterviewModal() {
  const body = document.getElementById('interviewModalBody');
  if (!body) return;

  withPreservedModalScroll(body, () => {
    body.innerHTML = renderInterviewModalHtml({
      programs: state.programs,
      selectedCodes: interviewUi.selectedCodes,
      answers: interviewUi.answers,
      extraNote: interviewUi.extraNote,
      step: interviewUi.step,
      streaming: interviewUi.streaming,
      rawReply: interviewUi.rawReply,
      renderAiMarkdown,
      applied: interviewUi.applied,
    });
  });

  body.querySelectorAll('[data-iv-prog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.ivProg;
      if (interviewUi.selectedCodes.includes(code)) {
        interviewUi.selectedCodes = interviewUi.selectedCodes.filter((c) => c !== code);
      } else {
        if (interviewUi.selectedCodes.length >= 4) {
          showToast('En fazla 4 bölüm seçebilirsin.', 'info');
          return;
        }
        interviewUi.selectedCodes = [...interviewUi.selectedCodes, code];
      }
      playHapticTick('step');
      renderInterviewModal();
    });
  });

  body.querySelectorAll('[data-iv-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      interviewUi.answers[btn.dataset.ivQ] = btn.dataset.ivOpt;
      playHapticTick('step');
      renderInterviewModal();
    });
  });

  body.querySelector('#interviewExtraNoteInput')?.addEventListener('input', (e) => {
    interviewUi.extraNote = e.target.value;
  });

  body.querySelector('#interviewRunAiBtn')?.addEventListener('click', runInterviewAiAnalysis);

  body.querySelector('#interviewRestartBtn')?.addEventListener('click', () => {
    interviewUi.abortCtrl?.abort();
    interviewUi.streaming = false;
    interviewUi.step = 'setup';
    interviewUi.applied = false;
    renderInterviewModal();
  });

  body.querySelector('#interviewApplyMatrixBtn')?.addEventListener('click', () => {
    const { matrixResult } = parseInterviewMatrixResult(interviewUi.rawReply);
    if (!matrixResult?.scores) return;

    let updatedCount = 0;
    for (const code of interviewUi.selectedCodes) {
      const prog = state.programs.find((p) => p.code === code);
      const sc = matrixResult.scores[code];
      if (prog && sc) {
        prog.matrixScores = { city: sc.city, campus: sc.campus, interest: sc.interest };
        updatedCount += 1;
      }
    }

    if (updatedCount > 0) {
      state.compareCodes = interviewUi.selectedCodes.slice(0, 4);
      saveState();
      interviewUi.applied = true;
      playHapticTick('commit');
      closeInterviewModal();
      ui.region = 'TR';
      ui.tab = 'compare';
      ui.compareMode = 'programs';
      renderAll();
      showToast(`${updatedCount} bölümün Karar Matrisi puanı AI tarafından dolduruldu!`, 'success');
      requestAnimationFrame(() => {
        document.getElementById('matrixWinnerBanner')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
  });
}

async function runInterviewAiAnalysis() {
  const chosen = interviewUi.selectedCodes
    .map((c) => state.programs.find((p) => p.code === c))
    .filter(Boolean);
  if (chosen.length < 2 || interviewUi.streaming) return;

  interviewUi.step = 'result';
  interviewUi.streaming = true;
  interviewUi.rawReply = '';
  interviewUi.applied = false;
  interviewUi.abortCtrl = new AbortController();
  playHapticTick('commit');
  renderInterviewModal();

  const prompt = buildInterviewPrompt(chosen, interviewUi.answers, interviewUi.extraNote, state.studentName || authUser?.displayName || '');
  const activeSc = getActiveScenario();
  const systemInstruction = buildTercihAtlasAiContext(state, {
    estimateYksRankFromNets,
    compute2027Projection,
    auditPreferenceOrder,
    activeScenarioName: activeSc?.name || 'Plan A',
    channelId: 'strategy',
    studyPlan: geminiUi.studyPlan,
    userName: state.studentName || authUser?.displayName || '',
    topicSummary: summarizeTopicsForAi(state.topicProgress),
    memorySummary: summarizeMemoriesForAi(state.aiMemories),
  });

  let rafPending = false;
  const updateLive = (acc) => {
    interviewUi.rawReply = acc;
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      const box = document.getElementById('interviewReplyBox');
      if (box) {
        const parsed = parseInterviewMatrixResult(interviewUi.rawReply);
        box.innerHTML =
          (parsed.cleanText ? renderAiMarkdown(parsed.cleanText) : '<div class="ai-typing-dots"><span></span><span></span><span></span></div>') +
          (parsed.hasPendingJson ? '<div class="ai-action-pending">Karar Matrisi puanları hesaplanıyor...</div>' : '');
      }
    });
  };

  try {
    const finalReply = await streamGeminiReply({
      messages: [{ role: 'user', text: prompt }],
      systemInstruction,
      model: geminiUi.model,
      think: false,
      deepSearch: false,
      onChunk: (_d, acc) => updateLive(acc),
      signal: interviewUi.abortCtrl.signal,
    });
    interviewUi.rawReply = finalReply || 'Yanıt alınamadı. Tekrar deneyebilirsin.';
    playHapticTick('commit');
  } catch (err) {
    if (err?.name !== 'AbortError') {
      interviewUi.rawReply = `**Bağlantı Uyarısı:** ${err?.message || 'Gemini yanıt veremedi.'}`;
    }
  } finally {
    interviewUi.streaming = false;
    interviewUi.abortCtrl = null;
    renderInterviewModal();
  }
}

function openInterviewModal() {
  if (state.programs.length < 2) {
    showToast('AI Tercih Mülakatı için listende en az 2 bölüm olmalı.', 'info');
    return;
  }
  const overlay = document.getElementById('interviewModalOverlay');
  if (!overlay) return;

  const defaultSel =
    state.compareCodes.length >= 2
      ? state.compareCodes.filter((c) => state.programs.some((p) => p.code === c)).slice(0, 4)
      : state.programs.slice(0, Math.min(3, state.programs.length)).map((p) => p.code);

  interviewUi.selectedCodes = defaultSel;
  interviewUi.step = 'setup';
  interviewUi.rawReply = '';
  interviewUi.applied = false;
  interviewUi.streaming = false;

  renderInterviewModal();
  playHapticTick('step');
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
}

function closeInterviewModal() {
  interviewUi.abortCtrl?.abort();
  interviewUi.streaming = false;
  const overlay = document.getElementById('interviewModalOverlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
}

// ============================================================================
// v136: App Store Ready Onboarding (Guest-First), Firebase Auth, Merge & Account Deletion
// ============================================================================
function updateTopbarProfileBadge() {
  const displayName = state?.studentName || authUser?.displayName || '';
  document.title = displayName
    ? `TercihAtlas — ${displayName} · YKS 2027`
    : 'TercihAtlas — YKS 2027 Tercih & Üniversite Rehberi';
}

function mergeGuestAndCloudState(localSt, cloudSt) {
  const base = normalizeState(cloudSt);
  const local = normalizeState(localSt);

  const byCode = new Map();
  for (const p of base.programs || []) {
    if (p?.code) byCode.set(String(p.code), p);
  }
  for (const p of local.programs || []) {
    if (p?.code && !byCode.has(String(p.code))) {
      byCode.set(String(p.code), p);
    }
  }
  base.programs = Array.from(byCode.values());
  if (Array.isArray(base.scenarios) && base.scenarios.length) {
    const activeSc = base.scenarios.find((s) => s.id === base.activeScenarioId) || base.scenarios[0];
    if (activeSc) activeSc.programs = structuredClone(base.programs);
  }

  const examKey = (e) => `${e?.date || ''}|${e?.examType || ''}|${e?.title || ''}`;
  const seenExams = new Set((base.examHistory || []).map(examKey));
  for (const ex of local.examHistory || []) {
    if (!seenExams.has(examKey(ex))) {
      base.examHistory.push(ex);
      seenExams.add(examKey(ex));
    }
  }

  if (base.myNets?.obp == null && local.myNets?.obp != null) {
    base.myNets.obp = local.myNets.obp;
  }
  if (!base.studentName && local.studentName) {
    base.studentName = local.studentName;
  }
  base.updatedAt = new Date().toISOString();
  return base;
}

function openMergeConflictModal(localSt, cloudSt) {
  return new Promise((resolve) => {
    const overlay = document.getElementById('mergeConflictOverlay');
    if (!overlay) {
      resolve('merge');
      return;
    }
    authUi.mergeOpen = true;
    overlay.innerHTML = renderMergeConflictModalHtml({
      localPrograms: localSt?.programs?.length || 0,
      localExams: localSt?.examHistory?.length || 0,
      cloudPrograms: cloudSt?.programs?.length || 0,
      cloudExams: cloudSt?.examHistory?.length || 0,
    });
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const pick = (choice) => {
      authUi.mergeOpen = false;
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
      resolve(choice);
    };

    overlay.querySelectorAll('[data-merge-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playHapticTick('commit');
        pick(btn.dataset.mergeChoice || 'merge');
      });
    });
  });
}

async function applySignedInUserSession(user, { isNewAccount = false, silent = false } = {}) {
  if (!user?.uid) return;
  authUi.reconcilingAuth = true;
  clearTimeout(syncTimer);
  stopFirebaseLiveSync();

  const guestSnapshot = structuredClone(state);
  const guestMeaningful = isStateMeaningful(guestSnapshot);

  authUser = user;
  syncAuxiliaryUserScopes(user?.uid || null);
  markOnboardingDone();
  updateSyncIndicator('syncing', 'Bulut bağlanıyor...');

  try {
    let cloudRes = null;
    if (!isNewAccount) {
      cloudRes = await pullUserStateOnce(user.uid).catch(() => null);
    }
    const cloudState = cloudRes?.data ? normalizeState(cloudRes.data) : null;
    const cloudMeaningful = isStateMeaningful(cloudState);

    let chosenState = null;
    let shouldPushCloud = false;

    if (isNewAccount || (guestMeaningful && !cloudMeaningful)) {
      chosenState = normalizeState(guestSnapshot);
      if (!chosenState.studentName && user.displayName) {
        chosenState.studentName = user.displayName;
      }
      shouldPushCloud = true;
    } else if (!guestMeaningful && cloudMeaningful) {
      chosenState = cloudState;
    } else if (guestMeaningful && cloudMeaningful) {
      const choice = await openMergeConflictModal(guestSnapshot, cloudState);
      if (choice === 'cloud') {
        chosenState = cloudState;
      } else if (choice === 'local') {
        chosenState = normalizeState(guestSnapshot);
        shouldPushCloud = true;
      } else {
        chosenState = mergeGuestAndCloudState(guestSnapshot, cloudState);
        shouldPushCloud = true;
      }
    } else {
      const savedUserLocal = loadLocalState();
      chosenState = isStateMeaningful(savedUserLocal) ? savedUserLocal : normalizeState(guestSnapshot);
      if (!chosenState.studentName && user.displayName) {
        chosenState.studentName = user.displayName;
      }
      shouldPushCloud = isStateMeaningful(chosenState);
    }

    state = chosenState;
    healMissingProgramUniversityIds({ pushIfHealed: false });
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(getCurrentStateKey(), JSON.stringify(state));
    } catch {
      /* ignore quota */
    }

    pushUserProfileToCloud(user.uid, {
      displayName: state.studentName || user.displayName || '',
      email: user.email || '',
      targetRank: state.targetRank || 15000,
    }).catch(() => {});

    if (shouldPushCloud) {
      await pushUserStateToCloud(user.uid, state).catch(() => {});
    }

    updateTopbarProfileBadge();
    renderAll();
    startRealtimeFirebaseSync({ skipInitialReconcile: true });

    if (!silent) {
      playHapticTick('commit');
      showToast(
        isNewAccount ? 'Hesabın oluşturuldu! Verilerin bulutta güvende.' : 'Giriş yapıldı · Bulut senkronizasyonu aktif.',
        'success',
      );
    }
  } finally {
    authUi.reconcilingAuth = false;
  }
}

function closeWelcomeOnboarding() {
  const overlay = document.getElementById('welcomeOnboardingOverlay');
  authUi.welcomeOpen = false;
  if (overlay) {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
  }
}

function openWelcomeOnboarding() {
  const overlay = document.getElementById('welcomeOnboardingOverlay');
  if (!overlay || ui.readOnlyShare) return;
  authUi.welcomeOpen = true;
  overlay.innerHTML = renderWelcomeOnboardingHtml({
    defaultName: state.studentName || '',
    defaultTargetRank: state.targetRank || 15000,
    defaultScoreType: state.preferredScoreType || 'EA',
  });
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');

  overlay.querySelectorAll('[data-welcome-pt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pt = btn.dataset.welcomePt || 'EA';
      const hidden = overlay.querySelector('#taWelcomeScoreTypeInput');
      if (hidden) hidden.value = pt;
      overlay.querySelectorAll('[data-welcome-pt]').forEach((b) => {
        const on = b.dataset.welcomePt === pt;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      const lbl = overlay.querySelector('#taWelcomeRankLabel');
      if (lbl) lbl.innerHTML = `Hedef ${escapeHtml(pt)} Sıralaması <small>(isteğe bağlı)</small>`;
      playHapticTick('step');
    });
  });

  const applyOptionalFields = () => {
    const rawName = String(overlay.querySelector('#taWelcomeNameInput')?.value || '').trim();
    const rawRank = Number(overlay.querySelector('#taWelcomeRankInput')?.value);
    const rawPt = String(overlay.querySelector('#taWelcomeScoreTypeInput')?.value || '').trim();
    if (rawName) state.studentName = rawName;
    if (Number.isFinite(rawRank) && rawRank >= 1) state.targetRank = Math.round(rawRank);
    if (['EA', 'SAY', 'SÖZ', 'DİL', 'TYT'].includes(rawPt)) {
      state.preferredScoreType = rawPt;
      ui.eaAtlasFilters.scoreType = rawPt;
    }
    saveState({ triggerCloud: false });
    updateTopbarProfileBadge();
  };

  overlay.querySelector('#taWelcomeForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    applyOptionalFields();
    markOnboardingDone();
    closeWelcomeOnboarding();
    playHapticTick('commit');
    renderAll();
  });

  overlay.querySelector('#taWelcomeAuthBtn')?.addEventListener('click', () => {
    applyOptionalFields();
    playHapticTick('step');
    closeWelcomeOnboarding();
    openAuthModal({ mode: 'signup' });
  });
}

function maybeShowFirstLaunchWelcome() {
  if (ui.readOnlyShare) return;
  if (authUser?.uid || hasCompletedOnboarding() || isStateMeaningful(state)) {
    markOnboardingDone();
    return;
  }
  if (!authUi.splashFinished) {
    authUi.pendingWelcomeAfterSplash = true;
    return;
  }
  if (!authUi.welcomeOpen && !authUi.authOpen) {
    openWelcomeOnboarding();
  }
}

function closeAuthModal() {
  const overlay = document.getElementById('authModalOverlay');
  authUi.authOpen = false;
  authUi.authBusy = false;
  authUi.authError = '';
  authUi.authInfo = '';
  if (overlay) {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
  }
}

function renderAuthModal() {
  const overlay = document.getElementById('authModalOverlay');
  if (!overlay) return;
  overlay.innerHTML = renderAuthModalHtml({
    mode: authUi.authMode,
    busy: authUi.authBusy,
    error: authUi.authError,
    info: authUi.authInfo,
    initialEmail: authUi.authEmail,
    initialName: state.studentName || '',
  });

  overlay.querySelector('#closeAuthModalBtn')?.addEventListener('click', closeAuthModal);

  overlay.querySelectorAll('[data-auth-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      authUi.authEmail = String(overlay.querySelector('#taAuthEmailInput')?.value || authUi.authEmail || '').trim();
      authUi.authMode = btn.dataset.authMode || 'signin';
      authUi.authError = '';
      authUi.authInfo = '';
      playHapticTick('step');
      renderAuthModal();
    });
  });

  overlay.querySelector('#taAuthForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (authUi.authBusy) return;
    const email = String(overlay.querySelector('#taAuthEmailInput')?.value || '').trim();
    const password = String(overlay.querySelector('#taAuthPasswordInput')?.value || '');
    const displayName = String(overlay.querySelector('#taAuthNameInput')?.value || '').trim();
    authUi.authEmail = email;
    authUi.authError = '';
    authUi.authInfo = '';

    if (!email) {
      authUi.authError = 'Geçerli bir e-posta adresi gir.';
      renderAuthModal();
      return;
    }

    authUi.authBusy = true;
    renderAuthModal();

    try {
      if (authUi.authMode === 'reset') {
        await sendPasswordReset(email);
        authUi.authBusy = false;
        authUi.authInfo = 'Şifre sıfırlama bağlantısı e-posta adresine gönderildi. Gelen kutunu kontrol et.';
        playHapticTick('commit');
        renderAuthModal();
        return;
      }

      if (authUi.authMode === 'signup') {
        const user = await signUpWithEmail({ email, password, displayName: displayName || state.studentName });
        if (displayName) state.studentName = displayName;
        closeAuthModal();
        await applySignedInUserSession(user, { isNewAccount: true });
      } else {
        const user = await signInWithEmail({ email, password });
        closeAuthModal();
        await applySignedInUserSession(user, { isNewAccount: false });
      }
    } catch (err) {
      authUi.authBusy = false;
      authUi.authError = translateAuthError(err);
      renderAuthModal();
    }
  });
}

function openAuthModal({ mode = 'signin' } = {}) {
  const overlay = document.getElementById('authModalOverlay');
  if (!overlay) return;
  authUi.authOpen = true;
  authUi.authMode = mode;
  authUi.authBusy = false;
  authUi.authError = '';
  authUi.authInfo = '';
  renderAuthModal();
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
}

function closeDeleteAccountModal() {
  const overlay = document.getElementById('deleteAccountOverlay');
  authUi.deleteOpen = false;
  authUi.deleteBusy = false;
  authUi.deleteError = '';
  if (overlay) {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
  }
}

function renderDeleteAccountModal() {
  const overlay = document.getElementById('deleteAccountOverlay');
  if (!overlay) return;
  overlay.innerHTML = renderDeleteAccountModalHtml({
    email: authUser?.email || '',
    busy: authUi.deleteBusy,
    error: authUi.deleteError,
  });

  overlay.querySelector('#closeDeleteAccModalBtn')?.addEventListener('click', () => {
    if (!authUi.deleteBusy) closeDeleteAccountModal();
  });
  overlay.querySelector('#cancelDeleteAccBtn')?.addEventListener('click', () => {
    if (!authUi.deleteBusy) closeDeleteAccountModal();
  });

  overlay.querySelector('#taDeleteAccountForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (authUi.deleteBusy || !authUser?.uid) return;
    const password = String(overlay.querySelector('#taDeleteAccPasswordInput')?.value || '');
    if (!password) {
      authUi.deleteError = 'Devam etmek için mevcut şifreni gir.';
      renderDeleteAccountModal();
      return;
    }

    authUi.deleteBusy = true;
    authUi.deleteError = '';
    renderDeleteAccountModal();

    const uidToDelete = authUser.uid;
    try {
      clearTimeout(syncTimer);
      stopFirebaseLiveSync();
      await deleteCurrentAccount({
        password,
        beforeDeleteCloud: async (uid) => {
          await deleteUserCloudData(uid);
        },
      });
      try {
        localStorage.removeItem(`tercihatlas_user_state_${uidToDelete}`);
        localStorage.removeItem(GUEST_STATE_KEY);
      } catch {
        /* ignore */
      }
      authUser = null;
      syncAuxiliaryUserScopes(null);
      state = normalizeState(null);
      updateSyncIndicator('local', 'Yalnızca Cihazda');
      updateTopbarProfileBadge();
      closeDeleteAccountModal();
      playHapticTick('commit');
      renderAll();
      showToast('Hesabın ve tüm bulut verilerin kalıcı olarak silindi.', 'success');
    } catch (err) {
      authUi.deleteBusy = false;
      authUi.deleteError = translateAuthError(err);
      renderDeleteAccountModal();
    }
  });
}

function openDeleteAccountModal() {
  const overlay = document.getElementById('deleteAccountOverlay');
  if (!overlay || !authUser?.uid) return;
  authUi.deleteOpen = true;
  authUi.deleteBusy = false;
  authUi.deleteError = '';
  renderDeleteAccountModal();
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
}

async function handleSignOutFlow() {
  if (!authUser?.uid) return;
  const ok = await appleConfirm({
    title: 'Oturumu Kapat',
    message: 'Bulut senkronizasyonu durdurulacak ve Misafir Moduna dönülecek. Buluttaki verilerin hesabında güvende kalır.',
    confirmLabel: 'Oturumu Kapat',
    destructive: false,
  });
  if (!ok) return;
  clearTimeout(syncTimer);
  stopFirebaseLiveSync();
  try {
    await signOutAccount();
  } catch {
    /* ignore */
  }
  authUser = null;
  syncAuxiliaryUserScopes(null);
  state = loadLocalState();
  syncMistakesFromStateIfNeeded();
  updateSyncIndicator('local', 'Yalnızca Cihazda');
  updateTopbarProfileBadge();
  playHapticTick('commit');
  renderAll();
  showToast('Oturum kapatıldı · Misafir Modundasın.', 'info');
}

// ============================================================================
// v46: TercihAtlas AI Studio Controller (Vision, Agentic Actions, Channels, Study Plan)
// ============================================================================
const geminiUi = {
  channels: loadChannelsStore(getCurrentAiPrefix()),
  activeChannel: 'strategy',
  studyPlan: loadStudyPlan(getCurrentAiPrefix()),
  model: getStoredGeminiModel(),
  streaming: false,
  settingsOpen: false,
  workerAiReady: null,
  abortCtrl: null,
  thinkActive: false,
  deepSearchActive: false,
  composerExpanded: false,
  attachmentName: '',
  attachmentText: '',
  attachmentImage: null, // { name, mimeType, data, previewUrl }
  appliedActionKeys: new Set(),
  pinOpenMsgIdx: null,
  speechRec: null,
  practiceSubView: 'quiz',
  quizState: { topicId: null, loading: false, quiz: null, answers: {} },
  catalogSearchResults: {},
  pendingNoteSummaryMode: false,
};

function getActiveChannelMessages() {
  const ch = geminiUi.activeChannel;
  if (ch === 'planner' || ch === 'practice' || ch === 'coach') return [];
  if (!Array.isArray(geminiUi.channels[ch])) geminiUi.channels[ch] = [];
  return geminiUi.channels[ch];
}

async function stageAiAttachmentFile(file) {
  if (!file) return;
  if (String(file.type || '').startsWith('image/')) {
    try {
      const compressed = await compressImageFileToJpeg(file, 1400);
      geminiUi.attachmentImage = compressed;
      geminiUi.attachmentName = compressed.name;
      geminiUi.attachmentText = '';
      geminiUi.composerExpanded = true;
      if (geminiUi.activeChannel === 'planner' || geminiUi.activeChannel === 'practice' || geminiUi.activeChannel === 'coach') {
        geminiUi.activeChannel = 'solver';
      }
      playHapticTick('commit');
      const autoNotePrefill = geminiUi.pendingNoteSummaryMode
        ? 'Bu defter/ders notu fotoğrafını madde madde temiz özet notlara çevir, ezberlenecek 5 kilit kuralı listele ve kendimi test etmem için 3 hızlı kontrol sorusu ekle.'
        : '';
      geminiUi.pendingNoteSummaryMode = false;
      renderGeminiSheet({ focusInput: true, prefill: autoNotePrefill });
      showToast(`Görsel hazır (${compressed.width}×${compressed.height}) — sorunu yazıp gönder.`, 'success');
    } catch (err) {
      showToast(err?.message || 'Görsel işlenemedi.', 'error');
    }
    return;
  }

  try {
    const txt = await file.text();
    geminiUi.attachmentImage = null;
    geminiUi.attachmentName = file.name;
    geminiUi.attachmentText = txt.slice(0, 6000);
    geminiUi.composerExpanded = true;
    playHapticTick('commit');
    renderGeminiSheet({ focusInput: true });
    showToast(`"${file.name}" soruna eklendi.`, 'success');
  } catch {
    showToast('Dosya okunamadı.', 'error');
  }
}

async function executeAiAction(action, key) {
  if (!action || !action.type) return;

  if (action.type === 'add_program') {
    let found = null;
    try {
      if (action.code) {
        found = await lookupProgramInCatalog(String(action.code).trim());
      }
      if (!found && action.query) {
        const res = await searchProgramsInCatalog({
          q: String(action.query).trim(),
          puanTuru: action.scoreType || '',
          size: 5,
        });
        found = res?.items?.[0] || null;
      }
    } catch {
      found = null;
    }

    if (!found) {
      showToast(`"${action.query || action.code}" yerel katalogda bulunamadı — arama penceresi açılıyor.`, 'info');
      closeGeminiAssistant();
      openAddModal(action.query || action.code || '');
      return;
    }

    pushUndoSnapshot('AI Bölüm Ekleme', state);
    addProgramToState(found, action.risk || null);
    geminiUi.appliedActionKeys.add(key);
    playHapticTick('commit');
    renderAll();
    renderGeminiSheet();
    showUndoToast(`${found.university} — ${found.department} listene eklendi!`);
    return;
  }

  if (action.type === 'set_target_rank') {
    const rank = Math.round(Number(action.rank));
    if (!Number.isFinite(rank) || rank <= 0) {
      showToast('Geçerli bir hedef sıralama belirtilmedi.', 'error');
      return;
    }
    state.targetRank = rank;
    saveState();
    geminiUi.appliedActionKeys.add(key);
    playHapticTick('commit');
    renderAll();
    renderGeminiSheet();
    showToast(`Hedef sıralaman ${formatRank(rank)} olarak güncellendi.`, 'success');
    return;
  }

  if (action.type === 'smart_sort') {
    if (state.programs.length < 2) {
      showToast('Sıralamak için listende en az 2 tercih olmalı.', 'info');
      return;
    }
    pushUndoSnapshot('AI Akıllı Sıralama', state);
    state.programs.sort((a, b) => (Number(a.latestRank) || 9e9) - (Number(b.latestRank) || 9e9));
    ui.sortBy = 'manual';
    saveState();
    geminiUi.appliedActionKeys.add(key);
    playHapticTick('commit');
    renderAll();
    renderGeminiSheet();
    showUndoToast('Tercihlerin taban sıralamasına göre ölü tercihsiz dizildi.');
    return;
  }

  if (action.type === 'save_exam') {
    const examType = String(action.examType || 'TYT').toUpperCase() === 'AYT' ? 'AYT' : 'TYT';
    const examName = String(action.examName || `AI Karne ${examType}`).slice(0, 60);
    const total = Number(action.total);
    if (!Number.isFinite(total) || total < 0 || total > 120) {
      showToast('Karne net değeri geçersiz.', 'error');
      return;
    }
    const examDate =
      String(action.examDate || '').trim() ||
      new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' });

    state.examHistory = state.examHistory || [];
    state.examHistory.unshift({
      id: `ai-ex-${Date.now()}`,
      examType,
      examName,
      examDate,
      total: Number(total.toFixed(2)),
      addedAt: new Date().toISOString(),
    });

    // Optional subject net sync into My Nets profile
    if (action.applyToMyNets && action.subjects && typeof action.subjects === 'object') {
      state.myNets = state.myNets || structuredClone(DEFAULT_MY_NETS);
      if (examType === 'TYT') {
        state.myNets.tyt = state.myNets.tyt || {};
        ['turkce', 'matematik', 'sosyal', 'fen'].forEach((k) => {
          const val = Number(action.subjects[k]);
          if (Number.isFinite(val) && val >= -10 && val <= 40) {
            state.myNets.tyt[k] = Number(val.toFixed(2));
          }
        });
      } else {
        state.myNets.ayt = state.myNets.ayt || {};
        ['matematik', 'fizik', 'kimya', 'biyoloji', 'edebiyat', 'tarih1', 'cografya1', 'tarih2', 'cografya2', 'felsefe', 'din'].forEach((k) => {
          const val = Number(action.subjects[k]);
          if (Number.isFinite(val) && val >= -10 && val <= 40) {
            state.myNets.ayt[k] = Number(val.toFixed(2));
          }
        });
      }
    }

    saveState();
    geminiUi.appliedActionKeys.add(key);
    playHapticTick('commit');
    renderAll();
    renderGeminiSheet();
    showToast(`${examName} (${formatNet(total)} ${examType} net) deneme geçmişine kaydedildi!`, 'success');
    return;
  }

  if (action.type === 'save_study_plan') {
    const rawTasks = Array.isArray(action.tasks) ? action.tasks : [];
    const normalized = rawTasks
      .filter((t) => t && (t.topic || t.subject))
      .slice(0, 42)
      .map((t, i) => ({
        id: `ai-sp-${Date.now()}-${i}`,
        day: normalizeDayName(t.day),
        subject: String(t.subject || 'Genel').slice(0, 40),
        topic: String(t.topic || t.subject || '').slice(0, 140),
        minutes: Math.max(15, Math.min(180, Math.round(Number(t.minutes) || 45))),
        done: false,
      }));
    if (!normalized.length) {
      showToast('Programda aktarılacak görev bulunamadı.', 'error');
      return;
    }
    geminiUi.studyPlan = saveStudyPlan({
      title: String(action.title || 'AI Haftalık YKS 2027 Programı').slice(0, 60),
      updatedAt: new Date().toISOString(),
      tasks: normalized,
    }, getCurrentAiPrefix());
    geminiUi.appliedActionKeys.add(key);
    geminiUi.activeChannel = 'planner';
    playHapticTick('commit');
    renderGeminiSheet();
    showToast(`${normalized.length} görev haftalık çalışma planına aktarıldı!`, 'success');
    return;
  }

  // #8 Natural Language Real YÖK Atlas Catalog Search (0ms, zero hallucination!)
  if (action.type === 'search_catalog') {
    try {
      const res = await searchProgramsInCatalog({
        q: String(action.query || '').trim(),
        puanTuru: action.scoreType || '',
        uniTuru: action.uniType || '',
        maxRank: Number(action.maxRank) > 0 ? Number(action.maxRank) : undefined,
        quotaIncreased: Boolean(action.quotaUp),
        size: 30,
      });
      let items = res?.items || [];
      if (action.city) {
        const cityNorm = String(action.city).toLocaleLowerCase('tr');
        const cityHits = items.filter((p) => String(p.city || '').toLocaleLowerCase('tr').includes(cityNorm));
        if (cityHits.length) items = cityHits;
      }
      if (action.lang === 'EN') {
        const enHits = items.filter((p) => /ingilizce|english/i.test(p.language || ''));
        if (enHits.length) items = enHits;
      }
      geminiUi.catalogSearchResults[key] = items.slice(0, 8);
      geminiUi.appliedActionKeys.add(key);
      playHapticTick('commit');
      renderGeminiSheet();
      showToast(`${items.slice(0, 8).length} gerçek YÖK Atlas programı listelendi!`, 'success');
    } catch {
      showToast('Yerel katalog araması yapılamadı.', 'error');
    }
    return;
  }

  // #5 Full Scenario Plan Builder (Real 12,239 Catalog Resolution -> New Scenario)
  if (action.type === 'create_scenario_plan') {
    const rawList = Array.isArray(action.programs) ? action.programs : [];
    const resolved = [];
    const seen = new Set();
    for (const item of rawList.slice(0, 24)) {
      let found = null;
      try {
        if (item.code) found = await lookupProgramInCatalog(String(item.code).trim());
        if (!found && item.query) {
          const r = await searchProgramsInCatalog({
            q: String(item.query).trim(),
            puanTuru: item.scoreType || '',
            size: 3,
          });
          found = r?.items?.[0] || null;
        }
      } catch {
        found = null;
      }
      if (found && !seen.has(found.code)) {
        seen.add(found.code);
        resolved.push({
          ...structuredClone(found),
          risk: item.risk || suggestRisk(found.latestRank, Number(action.targetRank) || state.targetRank),
          rating: 0,
          subRatings: {},
          pros: [],
          cons: [],
          notes: '',
          checklist: { mufredat: false, kampusYurt: false, mezun: false, erasmus: false },
          links: [],
          questions: [],
          addedAt: new Date().toISOString(),
        });
      }
    }
    if (!resolved.length) {
      showToast('Önerilen bölümler yerel katalogla eşleştirilemedi.', 'error');
      return;
    }
    const newId = `ai-plan-${Date.now()}`;
    const planName = String(action.name || 'AI Senaryo Planı').slice(0, 32);
    const targetRank = Number(action.targetRank) > 0 ? Math.round(Number(action.targetRank)) : state.targetRank;
    state.scenarios.push({
      id: newId,
      name: planName,
      targetRank,
      programs: resolved,
      compareCodes: [],
    });
    state.activeScenarioId = newId;
    state.targetRank = targetRank;
    state.programs = resolved;
    state.compareCodes = [];
    saveState();
    geminiUi.appliedActionKeys.add(key);
    playHapticTick('commit');
    renderAll();
    renderGeminiSheet();
    showToast(`"${planName}" (${resolved.length} gerçek bölüm) yeni senaryo olarak oluşturuldu!`, 'success');
    return;
  }

  // #1 Save to Long-Term AI Memory
  if (action.type === 'save_memory') {
    const txt = String(action.text || '').trim().slice(0, 180);
    if (!txt) return;
    state.aiMemories = state.aiMemories || [];
    state.aiMemories.unshift({ id: `mem-${Date.now()}`, text: txt, createdAt: new Date().toISOString() });
    saveState();
    geminiUi.appliedActionKeys.add(key);
    playHapticTick('commit');
    renderGeminiSheet();
    showToast('AI hafızana kaydedildi (tüm cihazlarında senkron).', 'success');
    return;
  }

  // #3 Save to Smart Mistake Book
  if (action.type === 'save_mistake') {
    state.mistakeBook = state.mistakeBook || [];
    state.mistakeBook.unshift({
      id: `mk-${Date.now()}`,
      subject: String(action.subject || 'YKS').slice(0, 40),
      topic: String(action.topic || 'Soru Notu').slice(0, 80),
      summary: String(action.summary || '').slice(0, 240),
      tip: String(action.tip || action.summary || 'Tekrar edilmesi gereken soru tipi.').slice(0, 220),
      createdAt: new Date().toISOString(),
    });
    saveState();
    geminiUi.appliedActionKeys.add(key);
    playHapticTick('commit');
    renderGeminiSheet();
    showToast('Akıllı Hata Defterine kaydedildi!', 'success');
    return;
  }

  // #9 Mark Weak Topics as "Tekrar Gerekli" in Topic Tracker
  if (action.type === 'mark_topics_review') {
    const rawTargets = Array.isArray(action.topicIds) ? action.topicIds : [];
    state.topicProgress = state.topicProgress || {};
    let marked = 0;
    const allTopics = YKS_TOPICS_CATALOG.flatMap((s) => s.topics.map((t) => ({ ...t, subject: s.subject })));
    for (const token of rawTargets) {
      const low = String(token || '').trim().toLocaleLowerCase('tr');
      if (!low) continue;
      const matches = allTopics.filter(
        (t) =>
          t.id === low ||
          t.name.toLocaleLowerCase('tr').includes(low) ||
          `${t.subject} ${t.name}`.toLocaleLowerCase('tr').includes(low),
      );
      matches.slice(0, 4).forEach((m) => {
        state.topicProgress[m.id] = 1;
        marked += 1;
      });
    }
    if (marked > 0) {
      saveState();
      geminiUi.appliedActionKeys.add(key);
      playHapticTick('commit');
      renderAll();
      renderGeminiSheet();
      showToast(`${marked} konu Konu Haritasında "Tekrar Gerekli" olarak işaretlendi!`, 'success');
    } else {
      showToast('Eşleşen konu bulunamadı — Konu Haritasından manuel işaretleyebilirsin.', 'info');
    }
    return;
  }

  // #11 Save Personalized Exam Day Tactics Card
  if (action.type === 'save_exam_tactics') {
    state.examTactics = {
      title: String(action.title || 'YKS 2027 Sınav Anı Taktik Kartım').slice(0, 70),
      tytPlan: Array.isArray(action.tytPlan) ? action.tytPlan.map(String).slice(0, 8) : [],
      aytPlan: Array.isArray(action.aytPlan) ? action.aytPlan.map(String).slice(0, 8) : [],
      panicTips: Array.isArray(action.panicTips) ? action.panicTips.map(String).slice(0, 8) : [],
      updatedAt: new Date().toISOString(),
    };
    saveState();
    geminiUi.appliedActionKeys.add(key);
    geminiUi.activeChannel = 'coach';
    playHapticTick('commit');
    renderGeminiSheet();
    showToast('Sınav Anı Taktik Kartın Koç & Hafıza sekmesine kaydedildi!', 'success');
  }
}

function pinAiReplyToProgramNote(code, rawText) {
  const prog = state.programs.find((p) => p.code === code);
  if (!prog) return;
  const { cleanText } = parseAiActions(rawText);
  const snippet = cleanText.replace(/\s+\n/g, '\n').trim().slice(0, 460);
  const stamp = new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' });
  const entry = `[AI Notu · ${stamp}]\n${snippet}`;
  prog.notes = prog.notes ? `${prog.notes.trim()}\n\n${entry}` : entry;
  geminiUi.pinOpenMsgIdx = null;
  saveState();
  playHapticTick('commit');
  renderAll();
  renderGeminiSheet();
  showToast(`Yanıt ${prog.university} notlarına sabitlendi!`, 'success');
}

function renderGeminiSheet({ focusInput = false, prefill = '' } = {}) {
  const drawer = document.getElementById('geminiDrawer');
  if (!drawer) return;

  const prevVal = prefill || drawer.querySelector('#aiComposerInput')?.value || '';
  if (prefill) geminiUi.composerExpanded = true;

  drawer.innerHTML = `<div class="sheet-grabber-pill" aria-hidden="true"></div>` + renderGeminiSheetHtml({
    channels: geminiUi.channels,
    activeChannel: geminiUi.activeChannel,
    studyPlan: geminiUi.studyPlan,
    streaming: geminiUi.streaming,
    model: geminiUi.model,
    settingsOpen: geminiUi.settingsOpen,
    workerAiReady: geminiUi.workerAiReady,
    programs: state.programs,
    abroadPrograms: state.abroadPrograms,
    topicProgress: state.topicProgress,
    aiMemories: state.aiMemories,
    mistakeBook: state.mistakeBook,
    examTactics: state.examTactics,
    examHistory: state.examHistory,
    userName: state.studentName || authUser?.displayName || '',
    practiceSubView: geminiUi.practiceSubView,
    quizState: geminiUi.quizState,
    catalogSearchResults: geminiUi.catalogSearchResults,
    speakingKey: getActiveSpeakKey(),
    thinkActive: geminiUi.thinkActive,
    deepSearchActive: geminiUi.deepSearchActive,
    composerExpanded:
      geminiUi.composerExpanded || Boolean(prevVal.trim()) || Boolean(geminiUi.attachmentImage),
    attachmentName: geminiUi.attachmentName,
    attachmentImagePreview: geminiUi.attachmentImage?.previewUrl || '',
    appliedActionKeys: geminiUi.appliedActionKeys,
    pinOpenMsgIdx: geminiUi.pinOpenMsgIdx,
  });

  const scrollEl = drawer.querySelector('#aiMessagesScroll');
  if (
    scrollEl &&
    geminiUi.activeChannel !== 'planner' &&
    geminiUi.activeChannel !== 'practice' &&
    geminiUi.activeChannel !== 'coach'
  ) {
    scrollEl.scrollTop = scrollEl.scrollHeight;
  }

  drawer.querySelector('#closeGeminiSheetBtn')?.addEventListener('click', closeGeminiAssistant);

  const toggleSettings = () => {
    geminiUi.settingsOpen = !geminiUi.settingsOpen;
    playHapticTick('step');
    renderGeminiSheet();
  };
  drawer.querySelector('#aiSettingsToggleBtn')?.addEventListener('click', toggleSettings);
  drawer.querySelector('[data-ai-open-settings]')?.addEventListener('click', toggleSettings);

  drawer.querySelectorAll('[data-ai-channel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (geminiUi.streaming) {
        showToast('Önce mevcut yanıtın bitmesini bekle veya durdur.', 'info');
        return;
      }
      stopAiSpeech();
      geminiUi.activeChannel = btn.dataset.aiChannel;
      geminiUi.pinOpenMsgIdx = null;
      playHapticTick('step');
      renderGeminiSheet();
    });
  });

  drawer.querySelector('#aiClearChatBtn')?.addEventListener('click', () => {
    geminiUi.abortCtrl?.abort();
    geminiUi.streaming = false;
    clearChannelMessages(geminiUi.channels, geminiUi.activeChannel, getCurrentAiPrefix());
    geminiUi.attachmentName = '';
    geminiUi.attachmentText = '';
    geminiUi.attachmentImage = null;
    geminiUi.pinOpenMsgIdx = null;
    playHapticTick('step');
    renderGeminiSheet({ focusInput: false });
    showToast('Bu kanaldaki sohbet temizlendi.');
  });

  drawer.querySelectorAll('[data-ai-model]').forEach((btn) => {
    btn.addEventListener('click', () => {
      geminiUi.model = setStoredGeminiModel(btn.dataset.aiModel);
      playHapticTick('step');
      renderGeminiSheet();
    });
  });

  drawer.querySelector('#aiKeySaveForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = drawer.querySelector('#aiLocalKeyInput')?.value || '';
    setStoredGeminiKey(val);
    geminiUi.settingsOpen = false;
    playHapticTick('commit');
    renderGeminiSheet({ focusInput: true });
    showToast(
      val.trim()
        ? 'Gemini API anahtarın bu cihaza kaydedildi!'
        : 'Kendi anahtarın kaldırıldı — Cloudflare Worker modu aktif.',
      'success',
    );
  });

  drawer.querySelector('#aiRemoveKeyBtn')?.addEventListener('click', () => {
    setStoredGeminiKey('');
    geminiUi.settingsOpen = false;
    playHapticTick('step');
    renderGeminiSheet();
    showToast('Yerel API anahtarı kaldırıldı.');
  });

  // ---- Weekly Study Plan Tab Bindings ----
  if (geminiUi.activeChannel === 'planner') {
    drawer.querySelector('#aiGeneratePlanBtn')?.addEventListener('click', () => {
      geminiUi.activeChannel = 'strategy';
      sendGeminiUserMessage(
        'Mevcut TYT/AYT net profilime, hedef sıralamama ve YKS 2027 kalan süresine göre Pazartesi–Pazar dengeli, gerçekçi bir haftalık çalışma programı oluştur ve mutlaka haftalık plana aktarma aksiyon kartı (`save_study_plan`) ekle.',
        { channelOverride: 'planner' },
      );
    });

    drawer.querySelector('#studyPlanClearBtn')?.addEventListener('click', async () => {
      const ok = await appleConfirm({
        title: 'Çalışma Planını Temizle',
        message: 'Haftalık çalışma planındaki tüm görevler silinsin mi?',
        confirmLabel: 'Tümünü Sil',
        destructive: true,
      });
      if (!ok) return;
      geminiUi.studyPlan = saveStudyPlan({
        title: geminiUi.studyPlan?.title || 'YKS 2027 Haftalık Planı',
        updatedAt: new Date().toISOString(),
        tasks: [],
      }, getCurrentAiPrefix());
      playHapticTick('step');
      renderGeminiSheet();
    });

    drawer.querySelector('#studyAddTaskForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const day = drawer.querySelector('#studyTaskDay')?.value || 'Pazartesi';
      const subject = drawer.querySelector('#studyTaskSubject')?.value.trim();
      const topic = drawer.querySelector('#studyTaskTopic')?.value.trim();
      const minutes = Math.max(10, Math.min(180, Number(drawer.querySelector('#studyTaskMins')?.value) || 45));
      if (!subject || !topic) return;
      geminiUi.studyPlan.tasks = geminiUi.studyPlan.tasks || [];
      geminiUi.studyPlan.tasks.push({
        id: `sp-${Date.now()}`,
        day,
        subject,
        topic,
        minutes,
        done: false,
      });
      geminiUi.studyPlan.updatedAt = new Date().toISOString();
      saveStudyPlan(geminiUi.studyPlan, getCurrentAiPrefix());
      playHapticTick('commit');
      renderGeminiSheet();
    });

    drawer.querySelectorAll('[data-study-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const task = geminiUi.studyPlan.tasks.find((t) => t.id === btn.dataset.studyToggle);
        if (!task) return;
        task.done = !task.done;
        saveStudyPlan(geminiUi.studyPlan, getCurrentAiPrefix());
        playHapticTick(task.done ? 'commit' : 'step');
        renderGeminiSheet();
      });
    });

    drawer.querySelectorAll('[data-study-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        geminiUi.studyPlan.tasks = geminiUi.studyPlan.tasks.filter((t) => t.id !== btn.dataset.studyDel);
        saveStudyPlan(geminiUi.studyPlan, getCurrentAiPrefix());
        playHapticTick('step');
        renderGeminiSheet();
      });
    });

    drawer.querySelectorAll('[data-study-standby]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const task = geminiUi.studyPlan.tasks.find((t) => t.id === btn.dataset.studyStandby);
        if (!task) return;
        closeGeminiAssistant();
        openStandbyMode({
          presetMins: task.minutes,
          focusLabel: `${task.subject} · ${task.topic}`,
        });
      });
    });
    return;
  }

  // ---- Mini Test (AI Quiz) & Akıllı Hata Defteri Tab Bindings ----
  if (geminiUi.activeChannel === 'practice') {
    drawer.querySelectorAll('[data-practice-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        geminiUi.practiceSubView = btn.dataset.practiceSub;
        playHapticTick('step');
        renderGeminiSheet();
      });
    });

    drawer.querySelectorAll('[data-quiz-pick-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        geminiUi.quizState.topicId = btn.dataset.quizPickTopic;
        playHapticTick('step');
        renderGeminiSheet();
      });
    });

    drawer.querySelector('#aiQuizTopicSelect')?.addEventListener('change', (e) => {
      geminiUi.quizState.topicId = e.target.value;
    });

    drawer.querySelector('#aiQuizResetBtn')?.addEventListener('click', () => {
      geminiUi.quizState = { topicId: geminiUi.quizState.topicId, loading: false, quiz: null, answers: {} };
      renderGeminiSheet();
    });

    drawer.querySelector('#aiQuizStartBtn')?.addEventListener('click', async () => {
      const selId = drawer.querySelector('#aiQuizTopicSelect')?.value || geminiUi.quizState.topicId || 'am-turev';
      const meta = findTopicMetaById(selId);
      if (!meta) return;
      geminiUi.quizState = { topicId: meta.id, loading: true, quiz: null, answers: {} };
      playHapticTick('commit');
      renderGeminiSheet();
      try {
        const raw = await streamGeminiReply({
          messages: [{ role: 'user', text: buildTopicQuizPrompt(meta) }],
          systemInstruction: 'Sen YKS 2027 soru yazarısın. Yalnızca istenen geçerli JSON bloğunu üret.',
          model: geminiUi.model,
          think: false,
          deepSearch: false,
        });
        const parsedQuiz = parseAiQuizJson(raw);
        if (!parsedQuiz) {
          showToast('Quiz soruları ayrıştırılamadı, tekrar dene.', 'error');
          geminiUi.quizState = { topicId: meta.id, loading: false, quiz: null, answers: {} };
        } else {
          geminiUi.quizState = { topicId: meta.id, loading: false, quiz: parsedQuiz, answers: {} };
          playHapticTick('commit');
        }
      } catch (err) {
        showToast(err?.message || 'Quiz üretilemedi.', 'error');
        geminiUi.quizState = { topicId: meta.id, loading: false, quiz: null, answers: {} };
      }
      renderGeminiSheet();
    });

    drawer.querySelectorAll('[data-quiz-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qIdx = Number(btn.dataset.quizQ);
        const oIdx = Number(btn.dataset.quizOpt);
        if (geminiUi.quizState.answers[qIdx] !== undefined) return;
        geminiUi.quizState.answers[qIdx] = oIdx;
        const ok = geminiUi.quizState.quiz?.questions?.[qIdx]?.answerIndex === oIdx;
        playHapticTick(ok ? 'commit' : 'step');
        renderGeminiSheet();
      });
    });

    drawer.querySelector('#aiQuizMarkDoneBtn')?.addEventListener('click', (e) => {
      const tid = e.currentTarget.dataset.topicId;
      if (!tid) return;
      state.topicProgress = state.topicProgress || {};
      state.topicProgress[tid] = 2;
      saveState();
      playHapticTick('commit');
      renderAll();
      renderGeminiSheet();
      showToast('Konu Haritasında "Tamam" olarak işaretlendi!', 'success');
    });

    drawer.querySelector('#aiQuizMarkReviewBtn')?.addEventListener('click', (e) => {
      const tid = e.currentTarget.dataset.topicId;
      if (!tid) return;
      state.topicProgress = state.topicProgress || {};
      state.topicProgress[tid] = 1;
      saveState();
      playHapticTick('step');
      renderAll();
      renderGeminiSheet();
      showToast('Konu Haritasında "Tekrar Gerekli" olarak işaretlendi.', 'info');
    });

    drawer.querySelector('#aiMistakeAddForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const subject = drawer.querySelector('#mistakeSubjInput')?.value.trim();
      const topic = drawer.querySelector('#mistakeTopicInput')?.value.trim();
      const tip = drawer.querySelector('#mistakeTipInput')?.value.trim();
      if (!subject || !topic || !tip) return;
      state.mistakeBook = state.mistakeBook || [];
      state.mistakeBook.unshift({
        id: `mk-${Date.now()}`,
        subject: subject.slice(0, 40),
        topic: topic.slice(0, 80),
        summary: '',
        tip: tip.slice(0, 220),
        createdAt: new Date().toISOString(),
      });
      saveState();
      playHapticTick('commit');
      renderGeminiSheet();
      showToast('Hata Defterine eklendi!', 'success');
    });

    drawer.querySelectorAll('[data-mistake-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mistakeBook = (state.mistakeBook || []).filter((m) => m.id !== btn.dataset.mistakeDel);
        saveState();
        playHapticTick('step');
        renderGeminiSheet();
      });
    });

    drawer.querySelectorAll('[data-mistake-twin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = (state.mistakeBook || []).find((m) => m.id === btn.dataset.mistakeTwin);
        if (!card) return;
        geminiUi.activeChannel = 'solver';
        sendGeminiUserMessage(
          `Hata Defterimdeki şu yanlışım için bana aynı tuzak/mantıkta YKS tarzı 1 yeni benzer soru üret (önce sadece soruyu ve 5 şıkkı sor, cevabı en alta gizle): Ders: ${card.subject} | Konu: ${card.topic} | Püf Noktası: ${card.tip}`,
        );
      });
    });
    return;
  }

  // ---- Koç & Kalıcı AI Hafızası Tab Bindings (#1, #7, #9, #11) ----
  if (geminiUi.activeChannel === 'coach') {
    drawer.querySelector('#aiWeeklyCoachReportBtn')?.addEventListener('click', () => {
      geminiUi.activeChannel = 'strategy';
      sendGeminiUserMessage(buildWeeklyCoachPrompt(state, geminiUi.studyPlan, state.studentName || authUser?.displayName || ''));
    });

    drawer.querySelector('#aiRootCauseForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const cause = drawer.querySelector('#rcCauseSelect')?.value || 'Süre Yetmedi';
      const weakSubjects = drawer.querySelector('#rcSubjectsInput')?.value.trim() || '';
      const examName = state.examHistory?.[0]?.examName || 'Son Denemem';
      geminiUi.activeChannel = 'strategy';
      sendGeminiUserMessage(buildRootCausePrompt({ examName, cause, weakSubjects }));
    });

    drawer.querySelector('#aiBuildTacticsBtn')?.addEventListener('click', () => {
      geminiUi.activeChannel = 'strategy';
      sendGeminiUserMessage(buildExamTacticsPrompt(state.studentName || authUser?.displayName || ''));
    });

    drawer.querySelector('#aiMemoryAddForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const txt = drawer.querySelector('#aiMemoryInput')?.value.trim();
      if (!txt) return;
      state.aiMemories = state.aiMemories || [];
      state.aiMemories.unshift({
        id: `mem-${Date.now()}`,
        text: txt.slice(0, 180),
        createdAt: new Date().toISOString(),
      });
      saveState();
      playHapticTick('commit');
      renderGeminiSheet();
      showToast('Kalıcı AI hafızana eklendi!', 'success');
    });

    drawer.querySelectorAll('[data-ai-mem-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.aiMemories = (state.aiMemories || []).filter((m) => m.id !== btn.dataset.aiMemDel);
        saveState();
        playHapticTick('step');
        renderGeminiSheet();
      });
    });
    return;
  }

  // ---- Chat Channels Bindings ----
  const activeMessages = getActiveChannelMessages();

  drawer.querySelectorAll('[data-ai-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sendGeminiUserMessage(btn.dataset.aiPrompt);
    });
  });

  drawer.querySelector('#aiHeroUploadImgBtn')?.addEventListener('click', () => {
    geminiUi.pendingNoteSummaryMode = false;
    drawer.querySelector('#aiAttachInput')?.click();
  });

  drawer.querySelector('#aiHeroNoteSummaryBtn')?.addEventListener('click', () => {
    geminiUi.pendingNoteSummaryMode = true;
    drawer.querySelector('#aiAttachInput')?.click();
  });

  // #6 Turkish Voice Coach TTS
  drawer.querySelectorAll('[data-ai-speak]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.aiSpeak);
      const { cleanText } = parseAiActions(activeMessages[idx]?.text || '');
      if (!cleanText) return;
      const speakId = `${geminiUi.activeChannel}:${idx}`;
      const res = toggleAiSpeech(speakId, cleanText, () => {
        if (document.getElementById('geminiOverlay')?.classList.contains('open')) {
          renderGeminiSheet();
        }
      });
      if (!res.supported) {
        showToast('Tarayıcın sesli okuma (TTS) özelliğini desteklemiyor.', 'info');
      }
    });
  });

  // #3 Quick Save reply to Hata Defteri (from Soru & Karne)
  drawer.querySelectorAll('[data-ai-save-mistake]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.aiSaveMistake);
      const { cleanText } = parseAiActions(activeMessages[idx]?.text || '');
      const prevUser = activeMessages[idx - 1]?.text || '';
      if (!cleanText) return;
      state.mistakeBook = state.mistakeBook || [];
      state.mistakeBook.unshift({
        id: `mk-${Date.now()}`,
        subject: 'Soru & Karne',
        topic: prevUser.slice(0, 56) || 'AI Çözüm Notu',
        summary: cleanText.slice(0, 210),
        tip: cleanText.split('\n').find((l) => /püf|dikkat|kural|özet/i.test(l))?.replace(/[*#]/g, '').trim().slice(0, 180) || cleanText.slice(0, 160),
        createdAt: new Date().toISOString(),
      });
      saveState();
      playHapticTick('commit');
      btn.textContent = 'Kaydedildi ✓';
      btn.disabled = true;
      showToast('Çözüm Akıllı Hata Defterine kaydedildi!', 'success');
    });
  });

  // #8 Quick-add from Natural Language Catalog Search results
  drawer.querySelectorAll('[data-ai-quick-add-code]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.dataset.aiQuickAddCode;
      const found = await lookupProgramInCatalog(code).catch(() => null);
      if (!found) return;
      pushUndoSnapshot('AI Katalogdan Ekleme', state);
      addProgramToState(found, null);
      playHapticTick('commit');
      renderAll();
      btn.textContent = '✓ Eklendi';
      btn.disabled = true;
      showUndoToast(`${found.university} — ${found.department} eklendi!`);
    });
  });

  drawer.querySelectorAll('[data-ai-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.aiCopy);
      const { cleanText } = parseAiActions(activeMessages[idx]?.text || '');
      if (!cleanText) return;
      navigator.clipboard?.writeText(cleanText);
      btn.textContent = 'Kopyalandı ✓';
      setTimeout(() => { btn.textContent = 'Kopyala'; }, 1400);
    });
  });

  drawer.querySelectorAll('[data-ai-pin-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.aiPinToggle);
      geminiUi.pinOpenMsgIdx = geminiUi.pinOpenMsgIdx === idx ? null : idx;
      playHapticTick('step');
      renderGeminiSheet();
    });
  });

  drawer.querySelectorAll('[data-ai-pin-apply]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.aiPinApply);
      const code = btn.dataset.aiPinCode;
      const raw = activeMessages[idx]?.text || '';
      if (raw && code) pinAiReplyToProgramNote(code, raw);
    });
  });

  drawer.querySelectorAll('[data-ai-exec-msg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mIdx = Number(btn.dataset.aiExecMsg);
      const aIdx = Number(btn.dataset.aiExecAct);
      const { actions } = parseAiActions(activeMessages[mIdx]?.text || '');
      const act = actions[aIdx];
      const key = `${geminiUi.activeChannel}:${mIdx}:${aIdx}`;
      if (act && !geminiUi.appliedActionKeys.has(key)) {
        executeAiAction(act, key);
      }
    });
  });

  drawer.querySelector('#aiStopBtn')?.addEventListener('click', () => {
    geminiUi.abortCtrl?.abort();
    geminiUi.streaming = false;
    saveChannelsStore(geminiUi.channels, getCurrentAiPrefix());
    renderGeminiSheet({ focusInput: true });
  });

  // Magic AIChatInput capsule physics, cycling blur-stagger placeholder, Think, Deep Search, Attach/Paste & Mic
  const capsule = drawer.querySelector('#aiComposerForm');
  const inp = drawer.querySelector('#aiComposerInput');
  const phEl = drawer.querySelector('#aiMagicPlaceholder');
  const phCtrl = mountMagicPlaceholder(capsule, inp, phEl);

  const setExpanded = (flag) => {
    geminiUi.composerExpanded = flag;
    capsule?.classList.toggle('expanded', flag || Boolean(inp?.value.trim()) || Boolean(geminiUi.attachmentImage));
    phCtrl?.syncVisibility?.();
  };

  if (inp) {
    if (prevVal) inp.value = prevVal;
    phCtrl?.syncVisibility?.();
    inp.addEventListener('focus', () => setExpanded(true));
    inp.addEventListener('input', () => {
      if (inp.value.trim()) setExpanded(true);
      phCtrl?.syncVisibility?.();
    });
    inp.addEventListener('paste', (ev) => {
      const items = ev.clipboardData?.items;
      if (!items) return;
      for (const it of items) {
        if (it.type && it.type.startsWith('image/')) {
          const imgFile = it.getAsFile();
          if (imgFile) {
            ev.preventDefault();
            stageAiAttachmentFile(imgFile);
            return;
          }
        }
      }
    });
    if (focusInput && !geminiUi.streaming && !isMobileTouchDevice()) {
      requestAnimationFrame(() => inp.focus());
    }
  }

  capsule?.addEventListener('click', () => setExpanded(true));

  drawer.querySelector('#aiMessagesScroll')?.addEventListener('mousedown', () => {
    if (inp && !inp.value.trim() && !geminiUi.attachmentImage) setExpanded(false);
  });

  drawer.querySelector('#aiThinkToggleBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    geminiUi.thinkActive = !geminiUi.thinkActive;
    e.currentTarget.classList.toggle('active', geminiUi.thinkActive);
    playHapticTick('step');
  });

  drawer.querySelector('#aiDeepSearchToggleBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    geminiUi.deepSearchActive = !geminiUi.deepSearchActive;
    e.currentTarget.classList.toggle('active', geminiUi.deepSearchActive);
    playHapticTick('step');
  });

  const attachInput = drawer.querySelector('#aiAttachInput');
  drawer.querySelector('#aiAttachBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    setExpanded(true);
    attachInput?.click();
  });
  attachInput?.addEventListener('change', async () => {
    const file = attachInput.files?.[0];
    if (!file) return;
    await stageAiAttachmentFile(file);
  });
  drawer.querySelector('#aiRemoveAttachBtn')?.addEventListener('click', () => {
    geminiUi.attachmentName = '';
    geminiUi.attachmentText = '';
    geminiUi.attachmentImage = null;
    renderGeminiSheet({ focusInput: true });
  });

  const micBtn = drawer.querySelector('#aiMicBtn');
  micBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      showToast('Tarayıcın sesli girişi desteklemiyor (Chrome veya Safari kullan).', 'info');
      return;
    }
    if (geminiUi.speechRec) {
      try { geminiUi.speechRec.stop(); } catch { /* ignore */ }
      geminiUi.speechRec = null;
      micBtn.classList.remove('is-recording');
      return;
    }
    setExpanded(true);
    const rec = new SR();
    rec.lang = 'tr-TR';
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    geminiUi.speechRec = rec;
    micBtn.classList.add('is-recording');
    playHapticTick('commit');
    rec.onresult = (ev) => {
      const transcript = Array.from(ev.results).map((r) => r[0]?.transcript || '').join('');
      if (inp) {
        inp.value = transcript;
        phCtrl?.syncVisibility?.();
      }
    };
    rec.onerror = () => {
      geminiUi.speechRec = null;
      micBtn.classList.remove('is-recording');
    };
    rec.onend = () => {
      geminiUi.speechRec = null;
      micBtn.classList.remove('is-recording');
      inp?.focus();
    };
    try {
      rec.start();
    } catch {
      geminiUi.speechRec = null;
      micBtn.classList.remove('is-recording');
    }
  });

  capsule?.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = inp?.value.trim() || (geminiUi.attachmentImage ? 'Bu görseli incele (karne ise netleri oku ve kaydetme kartı üret, soru ise adım adım çöz).' : '');
    if (!text || geminiUi.streaming) return;
    if (inp) inp.value = '';
    sendGeminiUserMessage(text);
  });
}

async function sendGeminiUserMessage(text, { channelOverride = null } = {}) {
  const prompt = String(text || '').trim();
  if (!prompt || geminiUi.streaming) return;
  if (geminiUi.activeChannel === 'planner' || geminiUi.activeChannel === 'practice' || geminiUi.activeChannel === 'coach') {
    geminiUi.activeChannel = 'strategy';
  }

  const chId = geminiUi.activeChannel;
  const messages = getActiveChannelMessages();

  const fullUserMsg = geminiUi.attachmentText
    ? `${prompt}\n\n[Ekli dosya: ${geminiUi.attachmentName}]\n${geminiUi.attachmentText}`
    : prompt;
  const stagedImage = geminiUi.attachmentImage;
  geminiUi.attachmentName = '';
  geminiUi.attachmentText = '';
  geminiUi.attachmentImage = null;
  geminiUi.pinOpenMsgIdx = null;

  messages.push({
    role: 'user',
    text: fullUserMsg,
    ...(stagedImage ? { image: stagedImage, imageName: stagedImage.name, hasImage: true } : {}),
  });
  messages.push({ role: 'model', text: '' });
  geminiUi.streaming = true;
  saveChannelsStore(geminiUi.channels, getCurrentAiPrefix());
  playHapticTick('step');
  renderGeminiSheet();

  const modelIdx = messages.length - 1;
  const controller = new AbortController();
  geminiUi.abortCtrl = controller;

  const activeSc = getActiveScenario();
  const systemInstruction = buildTercihAtlasAiContext(state, {
    estimateYksRankFromNets,
    compute2027Projection,
    auditPreferenceOrder,
    activeScenarioName: activeSc?.name || 'Plan A',
    channelId: channelOverride || chId,
    studyPlan: geminiUi.studyPlan,
    userName: state.studentName || authUser?.displayName || '',
    topicSummary: summarizeTopicsForAi(state.topicProgress),
    memorySummary: summarizeMemoriesForAi(state.aiMemories),
  });

  let rafPending = false;
  const updateLiveBubble = (fullText) => {
    messages[modelIdx].text = fullText;
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      const bubbles = document.querySelectorAll('#geminiDrawer .ai-msg-model .ai-msg-bubble');
      const lastBubble = bubbles[bubbles.length - 1];
      if (lastBubble) {
        const parsed = parseAiActions(messages[modelIdx].text);
        lastBubble.innerHTML =
          (parsed.cleanText ? renderAiMarkdown(parsed.cleanText) : '<div class="ai-typing-dots"><span></span><span></span><span></span></div>') +
          (parsed.hasPendingActions ? '<div class="ai-action-pending">Uygulama aksiyonu hazırlanıyor...</div>' : '');
      }
      const sc = document.getElementById('aiMessagesScroll');
      if (sc) sc.scrollTop = sc.scrollHeight;
    });
  };

  try {
    const finalReply = await streamGeminiReply({
      messages: messages.slice(0, modelIdx),
      systemInstruction,
      model: geminiUi.model,
      think: geminiUi.thinkActive,
      deepSearch: geminiUi.deepSearchActive,
      onChunk: (_delta, acc) => updateLiveBubble(acc),
      signal: controller.signal,
    });
    messages[modelIdx].text = finalReply || 'Yanıt alınamadı. Tekrar deneyebilirsin.';
    playHapticTick('commit');
  } catch (err) {
    if (err?.name === 'AbortError') {
      if (!messages[modelIdx].text) {
        messages[modelIdx].text = '_Yanıt durduruldu._';
      }
    } else {
      messages[modelIdx].text = `**Bağlantı Uyarısı:** ${err?.message || 'Gemini yanıt veremedi.'}`;
      if (err?.code === 'AI_KEY_MISSING' || err?.code === 'AI_KEY_INVALID') {
        geminiUi.settingsOpen = true;
        geminiUi.workerAiReady = false;
      }
    }
  } finally {
    geminiUi.streaming = false;
    geminiUi.abortCtrl = null;
    saveChannelsStore(geminiUi.channels, getCurrentAiPrefix());
    renderGeminiSheet({ focusInput: false });
  }
}

function openGeminiAssistant({ prefill = '', autoSend = false, channel = null } = {}) {
  if (!APP_STORE_AI_ENABLED) return;
  const overlay = document.getElementById('geminiOverlay');
  if (!overlay) return;
  if (channel) geminiUi.activeChannel = channel;
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  geminiUi.composerExpanded = Boolean(prefill);
  playHapticTick('step');
  renderGeminiSheet({ focusInput: Boolean(prefill) && !autoSend, prefill });

  if (geminiUi.workerAiReady === null && !getStoredGeminiKey()) {
    checkApiHealth()
      .then((res) => {
        if (res && typeof res.aiConfigured === 'boolean') {
          geminiUi.workerAiReady = res.aiConfigured;
          if (!res.aiConfigured) geminiUi.settingsOpen = true;
          if (overlay.classList.contains('open') && !geminiUi.streaming) renderGeminiSheet();
        }
      })
      .catch(() => {});
  }

  if (autoSend && prefill) {
    sendGeminiUserMessage(prefill);
  }
}

function closeGeminiAssistant() {
  stopAiSpeech();
  const overlay = document.getElementById('geminiOverlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
}

let cleanupWalletPhysics = null;

function openWalletCardModal() {
  const overlay = document.getElementById('walletCardModalOverlay');
  const body = document.getElementById('walletCardModalBody');
  if (!overlay || !body) return;

  const renderWallet = () => {
    cleanupWalletPhysics?.();
    cleanupWalletPhysics = null;
    const sc = getActiveScenario();
    body.innerHTML = renderWalletCardModalHtml(state, {
      finish: ui.walletFinish || 'titanium',
      activeScenarioName: sc?.name || 'Plan A',
    });

    const cardEl = document.getElementById('walletHoloCard');
    const gyroBtn = document.getElementById('walletGyroBtn');
    cleanupWalletPhysics = initWalletCard3DPhysics(cardEl, gyroBtn);

    body.querySelectorAll('[data-wallet-finish]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.walletFinish = btn.dataset.walletFinish;
        renderWallet();
      });
    });

    document.getElementById('walletExportPngBtn')?.addEventListener('click', () => {
      const ok = exportWalletCardPng(state, {
        finish: ui.walletFinish || 'titanium',
        activeScenarioName: sc?.name || 'Plan A',
      });
      if (ok) showToast('3D Holografik YKS 2027 Kartın PNG olarak indirildi!', 'success');
    });

    initSlidingSegmentedControls();
  };

  renderWallet();
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
}

function closeWalletCardModal() {
  cleanupWalletPhysics?.();
  cleanupWalletPhysics = null;
  const overlay = document.getElementById('walletCardModalOverlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
}

function renderLiveActivityHost() {
  const host = document.getElementById('liveActivityHost');
  if (!host) return;
  if (!isLiveActivityEnabled() || ui.widgetPrefs?.liveActivity === false || document.body.classList.contains('presentation-mode')) {
    host.innerHTML = '';
    return;
  }
  const data = computeLiveActivityData(state, { estimateYksRankFromNets, compareWithMyNets });
  host.innerHTML = renderLiveActivityStrip(data);

  document.getElementById('laOpenTimelineBtn')?.addEventListener('click', () => {
    ui.region = 'TR';
    ui.tab = 'analysis';
    ui.analysisSubTab = 'timeline';
    renderAll();
  });

  document.getElementById('laMissionBtn')?.addEventListener('click', (e) => {
    const act = e.currentTarget.dataset.laAction;
    const code = e.currentTarget.dataset.laCode;
    if (act === 'drawer' && code) {
      ui.region = 'TR';
      ui.tab = 'preferences';
      renderAll();
      openDrawer(code);
    } else if (act === 'add') {
      openAddModal();
    } else {
      openMyNetsModal();
    }
  });

  document.getElementById('laOpenWalletBtn')?.addEventListener('click', openWalletCardModal);
  document.getElementById('laDismissBtn')?.addEventListener('click', () => {
    setLiveActivityEnabled(false);
    syncLiveActivityUI();
    renderLiveActivityHost();
    showToast('Canlı şerit gizlendi. Görünüm menüsünden tekrar açabilirsin.');
  });
}

function swapProgramsWithFlip(fromCode, toCode) {
  const fromIdx = state.programs.findIndex((p) => p.code === fromCode);
  const toIdx = state.programs.findIndex((p) => p.code === toCode);
  if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return;
  const prevRects = captureProgramRects();
  const [moved] = state.programs.splice(fromIdx, 1);
  state.programs.splice(toIdx, 0, moved);
  ui.sortBy = 'manual';
  saveState();
  renderAll();
  animateProgramFlip(prevRects);
}

function executeSpotlightCommand(cmdId) {
  closeAddModal();
  playHapticTick('commit');
  switch (cmdId) {
    case 'gemini-ai':
      openGeminiAssistant();
      break;
    case 'calc':
      ui.region = 'TR'; ui.tab = 'analysis'; ui.analysisSubTab = 'calculator'; renderAll();
      break;
    case 'wallet':
      openWalletCardModal();
      break;
    case 'jiggle':
      ui.region = 'TR'; ui.tab = 'preferences'; ui.sortBy = 'manual'; ui.selectMode = false;
      ui.jiggleMode = !ui.jiggleMode; renderAll();
      showToast(ui.jiggleMode ? 'Sıralama modu açıldı — kartları sürükleyerek diz.' : 'Sıralama modu kapatıldı.');
      break;
    case 'smart-sort': {
      pushUndoSnapshot('Akıllı Sıralama', state);
      const prevRects = captureProgramRects();
      state.programs.sort((a, b) => (Number(a.latestRank) || 9e9) - (Number(b.latestRank) || 9e9));
      ui.sortBy = 'manual'; ui.region = 'TR'; ui.tab = 'preferences';
      saveState(); renderAll(); animateProgramFlip(prevRects);
      showUndoToast('Tercihler taban sıralamasına göre dizildi.');
      break;
    }
    case 'surface-aurora': applySurfaceStyle('aurora'); showToast('Aurora cam atmosferi aktif.', 'success'); break;
    case 'tab-compare': ui.region = 'TR'; ui.tab = 'compare'; renderAll(); break;
    case 'tab-simulator': ui.region = 'TR'; ui.tab = 'analysis'; ui.analysisSubTab = 'simulator'; renderAll(); break;
    case 'tab-map': ui.region = 'TR'; ui.tab = 'analysis'; ui.analysisSubTab = 'map'; renderAll(); break;
    case 'tab-cost': ui.region = 'TR'; ui.tab = 'analysis'; ui.analysisSubTab = 'cost'; renderAll(); break;
    case 'tab-timeline': ui.region = 'TR'; ui.tab = 'analysis'; ui.analysisSubTab = 'timeline'; renderAll(); break;
    case 'tab-settings': ui.region = 'TR'; ui.tab = 'settings'; renderAll(); break;
    case 'open-nets': openMyNetsModal(); break;
    case 'open-osym': openOsymModal(); break;
    case 'toggle-live': {
      const next = !isLiveActivityEnabled();
      setLiveActivityEnabled(next); syncLiveActivityUI(); renderLiveActivityHost();
      showToast(next ? 'Canlı hedef şeridi açıldı.' : 'Canlı hedef şeridi gizlendi.');
      break;
    }
    case 'standby':
      openStandbyMode();
      break;
    case 'stage-manager':
      openStageManager();
      break;
    case 'split-view':
      openSplitView();
      break;
    case 'master-detail':
      ui.region = 'TR';
      ui.tab = 'preferences';
      ui.viewMode = 'master-detail';
      localStorage.setItem('tercihatlas_view_mode', 'master-detail');
      renderAll();
      showToast('macOS Bölünmüş Çalışma Alanı (Master-Detail) açıldı.', 'success');
      break;
    case 'widget-studio':
      openWidgetStudio();
      break;
    case 'smart-wizard':
      openWizardModal();
      break;
    case 'tournament':
      openTournamentModal();
      break;
    case 'toggle-haptics': {
      const next = !isHapticsEnabled();
      setHapticsEnabled(next); syncHapticsUI();
      showToast(next ? 'Dokunsal ses açıldı.' : 'Dokunsal ses kapatıldı.');
      break;
    }
    default: break;
  }
}

function toggleAppearancePopover(e) {
  e?.stopPropagation();
  const pop = document.getElementById('appearancePopover');
  if (!pop) return;
  const willOpen = !pop.classList.contains('open');
  closeContextMenu();
  if (willOpen) {
    syncHapticsUI();
    syncLiveActivityUI();
    pop.classList.add('open');
    pop.setAttribute('aria-hidden', 'false');
    initSlidingSegmentedControls();
  } else {
    closeAppearancePopover();
  }
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  if (type === 'success') playHapticTick('success');
  // Keep Dynamic Island crisp: replace stale toast if already 2+ queued
  while (container.children.length >= 2) container.firstElementChild?.remove();
  const el = document.createElement('div');
  el.className = `toast dynamic-island-toast toast-${type}`;
  const badgeBg = type === 'error' ? 'var(--rose)' : type === 'success' ? 'var(--green-bright)' : 'var(--accent)';
  const badgeIcon =
    type === 'error'
      ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 7v6M12 17h.01"/></svg>'
      : type === 'success'
        ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
        : '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 16v-4M12 8h.01"/></svg>';
  el.innerHTML = `<span class="toast-badge" style="background:${badgeBg}">${badgeIcon}</span><span class="toast-msg">${escapeHtml(message)}</span>`;
  container.appendChild(el);
  setTimeout(() => {
    el.classList.add('toast-leaving');
    setTimeout(() => el.remove(), 260);
  }, 2900);
}

// ============================================================================
// Native iOS / macOS Liquid Glass Alert & Prompt Dialogs
// ============================================================================
let activeDialogClose = null;

function openAppleDialog({ title, message = '', fields = [], confirmLabel = 'Tamam', cancelLabel = 'Vazgeç', destructive = false }) {
  return new Promise((resolve) => {
    const overlay = document.getElementById('appleDialogOverlay');
    const box = document.getElementById('appleDialogBox');
    if (!overlay || !box) {
      resolve(null);
      return;
    }

    const close = (result) => {
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      activeDialogClose = null;
      resolve(result);
    };
    activeDialogClose = () => close(null);

    box.innerHTML = `
      <form id="appleDialogForm">
        <div class="apple-dialog-body">
          <h3 class="apple-dialog-title">${escapeHtml(title)}</h3>
          ${message ? `<p class="apple-dialog-msg">${escapeHtml(message)}</p>` : ''}
          ${fields.length
            ? `<div class="apple-dialog-fields">
                ${fields
                  .map(
                    (f) => `<div>
                      ${f.label ? `<label class="field-label" for="ad_${escapeHtml(f.id)}" style="margin-bottom:4px;">${escapeHtml(f.label)}</label>` : ''}
                      <input id="ad_${escapeHtml(f.id)}" class="input" type="text" value="${escapeHtml(f.value || '')}" placeholder="${escapeHtml(f.placeholder || '')}" autocomplete="off" />
                    </div>`,
                  )
                  .join('')}
              </div>`
            : ''}
        </div>
        <div class="apple-dialog-actions">
          ${cancelLabel ? `<button type="button" class="apple-dialog-btn" id="appleDialogCancel">${escapeHtml(cancelLabel)}</button>` : ''}
          <button type="submit" class="apple-dialog-btn ${destructive ? 'destructive' : 'primary'}">${escapeHtml(confirmLabel)}</button>
        </div>
      </form>
    `;

    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    if (fields.length && !isMobileTouchDevice()) {
      const firstInput = document.getElementById(`ad_${fields[0].id}`);
      setTimeout(() => {
        firstInput?.focus();
        firstInput?.select?.();
      }, 40);
    }

    document.getElementById('appleDialogCancel')?.addEventListener('click', () => close(null));
    overlay.onclick = (e) => {
      if (e.target === overlay) close(null);
    };

    document.getElementById('appleDialogForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!fields.length) {
        close(true);
        return;
      }
      const values = {};
      for (const f of fields) {
        values[f.id] = document.getElementById(`ad_${f.id}`)?.value ?? '';
      }
      close(values);
    });
  });
}

function appleConfirm(opts) {
  return openAppleDialog({ ...opts, fields: [] }).then((v) => v === true);
}

function applePrompt(opts) {
  return openAppleDialog(opts);
}

// ============================================================================
// Program Helpers
// ============================================================================
function getProgramLogoUrl(program) {
  if (!program) return null;
  const uid = program.universityId || resolveUniversityIdFromAtlas(program);
  if (uid && !program.universityId) program.universityId = uid;
  return getLogoUrl(uid);
}

const UNI_MONO_PALETTES = [
  ['#0A84FF', '#0055D4'],
  ['#5856D6', '#3634A3'],
  ['#0F766E', '#0D9488'],
  ['#B91C1C', '#7F1D1D'],
  ['#1D4ED8', '#1E3A8A'],
  ['#C2410C', '#9A3412'],
  ['#6D28D9', '#4C1D95'],
  ['#15803D', '#166534'],
  ['#BE123C', '#881337'],
  ['#334155', '#1E293B'],
];

function getUniMonogramStyle(universityName) {
  const s = String(universityName || 'U');
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) | 0;
  const [a, b] = UNI_MONO_PALETTES[Math.abs(h) % UNI_MONO_PALETTES.length];
  return `--mono-a:${a};--mono-b:${b};`;
}

function renderAvatar(program) {
  const logo = getProgramLogoUrl(program);
  const initials = escapeHtml(getUniInitials(program.university));
  const monoStyle = getUniMonogramStyle(program.university);
  if (!logo) return `<div class="uni-avatar is-monogram" style="${monoStyle}">${initials}</div>`;
  return `<div class="uni-avatar" style="${monoStyle}">
    <img src="${escapeHtml(logo)}" alt="${escapeHtml(program.university)}" decoding="async"
      onerror="this.style.display='none';this.parentElement.classList.add('is-monogram');this.parentElement.textContent='${initials}'" />
  </div>`;
}

function renderTrendBadge(program) {
  const tr3 = computeThreeYearTrend(program);
  if (!tr3) return `<span class="trend-flat">Trend yok</span>`;
  if (tr3.isNew) {
    return `<span class="trend-new" title="${escapeHtml(tr3.pathText)}">Yeni (${tr3.fromYear})</span>`;
  }
  if (tr3.direction === 'up') {
    return `<span class="trend-up tabular" title="3 Yıllık Trend · ${escapeHtml(tr3.pathText)}">${SF.arrowUpRight} ${formatRank(tr3.delta)} (${tr3.shortRange})</span>`;
  }
  if (tr3.direction === 'down') {
    return `<span class="trend-down tabular" title="3 Yıllık Trend · ${escapeHtml(tr3.pathText)}">${SF.arrowDownRight} ${formatRank(Math.abs(tr3.delta))} (${tr3.shortRange})</span>`;
  }
  return `<span class="trend-flat" title="${escapeHtml(tr3.pathText)}">Sabit (${tr3.shortRange})</span>`;
}

function closeBkPopover() {
  const pop = document.getElementById('bkPopover');
  if (!pop) return;
  pop.classList.remove('open');
  pop.setAttribute('aria-hidden', 'true');
}

function openBkPopover(anchorEl, bkInfo) {
  const pop = document.getElementById('bkPopover');
  if (!pop || !anchorEl || !bkInfo) return;
  pop.innerHTML = `
    <div class="bk-pop-head">
      <span class="bk-pop-code mono">Bk. ${escapeHtml(bkInfo.code)}</span>
      <strong class="bk-pop-title">${escapeHtml(bkInfo.title)}</strong>
      <button class="btn btn-ghost btn-icon btn-sm" type="button" id="closeBkPopBtn" aria-label="Kapat" style="width:24px;height:24px;">${SF.close}</button>
    </div>
    <p class="bk-pop-text">${escapeHtml(bkInfo.plainTr)}</p>
    ${bkInfo.rawText && bkInfo.rawText !== bkInfo.plainTr
      ? `<details class="bk-pop-raw"><summary>Resmi ÖSYM Metni</summary><p>${escapeHtml(bkInfo.rawText)}</p></details>`
      : ''}
  `;
  const rect = anchorEl.getBoundingClientRect();
  const popW = Math.min(340, window.innerWidth - 24);
  const left = Math.max(12, Math.min(rect.left, window.innerWidth - popW - 12));
  const preferTop = rect.bottom + 170 > window.innerHeight && rect.top > 180;
  pop.style.width = `${popW}px`;
  pop.style.left = `${left}px`;
  if (preferTop) {
    pop.style.top = 'auto';
    pop.style.bottom = `${window.innerHeight - rect.top + 8}px`;
  } else {
    pop.style.bottom = 'auto';
    pop.style.top = `${rect.bottom + 8}px`;
  }
  pop.classList.add('open');
  pop.setAttribute('aria-hidden', 'false');
  document.getElementById('closeBkPopBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeBkPopover();
  });
}

function renderStarsInline(rating) {
  if (!rating) return '';
  let html = '<span class="stars-inline" title="Kişisel puanın">';
  for (let i = 1; i <= 5; i++) {
    html += i <= rating ? SF.starFilled(12) : `<span style="color:var(--separator)">${SF.starEmpty(12)}</span>`;
  }
  return html + '</span>';
}

function formatSignedNet(val) {
  if (val === null || val === undefined) return '';
  const sign = val > 0 ? '+' : '';
  return `${sign}${formatNet(val)}`;
}

function getFilteredPrograms() {
  const q = ui.search.trim().toLocaleLowerCase('tr');
  let list = state.programs.map((p, idx) => ({ ...p, _order: idx + 1 }));

  if (q) {
    list = list.filter((p) => {
      const hay = `${p.code} ${p.university} ${p.department} ${p.faculty} ${p.city} ${p.language} ${p.notes || ''}`.toLocaleLowerCase('tr');
      return hay.includes(q);
    });
  }

  if (ui.filterRisk !== 'all') list = list.filter((p) => p.risk === ui.filterRisk);
  if (ui.filterScoreType !== 'all') list = list.filter((p) => p.scoreType === ui.filterScoreType);
  if (ui.filterCity && ui.filterCity !== 'all') list = list.filter((p) => p.city === ui.filterCity);
  if (ui.filterUniType && ui.filterUniType !== 'all') {
    if (ui.filterUniType === 'DEVLET') list = list.filter((p) => /devlet/i.test(p.universityType || ''));
    else if (ui.filterUniType === 'VAKIF') list = list.filter((p) => /vakıf|vakif|özel/i.test(p.universityType || ''));
    else if (ui.filterUniType === 'BURSLU') list = list.filter((p) => /burslu|ücretsiz|devlet/i.test(`${p.scholarship || ''} ${p.universityType || ''}`));
  }
  if (ui.filterLanguage && ui.filterLanguage !== 'all') {
    if (ui.filterLanguage === 'EN') list = list.filter((p) => /ingilizce|english/i.test(p.language || ''));
    else if (ui.filterLanguage === 'TR') list = list.filter((p) => !/ingilizce|english|almanca|fransızca/i.test(p.language || ''));
  }
  if (ui.filterMaxRank && Number(ui.filterMaxRank) > 0) {
    const cap = Number(ui.filterMaxRank);
    list = list.filter((p) => p.latestRank && p.latestRank <= cap);
  }
  if (ui.filterReachable) {
    const est = estimateYksRankFromNets(state.myNets);
    list = list.filter((p) => isProgramCurrentlyReachable(p, est));
  }
  if (ui.filterNewOnly) {
    list = list.filter((p) => isNewProgram(p));
  }
  if (ui.filterQuotaUp) {
    list = list.filter((p) => getQuotaChangeInfo(p).increased);
  }
  if (ui.filterCalcRank && ui.filterCalcRank.rank > 0) {
    const minBand = Math.round(ui.filterCalcRank.rank * 0.88);
    const targetSt = ui.filterCalcRank.scoreType;
    list = list.filter((p) => {
      if (targetSt && targetSt !== 'TYT' && p.scoreType && p.scoreType !== targetSt) return false;
      return Boolean(p.latestRank) && p.latestRank >= minBand;
    });
  }

  if (ui.sortBy === 'rank-asc') list.sort((a, b) => (a.latestRank ?? 9e9) - (b.latestRank ?? 9e9));
  else if (ui.sortBy === 'rank-desc') list.sort((a, b) => (b.latestRank ?? -1) - (a.latestRank ?? -1));
  else if (ui.sortBy === 'rating-desc') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  else if (ui.sortBy === 'trend-up') list.sort((a, b) => (b.rankTrendDelta ?? -9e9) - (a.rankTrendDelta ?? -9e9));

  return list;
}

function addProgramToState(rawProgram, chosenRisk) {
  const existingIdx = state.programs.findIndex((p) => p.code === rawProgram.code);
  const risk = chosenRisk || suggestRisk(rawProgram.latestRank, state.targetRank);

  if (existingIdx !== -1) {
    const prev = state.programs[existingIdx];
    state.programs[existingIdx] = {
      ...rawProgram,
      nets: rawProgram.nets?.length ? rawProgram.nets : prev.nets || [],
      conditions: rawProgram.conditions?.length ? rawProgram.conditions : prev.conditions || [],
      risk: chosenRisk || prev.risk,
      rating: prev.rating || 0,
      subRatings: prev.subRatings || {},
      matrixScores: prev.matrixScores || null,
      questions: prev.questions || [],
      pros: prev.pros || [],
      cons: prev.cons || [],
      notes: prev.notes || '',
      checklist: prev.checklist || {},
      links: prev.links || [],
      addedAt: prev.addedAt || new Date().toISOString(),
    };
  } else {
    state.programs.push({
      ...rawProgram,
      risk,
      rating: 0,
      subRatings: {},
      questions: [],
      pros: [],
      cons: [],
      notes: '',
      checklist: { mufredat: false, kampusYurt: false, mezun: false, erasmus: false },
      links: [],
      addedAt: new Date().toISOString(),
    });
    // Auto-order preference list from best (lowest) to safest (highest) 2026 rank whenever a new program is added
    state.programs.sort((a, b) => (Number(a.latestRank) || 9e9) - (Number(b.latestRank) || 9e9));
  }
  saveState();
}

function captureProgramRects() {
  const map = new Map();
  document.querySelectorAll('#programList [data-code]').forEach((el) => {
    map.set(el.dataset.code, el.getBoundingClientRect());
  });
  return map;
}

function animateProgramFlip(prevRects) {
  if (!prevRects || !prevRects.size) return;
  requestAnimationFrame(() => {
    document.querySelectorAll('#programList [data-code]').forEach((el) => {
      const prev = prevRects.get(el.dataset.code);
      if (!prev) return;
      const next = el.getBoundingClientRect();
      const dx = prev.left - next.left;
      const dy = prev.top - next.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      el.style.transition = 'none';
      el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      void el.offsetWidth;
      el.style.transition = 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = 'translate3d(0, 0, 0)';
      setTimeout(() => {
        el.style.transition = '';
        el.style.transform = '';
      }, 380);
    });
  });
}

function reorderPrograms(fromCode, toCode) {
  if (!fromCode || !toCode || fromCode === toCode) return;
  const fromIdx = state.programs.findIndex((p) => p.code === fromCode);
  const toIdx = state.programs.findIndex((p) => p.code === toCode);
  if (fromIdx === -1 || toIdx === -1) return;
  const prevRects = captureProgramRects();
  const [moved] = state.programs.splice(fromIdx, 1);
  state.programs.splice(toIdx, 0, moved);
  ui.sortBy = 'manual';
  saveState();
  playHapticTick('commit');
  renderAll();
  animateProgramFlip(prevRects);
  requestAnimationFrame(() => {
    const movedEl = document.querySelector(`#programList [data-code="${CSS.escape(fromCode)}"]`);
    if (movedEl) {
      movedEl.classList.add('just-reordered');
      setTimeout(() => movedEl.classList.remove('just-reordered'), 480);
    }
  });
}

function moveProgramStep(code, delta) {
  const idx = state.programs.findIndex((p) => p.code === code);
  const next = idx + delta;
  if (idx === -1 || next < 0 || next >= state.programs.length) return;
  const prevRects = captureProgramRects();
  const [moved] = state.programs.splice(idx, 1);
  state.programs.splice(next, 0, moved);
  ui.sortBy = 'manual';
  saveState();
  renderAll();
  animateProgramFlip(prevRects);
}

function moveProgramToTop(code) {
  const idx = state.programs.findIndex((p) => p.code === code);
  if (idx <= 0) return;
  pushUndoSnapshot('#01 Taşıma', state);
  const prevRects = captureProgramRects();
  const [moved] = state.programs.splice(idx, 1);
  state.programs.unshift(moved);
  ui.sortBy = 'manual';
  saveState();
  renderAll();
  animateProgramFlip(prevRects);
  showUndoToast(`#01 sıraya taşındı: ${moved.university}`);
}

function openShortcutsModal() {
  const ov = document.getElementById('shortcutsModalOverlay');
  if (!ov) return;
  ov.classList.add('open');
  ov.setAttribute('aria-hidden', 'false');
}

function closeShortcutsModal() {
  const ov = document.getElementById('shortcutsModalOverlay');
  if (!ov) return;
  ov.classList.remove('open');
  ov.setAttribute('aria-hidden', 'true');
}

async function triggerSummaryPngExport(customSimRank = null) {
  if (!state.programs.length) {
    showToast('Özet kartı üretmek için önce tercih ekle.', 'error');
    return;
  }
  try {
    showToast('Apple Keynote kalitesinde PNG kartı hazırlanıyor...');
    const activeSc = getActiveScenario();
    const health = analyzePreferenceHealth(state.programs, state.targetRank);
    const est = estimateYksRankFromNets(state.myNets);
    const primarySt = state.programs[0]?.scoreType || 'SAY';
    const simRank = Number(customSimRank) || Number(ui.simPlacementRank) || est?.[primarySt]?.rank || Number(state.targetRank) || null;
    const simResult = simRank ? simulateOsymPlacement(state.programs, simRank) : null;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const accentHex = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#0071E3';
    const fileName = await exportSummaryPngCard({
      scenarioName: activeSc?.name || 'Ana Tercih Listem',
      programs: state.programs,
      targetRank: state.targetRank,
      health,
      simResult,
      isDark,
      accentHex,
    });
    showToast(`${fileName} indirildi! WhatsApp / iMessage ile paylaşabilirsin.`, 'success');
  } catch (err) {
    showToast(err.message || 'PNG dışa aktarılamadı.', 'error');
  }
}

function renderBatchActionBar() {
  const bar = document.getElementById('batchActionBar');
  if (!bar) return;
  const active = ui.region === 'TR' && ui.tab === 'preferences' && ui.selectMode && ui.selectedCodes.size > 0;
  if (!active) {
    bar.classList.remove('open');
    bar.setAttribute('aria-hidden', 'true');
    return;
  }

  const count = ui.selectedCodes.size;
  const otherScenarios = state.scenarios.filter((s) => s.id !== state.activeScenarioId);

  bar.innerHTML = `
    <span class="batch-count-pill tabular">${count} seçili</span>
    <button class="btn btn-sm" type="button" id="batchSelectAllBtn">${count === state.programs.length ? 'Temizle' : 'Tümü'}</button>
    <span class="batch-sep"></span>
    <button class="btn btn-sm btn-soft" type="button" id="batchCompareBtn">Kıyasla</button>
    <button class="btn btn-sm" type="button" data-batch-risk="hayal"><span class="dot" style="background:var(--rose)"></span> Hayal</button>
    <button class="btn btn-sm" type="button" data-batch-risk="hedef"><span class="dot" style="background:var(--accent)"></span> Hedef</button>
    <button class="btn btn-sm" type="button" data-batch-risk="guvenli"><span class="dot" style="background:var(--green-bright)"></span> Güvenli</button>
    ${otherScenarios.length
      ? `<select class="select toolbar-select" id="batchCopyScenarioSelect" style="height:30px;font-size:12px;max-width:155px;">
           <option value="">Plana Kopyala...</option>
           ${otherScenarios.map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`).join('')}
         </select>`
      : ''}
    <span class="batch-sep"></span>
    <button class="btn btn-sm btn-danger" type="button" id="batchDeleteBtn">${SF.trash} Sil</button>
    <button class="btn btn-ghost btn-icon btn-sm" type="button" id="batchExitBtn" title="Seçim modundan çık">${SF.close}</button>
  `;

  bar.classList.add('open');
  bar.setAttribute('aria-hidden', 'false');

  document.getElementById('batchSelectAllBtn')?.addEventListener('click', () => {
    if (ui.selectedCodes.size === state.programs.length) ui.selectedCodes.clear();
    else state.programs.forEach((p) => ui.selectedCodes.add(p.code));
    renderAll();
  });

  document.getElementById('batchCompareBtn')?.addEventListener('click', () => {
    const picked = [...ui.selectedCodes].slice(0, 4);
    state.compareCodes = picked;
    ui.selectMode = false;
    ui.selectedCodes.clear();
    ui.tab = 'compare';
    ui.compareMode = 'programs';
    saveState();
    renderAll();
    showToast(`${picked.length} bölüm karşılaştırmaya alındı.`, 'success');
  });

  bar.querySelectorAll('[data-batch-risk]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rk = btn.dataset.batchRisk;
      state.programs.forEach((p) => {
        if (ui.selectedCodes.has(p.code)) p.risk = rk;
      });
      saveState();
      renderAll();
      showToast(`${count} bölümün kategorisi güncellendi.`, 'success');
    });
  });

  document.getElementById('batchCopyScenarioSelect')?.addEventListener('change', (e) => {
    const targetId = e.target.value;
    if (!targetId) return;
    const targetSc = state.scenarios.find((s) => s.id === targetId);
    if (!targetSc) return;
    let added = 0;
    const existing = new Set((targetSc.programs || []).map((p) => p.code));
    for (const p of state.programs) {
      if (ui.selectedCodes.has(p.code) && !existing.has(p.code)) {
        targetSc.programs.push(structuredClone(p));
        added += 1;
      }
    }
    saveState();
    ui.selectedCodes.clear();
    ui.selectMode = false;
    renderAll();
    showToast(`${added} bölüm "${targetSc.name}" planına kopyalandı.`, 'success');
  });

  document.getElementById('batchDeleteBtn')?.addEventListener('click', async () => {
    const ok = await appleConfirm({
      title: `${count} tercihi sil?`,
      message: 'Seçili bölümler aktif senaryodan kaldırılacak.',
      confirmText: 'Sil',
      danger: true,
    });
    if (!ok) return;
    pushUndoSnapshot(`${count} tercih silme`, state);
    state.programs = state.programs.filter((p) => !ui.selectedCodes.has(p.code));
    state.compareCodes = state.compareCodes.filter((c) => !ui.selectedCodes.has(c));
    ui.selectedCodes.clear();
    ui.selectMode = false;
    saveState();
    renderAll();
    showUndoToast(`${count} bölüm listeden kaldırıldı.`);
  });

  document.getElementById('batchExitBtn')?.addEventListener('click', () => {
    ui.selectMode = false;
    ui.selectedCodes.clear();
    renderAll();
  });
}

function toggleCompare(code) {
  const idx = state.compareCodes.indexOf(code);
  if (idx !== -1) {
    state.compareCodes.splice(idx, 1);
  } else {
    if (state.compareCodes.length >= 4) {
      showToast('En fazla 4 bölümü yan yana karşılaştırabilirsin.', 'error');
      return;
    }
    state.compareCodes.push(code);
  }
  saveState();
  renderAll();
}

async function refreshProgramLive(code) {
  try {
    showToast(`${code} güncelleniyor...`);
    const fresh = await fetchProgramFromApi(code, { refresh: true });
    addProgramToState(fresh);
    renderAll();
    if (ui.drawerCode === code) renderDrawer();
    showToast(`${fresh.university} — ${fresh.department} güncellendi.`, 'success');
  } catch (err) {
    showToast(err.message || 'Güncelleme başarısız.', 'error');
  }
}

async function refreshAllProgramsLive() {
  if (ui.refreshBusy || !state.programs.length) return;
  ui.refreshBusy = true;
  ui.refreshDiff = null;
  const total = state.programs.length;
  const changes = [];
  let updatedCount = 0;
  let failCount = 0;

  const snapshot = state.programs.map((p) => ({
    code: p.code,
    university: p.university,
    department: p.department,
    latestRank: p.latestRank,
    latestYear: p.latestYear,
    quota: p.quota,
  }));

  for (let i = 0; i < snapshot.length; i++) {
    const prev = snapshot[i];
    ui.refreshProgressText = `Güncelleniyor (${i + 1}/${total})...`;
    renderAll();
    try {
      const fresh = await fetchProgramFromApi(prev.code, { refresh: true });
      addProgramToState(fresh);
      updatedCount += 1;

      const diffs = [];
      if (fresh.latestRank && prev.latestRank && fresh.latestRank !== prev.latestRank) {
        diffs.push(`Sıra: ${formatRank(prev.latestRank)} → ${formatRank(fresh.latestRank)}`);
      }
      if (fresh.quota !== null && prev.quota !== null && fresh.quota !== prev.quota) {
        diffs.push(`Kontenjan: ${prev.quota} → ${fresh.quota}`);
      }
      if (fresh.latestYear && prev.latestYear && fresh.latestYear !== prev.latestYear) {
        diffs.push(`Yeni kılavuz yılı: ${fresh.latestYear}`);
      }
      if (diffs.length) {
        changes.push({
          code: prev.code,
          title: `${fresh.university} — ${fresh.department}`,
          detail: diffs.join(' · '),
        });
      }
    } catch {
      failCount += 1;
    }
  }

  ui.refreshBusy = false;
  ui.refreshProgressText = '';
  ui.refreshDiff = { updatedCount, failCount, changes, ranAt: new Date().toISOString() };
  renderAll();
  showToast(
    changes.length
      ? `${updatedCount} bölüm güncellendi (${changes.length} değişiklik bulundu).`
      : `${updatedCount} bölüm canlı doğrulandı — değişiklik yok.`,
    'success',
  );
}

function removeProgram(code) {
  const target = state.programs.find((p) => p.code === code);
  if (!target) return;
  pushUndoSnapshot(`${target.department} silme`, state);
  state.programs = state.programs.filter((p) => p.code !== code);
  state.compareCodes = state.compareCodes.filter((c) => c !== code);
  if (ui.drawerCode === code) closeDrawer();
  saveState();
  renderAll();
  showUndoToast(`${target.department} listeden çıkarıldı.`);
}

// ============================================================================
// Rendering: Main Shell & Tabs
// ============================================================================
function renderShareBanner() {
  const host = document.getElementById('shareBannerHost');
  if (!host) return;
  if (!ui.readOnlyShare) {
    host.innerHTML = '';
    return;
  }
  host.innerHTML = `<div style="padding:0 24px;"><div class="share-banner">
    <span>Salt-Okunur Paylaşım Görünümü · <strong>${escapeHtml(ui.readOnlyShare.title)}</strong>${ui.readOnlyShare.ownerName ? ` (${escapeHtml(ui.readOnlyShare.ownerName)})` : ''}</span>
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
      <button class="btn btn-soft btn-sm" id="cloneSharedListBtn">Bu Listeyi Kendi Listeme Kaydet</button>
      <button class="btn btn-primary btn-sm" id="exitShareModeBtn">Kendi Listeme Dön</button>
    </div>
  </div></div>`;

  document.getElementById('cloneSharedListBtn')?.addEventListener('click', () => {
    const sharedPrograms = structuredClone(state.programs || []);
    const sharedTarget = state.targetRank;
    const sharedTitle = ui.readOnlyShare?.title || 'Paylaşılan Plan';
    const cleanUrl = window.location.origin + window.location.pathname;
    window.history.replaceState({}, '', cleanUrl);
    ui.readOnlyShare = null;
    state = loadLocalState();
    const newId = `plan-${Date.now()}`;
    state.scenarios.push({
      id: newId,
      name: sharedTitle.slice(0, 32),
      targetRank: sharedTarget || state.targetRank || 15000,
      programs: sharedPrograms,
      compareCodes: [],
    });
    state.activeScenarioId = newId;
    state.programs = sharedPrograms;
    state.targetRank = sharedTarget || state.targetRank || 15000;
    state.compareCodes = [];
    saveState();
    renderAll();
    showToast(`"${sharedTitle}" yeni senaryo olarak kaydedildi!`, 'success');
  });

  document.getElementById('exitShareModeBtn')?.addEventListener('click', () => {
    const cleanUrl = window.location.origin + window.location.pathname;
    window.history.replaceState({}, '', cleanUrl);
    ui.readOnlyShare = null;
    state = loadLocalState();
    renderAll();
  });
}

// ============================================================================
// Scroll-Aware Topbar, Sliding Segmented Thumbs, Swipe-to-Dismiss, Context Menu
// ============================================================================
function getIosTabTitle() {
  if (ui.tab === 'settings') return 'Ayarlar';
  if (ui.tab === 'compare') return 'Karşılaştır';
  if (ui.tab === 'analysis') return 'Analiz';
  return 'Tercihler';
}

function renderIosLargeTitleHtml(title) {
  return `<header class="ios-large-title-bar" aria-label="${escapeHtml(title)}"><h1>${escapeHtml(title)}</h1></header>`;
}

function syncIosInlineNavBar() {
  // v180: Large titles & floating inline title bar disabled per user preference
  document.getElementById('iosInlineNavBar')?.remove();
}

let lastTopbarScrolled = null;
let lastTitleCollapsed = null;
function updateCollapsingHeader() {
  syncIosInlineNavBar();
  const topbar = document.getElementById('mainTopbar');
  if (!topbar) return;
  const y = window.scrollY;
  const isScrolled = y > 24;
  if (isScrolled !== lastTopbarScrolled) {
    lastTopbarScrolled = isScrolled;
    topbar.classList.toggle('scrolled', isScrolled);
  }
  const isTitleCollapsed = y > 58;
  if (isTitleCollapsed !== lastTitleCollapsed) {
    lastTitleCollapsed = isTitleCollapsed;
    topbar.classList.toggle('title-collapsed', isTitleCollapsed);
  }
}

const segPrevRects = new Map();
let navGlideTimer = null;
let desktopLgNav = null;
let mobileLgNav = null;

function updateDesktopNavThumb({ animate = true } = {}) {
  if (desktopLgNav) {
    desktopLgNav.setActive(ui.tab, { animate });
    return;
  }
  const navCap = document.getElementById('desktopNav');
  if (!navCap || navCap.offsetWidth === 0) return;
  const activeNav = navCap.querySelector('.nav-pill-btn.active');
  if (!activeNav) return;

  let navThumb = document.getElementById('desktopNavThumb') || navCap.querySelector('.nav-thumb');
  if (!navThumb) {
    navThumb = document.createElement('div');
    navThumb.id = 'desktopNavThumb';
    navThumb.className = 'nav-thumb';
    navCap.prepend(navThumb);
  }
  navCap.classList.add('has-thumb');

  const capRect = navCap.getBoundingClientRect();
  const btnRect = activeNav.getBoundingClientRect();
  const targetLeft = Math.round((btnRect.left - capRect.left) * 10) / 10;
  const targetWidth = Math.round(btnRect.width * 10) / 10;

  const isFirst = !navThumb.classList.contains('ready');
  if (isFirst || !animate) {
    navThumb.style.transition = 'none';
    navThumb.style.width = `${targetWidth}px`;
    navThumb.style.transform = `translate3d(${targetLeft}px, 0, 0)`;
    void navThumb.offsetWidth;
    navThumb.classList.add('ready');
    navThumb.style.transition = '';
    return;
  }

  navThumb.classList.add('gliding');
  navThumb.style.width = `${targetWidth}px`;
  navThumb.style.transform = `translate3d(${targetLeft}px, 0, 0)`;
  clearTimeout(navGlideTimer);
  navGlideTimer = setTimeout(() => navThumb.classList.remove('gliding'), 360);
}

function updateMobileNavThumb({ animate = true } = {}) {
  if (mobileLgNav) {
    mobileLgNav.setActive(ui.tab, { animate });
    return;
  }
  const mNav = document.getElementById('mobileNav');
  if (!mNav || mNav.offsetWidth === 0) return;
  const activeBtn = mNav.querySelector('.mobile-nav-btn.active');
  if (!activeBtn) return;

  let thumb = document.getElementById('mobileNavThumb') || mNav.querySelector('.mobile-nav-thumb');
  if (!thumb) {
    thumb = document.createElement('div');
    thumb.id = 'mobileNavThumb';
    thumb.className = 'mobile-nav-thumb';
    mNav.prepend(thumb);
  }
  mNav.classList.add('has-thumb');

  const navRect = mNav.getBoundingClientRect();
  const btnRect = activeBtn.getBoundingClientRect();
  const targetLeft = Math.round((btnRect.left - navRect.left) * 10) / 10;
  const targetWidth = Math.round(btnRect.width * 10) / 10;

  const isFirst = !thumb.classList.contains('ready');
  if (isFirst || !animate) {
    thumb.style.transition = 'none';
    thumb.style.width = `${targetWidth}px`;
    thumb.style.transform = `translate3d(${targetLeft}px, 0, 0)`;
    void thumb.offsetWidth;
    thumb.classList.add('ready');
    thumb.style.transition = '';
    return;
  }

  thumb.style.width = `${targetWidth}px`;
  thumb.style.transform = `translate3d(${targetLeft}px, 0, 0)`;
}

function bindInteractiveCharts(container = document) {
  container.querySelectorAll('.interactive-chart-wrap').forEach((wrap) => {
    const svg = wrap.querySelector('svg');
    const tip = wrap.querySelector('.chart-tooltip');
    const crosshair = wrap.querySelector('.chart-crosshair');
    const ring = wrap.querySelector('.chart-active-ring');
    const pts = Array.from(wrap.querySelectorAll('.chart-hit-pt')).map((el) => ({
      cx: Number(el.dataset.cx),
      cy: Number(el.dataset.cy),
      title: el.dataset.tipTitle || '',
      main: el.dataset.tipMain || '',
      sub: el.dataset.tipSub || '',
    }));
    if (!svg || !tip || !pts.length) return;

    const vbW = Number(wrap.dataset.vbW) || 560;

    let lastShownTitle = null;
    const showNearest = (clientX) => {
      const rect = svg.getBoundingClientRect();
      if (!rect.width) return;
      const svgX = ((clientX - rect.left) / rect.width) * vbW;
      let nearest = pts[0];
      let bestDist = Infinity;
      for (const p of pts) {
        const d = Math.abs(p.cx - svgX);
        if (d < bestDist) {
          bestDist = d;
          nearest = p;
        }
      }

      if (nearest.title !== lastShownTitle) {
        if (lastShownTitle !== null) playHapticTick('tick');
        lastShownTitle = nearest.title;
      }

      if (crosshair) {
        crosshair.setAttribute('x1', String(nearest.cx));
        crosshair.setAttribute('x2', String(nearest.cx));
        crosshair.setAttribute('opacity', '0.85');
      }
      if (ring) {
        ring.setAttribute('cx', String(nearest.cx));
        ring.setAttribute('cy', String(nearest.cy));
        ring.setAttribute('opacity', '1');
      }

      tip.innerHTML = `
        <div class="chart-tooltip-title">${escapeHtml(nearest.title)}</div>
        <div class="chart-tooltip-main tabular">${escapeHtml(nearest.main)}</div>
        ${nearest.sub ? `<div class="chart-tooltip-sub tabular">${escapeHtml(nearest.sub)}</div>` : ''}
      `;
      const pctX = (nearest.cx / vbW) * 100;
      const clampedPct = Math.min(80, Math.max(20, pctX));
      tip.style.left = `${clampedPct.toFixed(1)}%`;
      tip.classList.add('open');
      tip.setAttribute('aria-hidden', 'false');
    };

    const hide = () => {
      lastShownTitle = null;
      if (crosshair) crosshair.setAttribute('opacity', '0');
      if (ring) ring.setAttribute('opacity', '0');
      tip.classList.remove('open');
      tip.setAttribute('aria-hidden', 'true');
    };

    svg.addEventListener('pointermove', (e) => showNearest(e.clientX));
    svg.addEventListener('pointerdown', (e) => showNearest(e.clientX));
    svg.addEventListener('pointerleave', hide);
    svg.addEventListener('touchstart', (e) => {
      if (e.touches?.[0]) showNearest(e.touches[0].clientX);
    }, { passive: true });
    svg.addEventListener('touchmove', (e) => {
      if (e.touches?.[0]) showNearest(e.touches[0].clientX);
    }, { passive: true });
  });
}

function initSlidingSegmentedControls() {
  updateDesktopNavThumb({ animate: true });
  updateMobileNavThumb({ animate: true });

  const mountAll = () => {
    document.querySelectorAll('.segmented').forEach((seg, idx) => {
      if (seg.offsetWidth === 0) return;
      enhanceLiquidGlassSegmented(seg, `seg-${idx}`);
    });
  };
  mountAll();
  requestAnimationFrame(mountAll);
}

function renderShimmerSkeleton(count = 4) {
  return `<div class="search-results-list">
    ${Array.from({ length: count })
      .map(
        () => `<div class="shimmer-row">
          <div class="shimmer-block" style="width:40px;height:40px;border-radius:12px;flex-shrink:0;"></div>
          <div style="flex:1;display:flex;flex-direction:column;gap:7px;">
            <div class="shimmer-block" style="width:62%;height:13px;"></div>
            <div class="shimmer-block" style="width:42%;height:11px;"></div>
          </div>
          <div class="shimmer-block" style="width:68px;height:28px;border-radius:999px;"></div>
        </div>`,
      )
      .join('')}
  </div>`;
}

function renderInlineShimmerPills(count = 3) {
  return Array.from({ length: count })
    .map((_, i) => `<span class="shimmer-block" style="display:inline-block;width:${110 + (i % 3) * 28}px;height:28px;border-radius:999px;"></span>`)
    .join('');
}

function renderTextShimmerLines() {
  return `<div class="shimmer-text-stack" aria-hidden="true">
    <div class="shimmer-block" style="width:88%;height:11px;"></div>
    <div class="shimmer-block" style="width:74%;height:11px;"></div>
    <div class="shimmer-block" style="width:52%;height:11px;"></div>
  </div>`;
}

let activeRiskPopoverCode = null;

function closeRiskQuickPopover() {
  const pop = document.getElementById('riskQuickPopover');
  if (pop) {
    pop.classList.remove('open');
    pop.setAttribute('aria-hidden', 'true');
  }
  activeRiskPopoverCode = null;
}

function openRiskQuickPopover(anchorEl, code) {
  if (!anchorEl || !code) return;
  if (activeRiskPopoverCode === code) {
    closeRiskQuickPopover();
    return;
  }
  const prog = state.programs.find((item) => item.code === code);
  if (!prog) return;

  let pop = document.getElementById('riskQuickPopover');
  if (!pop) {
    pop = document.createElement('div');
    pop.id = 'riskQuickPopover';
    pop.className = 'risk-quick-popover';
    pop.setAttribute('role', 'menu');
    pop.setAttribute('aria-label', 'Kategori seç');
    document.body.appendChild(pop);
    pop.addEventListener('click', (e) => e.stopPropagation());
    document.addEventListener('click', closeRiskQuickPopover);
    window.addEventListener('scroll', closeRiskQuickPopover, { passive: true, capture: true });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeRiskQuickPopover();
    });
  }

  activeRiskPopoverCode = code;
  const options = [
    { key: 'hayal', label: RISK_META.hayal.label, dot: 'var(--rose)' },
    { key: 'hedef', label: RISK_META.hedef.label, dot: 'var(--accent)' },
    { key: 'guvenli', label: RISK_META.guvenli.label, dot: 'var(--green)' },
  ];

  pop.innerHTML = options
    .map(
      (opt) => `<button type="button" class="risk-pop-item ${prog.risk === opt.key ? 'active' : ''}" data-pick-risk="${opt.key}" role="menuitemradio" aria-checked="${prog.risk === opt.key ? 'true' : 'false'}">
        <span class="risk-pop-left"><i style="background:${opt.dot};"></i><span>${escapeHtml(opt.label)}</span></span>
        ${prog.risk === opt.key ? `<span class="risk-pop-check">${SF.check}</span>` : ''}
      </button>`,
    )
    .join('');

  pop.querySelectorAll('[data-pick-risk]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextRisk = btn.dataset.pickRisk;
      if (prog.risk !== nextRisk) {
        prog.risk = nextRisk;
        saveState();
        playHapticTick('tick');
        renderAll();
        if (ui.drawerCode === code) renderDrawer();
        showToast(`${prog.department} → ${RISK_META[nextRisk]?.label || nextRisk}`, 'success');
      }
      closeRiskQuickPopover();
    });
  });

  const rect = anchorEl.getBoundingClientRect();
  pop.style.visibility = 'hidden';
  pop.classList.add('open');
  pop.setAttribute('aria-hidden', 'false');
  const popW = pop.offsetWidth || 152;
  const popH = pop.offsetHeight || 116;
  const left = Math.max(10, Math.min(window.innerWidth - popW - 10, rect.right - popW));
  const fitsBelow = rect.bottom + 8 + popH <= window.innerHeight - 10;
  const top = fitsBelow ? rect.bottom + 6 : Math.max(10, rect.top - popH - 6);
  pop.style.left = `${left}px`;
  pop.style.top = `${top}px`;
  pop.style.visibility = '';
}

function closeContextMenu() {
  const menu = document.getElementById('contextMenu');
  if (menu) {
    menu.classList.remove('open', 'is-ios-haptic');
    menu.setAttribute('aria-hidden', 'true');
  }
  document.getElementById('taCtxBackdrop')?.classList.remove('open');
  document.querySelectorAll('.prog-card.haptic-lifted, .apple-list-row.haptic-lifted').forEach((el) => {
    el.classList.remove('haptic-lifted');
  });
}

function openContextMenu(e, code, anchorEl = null) {
  e.preventDefault?.();
  e.stopPropagation?.();
  const p = state.programs.find((item) => item.code === code);
  const menu = document.getElementById('contextMenu');
  if (!p || !menu) return;

  const isCmp = state.compareCodes.includes(code);
  const idx = state.programs.findIndex((item) => item.code === code);
  const isMobile = window.innerWidth <= 760;

  let ctxBd = document.getElementById('taCtxBackdrop');
  if (!ctxBd && isMobile) {
    ctxBd = document.createElement('div');
    ctxBd.id = 'taCtxBackdrop';
    ctxBd.className = 'ta-ctx-backdrop';
    ctxBd.addEventListener('click', (ev) => {
      ev.stopPropagation();
      closeContextMenu();
    });
    document.body.appendChild(ctxBd);
  }

  const previewHtml = isMobile
    ? `<div class="ctx-ios-preview">
        ${renderAvatar(p)}
        <div class="ctx-ios-preview-copy">
          <strong>${escapeHtml(p.department)}</strong>
          <span>${escapeHtml(p.university)} · #${formatRank(p.latestRank)}</span>
        </div>
      </div>
      <div class="ctx-ios-risk-row" role="group" aria-label="Risk kategorisi">
        <button type="button" class="ctx-risk-chip is-hayal ${p.risk === 'hayal' ? 'active' : ''}" data-ctx="risk-hayal">Sürpriz</button>
        <button type="button" class="ctx-risk-chip is-hedef ${!p.risk || p.risk === 'hedef' ? 'active' : ''}" data-ctx="risk-hedef">Hedef</button>
        <button type="button" class="ctx-risk-chip is-guvenli ${p.risk === 'guvenli' ? 'active' : ''}" data-ctx="risk-guvenli">Garanti</button>
      </div>
      <div class="ctx-sep"></div>`
    : '';

  menu.innerHTML = `
    ${previewHtml}
    <button class="ctx-item" data-ctx="open">${SF.external} Detayı Aç</button>
    <button class="ctx-item" data-ctx="compare">${isCmp ? SF.check : SF.plus} ${isCmp ? 'Karşılaştırmadan Çıkar' : 'Karşılaştır'}</button>
    ${!ui.readOnlyShare && idx > 0 ? `<button class="ctx-item" data-ctx="move-top">${SF.up} En Üste Taşı (#01)</button>` : ''}
    ${!ui.readOnlyShare && idx > 0 ? `<button class="ctx-item" data-ctx="move-up">${SF.up} Bir Yukarı Taşı</button>` : ''}
    ${!ui.readOnlyShare && idx !== -1 && idx < state.programs.length - 1 ? `<button class="ctx-item" data-ctx="move-down">${SF.down} Bir Aşağı Taşı</button>` : ''}
    ${!isMobile
      ? `<div class="ctx-sep"></div>
         <button class="ctx-item" data-ctx="risk-hayal"><span class="dot" style="background:var(--rose)"></span> Sürpriz Yap</button>
         <button class="ctx-item" data-ctx="risk-hedef"><span class="dot" style="background:var(--accent)"></span> Hedef Yap</button>
         <button class="ctx-item" data-ctx="risk-guvenli"><span class="dot" style="background:var(--green-bright)"></span> Garanti Yap</button>`
      : ''}
    <div class="ctx-sep"></div>
    <button class="ctx-item" data-ctx="copy">${SF.copy} Kodu Kopyala (${escapeHtml(p.code)})</button>
    <button class="ctx-item" data-ctx="yokatlas">${SF.external} YÖK Atlas'ta Aç</button>
    ${!ui.readOnlyShare ? `<div class="ctx-sep"></div><button class="ctx-item danger" data-ctx="delete">${SF.trash} Listeden Çıkar</button>` : ''}
  `;

  menu.classList.toggle('is-ios-haptic', isMobile);
  if (isMobile) {
    menu.style.left = '';
    menu.style.top = '';
    ctxBd?.classList.add('open');
    anchorEl?.classList.add('haptic-lifted');
  } else {
    const menuW = 232;
    const menuH = 410;
    const clientX = Number(e.clientX) || window.innerWidth / 2;
    const clientY = Number(e.clientY) || window.innerHeight / 2;
    const left = Math.min(clientX, window.innerWidth - menuW - 12);
    const top = Math.min(clientY, window.innerHeight - menuH - 12);
    menu.style.left = `${Math.max(10, left)}px`;
    menu.style.top = `${Math.max(10, top)}px`;
  }
  menu.classList.add('open');
  menu.setAttribute('aria-hidden', 'false');

  menu.querySelectorAll('[data-ctx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const act = btn.dataset.ctx;
      closeContextMenu();
      if (act === 'quicklook') openQuickLook(code);
      else if (act === 'open') openDrawer(code);
      else if (act === 'compare') toggleCompare(code);
      else if (act === 'move-top') moveProgramToTop(code);
      else if (act === 'move-up') moveProgramStep(code, -1);
      else if (act === 'move-down') moveProgramStep(code, 1);
      else if (act.startsWith('risk-')) {
        p.risk = act.replace('risk-', '');
        playHapticTick('tick');
        saveState();
        renderAll();
      } else if (act === 'copy') {
        navigator.clipboard?.writeText(p.code);
        showToast(`${p.code} kopyalandı.`, 'success');
      } else if (act === 'yokatlas') {
        window.open(p.yokAtlasUrl, '_blank', 'noopener');
      } else if (act === 'refresh') {
        refreshProgramLive(code);
      } else if (act === 'delete') {
        removeProgram(code);
      }
    });
  });
}

function isMobileTouchDevice() {
  return window.innerWidth <= 760 || Boolean(window.matchMedia?.('(hover: none) and (pointer: coarse)')?.matches);
}

function dismissMobileKeyboardIfFocused() {
  if (!isMobileTouchDevice()) return;
  const active = document.activeElement;
  if (active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) {
    try { active.blur(); } catch { /* ignore */ }
  }
}

function attachSheetSwipe(sheetEl, { handleSelectors = [], scrollSelector = '', onClose, withDepth = false } = {}) {
  if (!sheetEl || sheetEl.dataset.swipeBound === '1') return;
  sheetEl.dataset.swipeBound = '1';

  let startY = 0;
  let startX = 0;
  let startTime = 0;
  let currentDy = 0;
  let armed = false;
  let dragging = false;
  let fromHandle = false;

  sheetEl.addEventListener(
    'touchstart',
    (e) => {
      if (window.innerWidth > 760 || e.touches.length !== 1) return;
      const target = e.target;
      if (target.closest('input, textarea, select, [data-stop-swipe], .segmented')) return;
      fromHandle = handleSelectors.some((sel) => target.closest(sel));
      let atScrollTop = false;
      if (!fromHandle && scrollSelector) {
        const scroller = sheetEl.querySelector(scrollSelector);
        if (scroller && scroller.contains(target) && scroller.scrollTop <= 1) {
          atScrollTop = true;
        }
      }
      if (!fromHandle && !atScrollTop) return;
      startY = e.touches[0].clientY;
      startX = e.touches[0].clientX;
      startTime = performance.now();
      currentDy = 0;
      armed = true;
      dragging = false;
    },
    { passive: true },
  );

  sheetEl.addEventListener(
    'touchmove',
    (e) => {
      if (!armed || e.touches.length !== 1) return;
      const dy = e.touches[0].clientY - startY;
      const dx = e.touches[0].clientX - startX;

      if (!dragging) {
        // Cancel if user is swiping horizontally or scrolling down inside body
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8) {
          armed = false;
          return;
        }
        if (!fromHandle && dy < 6) {
          if (dy < -4) armed = false;
          return;
        }
        if (Math.abs(dy) < 5) return;
        dragging = true;
        sheetEl.style.transition = 'none';
        sheetEl.classList.add('is-sheet-dragging');
      }

      if (dy > 0) {
        if (e.cancelable) e.preventDefault();
        currentDy = dy;
        sheetEl.style.transform = `translate3d(0, ${dy.toFixed(1)}px, 0)`;
        if (withDepth) {
          const depth = Math.max(0, 1 - dy / 340);
          document.body.classList.add('drawer-depth-dragging');
          document.documentElement.style.setProperty('--sheet-depth', depth.toFixed(3));
        }
      } else if (fromHandle) {
        if (e.cancelable) e.preventDefault();
        currentDy = 0;
        const resist = Math.max(-18, dy * 0.14);
        sheetEl.style.transform = `translate3d(0, ${resist.toFixed(1)}px, 0)`;
      }
    },
    { passive: false },
  );

  const finishDrag = () => {
    armed = false;
    if (!dragging) return;
    dragging = false;
    sheetEl.classList.remove('is-sheet-dragging');
    sheetEl.style.transition = '';
    if (withDepth) document.body.classList.remove('drawer-depth-dragging');
    const elapsed = Math.max(16, performance.now() - startTime);
    const velocity = currentDy / elapsed; // px/ms
    if (currentDy > 95 || (currentDy > 42 && velocity > 0.45)) {
      sheetEl.style.transform = '';
      playHapticTick('step');
      onClose?.();
    } else {
      sheetEl.style.transform = '';
      if (withDepth) document.documentElement.style.setProperty('--sheet-depth', '1');
    }
  };

  sheetEl.addEventListener('touchend', finishDrag, { passive: true });
  sheetEl.addEventListener('touchcancel', finishDrag, { passive: true });
}

function initDrawerHorizontalSwipe(drawerEl) {
  if (!drawerEl || drawerEl.dataset.hSwipeBound === '1') return;
  drawerEl.dataset.hSwipeBound = '1';

  let startX = 0;
  let startY = 0;
  let startTime = 0;
  let currentDx = 0;
  let armed = false;
  let dragging = false;
  let thresholdCrossed = false;
  let activePool = [];
  let activeIdx = -1;
  let snapTimer = null;

  const ensureHintPill = () => {
    let pill = drawerEl.querySelector(':scope > .drawer-swipe-hint');
    if (!pill) {
      pill = document.createElement('div');
      pill.className = 'drawer-swipe-hint';
      pill.setAttribute('aria-hidden', 'true');
      drawerEl.appendChild(pill);
    }
    return pill;
  };

  const hideHintPill = () => {
    const pill = drawerEl.querySelector(':scope > .drawer-swipe-hint');
    if (pill) pill.classList.remove('visible', 'is-ready', 'from-left', 'from-right');
  };

  const getPoolAndIdx = () => {
    const pool = getDrawerPool();
    const idx = pool.findIndex((item) => item.code === ui.drawerCode);
    return { pool, idx };
  };

  const shortUniLabel = (prog) => {
    if (!prog) return '';
    const uni = (prog.university || '').replace(/\s+Üniversitesi$/i, '').trim();
    const dept = (prog.department || '').trim();
    const label = uni || dept;
    return label.length > 20 ? `${label.slice(0, 19).trim()}…` : label;
  };

  drawerEl.addEventListener(
    'touchstart',
    (e) => {
      if (window.innerWidth > 760 || e.touches.length !== 1) return;
      if (!drawerEl.classList.contains('open') || !ui.drawerCode) return;
      const target = e.target;
      if (
        target.closest(
          '.segmented, input, textarea, select, .mini-table-wrap, .table-wrap, table, .interactive-chart-wrap, svg.chart-svg, .drawer-header-actions, [data-stop-swipe]',
        )
      ) {
        return;
      }

      const touch = e.touches[0];
      // Preserve iOS Safari native edge-back / edge-forward swipe gestures
      if (touch.clientX < 22 || touch.clientX > window.innerWidth - 22) return;

      const { pool, idx } = getPoolAndIdx();
      if (pool.length < 2 || idx === -1) return;

      activePool = pool;
      activeIdx = idx;
      startX = touch.clientX;
      startY = touch.clientY;
      startTime = performance.now();
      currentDx = 0;
      armed = true;
      dragging = false;
      thresholdCrossed = false;
    },
    { passive: true },
  );

  drawerEl.addEventListener(
    'touchmove',
    (e) => {
      if (!armed || e.touches.length !== 1) return;
      if (drawerEl.classList.contains('is-sheet-dragging')) {
        armed = false;
        return;
      }

      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;

      if (!dragging) {
        // Yield immediately if user is scrolling vertically or pulling down to dismiss
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
          armed = false;
          return;
        }
        if (Math.abs(dx) < 16 || Math.abs(dx) < Math.abs(dy) * 1.35) return;
        dragging = true;
        if (snapTimer) {
          clearTimeout(snapTimer);
          snapTimer = null;
        }
        const contentEl = document.getElementById('drawerContent');
        if (contentEl) {
          contentEl.style.transition = 'none';
          contentEl.style.willChange = 'transform, opacity';
        }
      }

      if (e.cancelable) e.preventDefault();
      currentDx = dx;

      const contentEl = document.getElementById('drawerContent');
      const shift = Math.max(-108, Math.min(108, dx * 0.42));
      const fade = 1 - Math.min(0.24, Math.abs(shift) / 380);
      if (contentEl) {
        contentEl.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;
        contentEl.style.opacity = fade.toFixed(3);
      }

      // Show frosted iOS neighbor preview pill on the incoming edge
      const pill = ensureHintPill();
      const absDx = Math.abs(dx);
      const isReady = absDx >= 64;
      if (isReady && !thresholdCrossed) {
        thresholdCrossed = true;
        playHapticTick('step');
      } else if (!isReady && thresholdCrossed) {
        thresholdCrossed = false;
      }

      if (absDx > 24 && activePool.length >= 2 && activeIdx !== -1) {
        const delta = dx < 0 ? 1 : -1;
        const targetIdx = (activeIdx + delta + activePool.length) % activePool.length;
        const neighbor = activePool[targetIdx];
        const posLabel = `${targetIdx + 1}/${activePool.length}`;
        const nameLabel = shortUniLabel(neighbor);
        pill.textContent = delta > 0 ? `${nameLabel} · ${posLabel} ›` : `‹ ${posLabel} · ${nameLabel}`;
        pill.classList.toggle('from-right', delta > 0);
        pill.classList.toggle('from-left', delta < 0);
        pill.classList.toggle('is-ready', isReady);
        pill.classList.add('visible');
      } else {
        hideHintPill();
      }
    },
    { passive: false },
  );

  const finishHorizontalDrag = (cancelled = false) => {
    armed = false;
    if (!dragging) return;
    dragging = false;
    hideHintPill();

    const contentEl = document.getElementById('drawerContent');
    const elapsed = Math.max(16, performance.now() - startTime);
    const velocity = Math.abs(currentDx) / elapsed; // px/ms
    const shouldStep = !cancelled && (Math.abs(currentDx) >= 64 || (Math.abs(currentDx) >= 34 && velocity > 0.42));

    if (shouldStep) {
      const delta = currentDx < 0 ? 1 : -1;
      if (contentEl) {
        contentEl.style.transition = '';
        contentEl.style.transform = '';
        contentEl.style.opacity = '';
        contentEl.style.willChange = '';
      }
      playHapticTick('commit');
      stepDrawerProgram(delta);
    } else if (contentEl) {
      contentEl.style.transition = 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease';
      contentEl.style.transform = 'translate3d(0, 0, 0)';
      contentEl.style.opacity = '1';
      snapTimer = setTimeout(() => {
        contentEl.style.transition = '';
        contentEl.style.transform = '';
        contentEl.style.opacity = '';
        contentEl.style.willChange = '';
        snapTimer = null;
      }, 270);
    }
  };

  drawerEl.addEventListener('touchend', () => finishHorizontalDrag(false), { passive: true });
  drawerEl.addEventListener('touchcancel', () => finishHorizontalDrag(true), { passive: true });
}

function initSheetSwipeDismiss() {
  // 1. Detail Drawer (full-screen on mobile; swipe down to close + swipe left/right between programs)
  const drawer = document.getElementById('detailDrawer');
  if (drawer) {
    attachSheetSwipe(drawer, {
      handleSelectors: ['.sheet-grabber', '.drawer-header'],
      scrollSelector: '.drawer-body',
      onClose: closeDrawer,
      withDepth: true,
    });
    initDrawerHorizontalSwipe(drawer);
  }

  // 2. Gemini AI Sheet (swipe down from top handle, header, sidebar, or top of chat)
  const geminiDrawer = document.getElementById('geminiDrawer');
  if (geminiDrawer) {
    attachSheetSwipe(geminiDrawer, {
      handleSelectors: ['.sheet-grabber-pill', '.ai-sheet-header', '.ai-studio-sidebar'],
      scrollSelector: '#aiMessagesScroll',
      onClose: closeGeminiAssistant,
    });
  }

  // 3. All Modal Overlays on Mobile (swipe down from grabber, header, or top of modal body)
  const modalCloseMap = [
    ['addModalOverlay', closeAddModal],
    ['myNetsModalOverlay', closeMyNetsModal],
    ['syncModalOverlay', closeSyncModal],
    ['osymModalOverlay', closeOsymModal],
    ['snapshotModalOverlay', closeSnapshotModal],
    ['wizardModalOverlay', closeWizardModal],
    ['interviewModalOverlay', closeInterviewModal],
    ['tournamentModalOverlay', closeTournamentModal],
    ['eaCompareModalOverlay', closeEaCompareModal],
  ];

  modalCloseMap.forEach(([overlayId, closeFn]) => {
    const overlay = document.getElementById(overlayId);
    const modal = overlay?.querySelector('.modal');
    if (!modal) return;
    if (!modal.querySelector('.sheet-grabber-pill')) {
      const grabber = document.createElement('div');
      grabber.className = 'sheet-grabber-pill';
      grabber.setAttribute('aria-hidden', 'true');
      modal.prepend(grabber);
    }
    attachSheetSwipe(modal, {
      handleSelectors: ['.sheet-grabber-pill', '.modal-header', '.spotlight-bar'],
      scrollSelector: '.modal-body, .spotlight-body',
      onClose: closeFn,
    });
  });
}

function hydrateCardAmbientTints(container) {
  if (!container) return;
  const cards = container.querySelectorAll('.prog-card[data-code]');
  if (!cards.length) return;
  cards.forEach((card) => {
    const code = card.dataset.code;
    const prog = state.programs.find((item) => item.code === code);
    const logoSrc = prog ? getProgramLogoUrl(prog) : '';
    if (!logoSrc) return;
    extractLogoAmbientColor(logoSrc).then((col) => {
      if (!col || !card.isConnected) return;
      card.style.setProperty('--card-brand-rgb', col.rgb);
      card.classList.add('has-ambient-tint');
    });
  });
}

function hydrateRollingViewNumbers(container) {
  if (!container) return;
  const simEl = container.querySelector('#simRankRollVal');
  if (simEl && simEl.dataset.rollVal) {
    animateNumberRoll(simEl, 'simRankRoll', Number(simEl.dataset.rollVal), (v) => formatRank(Math.round(v)), { duration: 240 });
  }
  const cmpNetEl = container.querySelector('#examCmpNewNetRoll');
  if (cmpNetEl && cmpNetEl.dataset.rollVal) {
    animateNumberRoll(cmpNetEl, 'examCmpNewNet', Number(cmpNetEl.dataset.rollVal), (v) => formatNet(Number(v.toFixed(2))), { duration: 280 });
  }
  const cmpDeltaEl = container.querySelector('#examCmpDeltaRoll');
  if (cmpDeltaEl && cmpDeltaEl.dataset.rollVal) {
    const dir = cmpDeltaEl.dataset.rollArrow || '';
    animateNumberRoll(
      cmpDeltaEl,
      'examCmpDelta',
      Number(cmpDeltaEl.dataset.rollVal),
      (v) => `${formatSignedNet(Number(v.toFixed(2)))} net${dir ? ` ${dir}` : ''}`,
      { duration: 280 },
    );
  }
}

function updateHeaderBadges() {
  const prefBadge = document.getElementById('prefCountBadge');
  const cmpBadge = document.getElementById('compareCountBadge');
  if (prefBadge) prefBadge.textContent = String(state.programs.length);
  if (cmpBadge) cmpBadge.textContent = String(state.compareCodes.length);

  desktopLgNav?.setBadge('preferences', state.programs.length);
  desktopLgNav?.setBadge('compare', state.compareCodes.length);
  mobileLgNav?.setBadge('preferences', state.programs.length);
  mobileLgNav?.setBadge('compare', state.compareCodes.length);

  const activeNavKey = ui.tab;
  document.querySelectorAll('#desktopNav .nav-pill-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === activeNavKey);
  });
  document.querySelectorAll('#mobileNav .mobile-nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mobileTab === activeNavKey);
  });
  updateDesktopNavThumb({ animate: true });
  updateMobileNavThumb({ animate: true });
  updateCollapsingHeader();
}

let lastRenderedViewKey = '';
const scrollUnlockRafMap = new WeakMap();

function cancelScrollUnlockRaf(el) {
  if (!el) return;
  const id = scrollUnlockRafMap.get(el);
  if (id) {
    cancelAnimationFrame(id);
    scrollUnlockRafMap.delete(el);
  }
}

function preserveWindowScrollAround(anchorEl, renderFn) {
  const savedY = window.scrollY || document.documentElement.scrollTop || 0;
  const savedX = window.scrollX || document.documentElement.scrollLeft || 0;
  cancelScrollUnlockRaf(anchorEl);
  if (anchorEl && savedY > 0) {
    const h = anchorEl.offsetHeight;
    if (h > 0) anchorEl.style.minHeight = `${h}px`;
  }
  renderFn();
  if (savedY > 0 || savedX > 0) {
    window.scrollTo({ top: savedY, left: savedX, behavior: 'instant' });
  }
  if (anchorEl) {
    const rafId = requestAnimationFrame(() => {
      scrollUnlockRafMap.delete(anchorEl);
      anchorEl.style.minHeight = '';
      if (savedY > 0 && Math.abs((window.scrollY || 0) - savedY) > 2) {
        window.scrollTo({ top: savedY, left: savedX, behavior: 'instant' });
      }
    });
    scrollUnlockRafMap.set(anchorEl, rafId);
  }
}

function withPreservedModalScroll(bodyEl, renderFn) {
  if (!bodyEl) {
    renderFn();
    return;
  }
  const overlay = bodyEl.closest('.modal-overlay');
  const modal = bodyEl.closest('.modal');
  const isAlreadyOpen = !overlay || overlay.classList.contains('open');

  if (!isAlreadyOpen) {
    cancelScrollUnlockRaf(bodyEl);
    bodyEl.style.minHeight = '';
    renderFn();
    if (modal) modal.scrollTop = 0;
    bodyEl.scrollTop = 0;
    return;
  }

  const savedModalTop = modal ? modal.scrollTop : 0;
  const savedBodyTop = bodyEl.scrollTop || 0;
  cancelScrollUnlockRaf(bodyEl);
  if (savedModalTop > 0 || savedBodyTop > 0) {
    const h = bodyEl.offsetHeight;
    if (h > 0) bodyEl.style.minHeight = `${h}px`;
  }
  renderFn();
  if (modal && savedModalTop > 0) modal.scrollTop = savedModalTop;
  if (savedBodyTop > 0) bodyEl.scrollTop = savedBodyTop;

  const rafId = requestAnimationFrame(() => {
    scrollUnlockRafMap.delete(bodyEl);
    bodyEl.style.minHeight = '';
    if (modal && savedModalTop > 0 && Math.abs(modal.scrollTop - savedModalTop) > 2) {
      modal.scrollTop = savedModalTop;
    }
    if (savedBodyTop > 0 && Math.abs(bodyEl.scrollTop - savedBodyTop) > 2) {
      bodyEl.scrollTop = savedBodyTop;
    }
  });
  scrollUnlockRafMap.set(bodyEl, rafId);
}

function captureInnerScrollers(root) {
  const selectors = [
    '.ea-dept-island-scroll',
    '.analysis-tabs-scroll',
    '.md-list-pane',
    '.md-detail-pane',
    '.ea-results-table-wrap',
    '.compare-matrix',
    '.scenario-bar',
  ];
  const saved = [];
  for (const sel of selectors) {
    const el = root.querySelector(sel);
    if (el && (el.scrollTop > 0 || el.scrollLeft > 0)) {
      saved.push({ sel, top: el.scrollTop, left: el.scrollLeft });
    }
  }
  return saved;
}

function restoreInnerScrollers(root, saved) {
  if (!saved?.length) return;
  for (const item of saved) {
    const el = root.querySelector(item.sel);
    if (!el) continue;
    if (item.top > 0) el.scrollTop = item.top;
    if (item.left > 0) el.scrollLeft = item.left;
  }
}

function renderAll() {
  renderShareBanner();
  renderLiveActivityHost();
  updateHeaderBadges();
  const root = document.getElementById('mainRoot');
  if (!root) return;

  const viewKey = `${ui.tab}:${ui.tab === 'analysis' ? ui.analysisSubTab : ui.tab === 'compare' ? `${ui.compareMode}:${ui.compareSubTab}` : ''}`;
  const isSameView = Boolean(lastRenderedViewKey && lastRenderedViewKey === viewKey);
  const viewChanged = Boolean(lastRenderedViewKey && lastRenderedViewKey !== viewKey);
  lastRenderedViewKey = viewKey;

  const savedInnerScrollers = isSameView ? captureInnerScrollers(root) : [];

  const finishRender = () => {
    closeRiskQuickPopover();
    if (viewChanged) {
      root.classList.remove('view-enter');
      void root.offsetWidth;
      root.classList.add('view-enter');
    }
    closeActiveSwipe();
    applyTopUniAmbientMesh();
    updateCollapsedBrandTitle();
    initSlidingSegmentedControls();
    enhanceLiquidGlassSliders(root);
    renderBatchActionBar();
    renderCompareDock();
    renderEaCompareDock();
    initScrollEdgeFades(root);
    if (ui.region === 'TR' && ui.tab === 'preferences') {
      hydrateCardAmbientTints(root);
    }
    hydrateRollingViewNumbers(root);
    if (ui.region === 'TR' && ui.tab === 'preferences' && ui.viewMode === 'master-detail') {
      bindInteractiveCharts(root);
    }
    if (isSameView) {
      restoreInnerScrollers(root, savedInnerScrollers);
    }
  };

  const renderBody = () => {
    if (ui.tab === 'settings') {
      root.innerHTML = renderSettingsViewHtml({
        state,
        authUser,
        syncStatus: ui.syncStatus,
        syncMessage: ui.syncMessage || (authUser?.uid ? 'Bulut Aktif' : 'Yalnızca Cihazda'),
        currentTheme: getSavedThemePref(),
        currentAccent: localStorage.getItem(ACCENT_STORAGE) || 'blue',
        currentSurface: localStorage.getItem(SURFACE_STORAGE) || 'classic',
        hapticsEnabled: isHapticsEnabled(),
        yksNotificationsEnabled: isYksNotificationsEnabled(),
        readOnlyShare: ui.readOnlyShare,
        appVersion: 'v1.0.0',
        proEnabled: PRO_PAYWALL_ENABLED,
        proStatus: getCachedProStatus(),
        proLocked: isProFeatureLocked(),
        escapeHtml,
      });
      bindSettingsEvents();
      finishRender();
      return;
    }

    if (ui.tab === 'compare') {
      root.innerHTML = renderCompareView();
      bindCompareEvents();
      finishRender();
      return;
    }

    if (ui.tab === 'analysis') {
      root.innerHTML = renderAnalysisView();
      bindAnalysisEvents();
      bindInteractiveCharts(root);
      finishRender();
      return;
    }

    root.innerHTML = renderPreferencesView();
    bindPreferencesEvents();
    finishRender();
  };

  if (isSameView) {
    preserveWindowScrollAround(root, renderBody);
  } else {
    cancelScrollUnlockRaf(root);
    root.style.minHeight = '';
    renderBody();
  }
}

function renderScenarioBar() {
  if (ui.readOnlyShare) return '';
  return `<div class="scenario-bar" aria-label="Tercih senaryoları">
    ${state.scenarios
      .map(
        (sc) => `<button class="scenario-pill ${sc.id === state.activeScenarioId ? 'active' : ''}" data-switch-scenario="${escapeHtml(sc.id)}">
          <span>${escapeHtml(sc.name)}</span>
          <span class="tabular" style="opacity:0.75;font-size:11px;">(${sc.programs.length})</span>
        </button>`,
      )
      .join('')}
    <button class="scenario-pill" id="openStageManagerBtn" title="macOS Stage Manager — Tüm planları 3D kart destesi olarak gör">${SF.sparkles} Plan Destesi</button>
    <button class="scenario-pill" id="newScenarioBtn" title="Yeni boş senaryo oluştur">${SF.plus} Yeni Plan</button>
    <button class="scenario-pill" id="dupScenarioBtn" title="Aktif planı kopyala">${SF.copy} Kopyala</button>
    <button class="scenario-pill" id="renameScenarioBtn" title="Aktif planı yeniden adlandır">Adlandır</button>
    ${state.scenarios.length > 1 ? `<button class="scenario-pill" id="delScenarioBtn" style="color:var(--rose);" title="Aktif planı sil">${SF.trash}</button>` : ''}
  </div>`;
}

function renderPreferencesView() {
  const scoreTypes = [...new Set(state.programs.map((p) => p.scoreType).filter(Boolean))];
  const filtered = getFilteredPrograms();
  const est = estimateYksRankFromNets(state.myNets);
  const reachableCount = est ? state.programs.filter((p) => isProgramCurrentlyReachable(p, est)).length : 0;

  const wp = ui.widgetPrefs || DEFAULT_WIDGET_PREFS;
  const daysToYks = getDaysUntil('2027-06-19');
  const prefAudit = state.programs.length >= 2 ? auditPreferenceOrder(state.programs, state.targetRank) : null;
  const deadCount = prefAudit?.deadPreferences?.length || 0;

  const actionsMenuHtml = '';

  const heroLogoBtnHtml = `<button type="button" class="apple-hero-logo-btn" id="heroBrandLogoBtn" title="TercihAtlas" aria-label="TercihAtlas">
      <img src="icon-192.png?v=82" alt="TercihAtlas" class="apple-hero-icon" />
    </button>`;

  const eaAtlas = getCachedEaAtlas();
  const savedCodesSet = new Set(state.programs.map((item) => item.code));
  const estEaRank = getEstimatedEaRankNow();
  const personalObpCfg = getActivePersonalObpConfig();
  const eaLiveMatches = eaAtlas
    ? filterEaAtlasPrograms(eaAtlas, ui.eaAtlasFilters, { estimatedEaRank: estEaRank, savedCodes: savedCodesSet })
    : [];
  if (ui.eaAtlasFilters.searched) {
    ui.eaAtlasResults = eaLiveMatches;
  }

  const homeAddHeroHtml = !ui.readOnlyShare
    ? `${renderEaAtlasWidgetHtml({
        atlas: eaAtlas,
        filters: ui.eaAtlasFilters,
        matchCount: eaLiveMatches.length,
        filtersOpen: ui.eaFiltersPanelOpen,
        searchExpanded: Boolean(ui.eaSearchExpanded),
        actionsMenuHtml,
        heroLogoBtnHtml,
        escapeHtml,
      })}<div id="eaAtlasResultsHost">${renderEaAtlasResultsHtml({
        results: ui.eaAtlasFilters.searched ? eaLiveMatches : [],
        filters: ui.eaAtlasFilters,
        savedCodes: savedCodesSet,
        compareCodes: ui.eaCompareCodes,
        bulkSelectMode: ui.eaBulkSelectMode,
        bulkSelectedCodes: ui.eaBulkSelectedCodes,
        readOnlyShare: ui.readOnlyShare,
        estimatedEaRank: estEaRank,
        myNets: state.myNets,
        personalObp: personalObpCfg,
        getLogoUrl,
        escapeHtml,
      })}</div>`
    : '';

  const diffBannerHtml = ui.refreshDiff
    ? `<div class="refresh-diff-banner">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <strong style="font-size:13.5px;color:${ui.refreshDiff.changes.length ? 'var(--accent)' : 'var(--green)'};">
            ${SF.check} ${ui.refreshDiff.updatedCount} program canlı YÖK Atlas'tan doğrulandı${ui.refreshDiff.failCount ? ` (${ui.refreshDiff.failCount} hata)` : ''}
          </strong>
          <button class="btn btn-ghost btn-icon btn-sm" id="dismissRefreshDiffBtn" title="Kapat">${SF.close}</button>
        </div>
        ${ui.refreshDiff.changes.length
          ? `<div style="display:flex;flex-direction:column;gap:5px;font-size:12.5px;">
              ${ui.refreshDiff.changes
                .map(
                  (c) => `<div style="padding:6px 10px;border-radius:9px;background:var(--accent-soft);color:var(--text);">
                    <strong>${escapeHtml(c.title)}:</strong> <span class="tabular" style="color:var(--accent);font-weight:600;">${escapeHtml(c.detail)}</span>
                  </div>`,
                )
                .join('')}
            </div>`
          : `<div style="font-size:12.5px;color:var(--text-secondary);">Tüm bölümlerin taban sıralaması ve kontenjanı zaten en güncel kılavuzla eşleşiyor.</div>`}
      </div>`
    : '';

  const ringsData = computeActivityRings(state, {
    estimateYksRankFromNets,
    compareWithMyNets,
    auditPreferenceOrder,
  });
  const bentoHtml = wp.bentoCockpit
    ? renderBentoCockpitHtml(state, {
        ringsData,
        expanded: ui.fitnessExpanded,
        readOnlyShare: ui.readOnlyShare,
        daysToYks,
        deadCount,
        actionsMenuHtml,
      })
    : '';
  const intelData =
    wp.intelligenceDoctor && state.programs.length
      ? analyzePreferenceIntelligence(state, {
          estimateYksRankFromNets,
          compareWithMyNets,
          auditPreferenceOrder,
          analyzeSubjectLeverage,
          getQuotaChangeInfo,
        })
      : null;
  const aiDoctorHtml = intelData ? renderIntelligenceDoctorHtml(intelData, { collapsed: ui.aiDoctorCollapsed }) : '';

  if (state.programs.length === 0) {
    return `${diffBannerHtml}${homeAddHeroHtml}
    <div class="empty-state empty-state-apple">
      <div class="empty-medallion" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
      </div>
      <h2>Tercih listen henüz boş</h2>
      <p>Yukarıdaki 21.493 resmi YÖK Atlas programı içinden bölüm ekleyebilir veya sıralamana göre otomatik 24’lü taslak oluşturabilirsin.</p>
      ${!ui.readOnlyShare ? `<button type="button" class="btn btn-primary btn-sm" id="emptyOpenDraft24Btn">${SF_SYM.wand} 24’lü ÖSYM Taslağı Oluştur</button>` : ''}
    </div>`;
  }

  const newCount = state.programs.filter((p) => isNewProgram(p)).length;
  const quotaUpCount = state.programs.filter((p) => getQuotaChangeInfo(p).increased).length;

  const deadBannerHtml = '';

  const advFilterCount = countActiveAdvancedFilters(ui);
  const mobileFilterTotal = advFilterCount + (ui.filterRisk !== 'all' ? 1 : 0) + (ui.sortBy !== 'manual' ? 1 : 0);
  const toolbarHtml = `<section class="toolbar">
    <div class="toolbar-left">
      <div class="search-box">
        <svg class="sf-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7.5"/><path d="m20 20-3.8-3.8"/></svg>
        <input id="searchInput" class="input" type="search" value="${escapeHtml(ui.search)}" placeholder="Listemde ara..." autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" />
        <button type="button" class="ta-input-clear-btn ${ui.search ? 'is-visible' : ''}" id="prefSearchClear" aria-label="Listede aramayı temizle">×</button>
      </div>

      <div class="toolbar-filter-cluster">
        <div class="segmented toolbar-mobile-hide" role="tablist" aria-label="Risk filtresi">
          ${['all', 'hayal', 'hedef', 'guvenli']
            .map((rk) => {
              const label = rk === 'all' ? 'Tümü' : RISK_META[rk].label;
              return `<button class="seg-btn seg-btn-sm ${ui.filterRisk === rk ? 'active' : ''}" data-filter-risk="${rk}">${label}</button>`;
            })
            .join('')}
        </div>

        <div class="filter-popover-wrap">
          <button class="btn btn-sm ${mobileFilterTotal ? 'btn-soft' : ''}" id="filterPopoverBtn" type="button" aria-haspopup="dialog" aria-expanded="${ui.filterPopoverOpen ? 'true' : 'false'}">
            <svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>
            <span>Filtrele${mobileFilterTotal ? ` (${mobileFilterTotal})` : ''}</span>
          </button>
          <div class="filter-popover ${ui.filterPopoverOpen ? 'open' : ''}" id="filterPopover" role="dialog" aria-label="Akıllı filtreler">
            ${renderFilterPopoverHtml(ui, state.programs, { est, reachableCount, newCount, quotaUpCount, scoreTypes })}
          </div>
        </div>

        ${ui.filterCalcRank
          ? `<button class="filter-pill active" id="clearCalcFilterChip" type="button" title="Hesaplanan sıralama filtresini kaldır">
               ${SF.targetBadge} ${escapeHtml(ui.filterCalcRank.scoreType)} #${formatRank(ui.filterCalcRank.rank)} · ✕
             </button>`
          : ''}
      </div>
    </div>

    <div class="toolbar-right">
      ${!ui.readOnlyShare && state.programs.length >= 2
        ? `<button class="btn btn-sm toolbar-mobile-hide ${ui.jiggleMode ? 'btn-primary' : ''}" id="toggleJiggleModeBtn" type="button" title="Kartları sürükleyerek sırala (iPhone Jiggle Modu)">${ui.jiggleMode ? `${SF.check} Bitir` : `${SF.grip} Sırala`}</button>`
        : ''}
      ${!ui.readOnlyShare
        ? `<button class="btn btn-sm toolbar-mobile-hide ${ui.selectMode ? 'btn-primary' : ''}" id="toggleSelectModeBtn" type="button" title="Çoklu seçim modu (S)">${ui.selectMode ? `${SF.check} Bitti` : 'Seç'}</button>`
        : ''}
      <select id="sortSelect" class="select toolbar-select toolbar-mobile-hide" aria-label="Sıralama">
        <option value="manual" ${ui.sortBy === 'manual' ? 'selected' : ''}>Tercih Sıram</option>
        <option value="rank-asc" ${ui.sortBy === 'rank-asc' ? 'selected' : ''}>Sıralama (En Yüksek)</option>
        <option value="rank-desc" ${ui.sortBy === 'rank-desc' ? 'selected' : ''}>Sıralama (En Düşük)</option>
        <option value="rating-desc" ${ui.sortBy === 'rating-desc' ? 'selected' : ''}>Yıldız Puanım</option>
        <option value="trend-up" ${ui.sortBy === 'trend-up' ? 'selected' : ''}>En Çok Yükselen</option>
      </select>

      <div class="segmented" role="group" aria-label="Görünüm">
        <button class="seg-btn seg-btn-sm ${ui.viewMode === 'cards' ? 'active' : ''}" data-view="cards">
          <svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/></svg>
          <span>Kart</span>
        </button>
        <button class="seg-btn seg-btn-sm ${ui.viewMode === 'table' ? 'active' : ''}" data-view="table">
          <svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
          <span>Liste</span>
        </button>
        <button class="seg-btn seg-btn-sm ${ui.viewMode === 'osym-slip' ? 'active' : ''}" data-view="osym-slip" title="24 Slotluk Resmi ÖSYM Tercih Fişi Görünümü">
          <svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>
          <span>ÖSYM Fişi</span>
        </button>
        <button class="seg-btn seg-btn-sm md-view-btn ${ui.viewMode === 'master-detail' ? 'active' : ''}" data-view="master-detail" title="macOS Bölünmüş Çalışma Alanı">
          <svg class="sf-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9.5 4v16"/></svg>
          <span>Bölünmüş</span>
        </button>
      </div>
    </div>
  </section>`;

  if (!filtered.length) {
    return `${diffBannerHtml}${homeAddHeroHtml}${deadBannerHtml}${toolbarHtml}<div class="empty-state" style="padding:40px 24px;">
      <h2>Eşleşen program bulunamadı</h2>
      <p>Arama kelimesini veya seçili filtreyi temizleyerek tüm tercihlerini görebilirsin.</p>
      <button class="btn" id="clearFiltersBtn">Filtreleri Temizle</button>
    </div>`;
  }

  const jiggleBannerHtml =
    ui.jiggleMode && !ui.readOnlyShare
      ? `<div class="jiggle-banner">
          <span><strong>Sıralama Modu Aktif:</strong> Herhangi bir bölümü tutup istediğin sıranın üzerine sürükle.</span>
          <button class="btn btn-primary btn-sm" id="exitJiggleBannerBtn" type="button">${SF.check} Sıralamayı Bitir</button>
        </div>`
      : '';

  const contentHtml =
    ui.viewMode === 'osym-slip'
      ? renderOsymSlipView(filtered, { est, prefAudit })
      : ui.viewMode === 'master-detail'
        ? renderMasterDetailViewHtml(filtered, ui.masterDetailCode || ui.kbdFocusCode || filtered[0]?.code, {
            myNets: state.myNets,
            est,
            compareCodes: state.compareCodes,
            compute2027Projection,
            compareWithMyNets,
            isProgramCurrentlyReachable,
          })
        : ui.viewMode === 'table'
          ? renderTableView(filtered, { est, prefAudit })
          : renderCardsView(filtered, { est, prefAudit });
  return `${diffBannerHtml}${homeAddHeroHtml}${deadBannerHtml}${toolbarHtml}${jiggleBannerHtml}${contentHtml}`;
}

function renderOsymSlipView(programs, cached = {}) {
  const est = 'est' in cached ? cached.est : estimateYksRankFromNets(state.myNets);
  const totalSlots = 24;
  const filled = programs.slice(0, totalSlots);
  const hayalCnt = filled.filter((p) => p.risk === 'hayal').length;
  const hedefCnt = filled.filter((p) => !p.risk || p.risk === 'hedef').length;
  const guvenliCnt = filled.filter((p) => p.risk === 'guvenli').length;
  const safetyStatus =
    guvenliCnt >= 3
      ? { cls: 'is-safe', text: `✓ Güçlü Emniyet Ağı (${guvenliCnt} Garanti tercih)` }
      : guvenliCnt >= 1
        ? { cls: 'is-mid', text: `⚠ Orta Emniyet Ağı (${guvenliCnt} Garanti · en az 3 önerilir)` }
        : { cls: 'is-risk', text: '⚠ Boşta Kalma Riski: Listende henüz Garanti tercih yok' };

  const slotsHtml = Array.from({ length: totalSlots }, (_, idx) => {
    const slotNum = String(idx + 1).padStart(2, '0');
    const p = filled[idx] || null;
    if (!p) {
      return `<button type="button" class="osym-slot-card is-empty" data-osym-slip-add="1" title="Spotlight ile yeni bölüm ekle">
        <span class="osym-slot-num tabular">${slotNum}</span>
        <div class="osym-slot-empty-body">
          <span>Boş Tercih Slotu</span>
          <small>+ Bölüm Ekle</small>
        </div>
      </button>`;
    }
    const riskKey = p.risk || 'hedef';
    const riskMeta = RISK_META[riskKey] || RISK_META.hedef;
    const isReach = isProgramCurrentlyReachable(p, est);
    const guard = evaluateOsymGuards(p, { targetRank: state.targetRank, estimatedRanks: est });
    const guardPillsHtml = renderOsymGuardMiniPillsHtml(guard, escapeHtml);
    const copied = ui.osymCopiedCodes.has(p.code);
    return `<div class="osym-slot-card is-filled risk-${escapeHtml(riskKey)} ${guard.barajBreached ? 'is-baraj-breach' : ''}" data-osym-slip-open="${escapeHtml(p.code)}" role="button" tabindex="0">
      <div class="osym-slot-rail"></div>
      <span class="osym-slot-num tabular">${slotNum}</span>
      <div class="osym-slot-main">
        <div class="osym-slot-top">
          <strong class="osym-slot-dept">${escapeHtml(p.department)}</strong>
        </div>
        <div class="osym-slot-uni">${escapeHtml(p.university)} · ${escapeHtml(p.city || '')}${p.scholarship ? ` · ${escapeHtml(p.scholarship)}` : ''}</div>
        ${guardPillsHtml ? `<div class="osym-guard-inline-row">${guardPillsHtml}</div>` : ''}
      </div>
      <div class="osym-slot-right">
        <div class="osym-slot-rank tabular">${formatRank(p.latestRank)}</div>
        <div class="osym-slot-sub">
          <span class="pill pill-risk-${escapeHtml(riskKey)}" style="font-size:10px;padding:1px 6px;">${escapeHtml(riskMeta.label)}</span>
          ${isReach ? `<span class="osym-slot-reach" title="Mevcut netlerinle ulaşılabilir">●</span>` : ''}
        </div>
      </div>
      <button type="button" class="osym-slot-copy mono ${copied ? 'is-copied' : ''}" data-osym-slip-copy="${escapeHtml(p.code)}" title="ÖSYM kodunu kopyala">${copied ? '✓' : escapeHtml(p.code)}</button>
    </div>`;
  }).join('');

  const pctH = filled.length ? (hayalCnt / filled.length) * 100 : 0;
  const pctT = filled.length ? (hedefCnt / filled.length) * 100 : 0;
  const pctG = filled.length ? (guvenliCnt / filled.length) * 100 : 0;
  const aisProgress = countAisEnteredForPrograms(filled);

  return `<section class="osym-slip-sheet" aria-label="24 Slotluk ÖSYM Tercih Fişi">
    <div class="osym-slip-head">
      <div>
        <div class="osym-slip-eyebrow">ÖSYM AİS · 24 TERCİHLİK RESMİ DİZİLİM</div>
        <h3 class="osym-slip-title tabular">${filled.length} / 24 Slot Dolu</h3>
      </div>
      <div class="osym-slip-head-right">
        <span class="osym-safety-pill ${safetyStatus.cls}">${safetyStatus.text}</span>
        ${filled.length ? `<button type="button" class="btn btn-sm btn-primary" id="osymSlipAisBtn" title="ÖSYM AİS’e 9 haneli kodları adım adım hatasız gir">${SF_SYM.keypad} AİS’e Aktar${aisProgress.enteredCount > 0 ? ` (${aisProgress.enteredCount}/${aisProgress.totalCount})` : ''}${renderProBadgeHtml({ compact: true })}</button>` : ''}
        ${!ui.readOnlyShare ? `<button type="button" class="btn btn-sm" id="osymSlipWizardBtn" title="Sıralamana göre 24’lü taslak oluştur">${SF_SYM.wand} 24’lü Sihirbaz${renderProBadgeHtml({ compact: true })}</button>` : ''}
        <button type="button" class="btn btn-sm btn-soft" id="osymSlipParentCardBtn" title="Veli ve rehberlik için tek sayfalık görsel karne paylaş">${SF_SYM.doc} Veli Karnesi${renderProBadgeHtml({ compact: true })}</button>
        ${filled.length ? `<button type="button" class="btn btn-sm btn-soft" id="osymSlipQrBtn" title="Kamerayla okutulabilir QR kod paylaş">${SF_SYM.qrcode} QR</button>` : ''}
        <button type="button" class="btn btn-sm btn-soft" id="osymSlipShareBtn" title="Tercih listesini paylaş">${SF.share} Paylaş</button>
        <button type="button" class="btn btn-sm btn-soft" id="osymSlipPrintBtn" title="ÖSYM Tercih Fişini PDF / Yazdır">${SF.print} Fişi Yazdır</button>
      </div>
    </div>
    <div class="osym-strategy-strip" role="group" aria-label="24 slotluk canlı strateji şeridi">
      ${Array.from({ length: totalSlots }, (_, idx) => {
        const item = filled[idx] || null;
        const rk = item ? (item.risk || 'hedef') : 'empty';
        const title = item ? `#${String(idx + 1).padStart(2, '0')} · ${item.university} (${RISK_META[rk]?.label || 'Hedef'})` : `#${String(idx + 1).padStart(2, '0')} · Boş Slot`;
        return `<button type="button" class="osym-sd-cell is-${rk}" data-osym-jump="${idx}" title="${escapeHtml(title)}" aria-label="${escapeHtml(title)}"></button>`;
      }).join('')}
    </div>
    <div class="osym-strategy-legend">
      <span><i class="is-hayal"></i> Sürpriz (${hayalCnt})</span>
      <span><i class="is-hedef"></i> Hedef (${hedefCnt})</span>
      <span><i class="is-guvenli"></i> Garanti (${guvenliCnt})</span>
      <span><i class="is-empty"></i> Boş (${totalSlots - filled.length})</span>
    </div>
    <div class="osym-slip-grid">${slotsHtml}</div>
  </section>`;
}

function renderCardsView(programs, cached = {}) {
  const manualMode =
    !ui.readOnlyShare &&
    ui.sortBy === 'manual' &&
    !ui.search &&
    ui.filterRisk === 'all' &&
    ui.filterScoreType === 'all' &&
    !ui.filterReachable &&
    !ui.filterNewOnly &&
    !ui.filterQuotaUp &&
    !ui.filterCalcRank;
  const est = 'est' in cached ? cached.est : estimateYksRankFromNets(state.myNets);
  const auditObj = 'prefAudit' in cached ? cached.prefAudit : auditPreferenceOrder(state.programs, state.targetRank);
  const deadMap = new Map((auditObj?.deadPreferences || []).map((dp) => [dp.blocked.code, dp]));
  return `<section class="cards-grid ${ui.jiggleMode ? 'jiggle-mode' : ''}" id="programList">
    ${programs
      .map((p) => {
        const netsWith26 = getProgramNetsWith2026(p);
        const net0 = netsWith26?.[0];
        const gap = compareWithMyNets({ ...p, nets: netsWith26 }, state.myNets);
        const proj = compute2027Projection(p);
        const isCompared = state.compareCodes.includes(p.code);
        const isReachable = isProgramCurrentlyReachable(p, est);
        const riskMeta = RISK_META[p.risk] || RISK_META.hedef;
        const pFeeHydrated = hydrateProgramTuition(p);
        const cardFeeBadge = getCompactTuitionBadge(pFeeHydrated);
        const metaParts = [p.city, p.scoreType, p.language, p.scholarship].filter(Boolean);
        const netSummary = net0
          ? `${net0.estimated ? '2026T · ' : ''}TYT ${formatNet(net0.tytTotal)} · ${p.scoreType === 'DİL' ? `YDT ${formatNet(net0.ydt)}` : `AYT ${formatNet(net0.aytTotal)}`}${net0.obp != null ? ` · OBP ${formatNet(net0.obp)}` : ''}`
          : '';

        let netGapChip = '';
        if (gap && (gap.tytDiff !== null || gap.aytDiff !== null)) {
          const totalGap = (gap.tytDiff || 0) + (gap.aytDiff || 0);
          netGapChip = `<span class="${totalGap >= 0 ? 'net-delta-pos' : 'net-delta-neg'} tabular" title="Kendi netlerinle son yerleşen farkı">${formatSignedNet(totalGap)} net</span>`;
        }

        const isSel = ui.selectMode && ui.selectedCodes.has(p.code);
        const isKbd = !ui.selectMode && ui.kbdFocusCode === p.code;
        const deadInfo = deadMap.get(p.code);
        const quotaInfo = getQuotaChangeInfo(p);
        const readiness = computeCardReadiness(p, { myNets: state.myNets, est, gap, isReachable });
        const cardGuard = evaluateOsymGuards(p, { targetRank: state.targetRank, estimatedRanks: est });
        const cardGuardPillsHtml = renderOsymGuardMiniPillsHtml(cardGuard, escapeHtml, {
          excludeKeys: cardFeeBadge?.kind === 'uolp' ? ['uolp'] : [],
        });

        return `<article class="prog-card ${isSel ? 'is-selected' : ''} ${isKbd ? 'kbd-focused' : ''} ${deadInfo ? 'is-dead-pref' : ''}" data-code="${escapeHtml(p.code)}" draggable="${manualMode && !ui.selectMode && !ui.jiggleMode ? 'true' : 'false'}">
          <div class="card-top">
            <div class="card-left-head">
              ${ui.selectMode ? `<span class="select-check-badge">${isSel ? SF.check : ''}</span>` : ''}
              ${renderAvatar(p)}
              <div class="card-titles">
                <div class="card-dept">${escapeHtml(p.department)}</div>
                <div class="card-uni">${escapeHtml(p.university)}</div>
                <div class="card-meta-line">${escapeHtml(metaParts.join(' · '))}</div>
                ${cardFeeBadge || cardGuardPillsHtml
                  ? `<div class="card-badge-rail">${cardFeeBadge ? `<span class="ea-tuition-badge is-${cardFeeBadge.kind} tabular" title="${escapeHtml(cardFeeBadge.title)}">${escapeHtml(cardFeeBadge.text)}</span>` : ''}${cardGuardPillsHtml}</div>`
                  : ''}
              </div>
            </div>
            <div class="card-top-right">
              <div class="card-top-badges">
                ${deadInfo ? `<span class="dead-pref-pill" title="Ölü Tercih: #${deadInfo.blockerOrder} (${escapeHtml(deadInfo.blocker.university)}) daha düşük tabanlı olmasına rağmen bunun üstünde">${SF.warn} Ölü</span>` : ''}
                ${!ui.readOnlyShare
                  ? `<button type="button" class="risk-dot-pill risk-picker-trigger risk-${escapeHtml(p.risk || 'hedef')}" data-risk-trigger="${escapeHtml(p.code)}" data-stop-card="1" title="Kategoriyi değiştir" aria-haspopup="menu"><i></i>${escapeHtml(riskMeta.label)}<svg class="risk-caret" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg></button>`
                  : `<span class="risk-dot-pill risk-${escapeHtml(p.risk || 'hedef')}" title="${escapeHtml(riskMeta.desc || '')}"><i></i>${escapeHtml(riskMeta.label)}</span>`}
              </div>
              <span class="order-pill ${manualMode && !ui.selectMode ? 'is-draggable' : ''} tabular" title="${manualMode ? 'Kartı tutup sürükleyerek sırala' : 'Tercih sıran'}">
                ${manualMode && !ui.selectMode ? `<svg class="drag-grip-ic" width="10" height="10" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="5" cy="3.5" r="1.35"/><circle cx="11" cy="3.5" r="1.35"/><circle cx="5" cy="8" r="1.35"/><circle cx="11" cy="8" r="1.35"/><circle cx="5" cy="12.5" r="1.35"/><circle cx="11" cy="12.5" r="1.35"/></svg>` : ''}
                <span>#${String(p._order).padStart(2, '0')}</span>
              </span>
            </div>
          </div>

          <div class="card-metrics">
            <div class="metric-group">
              <div class="metric-item">
                <span class="metric-label">${escapeHtml(p.latestYear || 2026)} Sıralama</span>
                <span class="metric-val tabular">${formatRank(p.latestRank)}</span>
              </div>
              <div class="metric-item">
                <span class="metric-label">2027 Tahmini</span>
                <span class="metric-val-sub tabular">${proj ? `${formatRank(proj.low)}–${formatRank(proj.high)}` : '—'}</span>
              </div>
              <div class="metric-item">
                <span class="metric-label">Kontenjan</span>
                <span class="metric-val-sub tabular">${p.quota ?? '—'}${quotaInfo.increased ? ` <small style="color:var(--green);font-weight:700;">+${quotaInfo.delta}</small>` : ''}</span>
              </div>
            </div>
            <div class="spark-col">
              ${renderSparkline(p.history)}
              ${renderTrendBadge(p)}
            </div>
          </div>

          ${renderReadinessBarHtml(readiness)}

          <div class="card-footer">
            <div class="card-footer-left">
              ${isReachable ? `<span class="reachable-dot-label"><i></i>Giriyorsun</span>` : ''}
              ${netGapChip}
              ${netSummary ? `<span class="card-net-summary tabular">${escapeHtml(netSummary)}</span>` : ''}
              ${renderStarsInline(p.rating)}
              ${p.notes ? `<span class="card-note-ic" title="Kişisel not var">${SF.note}</span>` : ''}
            </div>
            <div class="card-footer-actions" data-stop-card="1">
              ${manualMode && ui.jiggleMode
                ? `<span class="card-reorder-btns">
                     <button class="mini-action mini-action-icon" data-move-up="${escapeHtml(p.code)}" title="Yukarı taşı">${SF.up}</button>
                     <button class="mini-action mini-action-icon" data-move-down="${escapeHtml(p.code)}" title="Aşağı taşı">${SF.down}</button>
                   </span>`
                : ''}
              <button class="mini-action ${isCompared ? 'active' : ''}" data-toggle-compare="${escapeHtml(p.code)}" title="Karşılaştır">
                ${isCompared ? `${SF.check} Kıyasla` : 'Kıyasla'}
              </button>
            </div>
          </div>
        </article>`;
      })
      .join('')}
  </section>`;
}

function renderTableView(programs, cached = {}) {
  const manualMode =
    !ui.readOnlyShare &&
    ui.sortBy === 'manual' &&
    !ui.search &&
    ui.filterRisk === 'all' &&
    ui.filterScoreType === 'all' &&
    !ui.filterReachable &&
    !ui.filterNewOnly &&
    !ui.filterQuotaUp &&
    !ui.filterCalcRank;
  const est = 'est' in cached ? cached.est : estimateYksRankFromNets(state.myNets);
  const auditObj = 'prefAudit' in cached ? cached.prefAudit : auditPreferenceOrder(state.programs, state.targetRank);
  const deadMap = new Map((auditObj?.deadPreferences || []).map((dp) => [dp.blocked.code, dp]));
  return `<section class="apple-grouped-list ${ui.jiggleMode ? 'jiggle-mode' : ''}" id="programList" role="list">
    ${programs
      .map((p) => {
        const proj = compute2027Projection(p);
        const isCompared = state.compareCodes.includes(p.code);
        const isReachable = isProgramCurrentlyReachable(p, est);
        const riskMeta = RISK_META[p.risk] || RISK_META.hedef;
        const medalCls = p._order === 1 ? 'order-gold' : p._order === 2 ? 'order-silver' : p._order === 3 ? 'order-bronze' : '';
        const subMeta = [p.university, p.city, p.scoreType, p.language, p.scholarship].filter(Boolean).join(' · ');
        const isSel = ui.selectMode && ui.selectedCodes.has(p.code);
        const isKbd = !ui.selectMode && ui.kbdFocusCode === p.code;
        const deadInfo = deadMap.get(p.code);

        return `<div class="apple-list-row ${isSel ? 'is-selected' : ''} ${isKbd ? 'kbd-focused' : ''} ${deadInfo ? 'is-dead-pref' : ''}" role="listitem" data-code="${escapeHtml(p.code)}" draggable="${manualMode && !ui.selectMode && !ui.jiggleMode ? 'true' : 'false'}">
          <div class="apple-list-left">
            ${ui.selectMode ? `<span class="select-check-badge">${isSel ? SF.check : ''}</span>` : ''}
            <span class="apple-list-ord ${medalCls} tabular">${String(p._order).padStart(2, '0')}</span>
            ${renderAvatar(p)}
            <div class="apple-list-titles">
              <div class="apple-list-dept">${escapeHtml(p.department)}</div>
              <div class="apple-list-sub">${escapeHtml(subMeta)}</div>
            </div>
          </div>

          <div class="apple-list-right">
            <div class="apple-list-badges">
              ${deadInfo ? `<span class="dead-pref-pill" title="Ölü Tercih: #${deadInfo.blockerOrder} bunun üstünde">${SF.warn} Ölü</span>` : ''}
              ${!ui.readOnlyShare
                ? `<button type="button" class="pill pill-risk-${escapeHtml(p.risk || 'hedef')} risk-picker-trigger" data-risk-trigger="${escapeHtml(p.code)}" data-stop-card="1" title="Kategoriyi değiştir" aria-haspopup="menu">${escapeHtml(riskMeta.label)}</button>`
                : `<span class="pill pill-risk-${escapeHtml(p.risk || 'hedef')}">${escapeHtml(riskMeta.label)}</span>`}
              ${isReachable ? `<span class="reachable-pill">${SF.check} Giriyorsun</span>` : ''}
            </div>
            <div class="apple-list-spark">${renderSparkline(p.history, { width: 76, height: 24 })}</div>
            <div class="apple-list-rank-col tabular">
              <div class="apple-list-rank">${formatRank(p.latestRank)}</div>
              <div class="apple-list-proj">${proj ? `27: ${formatRank(proj.low)}–${formatRank(proj.high)}` : `Kont: ${p.quota ?? '—'}`}</div>
            </div>
            <div class="apple-list-actions" data-stop-card="1">
              ${manualMode
                ? `<button class="mini-action mini-action-icon" data-move-up="${escapeHtml(p.code)}" title="Yukarı">${SF.up}</button>
                   <button class="mini-action mini-action-icon" data-move-down="${escapeHtml(p.code)}" title="Aşağı">${SF.down}</button>`
                : ''}
              <button class="mini-action ${isCompared ? 'active' : ''}" data-toggle-compare="${escapeHtml(p.code)}" title="Karşılaştır">
                ${isCompared ? `${SF.check}` : `${SF.plus}`}
              </button>
              ${SF.chevronRight}
            </div>
          </div>
        </div>`;
      })
      .join('')}
  </section>`;
}

// ============================================================================
// Compare View (Programs Side-by-Side | Scenarios Plan A vs Plan B)
// ============================================================================
function renderScenarioCompareBody() {
  if (state.scenarios.length < 2) {
    return `<div class="empty-state" style="padding:44px 24px;">
      <h2>Kıyaslamak için en az 2 senaryo oluştur</h2>
      <p>Tercihlerim ekranındaki <strong>+ Yeni Plan</strong> veya <strong>Kopyala</strong> butonuyla örneğin "Plan A (İstanbul)" ve "Plan B (Ankara)" oluşturup burada yan yana kıyaslayabilirsin.</p>
      <button class="btn btn-primary" id="cmpCreateSecondScenarioBtn">${SF.plus} İkinci Senaryo Oluştur</button>
    </div>`;
  }

  syncActiveScenarioPointers();
  if (!ui.cmpScenarioA || !state.scenarios.some((s) => s.id === ui.cmpScenarioA)) {
    ui.cmpScenarioA = state.scenarios[0].id;
  }
  if (!ui.cmpScenarioB || !state.scenarios.some((s) => s.id === ui.cmpScenarioB) || ui.cmpScenarioB === ui.cmpScenarioA) {
    ui.cmpScenarioB = (state.scenarios.find((s) => s.id !== ui.cmpScenarioA) || state.scenarios[0]).id;
  }

  const scA = state.scenarios.find((s) => s.id === ui.cmpScenarioA);
  const scB = state.scenarios.find((s) => s.id === ui.cmpScenarioB);
  const cmp = compareScenarios(scA, scB, state.targetRank, state.costSettings);

  const renderCard = (s, selectId, selectedId, otherScore) => {
    const scoreTone = s.healthScore >= 80 ? 'green' : s.healthScore >= 60 ? 'amber' : 'rose';
    return `<div class="scenario-cmp-card">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <select id="${selectId}" class="select toolbar-select" style="font-weight:650;font-size:14px;">
          ${state.scenarios
            .map((sc) => `<option value="${escapeHtml(sc.id)}" ${sc.id === selectedId ? 'selected' : ''}>${escapeHtml(sc.name)} (${sc.programs.length})</option>`)
            .join('')}
        </select>
        <span class="pill tabular" style="background:var(--${scoreTone}-soft);color:var(--${scoreTone});font-weight:700;">
          Sağlık: ${s.healthScore}/100${s.healthScore > otherScore ? ' ★' : ''}
        </span>
      </div>

      <div class="scenario-cmp-metrics tabular">
        <div class="ring-stat-tile">
          <span class="ring-stat-title">Tercih Sayısı</span>
          <span class="ring-stat-val">${s.count} <span style="font-size:13px;font-weight:500;color:var(--text-tertiary);">/ 24</span></span>
        </div>
        <div class="ring-stat-tile">
          <span class="ring-stat-title">Ort. 4 Yıllık Bütçe</span>
          <span class="ring-stat-val" style="font-size:17px;">${s.avgFourYearCost ? formatCurrency(s.avgFourYearCost) : '—'}</span>
        </div>
        <div class="ring-stat-tile">
          <span class="ring-stat-title">Sıralama Bandı</span>
          <span class="ring-stat-val" style="font-size:16px;">${s.bestRank ? `${formatRank(s.bestRank)} – ${formatRank(s.worstRank)}` : '—'}</span>
        </div>
        <div class="ring-stat-tile">
          <span class="ring-stat-title">Medyan Sıralama</span>
          <span class="ring-stat-val" style="font-size:17px;">${formatRank(s.medianRank)}</span>
        </div>
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12.5px;" class="tabular">
        <span class="pill pill-risk-hayal">${s.hayal} Hayal</span>
        <span class="pill pill-risk-hedef">${s.hedef} Hedef</span>
        <span class="pill pill-risk-guvenli">${s.guvenli} Güvenli</span>
        <span class="pill">${s.cityCount} Şehir</span>
      </div>
    </div>`;
  };

  const renderMiniList = (title, items, badgeTone = '') => `
    <div class="panel">
      <div class="panel-title">
        <span>${title}</span>
        <span class="pill ${badgeTone} tabular">${items.length}</span>
      </div>
      ${items.length
        ? `<div class="sim-unlock-list">
            ${items
              .map(
                (p) => `<div class="sim-unlock-row">
                  <div style="min-width:0;">
                    <strong style="font-size:13px;">${escapeHtml(p.department)}</strong>
                    <div style="font-size:11.5px;color:var(--text-secondary);">${escapeHtml(p.university)} · ${escapeHtml(p.city)}</div>
                  </div>
                  <span class="pill pill-risk-${escapeHtml(p.risk || 'hedef')} tabular">${formatRank(p.latestRank)}</span>
                </div>`,
              )
              .join('')}
          </div>`
        : `<div style="font-size:12.5px;color:var(--text-tertiary);">Bu grupta bölüm yok.</div>`}
    </div>`;

  return `
    <section class="scenario-cmp-grid" style="margin-bottom:16px;">
      ${renderCard(cmp.a, 'cmpScenarioASelect', ui.cmpScenarioA, cmp.b.healthScore)}
      ${renderCard(cmp.b, 'cmpScenarioBSelect', ui.cmpScenarioB, cmp.a.healthScore)}
    </section>
    <section class="analysis-grid">
      ${renderMiniList(`Ortak Bölümler (${cmp.common.length})`, cmp.common, 'pill-accent')}
      ${renderMiniList(`Sadece ${escapeHtml(cmp.a.name)}`, cmp.onlyA)}
      ${renderMiniList(`Sadece ${escapeHtml(cmp.b.name)}`, cmp.onlyB)}
    </section>
  `;
}

function renderCompareView() {
  const selected = state.compareCodes.map((code) => state.programs.find((p) => p.code === code)).filter(Boolean);
  const available = state.programs.filter((p) => !state.compareCodes.includes(p.code));

  const headerHtml = `<div class="page-header page-header-compact">
    <div class="segmented" role="tablist" aria-label="Karşılaştırma modu">
      <button class="seg-btn seg-btn-sm ${ui.compareMode === 'programs' ? 'active' : ''}" data-cmp-mode="programs">Bölümler (${selected.length}/4)</button>
      <button class="seg-btn seg-btn-sm ${ui.compareMode === 'scenarios' ? 'active' : ''}" data-cmp-mode="scenarios">Senaryolar (${state.scenarios.length})</button>
    </div>
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
      ${ui.compareMode === 'programs' && available.length && selected.length < 4
        ? `<select id="cmpAddSelect" class="select toolbar-select" style="max-width:260px;">
            <option value="">+ Listeden bölüm ekle...</option>
            ${available.map((p) => `<option value="${escapeHtml(p.code)}">${escapeHtml(p.university)} — ${escapeHtml(p.department)}</option>`).join('')}
          </select>`
        : ''}
      ${APP_STORE_AI_ENABLED && ui.compareMode === 'programs' && state.programs.length >= 2 ? `<button class="btn btn-soft btn-sm" id="cmpOpenInterviewBtn" type="button">AI Tercih Mülakatı</button>` : ''}
      ${ui.compareMode === 'programs' && state.programs.length >= 2 ? `<button class="btn btn-sm" id="cmpOpenSplitViewBtn" type="button">Split View</button>` : ''}
      ${ui.compareMode === 'programs' && selected.length ? `<button class="btn btn-sm btn-icon" id="cmpPrintBtn" type="button" title="Karşılaştırma karnesini PDF / Yazdır (⌘P)" aria-label="Yazdır / PDF">${SF.print}</button>` : ''}
      ${ui.compareMode === 'programs' && selected.length ? `<button class="btn btn-sm" id="cmpClearBtn">Temizle</button>` : ''}
    </div>
  </div>`;

  if (ui.compareMode === 'scenarios') {
    return `${headerHtml}${renderScenarioCompareBody()}`;
  }

  if (state.programs.length < 2) {
    return `${headerHtml}<div class="empty-state empty-state-apple">
      <div class="empty-medallion" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="7" height="16" rx="2"/><rect x="14" y="4" width="7" height="16" rx="2"/></svg>
      </div>
      <h2>En az 2 program ekle</h2>
      <p>Tercih listene en az iki bölüm ekledikten sonra sıralama, 4 yıllık trend ve yerleşen netlerini yan yana kıyaslayabilirsin.</p>
      <button class="btn btn-primary" id="cmpOpenAddBtn">${SF.plus} Program Ekle</button>
    </div>`;
  }

  if (!selected.length) {
    return `${headerHtml}<div class="empty-state empty-state-apple">
      <div class="empty-medallion" aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5"/><path d="M8 21H3v-5"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>
      </div>
      <h2>Karşılaştırma seçimi boş</h2>
      <p>Yukarıdan bölüm seçebilir veya kartların üzerindeki <strong>Kıyasla</strong> butonunu kullanabilirsin.</p>
      <button class="btn btn-primary" id="cmpPickFirstTwoBtn">İlk 2 Tercihi Kıyasla</button>
    </div>`;
  }

  const validRanks = selected.map((p) => p.latestRank).filter((r) => Number.isFinite(r) && r > 0);
  const validScores = selected.map((p) => p.latestScore).filter((s) => Number.isFinite(s) && s > 0);
  const bestRank = validRanks.length ? Math.min(...validRanks) : null;
  const bestScore = validScores.length ? Math.max(...validScores) : null;
  const staffTotals = new Map(
    selected.map((p) => {
      const s = p.academicStaff || {};
      return [p.code, (s.prof || 0) + (s.doc || 0) + (s.drOgr || 0) + (s.arGor || 0)];
    }),
  );
  const maxStaff = Math.max(0, ...staffTotals.values());
  const budgetTotals = new Map(
    selected.map((p) => {
      const b = estimateReal4YearBudget(p, state.costSettings?.eurTry || 39);
      return [p.code, b && Number.isFinite(b.totalTry) && b.totalTry > 0 ? b.totalTry : null];
    }),
  );
  const validBudgets = [...budgetTotals.values()].filter((v) => v !== null);
  const bestBudget = validBudgets.length ? Math.min(...validBudgets) : null;
  const personalAvgMap = new Map(
    selected.map((p) => {
      const subVals = PROGRAM_SUBRATING_ITEMS.map((it) => Number(p.subRatings?.[it.key]) || 0).filter((v) => v > 0);
      const avg = subVals.length ? subVals.reduce((a, b) => a + b, 0) / subVals.length : Number(p.rating) || 0;
      return [p.code, avg > 0 ? Number(avg.toFixed(2)) : null];
    }),
  );
  const validPersonalAvgs = [...personalAvgMap.values()].filter((v) => v !== null);
  const bestPersonalAvg = validPersonalAvgs.length ? Math.max(...validPersonalAvgs) : null;
  const hasMulti = selected.length >= 2;
  const bestBadge = (label = 'En İyi') => `<span class="cmp-best-pill">${label}</span>`;

  const rows = [
    {
      label: 'Şehir & Dil',
      keyFn: (p) => `${p.city || ''}|${p.language || ''}`,
      render: (p) => `${escapeHtml(p.city)} · ${escapeHtml(p.language)}`,
    },
    {
      label: 'Tür & Burs',
      keyFn: (p) => `${p.universityType || ''}|${p.scholarship || ''}|${p.tuition || 0}`,
      render: (p) =>
        `${escapeHtml(p.universityType)} · ${escapeHtml(p.scholarship)}${p.tuition ? `<div class="tabular" style="font-size:12px;color:var(--text-tertiary);margin-top:2px;">${formatCurrency(p.tuition)}</div>` : ''}`,
    },
    {
      label: 'Kategori',
      keyFn: (p) => `${p.risk || 'hedef'}|${p.scoreType || ''}`,
      render: (p) =>
        `<span class="pill pill-risk-${escapeHtml(p.risk || 'hedef')}">${escapeHtml(RISK_META[p.risk]?.label || 'Hedef')}</span> <span class="pill">${escapeHtml(p.scoreType)}</span>`,
    },
    {
      label: 'Son Taban Sıralama',
      keyFn: (p) => String(p.latestRank ?? ''),
      isBest: (p) => hasMulti && bestRank !== null && p.latestRank === bestRank,
      render: (p) =>
        `<div class="cmp-val-row"><span class="tabular ${hasMulti && p.latestRank === bestRank ? 'compare-best' : ''}" style="font-family:var(--font-display);font-size:17px;font-weight:700;">${formatRank(p.latestRank)}</span>${hasMulti && bestRank !== null && p.latestRank === bestRank ? bestBadge('En İyi') : ''}</div>`,
    },
    {
      label: '2027 Tahmini Bandı',
      keyFn: (p) => {
        const proj = compute2027Projection(p);
        return proj ? `${proj.low}-${proj.high}` : '';
      },
      render: (p) => {
        const proj = compute2027Projection(p);
        return proj
          ? `<div class="tabular" style="font-weight:650;color:var(--accent)">${formatRank(proj.low)} – ${formatRank(proj.high)}</div><div style="font-size:11.5px;color:var(--text-tertiary);">${escapeHtml(proj.summary)}</div>`
          : '—';
      },
    },
    {
      label: 'Son Taban Puan',
      keyFn: (p) => String(p.latestScore ?? ''),
      isBest: (p) => hasMulti && bestScore !== null && p.latestScore === bestScore,
      render: (p) =>
        `<div class="cmp-val-row"><span class="tabular ${hasMulti && p.latestScore === bestScore ? 'compare-best' : ''}">${formatScore(p.latestScore)}</span>${hasMulti && bestScore !== null && p.latestScore === bestScore ? bestBadge('En Yüksek') : ''}</div>`,
    },
    {
      label: '4 Yıllık Trend',
      keyFn: (p) => (p.history || []).map((h) => `${h.year}:${h.rank ?? ''}`).join(','),
      render: (p) => `<div style="display:flex;flex-direction:column;gap:5px;">${renderSparkline(p.history, { width: 120, height: 32 })}${renderTrendBadge(p)}</div>`,
    },
    {
      label: 'Kontenjan / Yerleşen',
      keyFn: (p) => `${p.quota ?? ''}/${p.placed ?? ''}`,
      render: (p) => `<span class="tabular">${p.quota ?? '—'} / ${p.placed ?? '—'}</span>`,
    },
    {
      label: 'Ort. Net & Senin Farkın',
      keyFn: (p) => {
        const n = getProgramNetsWith2026(p)[0];
        return n ? `${n.tytTotal ?? ''}|${n.aytTotal ?? n.ydt ?? ''}|${n.obp ?? ''}` : '';
      },
      render: (p) => {
        const netsWith26 = getProgramNetsWith2026(p);
        const n = netsWith26[0];
        if (!n) return '—';
        const gap = compareWithMyNets({ ...p, nets: netsWith26 }, state.myNets);
        const second = p.scoreType === 'DİL' ? `YDT <strong>${formatNet(n.ydt)}</strong>` : `AYT <strong>${formatNet(n.aytTotal)}</strong>`;
        const gapHtml = gap
          ? `<div style="margin-top:4px;display:flex;gap:5px;flex-wrap:wrap;">
              ${gap.tytDiff !== null ? `<span class="${gap.tytDiff >= 0 ? 'net-delta-pos' : 'net-delta-neg'}">TYT ${formatSignedNet(gap.tytDiff)}</span>` : ''}
              ${gap.aytDiff !== null ? `<span class="${gap.aytDiff >= 0 ? 'net-delta-pos' : 'net-delta-neg'}">${gap.isDil ? 'YDT' : 'AYT'} ${formatSignedNet(gap.aytDiff)}</span>` : ''}
            </div>`
          : '';
        const dipTxt = n.obp != null ? ` · Dip. ${(n.obp / 5).toFixed(1).replace('.', ',')}` : '';
        return `<div class="tabular">TYT <strong>${formatNet(n.tytTotal)}</strong> · ${second}<div style="font-size:12px;color:#b45309;font-weight:600;margin-top:3px;">${n.estimated ? '2026 Tahmin · ' : 'Son Giren '}OBP ${formatScore(n.obp)}${dipTxt} <span style="color:var(--text-tertiary);font-weight:500;">(${n.year})</span></div>${gapHtml}</div>`;
      },
    },
    {
      label: 'Akademik Kadro',
      keyFn: (p) => String(staffTotals.get(p.code) || 0),
      isBest: (p) => hasMulti && maxStaff > 0 && staffTotals.get(p.code) === maxStaff,
      render: (p) => {
        const s = p.academicStaff || {};
        const tot = staffTotals.get(p.code) || 0;
        const win = hasMulti && maxStaff > 0 && tot === maxStaff;
        return `<div class="tabular"><div class="cmp-val-row"><strong>${tot}</strong> akademisyen${win ? bestBadge('En Güçlü') : ''}</div><div style="font-size:12px;color:var(--text-tertiary);">${s.prof || 0} Prof · ${s.doc || 0} Doç · ${s.drOgr || 0} Dr.</div></div>`;
      },
    },
    {
      label: 'Akreditasyon',
      keyFn: (p) => p.accreditation || '',
      render: (p) => (p.accreditation ? `<span class="pill pill-accent">${escapeHtml(p.accreditation)}</span>` : '<span style="color:var(--text-tertiary)">—</span>'),
    },
    {
      label: 'Kampüs & Resmi Yurtlar',
      keyFn: (p) => {
        const d = getCompactDormSummary(p);
        return `${d.campus}|${d.dormLine}`;
      },
      render: (p) => {
        const d = getCompactDormSummary(p);
        return `<div class="tabular"><strong>${escapeHtml(d.dormLine)}</strong><div class="sf-inline-lbl" style="font-size:11.5px;color:var(--text-secondary);margin-top:2px;">${SF_SYM.pin} ${escapeHtml(d.campus)}</div><div style="font-size:11px;color:var(--text-tertiary);margin-top:1px;">${escapeHtml(d.tier)}</div></div>`;
      },
    },
    {
      label: '4+1 Yıllık Tahmini Bütçe',
      keyFn: (p) => String(budgetTotals.get(p.code) ?? ''),
      isBest: (p) => hasMulti && bestBudget !== null && budgetTotals.get(p.code) === bestBudget,
      render: (p) => {
        const b = estimateReal4YearBudget(p, state.costSettings?.eurTry || 39);
        if (!b) return '<span style="color:var(--text-tertiary)">—</span>';
        const win = hasMulti && bestBudget !== null && budgetTotals.get(p.code) === bestBudget;
        return `<div class="tabular"><div class="cmp-val-row"><strong>${escapeHtml(b.summaryShort)}</strong>${win ? bestBadge('En Ekonomik') : ''}</div><div style="font-size:11.5px;color:var(--text-tertiary);margin-top:2px;">${escapeHtml(b.tuitionNote)}</div></div>`;
      },
    },
    {
      label: 'Kişisel Kampüs Karnesi',
      keyFn: (p) => `${personalAvgMap.get(p.code) ?? ''}|${PROGRAM_SUBRATING_ITEMS.map((it) => p.subRatings?.[it.key] || 0).join(',')}`,
      isBest: (p) => hasMulti && bestPersonalAvg !== null && personalAvgMap.get(p.code) === bestPersonalAvg,
      render: (p) => {
        const avg = personalAvgMap.get(p.code);
        const win = hasMulti && bestPersonalAvg !== null && avg === bestPersonalAvg;
        const subRows = PROGRAM_SUBRATING_ITEMS.map((it) => {
          const val = Number(p.subRatings?.[it.key]) || 0;
          const shortLbl = it.key === 'academic' ? 'Akademik' : it.key === 'campus' ? 'Kampüs' : it.key === 'career' ? 'Kariyer' : 'Yurt';
          return `<div class="cmp-subrate-row">
            <span>${shortLbl}</span>
            <div class="cmp-subrate-bar"><i style="width:${(val / 5) * 100}%"></i></div>
            <strong class="tabular">${val ? `${val}/5` : '—'}</strong>
          </div>`;
        }).join('');
        if (!avg) {
          return `<div class="cmp-campus-empty">
            <span>Henüz puanlanmadı</span>
            <button type="button" class="mini-action" data-cmp-open-notes="${escapeHtml(p.code)}">Puanla →</button>
          </div>`;
        }
        return `<div class="cmp-campus-card">
          <div class="cmp-val-row tabular">
            <strong class="cmp-campus-avg">★ ${avg.toFixed(1).replace('.', ',')} / 5</strong>
            ${win ? bestBadge('En Yüksek') : ''}
          </div>
          <div class="cmp-subrate-list">${subRows}</div>
          <button type="button" class="cmp-edit-notes-link" data-cmp-open-notes="${escapeHtml(p.code)}">Karneyi Düzenle →</button>
        </div>`;
      },
    },
    {
      label: 'Artı / Eksi Defteri',
      keyFn: (p) => `${(p.pros || []).join(',')}|${(p.cons || []).join(',')}`,
      render: (p) => {
        const pros = (p.pros || []).map((x) => `<div class="cmp-pc-line is-pro">+ ${escapeHtml(x)}</div>`).join('');
        const cons = (p.cons || []).map((x) => `<div class="cmp-pc-line is-con">− ${escapeHtml(x)}</div>`).join('');
        if (!pros && !cons) {
          return `<button type="button" class="mini-action" data-cmp-open-notes="${escapeHtml(p.code)}">+ Artı / Eksi Ekle</button>`;
        }
        return `<div class="cmp-pc-stack">${pros}${cons}</div>`;
      },
    },
  ];

  const rowsWithDiffMeta = rows.map((r) => {
    const keys = selected.map((p) => r.keyFn(p));
    const allSame = hasMulti && new Set(keys).size <= 1;
    return { ...r, allSame };
  });
  const sameRowCount = rowsWithDiffMeta.filter((r) => r.allSame).length;
  const visibleRows = ui.compareOnlyDiff && hasMulti ? rowsWithDiffMeta.filter((r) => !r.allSame) : rowsWithDiffMeta;

  const cmpSub = ['table', 'radar', 'matrix'].includes(ui.compareSubTab) ? ui.compareSubTab : 'table';
  const subBarHtml = `<div class="subtab-bar-wrap cmp-subbar-flex">
    <div class="segmented subtab-segmented" role="tablist" aria-label="Karşılaştırma alt sekmeleri">
      <button type="button" class="seg-btn ${cmpSub === 'table' ? 'active' : ''}" data-cmp-sub="table">Özet Tablo</button>
      <button type="button" class="seg-btn ${cmpSub === 'radar' ? 'active' : ''}" data-cmp-sub="radar">Radar Grafik</button>
      <button type="button" class="seg-btn ${cmpSub === 'matrix' ? 'active' : ''}" data-cmp-sub="matrix">Karar Matrisi</button>
    </div>
    ${cmpSub === 'table' && hasMulti
      ? `<button type="button" class="cmp-diff-toggle ${ui.compareOnlyDiff ? 'is-on' : ''}" id="cmpOnlyDiffToggle" aria-pressed="${ui.compareOnlyDiff ? 'true' : 'false'}" title="Ortak satırları gizle, yalnızca fark yaratan kriterleri göster">
          <span class="cmp-diff-switch" aria-hidden="true"></span>
          <span>Yalnızca Farklar</span>
          ${sameRowCount > 0 ? `<span class="cmp-diff-count tabular">${ui.compareOnlyDiff ? `${sameRowCount} aynı gizlendi` : `${sameRowCount} ortak`}</span>` : ''}
        </button>`
      : ''}
  </div>`;

  const tableHtml = `
  ${selected.length >= 2 ? `<div class="compare-scroll-hint">← Tabloyu yana kaydırarak tüm üniversiteleri incele →</div>` : ''}
  <div class="compare-grid-wrap">
    <table class="compare-table">
      <thead>
        <tr>
          <th class="compare-row-label">Kriter</th>
          ${selected
            .map(
              (p) => `<th>
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
                  <div style="display:flex;gap:11px;align-items:center;min-width:0;">
                    ${renderAvatar(p)}
                    <div style="min-width:0;">
                      <div style="font-family:var(--font-display);font-size:14.5px;font-weight:650;color:var(--text);">${escapeHtml(p.department)}</div>
                      <div style="font-size:12.5px;color:var(--text-secondary);font-weight:500;">${escapeHtml(p.university)}</div>
                    </div>
                  </div>
                  <button class="btn btn-ghost btn-icon btn-sm" data-cmp-remove="${escapeHtml(p.code)}" title="Çıkar">${SF.close}</button>
                </div>
              </th>`,
            )
            .join('')}
        </tr>
      </thead>
      <tbody>
        ${visibleRows.length
          ? visibleRows
              .map(
                (r) => `<tr class="${r.allSame ? 'compare-row-same' : ''}">
                  <td class="compare-row-label">${r.label}</td>
                  ${selected
                    .map((p) => {
                      const win = typeof r.isBest === 'function' && r.isBest(p);
                      return `<td class="${win ? 'compare-cell-best' : ''}">${r.render(p)}</td>`;
                    })
                    .join('')}
                </tr>`,
              )
              .join('')
          : `<tr><td colspan="${selected.length + 1}" style="text-align:center;padding:28px;color:var(--text-secondary);">Seçilen bölümlerin tüm kriterleri birebir aynı.</td></tr>`}
      </tbody>
    </table>
  </div>`;

  const radarHtml =
    selected.length >= 2
      ? renderCompareRadarChart(selected)
      : `<div class="empty-state"><h2>Radar için en az 2 bölüm seç</h2><p>Yukarıdan en az 2 bölüm seçtiğinde 5 eksenli karşılaştırma radarı burada çizilir.</p></div>`;

  const matrixHtml = renderCompareDecisionMatrix(selected);

  // v172 Feature #4: Executive Smart Decision Verdict Banner (Karşılaştırma Özet Karar Bandı)
  const cmpVerdictHtml = (() => {
    if (selected.length < 2) return '';
    const shortUniName = (u) => {
      const s = String(u || '').trim();
      const up = s.toLocaleUpperCase('tr-TR');
      if (up.includes('ORTA DOĞU TEKNİK')) return 'ODTÜ';
      if (up.includes('İSTANBUL TEKNİK')) return 'İTÜ';
      if (up.includes('YILDIZ TEKNİK')) return 'YTÜ';
      if (up.includes('BOĞAZİÇİ')) return 'Boğaziçi';
      if (up.includes('GALATASARAY')) return 'Galatasaray';
      if (up.includes('TÜRK-ALMAN')) return 'Türk-Alman';
      const cleaned = s.replace(/\s+ÜNİVERSİTESİ$/i, '').trim();
      return cleaned.length > 22 ? `${cleaned.slice(0, 20)}…` : cleaned;
    };
    const fmtTryShort = (val) => {
      if (!Number.isFinite(val) || val <= 0) return '—';
      if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(2).replace('.', ',')}M ₺`;
      return `${Math.round(val / 1000).toLocaleString('tr-TR')}.000 ₺`;
    };

    const insights = [];
    const rankedByLatest = selected
      .filter((p) => Number.isFinite(p.latestRank) && p.latestRank > 0)
      .sort((a, b) => a.latestRank - b.latestRank);
    if (rankedByLatest.length >= 2) {
      const top = rankedByLatest[0];
      const next = rankedByLatest[1];
      const gap = next.latestRank - top.latestRank;
      insights.push({
        tag: 'Taban Sıralama',
        tone: 'blue',
        headline: `${shortUniName(top.university)} (#${formatRank(top.latestRank)})`,
        detail: gap > 0 ? `en yakın seçeneğe göre ${formatRank(gap)} sıra daha yüksek taban` : 'aynı taban sıralama bandında',
      });
    }

    const withBudgets = selected
      .map((p) => ({ p, total: budgetTotals.get(p.code) }))
      .filter((x) => Number.isFinite(x.total) && x.total > 0)
      .sort((a, b) => a.total - b.total);
    if (withBudgets.length >= 2) {
      const cheapest = withBudgets[0];
      const priciest = withBudgets[withBudgets.length - 1];
      const diff = priciest.total - cheapest.total;
      const pct = priciest.total > 0 ? Math.round((diff / priciest.total) * 100) : 0;
      if (diff >= 25000) {
        insights.push({
          tag: '4+1 Yıllık Maliyet',
          tone: 'green',
          headline: `${shortUniName(cheapest.p.university)} daha ekonomik`,
          detail: `${shortUniName(priciest.p.university)} seçeneğine göre ${fmtTryShort(diff)} (%${pct}) daha düşük toplam maliyet`,
        });
      } else {
        insights.push({
          tag: '4+1 Yıllık Maliyet',
          tone: 'neutral',
          headline: `Benzer bütçe (~${fmtTryShort(cheapest.total)})`,
          detail: 'Seçenekler arasında belirgin bir toplam maliyet farkı yok',
        });
      }
    }

    const byStaff = selected
      .map((p) => ({ p, count: staffTotals.get(p.code) || 0 }))
      .filter((x) => x.count > 0)
      .sort((a, b) => b.count - a.count);
    const homeCityUp = String(state.homeCity || '').trim().toLocaleUpperCase('tr-TR');
    const homeMatches = homeCityUp
      ? selected.filter((p) => String(p.city || '').toLocaleUpperCase('tr-TR').includes(homeCityUp))
      : [];

    if (byStaff.length >= 2 && byStaff[0].count > byStaff[1].count) {
      insights.push({
        tag: 'Akademik Kadro',
        tone: 'purple',
        headline: `${shortUniName(byStaff[0].p.university)} (${byStaff[0].count} akademisyen)`,
        detail: `kıyaslanan programlar içinde en geniş akademik kadro (+${byStaff[0].count - byStaff[1].count})`,
      });
    } else if (homeMatches.length > 0 && homeMatches.length < selected.length) {
      insights.push({
        tag: 'Ev Şehri Avantajı',
        tone: 'amber',
        headline: `${homeMatches.map((p) => shortUniName(p.university)).join(' & ')}`,
        detail: `ev şehrin ${escapeHtml(state.homeCity)} içinde — yurt/ulaşım tasarrufu sağlar`,
      });
    } else {
      const foreigns = selected.filter((p) => p.language && p.language !== 'Türkçe');
      if (foreigns.length > 0 && foreigns.length < selected.length) {
        insights.push({
          tag: 'Yabancı Dil',
          tone: 'amber',
          headline: `${foreigns.map((p) => `${shortUniName(p.university)} (${p.language})`).join(', ')}`,
          detail: 'yabancı dilde eğitim avantajı sunuyor',
        });
      }
    }

    if (!insights.length) return '';

    const summarySentence = insights
      .slice(0, 2)
      .map((it) => `<strong>${escapeHtml(it.headline)}</strong> ${escapeHtml(it.detail)}`)
      .join(' · ');

    const maxBud = withBudgets.length >= 2 ? withBudgets[withBudgets.length - 1].total : 0;
    const costBarsHtml =
      withBudgets.length >= 2 && maxBud > 0 && withBudgets[withBudgets.length - 1].total - withBudgets[0].total >= 25000
        ? `<div class="cmp-verdict-bars">
            ${withBudgets
              .map((item, idx) => {
                const wPct = Math.max(18, Math.round((item.total / maxBud) * 100));
                return `<div class="cmp-vbar-row">
                  <span class="cmp-vbar-name">${escapeHtml(shortUniName(item.p.university))}</span>
                  <div class="cmp-vbar-track"><i class="${idx === 0 ? 'best' : ''}" style="width:${wPct}%;"></i></div>
                  <span class="cmp-vbar-val tabular">${fmtTryShort(item.total)}</span>
                </div>`;
              })
              .join('')}
          </div>`
        : '';

    return `<section class="cmp-verdict-card" aria-label="Karşılaştırma özet kararı">
      <div class="cmp-verdict-head">
        <span class="cmp-verdict-badge">${SF.sparkles} Özet Karar Bandı</span>
        <p class="cmp-verdict-lead">${summarySentence}.</p>
      </div>
      <div class="cmp-verdict-grid">
        ${insights
          .map(
            (it) => `<div class="cmp-verdict-pill tone-${it.tone}">
              <span class="cmp-vp-tag">${escapeHtml(it.tag)}</span>
              <strong class="cmp-vp-val">${escapeHtml(it.headline)}</strong>
              <span class="cmp-vp-sub">${escapeHtml(it.detail)}</span>
            </div>`,
          )
          .join('')}
      </div>
      ${costBarsHtml}
    </section>`;
  })();

  return `${headerHtml}${subBarHtml}${cmpVerdictHtml}${cmpSub === 'table' ? tableHtml : cmpSub === 'radar' ? radarHtml : matrixHtml}`;
}

// ============================================================================
// Analysis Hub (Genel & Sağlık | Harita | Net Simülatörü | Maliyet | Takvim)
// ============================================================================
function renderSimulatorPanel() {
  const est = estimateYksRankFromNets(state.myNets);
  const primaryScoreType = state.programs[0]?.scoreType || 'SAY';
  const estRank = est?.[primaryScoreType]?.rank || est?.SAY?.rank || est?.EA?.rank || null;
  const baseTarget = Number(state.targetRank) || 15000;
  const placementRank = Number(ui.simPlacementRank) || estRank || baseTarget;
  const simPlace = simulateOsymPlacement(state.programs, placementRank);

  // Empirical YKS sensitivity: +1 TYT net improves rank by ~1.9%, +1 AYT net by ~4.4%
  const factor = Math.pow(0.981, ui.simTytBoost) * Math.pow(0.956, ui.simAytBoost);
  const simulatedRank = Math.max(1, Math.round(baseTarget * factor));
  const improvedBy = baseTarget - simulatedRank;

  const evaluated = state.programs.map((p) => {
    const before = suggestRisk(p.latestRank, baseTarget);
    const after = suggestRisk(p.latestRank, simulatedRank);
    const upgraded = (before === 'hayal' && after !== 'hayal') || (before === 'hedef' && after === 'guvenli');
    return { p, before, after, upgraded };
  });

  const unlockedCount = evaluated.filter((e) => e.upgraded).length;

  let verdictHtml = '';
  if (simPlace?.winner) {
    const w = simPlace.winner;
    verdictHtml = `<div class="osym-sim-verdict">
      <div>
        <div style="font-size:12px;font-weight:600;opacity:0.85;">ÖSYM Yerleştirme Tahmini (${formatRank(placementRank)} sıralama ile)</div>
        <strong style="font-size:15.5px;display:inline-flex;align-items:center;gap:6px;">${SF.checkCircle} #${w.order} tercihin olan ${escapeHtml(w.program.university)} — ${escapeHtml(w.program.department)} bölümüne yerleşiyorsun</strong>
      </div>
      <span class="pill pill-risk-guvenli tabular">Son Taban: ${formatRank(w.latest)}</span>
    </div>`;
  } else if (simPlace?.borderlineWinner) {
    const b = simPlace.borderlineWinner;
    verdictHtml = `<div class="osym-sim-verdict warn">
      <div>
        <div style="font-size:12px;font-weight:600;opacity:0.85;">Sınırda Senaryo (${formatRank(placementRank)} sıralama ile)</div>
        <strong style="font-size:15px;display:inline-flex;align-items:center;gap:6px;">${SF.warn} #${b.order} tercihin (${escapeHtml(b.program.university)} — ${escapeHtml(b.program.department)}) sınırda görünüyor</strong>
      </div>
      <span class="pill pill-risk-hedef tabular">Son Taban: ${formatRank(b.latest)}</span>
    </div>`;
  } else if (simPlace) {
    verdictHtml = `<div class="osym-sim-verdict danger">
      <div>
        <div style="font-size:12px;font-weight:600;opacity:0.85;">Açıkta Kalma Riski (${formatRank(placementRank)} sıralama ile)</div>
        <strong style="font-size:15px;display:inline-flex;align-items:center;gap:6px;">${SF.warn} Mevcut listedeki tüm bölümler bu sıralamanın üstünde kapatmış — altına güvenli tercih eklemelisin.</strong>
      </div>
    </div>`;
  }

  const stressResults = computeExamDayStressTest(state.programs, placementRank, simulateOsymPlacement);
  const stressHtml = renderExamDayStressTestHtml(stressResults);

  return `
    ${stressHtml}
    <!-- Feature 2: ÖSYM Placement Simulation -->
    <div class="panel panel-full">
      <div class="panel-title" style="flex-wrap:wrap;gap:10px;">
        <span>ÖSYM Yerleştirme Simülasyonu ("Sıralamam Bu Gelirse Nereye Girerim?")</span>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <input id="simPlacementRankInput" class="input tabular" type="number" inputmode="numeric" min="1" max="3000000" step="1"
            value="${escapeHtml(placementRank)}" placeholder="Sıralaman..." style="width:145px;height:32px;padding:0 12px;font-weight:700;" />
          ${estRank ? `<button class="btn btn-sm" id="useEstRankSimBtn" type="button">Net Tahminimi Kullan (${formatRank(estRank)})</button>` : ''}
          <button class="btn btn-soft btn-sm" id="simExportPngBtn" type="button">${SF.share} Sonucu PNG İndir</button>
        </div>
      </div>

      ${verdictHtml}

      ${simPlace
        ? `<div class="sim-unlock-list">
            ${simPlace.rows
              .map(
                (r) => `<div class="sim-unlock-row ${r.isWinner ? 'winner' : ''}" style="cursor:pointer;" data-open-code="${escapeHtml(r.program.code)}">
                  <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                    <span class="mono" style="font-weight:700;color:${r.isWinner ? 'var(--green)' : 'var(--text-tertiary)'};width:26px;">#${String(r.order).padStart(2, '0')}</span>
                    <div style="min-width:0;">
                      <strong style="font-size:13.5px;">${escapeHtml(r.program.department)}</strong>
                      <div style="font-size:12px;color:var(--text-secondary);">${escapeHtml(r.program.university)} · Son Sıra: <strong class="tabular">${formatRank(r.latest)}</strong>${r.proj ? ` · 2027: ${formatRank(r.proj.low)}–${formatRank(r.proj.high)}` : ''}</div>
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                    ${r.isWinner ? `<span class="reachable-pill">${SF.check} Yerleşiyorsun</span>` : ''}
                    <span class="pill" style="background:var(--${r.tone}-soft);color:var(--${r.tone});font-weight:600;">${escapeHtml(r.label)}</span>
                  </div>
                </div>`,
              )
              .join('')}
          </div>`
        : ''}
    </div>

    <!-- Feature #8: Interactive Subject Net Boost -> Unlocked Preferences -->
    ${(() => {
      const boostSt = ui.subjectBoostScoreType || (SUBJECT_BOOST_PRESETS[primaryScoreType] ? primaryScoreType : 'SAY');
      const presets = SUBJECT_BOOST_PRESETS[boostSt] || SUBJECT_BOOST_PRESETS.SAY;
      const deltas = ui.subjectBoostDeltas || {};
      const boostRes = simulateSubjectNetBoost(state.programs, state.myNets, boostSt, deltas);
      const hasBoost = Object.values(deltas).some((v) => Number(v) > 0);
      return `<div class="panel panel-full">
        <div class="panel-title" style="flex-wrap:wrap;gap:8px;">
          <span>"Hangi Dersten +3 Net Hangi Bölümün Kilidini Açar?"</span>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <div class="segmented" role="tablist" aria-label="Ders kilidi puan türü">
              ${['SAY', 'EA', 'SÖZ', 'DİL']
                .map((st) => `<button class="seg-btn seg-btn-sm ${boostSt === st ? 'active' : ''}" data-boost-st="${st}">${st}</button>`)
                .join('')}
            </div>
            ${hasBoost ? `<button class="btn btn-sm" id="resetSubjectBoostBtn" type="button">Sıfırla</button>` : ''}
          </div>
        </div>
        <p style="font-size:12.5px;color:var(--text-secondary);margin:0 0 12px;">Ders butonlarına dokunarak mevcut netlerinin üstüne ekleme yap; hangi tercihlerinin anında <strong>Yerleşir</strong> bandına geçtiğini gör.</p>
        <div class="subject-boost-grid">
          ${presets
            .map((pr) => {
              const added = Number(deltas[pr.key]) || 0;
              return `<button class="subject-boost-chip ${added > 0 ? 'active' : ''}" type="button" data-boost-key="${escapeHtml(pr.key)}" data-boost-step="${pr.step}">
                <span>${escapeHtml(pr.label)}</span>
                <strong class="tabular">${added > 0 ? `+${added} net` : `+${pr.step}`}</strong>
              </button>`;
            })
            .join('')}
        </div>
        ${boostRes
          ? `<div class="subject-boost-summary">
              <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
                <div>
                  <div style="font-size:11px;color:var(--text-tertiary);font-weight:600;text-transform:uppercase;">Baz Sıralama (${boostSt})</div>
                  <strong class="tabular" style="font-size:16px;">${formatRank(boostRes.baseRank)}</strong>
                </div>
                <span style="font-size:18px;color:var(--accent);font-weight:700;">→</span>
                <div>
                  <div style="font-size:11px;color:var(--text-tertiary);font-weight:600;text-transform:uppercase;">Yeni Tahmini Sıralama</div>
                  <strong class="tabular" style="font-size:17px;color:${boostRes.rankGain > 0 ? 'var(--green)' : 'var(--text)'};">${formatRank(boostRes.boostedRank)}</strong>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                ${boostRes.totalAdded > 0
                  ? `<span class="pill pill-accent tabular">+${boostRes.totalAdded} net (+${boostRes.scoreGain} puan)</span>
                     <span class="pill pill-risk-guvenli tabular">${boostRes.rankGain > 0 ? `${formatRank(boostRes.rankGain)} sıra yükseliş` : 'Sıra sabit'}</span>`
                  : `<span style="font-size:12.5px;color:var(--text-tertiary);">Bir ders seçerek simülasyonu başlat</span>`}
              </div>
            </div>
            ${boostRes.newlyUnlocked.length
              ? `<div class="quota-alert-good" style="margin-bottom:10px;">
                   ${SF.lockOpen} Bu net artışı ile <strong>${boostRes.newlyUnlocked.length} yeni tercihin</strong> kilidi açıldı:
                   ${boostRes.newlyUnlocked.map((r) => `<strong>#${r.order} ${escapeHtml(r.program.university)} (${escapeHtml(r.program.department)})</strong>`).join(', ')}
                 </div>`
              : hasBoost
                ? `<div style="font-size:12.5px;color:var(--text-secondary);">
                     ${boostRes.boostedWinner ? `Mevcut en iyi yerleşim: <strong>#${boostRes.boostedWinner.order} ${escapeHtml(boostRes.boostedWinner.program.university)} — ${escapeHtml(boostRes.boostedWinner.program.department)}</strong>. Bir üst sırayı açmak için biraz daha net ekleyebilirsin.` : 'Henüz yeni bir bölümün kilidi açılmadı — birkaç net daha ekleyerek dene.'}
                   </div>`
                : ''}`
          : `<div style="font-size:12.5px;color:var(--text-tertiary);">Net simülasyonu için üst çubuktaki <strong>Netlerim</strong> penceresinden TYT/AYT netlerini gir.</div>`}
      </div>`;
    })()}

    <div class="panel panel-full">
      <div class="panel-title">
        <span>"Ne Olursa?" Net & Sıralama Simülatörü</span>
        <span class="pill pill-accent tabular">Tahmini Yeni Sıralaman: <strong id="simRankRollVal" data-roll-val="${simulatedRank}">${formatRank(simulatedRank)}</strong>${improvedBy > 0 ? ` (+${formatRank(improvedBy)} sıra öne)` : ''}</span>
      </div>

      <div class="sim-grid">
        <div class="sim-slider-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>TYT Net Artışı</strong>
            <span class="pill pill-accent tabular">+${ui.simTytBoost} net</span>
          </div>
          <input id="simTytSlider" class="apple-slider" type="range" min="0" max="25" step="1" value="${ui.simTytBoost}" />
          <span style="font-size:12px;color:var(--text-tertiary);">TYT'de her +1 net ortalama ~%1,9 sıralama avantajı sağlar.</span>
        </div>

        <div class="sim-slider-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>AYT Net Artışı</strong>
            <span class="pill pill-risk-guvenli tabular">+${ui.simAytBoost} net</span>
          </div>
          <input id="simAytSlider" class="apple-slider" type="range" min="0" max="25" step="1" value="${ui.simAytBoost}" />
          <span style="font-size:12px;color:var(--text-tertiary);">AYT'de her +1 net ortalama ~%4,4 sıralama avantajı sağlar (en yüksek kaldıraç).</span>
        </div>
      </div>

      ${unlockedCount
        ? `<div class="quota-alert-good" style="margin-bottom:14px;">Bu artışla listendeki <strong>${unlockedCount}</strong> bölüm bir üst güven bandına geçiyor!</div>`
        : `<div style="font-size:13px;color:var(--text-secondary);margin-bottom:12px;">Sürgüleri sağa çekerek hangi <strong>Hayal</strong> bölümlerinin <strong>Hedef</strong>'e açıldığını canlı izle.</div>`}

      <div class="sim-unlock-list">
        ${evaluated
          .map(
            (e) => `<div class="sim-unlock-row ${e.upgraded ? 'upgraded' : ''}">
              <div style="min-width:0;">
                <strong style="font-size:13.5px;">${escapeHtml(e.p.department)}</strong>
                <div style="font-size:12px;color:var(--text-secondary);">${escapeHtml(e.p.university)} · Son Sıra: <strong class="tabular">${formatRank(e.p.latestRank)}</strong></div>
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                <span class="pill pill-risk-${e.before}">${RISK_META[e.before].label}</span>
                ${e.upgraded ? `<span style="font-weight:700;color:var(--green);">→</span><span class="pill pill-risk-${e.after}">${RISK_META[e.after].label}</span>` : ''}
              </div>
            </div>`,
          )
          .join('')}
      </div>
    </div>
  `;
}

function parseExamDateToTimestamp(ex) {
  const raw = String(ex?.examDate || '').trim();
  if (raw) {
    // DD.MM.YYYY or DD/MM/YYYY or DD-MM-YYYY
    const dmy = raw.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})$/);
    if (dmy) {
      const dd = Number(dmy[1]);
      const mm = Number(dmy[2]) - 1;
      const yy = Number(dmy[3]) < 100 ? 2000 + Number(dmy[3]) : Number(dmy[3]);
      const ts = new Date(yy, mm, dd).getTime();
      if (Number.isFinite(ts)) return ts;
    }
    // YYYY-MM-DD
    const iso = raw.match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})/);
    if (iso) {
      const ts = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3])).getTime();
      if (Number.isFinite(ts)) return ts;
    }
  }
  const fallback = Date.parse(ex?.importedAt || ex?.addedAt || '');
  return Number.isFinite(fallback) ? fallback : 0;
}

function getExamSubjectEntries(ex) {
  if (!ex) return [];
  if (ex.examType === 'TYT' && ex.tyt) {
    return [
      { key: 'turkce', label: 'Türkçe', short: 'Tür', val: ex.tyt.turkce },
      { key: 'matematik', label: 'Matematik', short: 'Mat', val: ex.tyt.matematik },
      { key: 'sosyal', label: 'Sosyal', short: 'Sos', val: ex.tyt.sosyal },
      { key: 'fen', label: 'Fen', short: 'Fen', val: ex.tyt.fen },
    ].filter((s) => s.val !== null && s.val !== undefined && Number.isFinite(Number(s.val)));
  }
  if (ex.examType === 'AYT' && ex.ayt) {
    return [
      { key: 'matematik', label: 'AYT Matematik', short: 'Mat', val: ex.ayt.matematik },
      { key: 'fizik', label: 'Fizik', short: 'Fiz', val: ex.ayt.fizik },
      { key: 'kimya', label: 'Kimya', short: 'Kim', val: ex.ayt.kimya },
      { key: 'biyoloji', label: 'Biyoloji', short: 'Biy', val: ex.ayt.biyoloji },
      { key: 'edebiyat', label: 'Edebiyat', short: 'Edb', val: ex.ayt.edebiyat },
      { key: 'tarih1', label: 'Tarih-1', short: 'Tar1', val: ex.ayt.tarih1 },
      { key: 'cografya1', label: 'Coğrafya-1', short: 'Coğ1', val: ex.ayt.cografya1 },
    ].filter((s) => s.val !== null && s.val !== undefined && Number.isFinite(Number(s.val)));
  }
  return [];
}

function moveExamHistoryStep(index, delta) {
  const list = state.examHistory || [];
  const next = index + delta;
  if (index < 0 || next < 0 || next >= list.length) return;
  const [item] = list.splice(index, 1);
  list.splice(next, 0, item);
  saveState();
  playHapticTick('step');
  renderAll();
}

function sortExamHistoryByDate() {
  if (!Array.isArray(state.examHistory) || state.examHistory.length < 2) return;
  state.examHistory.sort((a, b) => parseExamDateToTimestamp(b) - parseExamDateToTimestamp(a));
  saveState();
  playHapticTick('commit');
  renderAll();
  showToast('Denemeler en yeniden en eskiye tarihe göre dizildi.', 'success');
}

function applyExamHistoryRecord(index) {
  const ex = state.examHistory?.[index];
  if (!ex) return;
  if (ex.examType === 'TYT' && ex.tyt) {
    state.myNets.tyt = { ...state.myNets.tyt, ...ex.tyt };
  }
  if (ex.examType === 'AYT' && ex.ayt) {
    for (const [k, v] of Object.entries(ex.ayt)) {
      if (v !== null && v !== undefined) state.myNets.ayt[k] = v;
    }
  }
  saveState();
  playHapticTick('commit');
  renderAll();
  if (ui.drawerCode) renderDrawer();
  showToast(`${ex.examName} aktif netlerin olarak uygulandı.`, 'success');
}

async function editExamHistoryRecord(index) {
  const ex = state.examHistory?.[index];
  if (!ex) return;
  const res = await applePrompt({
    title: 'Denemeyi Düzenle',
    fields: [
      { id: 'name', label: 'Deneme Adı', value: ex.examName || '', placeholder: 'Örn: 3D TYT Deneme 4' },
      { id: 'date', label: 'Tarih', value: ex.examDate || '', placeholder: 'Örn: 25.11.2026' },
      { id: 'total', label: 'Toplam Net', value: ex.total !== null && ex.total !== undefined ? String(ex.total) : '', placeholder: 'Örn: 82.5' },
      { id: 'rank', label: 'Kurum Sırası (opsiyonel)', value: ex.institutionRank ? String(ex.institutionRank) : '', placeholder: 'Örn: 14' },
    ],
    confirmLabel: 'Kaydet',
  });
  if (!res) return;
  if (res.name?.trim()) ex.examName = res.name.trim();
  if (res.date !== undefined) ex.examDate = res.date.trim() || ex.examDate;
  const parsedTotal = Number(String(res.total || '').replace(',', '.'));
  if (res.total?.trim() && Number.isFinite(parsedTotal)) ex.total = Number(parsedTotal.toFixed(2));
  const parsedRank = Number(res.rank);
  if (res.rank?.trim() && Number.isFinite(parsedRank) && parsedRank > 0) ex.institutionRank = Math.round(parsedRank);
  else if (res.rank !== undefined && !res.rank.trim()) ex.institutionRank = null;
  saveState();
  playHapticTick('commit');
  renderAll();
  showToast('Deneme bilgileri güncellendi.', 'success');
}

function deleteExamHistoryRecord(index) {
  const ex = state.examHistory?.[index];
  if (!ex) return;
  pushUndoSnapshot('Deneme Sil', state);
  state.examHistory.splice(index, 1);
  saveState();
  playHapticTick('step');
  renderAll();
  showUndoToast(`"${ex.examName}" silindi.`);
}

async function handleProgressionPdfBatch(fileList, examType) {
  if (!requirePro('Kurum Deneme PDF Otomatik Okuyucu')) return;
  const files = Array.from(fileList || []).filter((f) => f && (/\.pdf$/i.test(f.name) || f.type === 'application/pdf'));
  if (!files.length) return;
  const statusEl = document.getElementById('progPdfStatus');
  const studentName =
    document.getElementById('progPdfStudentName')?.value.trim() ||
    state.studentName ||
    authUser?.displayName ||
    '';
  state.studentName = studentName;
  state.examHistory = state.examHistory || [];

  const parsedList = [];
  const failures = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (statusEl) {
      statusEl.innerHTML = `<div class="info-banner">${examType} PDF taranıyor (${i + 1}/${files.length}): <strong>${escapeHtml(file.name)}</strong>...</div>`;
    }
    try {
      const parsed = await parseExamPdfFile(file, { examType, studentName });
      parsedList.push(parsed);
    } catch (err) {
      failures.push(`${file.name}: ${err.message || 'Okunamadı'}`);
    }
  }

  if (parsedList.length) {
    if (statusEl) statusEl.innerHTML = '';
    const confirmed = await openPdfReviewModal(parsedList, { failures, playHapticFn: playHapticTick });
    if (!confirmed || !confirmed.length) return;

    confirmed.forEach((item, i) => {
      state.examHistory.unshift({
        id: `ex-${Date.now()}-${i}`,
        examType,
        examName: item.examName,
        examDate: item.examDate,
        institutionRank: item.institutionRank ?? null,
        totalParticipants: item.totalParticipants ?? null,
        tyt: item.tyt || null,
        ayt: item.ayt || null,
        total: item.total,
        importedAt: new Date().toISOString(),
      });
    });

    if (state.examHistory.length > 60) state.examHistory.length = 60;

    const latest = confirmed[confirmed.length - 1];
    if (examType === 'TYT' && latest.tyt) {
      state.myNets.tyt = { ...state.myNets.tyt, ...latest.tyt };
    } else if (examType === 'AYT' && latest.ayt) {
      for (const [k, v] of Object.entries(latest.ayt)) {
        if (v !== null && v !== undefined) state.myNets.ayt[k] = v;
      }
    }
    ui.progressionType = examType;
    ui.examCmpA = null;
    ui.examCmpB = null;
    const lastRankTxt = latest.institutionRank
      ? ` · Kurum Sırası: #${latest.institutionRank}${latest.totalParticipants ? `/${latest.totalParticipants}` : ''}`
      : '';
    const msg =
      confirmed.length === 1
        ? `✓ ${studentName} kaydedildi (${latest.examName}) · Toplam ${formatNet(latest.total)} net${lastRankTxt}`
        : `✓ ${confirmed.length}/${files.length} ${examType} PDF onaylandı · Son deneme (${latest.examName}: ${formatNet(latest.total)} net) aktif edildi.`;
    ui.progPdfMessageHtml =
      `<div class="quota-alert-good">${escapeHtml(msg)}</div>` +
      (failures.length ? `<div class="error-banner" style="margin-top:6px;">${failures.map(escapeHtml).join('<br/>')}</div>` : '');
    saveState();
    renderAll();
    if (ui.drawerCode) renderDrawer();
    playHapticTick('commit');
    showToast(
      confirmed.length > 1 ? `${confirmed.length} ${examType} PDF'i kaydedildi!` : `${examType} denemen onaylanıp eklendi!`,
      'success',
    );
  } else if (failures.length) {
    ui.progPdfMessageHtml = `<div class="error-banner">${failures.map(escapeHtml).join('<br/>')}</div>`;
    if (statusEl) statusEl.innerHTML = ui.progPdfMessageHtml;
  }
}

function renderProgressionPanel() {
  const est = estimateYksRankFromNets(state.myNets);
  const reachableCount = est ? state.programs.filter((p) => isProgramCurrentlyReachable(p, est)).length : 0;
  const scoreTypes = ['SAY', 'EA', 'SÖZ', 'DİL'].filter((k) => est?.[k]);

  const topProg = state.programs[0];
  const topNet0 = topProg?.nets?.[0];
  const targetNet =
    ui.progressionType === 'TYT'
      ? topNet0?.tytTotal ?? null
      : topProg?.scoreType === 'DİL'
        ? topNet0?.ydt ?? null
        : topNet0?.aytTotal ?? null;
  const targetLabel = topProg ? `${topProg.university}` : '';

  const allExams = state.examHistory || [];
  const typedNewestFirst = allExams.filter((e) => e.examType === ui.progressionType && Number.isFinite(Number(e.total)));
  const typedChrono = [...typedNewestFirst].reverse();
  const overallDelta =
    typedChrono.length >= 2
      ? Number((Number(typedChrono[typedChrono.length - 1].total) - Number(typedChrono[0].total)).toFixed(2))
      : null;

  const leverage = analyzeSubjectLeverage(state.myNets, allExams, topProg, state.targetRank);
  const prs = computeExamPersonalRecords(allExams);
  const hasPrs = Boolean(prs.bestTyt || prs.bestAyt || prs.bestInstRank);

  // Exam-to-Exam Side-by-Side Comparison (Oldest/Previous = A, Newer = B)
  let cmpHtml = '';
  if (typedNewestFirst.length >= 2) {
    const defaultB = typedNewestFirst[0];
    const defaultA = typedNewestFirst[1];
    const exB = typedNewestFirst.find((x) => x.id === ui.examCmpB) || defaultB;
    const exA = typedNewestFirst.find((x) => x.id === ui.examCmpA && x.id !== exB.id) || (defaultA.id === exB.id ? typedNewestFirst[0] : defaultA);

    const netDiff = Number((Number(exB.total) - Number(exA.total)).toFixed(2));
    const rankDiff =
      exA.institutionRank && exB.institutionRank
        ? Number(exA.institutionRank) - Number(exB.institutionRank) // positive = improved rank!
        : null;

    const subsA = new Map(getExamSubjectEntries(exA).map((s) => [s.key, s]));
    const subsB = new Map(getExamSubjectEntries(exB).map((s) => [s.key, s]));
    const allSubKeys = [...new Set([...subsA.keys(), ...subsB.keys()])];

    const subCardsHtml = allSubKeys.length
      ? `<div class="exam-cmp-subjects">
          ${allSubKeys
            .map((k) => {
              const a = subsA.get(k);
              const b = subsB.get(k);
              const label = b?.label || a?.label || k;
              const vA = a ? Number(a.val) : null;
              const vB = b ? Number(b.val) : null;
              const diff = vA !== null && vB !== null ? Number((vB - vA).toFixed(2)) : null;
              const tone = diff === null ? 'neutral' : diff > 0 ? 'pos' : diff < 0 ? 'neg' : 'neutral';
              const arrow = diff > 0 ? '▲' : diff < 0 ? '▼' : '•';
              return `<div class="exam-cmp-sub-tile tone-${tone}">
                <div class="exam-cmp-sub-top">
                  <span>${escapeHtml(label)}</span>
                  ${diff !== null ? `<span class="${diff >= 0 ? 'net-delta-pos' : 'net-delta-neg'} tabular">${formatSignedNet(diff)} ${arrow}</span>` : ''}
                </div>
                <div class="exam-cmp-sub-vals tabular">
                  <span style="color:var(--text-tertiary);">${vA !== null ? formatNet(vA) : '—'}</span>
                  <span style="opacity:0.45;">→</span>
                  <strong>${vB !== null ? formatNet(vB) : '—'}</strong>
                </div>
              </div>`;
            })
            .join('')}
        </div>`
      : `<div style="font-size:12.5px;color:var(--text-tertiary);">Bu iki denemede ders kırılımı bulunmuyor; yalnızca toplam net kıyaslanıyor.</div>`;

    cmpHtml = `
      <div class="exam-cmp-selectors">
        <label class="exam-cmp-sel-box">
          <span>Önceki Deneme (A)</span>
          <select id="examCmpASelect" class="select">
            ${typedNewestFirst
              .map(
                (ex) => `<option value="${escapeHtml(ex.id)}" ${ex.id === exA.id ? 'selected' : ''}>${escapeHtml(ex.examName)} (${formatNet(ex.total)} net${ex.examDate ? ` · ${escapeHtml(ex.examDate)}` : ''})</option>`,
              )
              .join('')}
          </select>
        </label>
        <div class="exam-cmp-vs" aria-hidden="true">→</div>
        <label class="exam-cmp-sel-box">
          <span>Yeni Deneme (B)</span>
          <select id="examCmpBSelect" class="select">
            ${typedNewestFirst
              .map(
                (ex) => `<option value="${escapeHtml(ex.id)}" ${ex.id === exB.id ? 'selected' : ''}>${escapeHtml(ex.examName)} (${formatNet(ex.total)} net${ex.examDate ? ` · ${escapeHtml(ex.examDate)}` : ''})</option>`,
              )
              .join('')}
          </select>
        </label>
      </div>

      <div class="exam-cmp-headline tabular">
        <div class="exam-cmp-kpi">
          <span>Toplam ${escapeHtml(ui.progressionType)} Net Değişimi</span>
          <div class="exam-cmp-kpi-row">
            <strong>${formatNet(exA.total)} → <span id="examCmpNewNetRoll" data-roll-val="${Number(exB.total)}">${formatNet(exB.total)}</span></strong>
            <span id="examCmpDeltaRoll" data-roll-val="${netDiff}" data-roll-arrow="${netDiff > 0 ? '▲' : netDiff < 0 ? '▼' : ''}" class="${netDiff >= 0 ? 'net-delta-pos' : 'net-delta-neg'}">${formatSignedNet(netDiff)} net ${netDiff > 0 ? '▲' : netDiff < 0 ? '▼' : ''}</span>
          </div>
        </div>
        ${rankDiff !== null
          ? `<div class="exam-cmp-kpi">
              <span>Kurum Sırası Değişimi</span>
              <div class="exam-cmp-kpi-row">
                <strong>#${exA.institutionRank} → #${exB.institutionRank}</strong>
                <span class="${rankDiff >= 0 ? 'net-delta-pos' : 'net-delta-neg'}">${rankDiff > 0 ? `+${rankDiff} sıra yükseldi ▲` : rankDiff < 0 ? `${Math.abs(rankDiff)} sıra geriledi ▼` : 'Aynı sıra'}</span>
              </div>
            </div>`
          : ''}
      </div>
      ${subCardsHtml}
    `;
  } else if (typedNewestFirst.length === 1) {
    const only = typedNewestFirst[0];
    const subs = getExamSubjectEntries(only);
    cmpHtml = `
      <div class="exam-cmp-single">
        <div style="font-size:13px;color:var(--text-secondary);">
          <strong>${escapeHtml(only.examName)}</strong> (${formatNet(only.total)} net${only.institutionRank ? ` · Kurum #${only.institutionRank}` : ''}) kayıtlı.
          Artış ve azalışları karşılaştırmak için 2. bir ${escapeHtml(ui.progressionType)} deneme PDF'i yükle.
        </div>
        ${subs.length
          ? `<div class="exam-cmp-subjects" style="margin-top:10px;">
              ${subs
                .map(
                  (s) => `<div class="exam-cmp-sub-tile">
                    <div class="exam-cmp-sub-top"><span>${escapeHtml(s.label)}</span></div>
                    <div class="exam-cmp-sub-vals tabular"><strong>${formatNet(s.val)} net</strong></div>
                  </div>`,
                )
                .join('')}
            </div>`
          : ''}
      </div>`;
  } else {
    cmpHtml = `<div class="chart-empty">Henüz kayıtlı ${escapeHtml(ui.progressionType)} denemen yok. Yukarıdan kurum sıralı PDF'ini yüklediğinde ders bazlı artış/azalışlar burada otomatik çıkar.</div>`;
  }

  // Filtered Exam History Manager List (with delta vs next older exam of same type!)
  const visibleExams = allExams
    .map((ex, idx) => ({ ex, idx }))
    .filter(({ ex }) => ui.examListFilter === 'ALL' || ex.examType === ui.examListFilter);

  const findPrevSameType = (curIdx, examType) => {
    for (let j = curIdx + 1; j < allExams.length; j++) {
      if (allExams[j].examType === examType && Number.isFinite(Number(allExams[j].total))) return allExams[j];
    }
    return null;
  };

  const topicStats = computeTopicStats(state.topicProgress);
  const proLocked = isProFeatureLocked();
  const fitnessRingsHtml = renderWeeklyFitnessRingsCardHtml(allExams, topicStats, {
    editGoalsOpen: ui.weeklyRingsEditOpen,
    proLocked,
  });

  return `
    <!-- 0. Apple Fitness-Style Weekly YKS Activity Rings (v181) -->
    ${fitnessRingsHtml}

    <!-- 1. Direct Institution PDF Upload & Quick Manual Entry -->
    <div class="panel panel-full exam-upload-hero">
      <div class="panel-title" style="flex-wrap:wrap;gap:10px;">
        <div>
          <span style="display:inline-flex;align-items:center;gap:6px;">Kurum Deneme PDF Yükle ${renderProBadgeHtml({ compact: true })}</span>
          <div style="font-size:12.5px;font-weight:450;color:var(--text-secondary);margin-top:2px;">Dershaneden gelen sıralı PDF'i seç; adın, netlerin ve kurum sıran otomatik işlenir.</div>
        </div>
        <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
          <button class="btn btn-soft btn-sm" type="button" id="toggleQuickExamBtn">${ui.quickExamFormOpen ? 'Kapat' : `+ Elle Deneme Ekle${proLocked && allExams.length >= 3 ? ' PRO' : ''}`}</button>
          <button class="btn btn-sm" type="button" id="progOpenNetsBtn">Netlerim &amp; OBP</button>
        </div>
      </div>

      <div class="exam-pdf-name-row">
        <label class="field-label" for="progPdfStudentName" style="margin:0;">PDF'de Aranacak Ad Soyad / Öğrenci No</label>
        <input id="progPdfStudentName" class="input" type="text" value="${escapeHtml(state.studentName || authUser?.displayName || '')}" placeholder="Örn: Adın Soyadın" />
      </div>

      <div class="pdf-upload-grid">
        <label class="pdf-drop-card" id="progTytPdfDrop">
          ${SF.upload}
          <strong>TYT Kurum PDF Yükle</strong>
          <span>Tekli veya çoklu PDF seç / sürükle-bırak</span>
          <input type="file" id="progTytPdfInput" accept="application/pdf,.pdf" multiple style="display:none;" />
        </label>
        <label class="pdf-drop-card" id="progAytPdfDrop">
          ${SF.upload}
          <strong>AYT Kurum PDF Yükle</strong>
          <span>Tekli veya çoklu PDF seç / sürükle-bırak</span>
          <input type="file" id="progAytPdfInput" accept="application/pdf,.pdf" multiple style="display:none;" />
        </label>
      </div>

      <div id="progPdfStatus" style="margin-top:10px;">${ui.progPdfMessageHtml || ''}</div>

      ${ui.quickExamFormOpen
        ? `<div style="margin-top:12px;padding-top:12px;border-top:0.5px solid var(--separator-subtle);">
            ${renderQuickExamBarHtml(ui.progressionType, computeWeeklyPaceAndEta(allExams, ui.progressionType, targetNet))}
          </div>`
        : ''}
    </div>

    <!-- 2. Side-by-Side Exam Comparison (Artış & Azalış) -->
    <div class="panel panel-full">
      <div class="panel-title" style="flex-wrap:wrap;gap:10px;">
        <div>
          <span>Deneme Karşılaştırma · Artış &amp; Azalış</span>
          ${overallDelta !== null
            ? `<span class="${overallDelta >= 0 ? 'net-delta-pos' : 'net-delta-neg'} tabular" style="margin-left:8px;">Toplam ${formatSignedNet(overallDelta)} net (${typedChrono.length} deneme)</span>`
            : ''}
        </div>
        <div class="segmented" role="tablist" aria-label="Sınav türü">
          <button class="seg-btn seg-btn-sm ${ui.progressionType === 'TYT' ? 'active' : ''}" data-prog-type="TYT">TYT</button>
          <button class="seg-btn seg-btn-sm ${ui.progressionType === 'AYT' ? 'active' : ''}" data-prog-type="AYT">AYT</button>
        </div>
      </div>
      ${cmpHtml}
    </div>

    <!-- 3. Net Progression Chart (Total Net | Institution Rank | Subject), PRs & Estimated YKS Rank -->
    <div class="panel panel-full">
      <div class="panel-title" style="flex-wrap:wrap;gap:10px;">
        <span>${escapeHtml(ui.progressionType)} Gelişim Grafiği &amp; Rekorlar</span>
        <div class="segmented" role="tablist" aria-label="Grafik ölçütü">
          <button type="button" class="seg-btn seg-btn-sm ${ui.progressionMetric === 'total' ? 'active' : ''}" data-prog-metric="total">Toplam Net</button>
          <button type="button" class="seg-btn seg-btn-sm ${ui.progressionMetric === 'rank' ? 'active' : ''}" data-prog-metric="rank">Kurum Sırası</button>
          <button type="button" class="seg-btn seg-btn-sm ${ui.progressionMetric === 'subject' ? 'active' : ''}" data-prog-metric="subject">Ders Bazlı${renderProBadgeHtml({ compact: true })}</button>
        </div>
      </div>

      ${ui.progressionMetric === 'subject'
        ? (() => {
            const subOpts =
              ui.progressionType === 'TYT'
                ? [
                    { key: 'turkce', label: 'Türkçe' },
                    { key: 'matematik', label: 'Matematik' },
                    { key: 'sosyal', label: 'Sosyal' },
                    { key: 'fen', label: 'Fen' },
                  ]
                : [
                    { key: 'matematik', label: 'AYT Mat' },
                    { key: 'fizik', label: 'Fizik' },
                    { key: 'kimya', label: 'Kimya' },
                    { key: 'biyoloji', label: 'Biyoloji' },
                    { key: 'edebiyat', label: 'Edebiyat' },
                    { key: 'tarih1', label: 'Tarih-1' },
                    { key: 'cografya1', label: 'Coğrafya-1' },
                  ];
            const activeSub = subOpts.some((s) => s.key === ui.progressionSubject) ? ui.progressionSubject : subOpts[0].key;
            return `<div class="prog-subject-pills" role="tablist" aria-label="Ders seçimi">
              ${subOpts
                .map(
                  (s) => `<button type="button" class="analysis-sub-chip ${activeSub === s.key ? 'active' : ''}" data-prog-subject="${s.key}">${s.label}</button>`,
                )
                .join('')}
            </div>`;
          })()
        : ''}

      ${est && scoreTypes.length
        ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;" class="tabular">
            ${scoreTypes.map((st) => `<span class="pill pill-accent">Tahmini ${st}: <strong>${formatRank(est[st].rank)}</strong></span>`).join('')}
            ${state.programs.length ? `<span class="pill pill-risk-guvenli">${reachableCount}/${state.programs.length} tercih açık</span>` : ''}
          </div>`
        : ''}

      ${hasPrs
        ? `<div class="pr-strip tabular" style="margin-bottom:14px;">
            <div class="pr-tile">
              <span>En Yüksek TYT (PR)</span>
              <strong>${prs.bestTyt ? `${formatNet(prs.bestTyt.total)} net` : '—'}</strong>
              <small>${escapeHtml(prs.bestTyt?.examName || 'TYT PDF bekleniyor')}</small>
            </div>
            <div class="pr-tile">
              <span>En Yüksek AYT (PR)</span>
              <strong>${prs.bestAyt ? `${formatNet(prs.bestAyt.total)} net` : '—'}</strong>
              <small>${escapeHtml(prs.bestAyt?.examName || 'AYT PDF bekleniyor')}</small>
            </div>
            <div class="pr-tile">
              <span>En İyi Kurum Sırası</span>
              <strong>${prs.bestInstRank ? `#${prs.bestInstRank.rank}${prs.bestInstRank.totalParticipants ? ` / ${prs.bestInstRank.totalParticipants}` : ''}` : '—'}</strong>
              <small>${escapeHtml(prs.bestInstRank?.examName || 'Sıralı PDF bekleniyor')}</small>
            </div>
          </div>`
        : ''}

      ${(() => {
        const thresholds = buildProgressionThresholds(state.programs, ui.progressionType);
        const subMap = {
          turkce: 'TYT Türkçe',
          matematik: ui.progressionType === 'TYT' ? 'TYT Matematik' : 'AYT Matematik',
          sosyal: 'TYT Sosyal',
          fen: 'TYT Fen',
          fizik: 'AYT Fizik',
          kimya: 'AYT Kimya',
          biyoloji: 'AYT Biyoloji',
          edebiyat: 'AYT Edebiyat',
          tarih1: 'AYT Tarih-1',
          cografya1: 'AYT Coğrafya-1',
        };
        const subKey =
          ui.progressionType === 'TYT' && !['turkce', 'matematik', 'sosyal', 'fen'].includes(ui.progressionSubject)
            ? 'matematik'
            : ui.progressionSubject || 'matematik';
        const chartHtml = renderExamProgressionChart(allExams, {
          examType: ui.progressionType,
          targetNet,
          targetLabel,
          thresholds,
          metricMode: ui.progressionMetric || 'total',
          subjectKey: subKey,
          subjectLabel: subMap[subKey] || subKey,
        });
        const unlockHtml = ui.progressionMetric === 'total' ? renderThresholdUnlockStripHtml(allExams, thresholds, ui.progressionType) : '';
        return `${chartHtml}${unlockHtml}`;
      })()}
    </div>

    <!-- 4. Full Exam Manager List (Reorder, Sort by Date, Edit, Apply, Delete) -->
    <div class="panel panel-full">
      <div class="panel-title" style="flex-wrap:wrap;gap:10px;">
        <span>Yüklenen Denemelerim (${allExams.length})</span>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <div class="segmented" role="tablist" aria-label="Deneme listesi filtresi">
            <button type="button" class="seg-btn seg-btn-sm ${ui.examListFilter === 'ALL' ? 'active' : ''}" data-exam-list-filter="ALL">Tümü</button>
            <button type="button" class="seg-btn seg-btn-sm ${ui.examListFilter === 'TYT' ? 'active' : ''}" data-exam-list-filter="TYT">TYT</button>
            <button type="button" class="seg-btn seg-btn-sm ${ui.examListFilter === 'AYT' ? 'active' : ''}" data-exam-list-filter="AYT">AYT</button>
          </div>
          ${allExams.length >= 2
            ? `<button type="button" class="btn btn-sm" id="sortExamsByDateBtn" title="Denemeleri tarihe göre yeniden eskiye diz">Tarihe Göre Diz</button>`
            : ''}
        </div>
      </div>

      ${visibleExams.length
        ? `<div class="exam-manager-list">
            ${visibleExams
              .map(({ ex, idx }) => {
                const prevSame = findPrevSameType(idx, ex.examType);
                const stepDiff =
                  prevSame && Number.isFinite(Number(ex.total)) && Number.isFinite(Number(prevSame.total))
                    ? Number((Number(ex.total) - Number(prevSame.total)).toFixed(2))
                    : null;
                const subs = getExamSubjectEntries(ex);
                return `<div class="exam-mgr-row">
                  <div class="exam-mgr-main">
                    <div class="exam-mgr-head">
                      <span class="exam-mgr-ord tabular">#${idx + 1}</span>
                      <span class="pill ${ex.examType === 'TYT' ? 'pill-accent' : 'pill-risk-guvenli'}">${escapeHtml(ex.examType)}</span>
                      <strong class="exam-mgr-name">${escapeHtml(ex.examName)}</strong>
                      ${stepDiff !== null
                        ? `<span class="${stepDiff >= 0 ? 'net-delta-pos' : 'net-delta-neg'} tabular">${formatSignedNet(stepDiff)} ${stepDiff > 0 ? '▲' : stepDiff < 0 ? '▼' : ''}</span>`
                        : ''}
                    </div>
                    <div class="exam-mgr-meta tabular">
                      <span>${escapeHtml(ex.examDate || ex.importedAt?.slice(0, 10) || 'Tarih yok')}</span>
                      <span>·</span>
                      <strong>${formatNet(ex.total)} net</strong>
                      ${ex.institutionRank ? `<span>·</span><span class="pill" style="padding:1px 7px;font-size:11px;">Kurum #${ex.institutionRank}${ex.totalParticipants ? ` / ${ex.totalParticipants}` : ''}</span>` : ''}
                    </div>
                    ${subs.length
                      ? `<div class="exam-mgr-subs tabular">
                          ${subs.map((s) => `<span>${escapeHtml(s.short)} <b>${formatNet(s.val)}</b></span>`).join('')}
                        </div>`
                      : ''}
                  </div>
                  <div class="exam-mgr-actions">
                    <div class="exam-mgr-order-btns">
                      <button type="button" class="btn btn-sm btn-icon" data-exam-up="${idx}" ${idx === 0 ? 'disabled' : ''} title="Yukarı taşı" aria-label="Yukarı taşı">${SF.up}</button>
                      <button type="button" class="btn btn-sm btn-icon" data-exam-down="${idx}" ${idx === allExams.length - 1 ? 'disabled' : ''} title="Aşağı taşı" aria-label="Aşağı taşı">${SF.down}</button>
                    </div>
                    <button type="button" class="btn btn-soft btn-sm" data-prog-apply-exam="${idx}" title="Bu denemenin netlerini aktif profil neti yap">Aktif Et</button>
                    <button type="button" class="btn btn-sm" data-prog-edit-exam="${idx}" title="Ad, tarih veya net düzenle">Düzenle</button>
                    <button type="button" class="btn btn-sm btn-icon btn-danger" data-prog-del-exam="${idx}" title="Denemeyi sil" aria-label="Sil">${SF.trash}</button>
                  </div>
                </div>`;
              })
              .join('')}
          </div>`
        : `<div class="chart-empty">Bu filtrede kayıtlı deneme bulunmuyor. Yukarıdan kurum PDF'ini yükleyebilir veya "+ Elle Deneme Ekle" kullanabilirsin.</div>`}
    </div>

    <!-- 5. Subject Weak Link & Leverage Analysis -->
    <div class="panel panel-full">
      <div class="panel-title" style="flex-wrap:wrap;gap:8px;">
        <span>Ders Bazlı Zayıf Halka &amp; Kaldıraç</span>
        <span style="font-size:12px;font-weight:500;color:var(--text-tertiary);">
          ${topProg ? `Referans: 1. Tercih (${escapeHtml(topProg.university)})` : '1. tercih ekleyince hedef farkı hesaplanır'}
        </span>
      </div>
      ${leverage.priority
        ? `<div class="quota-alert-warn" style="margin-bottom:12px;">
            <strong>En Yüksek Kaldıraç: ${escapeHtml(leverage.priority.label)}</strong> — Hedefinin <strong class="tabular">${formatNet(Math.abs(leverage.priority.gap))} net</strong> gerisindesin. Kapanırsa tahmini <strong class="tabular">+${formatRank(leverage.priority.rankGain)} sıra</strong> kazanç sağlar.
          </div>`
        : ''}
      ${leverage.subjects.length
        ? `<div class="subject-leverage-grid">
            ${leverage.subjects
              .map((s) => {
                const isPri = leverage.priority && leverage.priority.key === s.key;
                const gapHtml =
                  s.gap !== null
                    ? `<span class="${s.gap >= 0 ? 'net-delta-pos' : 'net-delta-neg'} tabular">${formatSignedNet(s.gap)} net</span>`
                    : '';
                return `<div class="subject-lev-card ${isPri ? 'priority' : ''}">
                  <div style="min-width:0;">
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      <strong style="font-size:13px;">${escapeHtml(s.label)}</strong>
                      ${gapHtml}
                    </div>
                    <div style="font-size:12px;color:var(--text-secondary);margin-top:3px;" class="tabular">
                      Sen: <strong>${s.current !== null ? formatNet(s.current) : '—'}</strong> / ${s.max}
                      ${s.target !== null ? ` · Hedef: <strong>${formatNet(s.target)}</strong>` : ''}
                    </div>
                    ${s.rankGain > 0 ? `<div style="font-size:11.5px;color:var(--amber);font-weight:600;margin-top:2px;" class="tabular">≈ +${formatRank(s.rankGain)} sıra</div>` : ''}
                  </div>
                  <div style="display:flex;flex-direction:column;align-items:flex-end;gap:3px;">
                    ${renderMiniNetSparkline(s.history)}
                    ${s.history.length >= 2 ? `<span style="font-size:10.5px;color:var(--text-tertiary);">${s.history.length} deneme</span>` : ''}
                  </div>
                </div>`;
              })
              .join('')}
          </div>`
        : `<div class="chart-empty">Ders bazlı kıyaslama için yukarıdan TYT veya AYT deneme PDF'ini yükle.</div>`}
    </div>
  `;
}

// ============================================================================
// Feature 2: "Sıralamamla Nereye Girerim?" Live YÖK Atlas Discovery Wizard
// ============================================================================
async function runDiscoverSearch() {
  const est = estimateYksRankFromNets(state.myNets);
  const pt = ui.discover.puanTuru || state.preferredScoreType || 'EA';
  const defaultRank = est?.[pt]?.rank || state.targetRank || 20000;
  const rank = Math.max(1, Math.round(Number(ui.discover.rank) || defaultRank));
  ui.discover.puanTuru = pt;
  ui.discover.rank = rank;
  ui.discover.loading = true;
  ui.discover.error = '';
  renderAll();

  try {
    const atlas = getCachedEaAtlas() || (await loadEaAtlas());
    const baseFilters = {
      scoreType: pt,
      depts: ui.discover.dept ? [ui.discover.dept] : [],
      cities: ui.discover.city ? [ui.discover.city] : [],
      uniTypes: ui.discover.uniTuru ? [ui.discover.uniTuru] : [],
      q: (ui.discover.q || '').trim(),
      sort: 'rank-asc',
    };

    const hayalMin = Math.max(1, Math.round(rank * 0.45));
    const hayalMax = Math.max(hayalMin + 1, Math.round(rank * 0.82));
    const hedefMin = Math.max(1, Math.round(rank * 0.82));
    const hedefMax = Math.max(hedefMin + 1, Math.round(rank * 1.25));
    const guvMin = Math.max(1, Math.round(rank * 1.25));
    const guvMax = Math.max(guvMin + 1, Math.round(rank * 2.15));

    const hayal = filterEaAtlasPrograms(atlas, { ...baseFilters, minRank: hayalMin, maxRank: hayalMax }).slice(0, 14);
    const hedef = filterEaAtlasPrograms(atlas, { ...baseFilters, minRank: hedefMin, maxRank: hedefMax }).slice(0, 14);
    const guvenli = filterEaAtlasPrograms(atlas, { ...baseFilters, minRank: guvMin, maxRank: guvMax }).slice(0, 14);

    ui.discover.bands = {
      usedRank: rank,
      hayal,
      hedef,
      guvenli,
    };
  } catch (err) {
    ui.discover.error = err.message || 'YÖK Atlas keşif sorgusu başarısız oldu.';
    ui.discover.bands = null;
  } finally {
    ui.discover.loading = false;
    renderAll();
  }
}

function formatDiscoverCityLabel(cityUpper) {
  return String(cityUpper || '')
    .toLocaleLowerCase('tr')
    .replace(/(^|\s|[-/])(\S)/g, (_, p1, p2) => p1 + p2.toLocaleUpperCase('tr'));
}

function renderDiscoverPanel() {
  const est = estimateYksRankFromNets(state.myNets);
  const pt = ui.discover.puanTuru || state.preferredScoreType || 'EA';
  const suggestedRank = ui.discover.rank || est?.[pt]?.rank || state.targetRank || 15000;
  const bands = ui.discover.bands;
  const atlas = getCachedEaAtlas();
  if (!atlas) {
    loadEaAtlas()
      .then(() => {
        if (ui.tab === 'analysis' && ui.analysisSubTab === 'discover') renderAll();
      })
      .catch(() => {});
  }

  const deptOptions = getScoreTypeAllDepts(atlas, pt);
  const cityOptions = atlas?.cities || ['İSTANBUL', 'ANKARA', 'İZMİR', 'BURSA', 'ESKİŞEHİR', 'ANTALYA', 'KOCAELİ', 'ADANA', 'KONYA', 'MERSİN'];
  const quickChips = getScoreTypeDeptRibbon(pt).filter((c) => c.id && c.id !== 'ALL').slice(0, 8);
  const scoreChoices = [
    { value: 'SAY', label: 'SAY' },
    { value: 'EA', label: 'EA' },
    { value: 'SÖZ', label: 'SÖZ' },
    { value: 'DİL', label: 'DİL' },
    { value: 'TYT', label: 'TYT (Önlisans)' },
  ];

  const renderBandCol = (title, riskKey, items, hint) => `
    <div class="discover-band-col">
      <div class="discover-band-head">
        <div>
          <span class="pill pill-risk-${riskKey}">${title}</span>
          <div style="font-size:11.5px;color:var(--text-tertiary);margin-top:4px;">${hint}</div>
        </div>
        <span class="tabular" style="font-size:12px;font-weight:700;color:var(--text-secondary);">${items.length}</span>
      </div>
      ${items.length
        ? items
            .map((item) => {
              const exists = state.programs.some((p) => p.code === item.code);
              return `<div class="discover-item">
                <div style="display:flex;align-items:center;gap:9px;min-width:0;">
                  ${renderAvatar(item)}
                  <div style="min-width:0;flex:1;">
                    <div style="font-weight:650;font-size:13px;line-height:1.25;">${escapeHtml(item.department)}</div>
                    <div style="font-size:11.5px;color:var(--text-secondary);">${escapeHtml(item.university)}</div>
                  </div>
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                  <div class="tabular" style="font-size:12px;">
                    <strong>${formatRank(item.latestRank)}</strong>
                    <span style="color:var(--text-tertiary);"> · ${escapeHtml(formatDiscoverCityLabel(item.city))} · ${escapeHtml(item.language || 'Türkçe')}</span>
                  </div>
                  <button class="btn btn-sm ${exists ? 'btn-soft' : 'btn-primary'}" data-disc-add="${escapeHtml(item.code)}" data-disc-risk="${riskKey}" style="height:27px;padding:0 10px;font-size:11.5px;">
                    ${exists ? `${SF.check} Var` : `${SF.plus} Ekle`}
                  </button>
                </div>
              </div>`;
            })
            .join('')
        : `<div style="font-size:12px;color:var(--text-tertiary);padding:8px 2px;">Bu bantta eşleşen bölüm bulunamadı.</div>`}
    </div>`;

  return `
    <div class="panel panel-full">
      <div class="panel-title" style="flex-wrap:wrap;gap:8px;">
        <div>
          <span>"Sıralamamla Nereye Girerim?" Bölüm Keşif Sihirbazı</span>
          <div style="font-size:12.5px;font-weight:400;color:var(--text-secondary);margin-top:2px;">
            21.493 resmi YÖK Atlas programı içinden sıralamana göre otomatik <strong>Hayal / Hedef / Güvenli</strong> bantları oluşturur.
          </div>
        </div>
        ${est?.[pt] ? `<span class="pill pill-accent tabular">Netlerinden tahmini ${pt}: ${formatRank(est[pt].rank)}</span>` : ''}
      </div>

      <form id="discoverForm" class="discover-form-grid" novalidate>
        <div>
          <label class="field-label" for="discPuan">Puan Türü</label>
          <select id="discPuan" class="select">
            ${scoreChoices.map((t) => `<option value="${t.value}" ${pt === t.value ? 'selected' : ''}>${t.label}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="field-label" for="discDept">Bölüm</label>
          <select id="discDept" class="select">
            <option value="" ${!ui.discover.dept ? 'selected' : ''}>Tüm ${escapeHtml(pt)} Bölümleri</option>
            ${deptOptions
              .map(
                (d) =>
                  `<option value="${escapeHtml(d.value)}" ${ui.discover.dept === d.value ? 'selected' : ''}>${escapeHtml(d.label)}${d.count ? ` (${d.count})` : ''}</option>`,
              )
              .join('')}
          </select>
        </div>
        <div>
          <label class="field-label" for="discCity">Şehir</label>
          <select id="discCity" class="select">
            <option value="" ${!ui.discover.city ? 'selected' : ''}>Tüm Şehirler (81 İl + KKTC)</option>
            ${cityOptions
              .map(
                (c) =>
                  `<option value="${escapeHtml(c)}" ${ui.discover.city === c ? 'selected' : ''}>${escapeHtml(formatDiscoverCityLabel(c))}</option>`,
              )
              .join('')}
          </select>
        </div>
        <div>
          <label class="field-label" for="discRank">Baz Sıralama</label>
          <input id="discRank" class="input tabular" type="number" inputmode="numeric" min="1" max="3500000" step="1" value="${escapeHtml(suggestedRank)}" />
        </div>
        <div>
          <label class="field-label" for="discUniType">Üniversite</label>
          <select id="discUniType" class="select">
            <option value="" ${!ui.discover.uniTuru ? 'selected' : ''}>Devlet + Vakıf</option>
            <option value="DEVLET" ${ui.discover.uniTuru === 'DEVLET' ? 'selected' : ''}>Sadece Devlet</option>
            <option value="VAKIF" ${ui.discover.uniTuru === 'VAKIF' ? 'selected' : ''}>Sadece Vakıf</option>
          </select>
        </div>
        <button class="btn btn-primary" type="submit" ${ui.discover.loading ? 'disabled' : ''}>
          ${ui.discover.loading ? 'Taranıyor...' : 'Önerileri Getir'}
        </button>
      </form>

      ${quickChips.length
        ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">
            ${quickChips
              .map(
                (chip) =>
                  `<button type="button" class="quick-chip ${ui.discover.dept === chip.id ? 'is-active' : ''}" data-disc-chip="${escapeHtml(chip.id)}">${escapeHtml(chip.label)}</button>`,
              )
              .join('')}
          </div>`
        : ''}

      ${ui.discover.error ? `<div class="error-banner" style="margin-top:14px;">${escapeHtml(ui.discover.error)}</div>` : ''}
      ${ui.discover.loading ? `<div style="margin-top:16px;">${renderShimmerSkeleton(4)}</div>` : ''}
      ${!ui.discover.loading && bands
        ? `<div class="discover-bands">
            ${renderBandCol('Hayal Bandı', 'hayal', bands.hayal, `${formatRank(Math.max(1, Math.round(bands.usedRank * 0.45)))} – ${formatRank(Math.round(bands.usedRank * 0.82))}`)}
            ${renderBandCol('Hedef Bandı', 'hedef', bands.hedef, `${formatRank(Math.round(bands.usedRank * 0.82))} – ${formatRank(Math.round(bands.usedRank * 1.25))}`)}
            ${renderBandCol('Güvenli Bandı', 'guvenli', bands.guvenli, `${formatRank(Math.round(bands.usedRank * 1.25))} – ${formatRank(Math.round(bands.usedRank * 2.15))}`)}
          </div>`
        : ''}
    </div>
  `;
}

function renderDecisionRankedListHtml(ranked) {
  return ranked
    .map((item, idx) => {
      const p = item.program;
      const b = item.breakdown;
      const tone = item.fitScore >= 75 ? 'var(--green)' : item.fitScore >= 55 ? 'var(--accent)' : 'var(--amber)';
      return `<div class="sim-unlock-row" style="cursor:pointer;" data-open-code="${escapeHtml(p.code)}">
        <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1;">
          <span class="mono" style="font-weight:700;color:var(--text-tertiary);width:26px;">#${String(idx + 1).padStart(2, '0')}</span>
          ${renderAvatar(p)}
          <div style="min-width:0;">
            <strong style="font-size:14px;">${escapeHtml(p.department)}</strong>
            <div style="font-size:12px;color:var(--text-secondary);">${escapeHtml(p.university)} · ${escapeHtml(p.city)} · <span class="tabular">${formatRank(p.latestRank)}</span></div>
            <div style="font-size:11.5px;color:var(--text-tertiary);margin-top:2px;" class="tabular">
              Sıra ${b.rankScore} · Kadro ${b.academicScore} · Dil ${b.languageScore} · Maliyet ${b.costScore} · Kişisel ${b.personalScore}
            </div>
          </div>
        </div>
        <span class="fit-score-pill tabular" style="color:${tone};">${item.fitScore}<span style="font-size:11px;font-weight:500;opacity:0.7;">/100</span></span>
      </div>`;
    })
    .join('');
}

function renderDecisionScorePanel() {
  const w = { ...DEFAULT_DECISION_WEIGHTS, ...(state.decisionWeights || {}) };
  const ranked = computeDecisionScores(state.programs, w, state.costSettings);
  const weightItems = [
    { key: 'rank', label: 'Sıralama & Prestij' },
    { key: 'academic', label: 'Kadro & Akreditasyon' },
    { key: 'language', label: 'Yabancı Dil' },
    { key: 'cost', label: 'Bütçe / Maliyet' },
    { key: 'personal', label: 'Yıldız & Artı/Eksi' },
  ];

  return `
    <div class="panel panel-full">
      <div class="panel-title" style="flex-wrap:wrap;gap:10px;">
        <div>
          <span>Ağırlıklı Kişisel Karar Skoru (Fit Score)</span>
          <div style="font-size:12.5px;font-weight:400;color:var(--text-secondary);margin-top:2px;">Senin için hangi kriter daha önemliyse ağırlığını artır; tüm tercihlerin 0–100 arası puanlansın.</div>
        </div>
        ${!ui.readOnlyShare
          ? `<button class="btn btn-primary btn-sm" id="applyDecisionOrderBtn">${SF.check} Tercih Sıramı Bu Skora Göre Diz</button>`
          : ''}
      </div>

      <div class="weights-grid">
        ${weightItems
          .map(
            (it) => `<div class="sim-slider-card">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:12.5px;">${it.label}</strong>
                <span class="pill pill-accent tabular" id="weightVal_${it.key}">${w[it.key]}</span>
              </div>
              <input class="apple-slider" type="range" min="0" max="50" step="5" value="${w[it.key]}" data-weight-key="${it.key}" />
            </div>`,
          )
          .join('')}
      </div>

      <div class="sim-unlock-list" id="decisionRankedList" style="margin-top:16px;">
        ${renderDecisionRankedListHtml(ranked)}
      </div>
    </div>
  `;
}

const examTimerState = loadExamTimerState();
let examTimerInterval = null;

function ensureExamTimerTicker() {
  if (examTimerInterval) return;
  examTimerInterval = setInterval(() => {
    if (!examTimerState.running) return;
    const rem = getEffectiveRemainingSec(examTimerState);
    if (rem <= 0) {
      examTimerState.running = false;
      examTimerState.endsAt = 0;
      examTimerState.remainingSec = 0;
      examTimerState.completed = true;
      saveExamTimerState(examTimerState);
      playTimerCompletionTone();
      playHapticTick('success');
      showToast('Sınav süresi doldu! Netlerini kaydedebilirsin.', 'success');
      if (ui.tab === 'analysis' && ui.analysisSubTab === 'timer') renderAll();
      return;
    }
    if (ui.tab === 'analysis' && ui.analysisSubTab === 'timer') {
      updateExamTimerLiveDom(examTimerState);
    }
  }, 1000);
}

const focusTimerState = createInitialFocusTimerState();
let focusTimerInterval = null;

function ensureFocusTimerTicker() {
  if (focusTimerInterval) return;
  focusTimerInterval = setInterval(() => {
    if (!focusTimerState.running) return;
    const mode = FOCUS_MODES.find((m) => m.id === focusTimerState.modeId) || FOCUS_MODES[0];
    const elapsedSec = getFocusElapsedSec(focusTimerState);
    if (!mode.stopwatch) {
      const targetMin = focusTimerState.phase === 'break' ? mode.breakMin : mode.workMin;
      const targetSec = targetMin * 60;
      if (elapsedSec >= targetSec) {
        focusTimerState.running = false;
        focusTimerState.startedAt = null;
        focusTimerState.elapsedBeforeMs = 0;
        if (focusTimerState.phase === 'work') {
          recordFocusSession({ subject: focusTimerState.subject, minutes: mode.workMin, mode: mode.id });
          focusTimerState.phase = 'break';
          playHapticTick('commit');
          showToast(`${focusTimerState.subject} · ${mode.workMin} dk odak tamamlandı! ${mode.breakMin} dk mola zamanı.`, 'success');
        } else {
          focusTimerState.phase = 'work';
          playHapticTick('commit');
          showToast('Mola bitti! Yeni odak oturumuna hazırsın.', 'info');
        }
        if (ui.tab === 'analysis' && ui.analysisSubTab === 'timer') renderAll();
        return;
      }
    }
    if (ui.tab === 'analysis' && ui.analysisSubTab === 'timer') {
      const targetMin = mode.stopwatch ? 0 : focusTimerState.phase === 'break' ? mode.breakMin : mode.workMin;
      const targetSec = targetMin * 60;
      const displaySec = mode.stopwatch ? elapsedSec : Math.max(0, targetSec - elapsedSec);
      const digitsEl = document.getElementById('pfClockDigits');
      if (digitsEl) digitsEl.textContent = formatClockMmSs(displaySec);
      const arcEl = document.getElementById('pfRingArc');
      if (arcEl) {
        const ratio = mode.stopwatch
          ? Math.min(1, (elapsedSec % 3600) / 3600)
          : targetSec > 0
            ? Math.min(1, elapsedSec / targetSec)
            : 0;
        const circ = 2 * Math.PI * 78;
        arcEl.setAttribute('stroke-dashoffset', (circ * (1 - ratio)).toFixed(2));
      }
      const saveBtn = document.getElementById('pfSaveSessionBtn');
      if (saveBtn && focusTimerState.phase === 'work' && elapsedSec >= 60) {
        saveBtn.disabled = false;
        saveBtn.innerHTML = `${SF_SYM.checkCircle} Kaydet (${Math.max(1, Math.round(elapsedSec / 60))} dk)`;
      }
    }
  }, 500);
}

function buildCompactPreferenceShareUrl() {
  if (!state.programs?.length) return '';
  const sc = getActiveScenario();
  const encoded = encodeListToShareParam({
    title: sc?.name || 'YKS 2027 Tercih Listesi',
    targetRank: state.targetRank,
    programs: state.programs.slice(0, 24),
  });
  const base = window.location.protocol.startsWith('http')
    ? `${window.location.origin}${window.location.pathname}`
    : 'https://tercihatlas.github.io/';
  return `${base}?list=${encoded}`;
}

function openCurrentListQrModal() {
  const shareUrl = buildCompactPreferenceShareUrl();
  if (!shareUrl) {
    showToast('QR kod paylaşmak için tercih listene en az 1 bölüm eklemelisin.', 'error');
    return;
  }
  playHapticTick('step');
  openPreferenceQrShareModal({
    shareUrl,
    programCount: Math.min(24, state.programs.length),
    studentName: state.studentName || authUser?.displayName || 'YKS 2027 Tercih Listem',
    playHapticFn: playHapticTick,
    showToastFn: showToast,
  });
}

function renderAnalysisView() {
  const headerHtml = renderGroupedAnalysisHeaderHtml(ui.analysisSubTab, state.programs.length);

  if (ui.analysisSubTab === 'calculator') {
    const hasMyNets = Boolean(estimateYksRankFromNets(state.myNets));
    return `${headerHtml}<section class="analysis-grid">${renderYksCalculatorPanel(state.yksCalculator, { hasMyNets })}${renderWhatIfSimulatorPanelHtml(state, ui.whatIfDeltas, { proLocked: isProFeatureLocked() })}</section>`;
  }

  if (ui.analysisSubTab === 'timer') {
    ensureExamTimerTicker();
    ensureFocusTimerTicker();
    return `${headerHtml}<section class="analysis-grid">${renderFocusPomodoroPanelHtml(focusTimerState)}${renderExamTimerPanelHtml(examTimerState, escapeHtml)}</section>`;
  }

  if (ui.analysisSubTab === 'progression') {
    return `${headerHtml}<section class="analysis-grid">${renderProgressionPanel()}</section>`;
  }

  if (ui.analysisSubTab === 'mistakes') {
    return `${headerHtml}<section class="analysis-grid">${renderErrorNotebookViewHtml({
      filterMode: ui.mistakeFilter,
      subjectFilter: ui.mistakeSubject,
      formOpen: ui.mistakeFormOpen,
      proLocked: isProFeatureLocked(),
    })}</section>`;
  }

  if (ui.analysisSubTab === 'topics') {
    return `${headerHtml}<section class="analysis-grid">${renderTopicTrackerViewHtml(state.topicProgress, {
      examFilter: ui.topicExamFilter,
      statusFilter: ui.topicStatusFilter,
      subjectFilter: ui.topicSubjectFilter,
    })}</section>`;
  }

  if (ui.analysisSubTab === 'discover') {
    return `${headerHtml}<section class="analysis-grid">${renderDiscoverPanel()}</section>`;
  }

  if (ui.analysisSubTab === 'timeline') {
    return `${headerHtml}<section class="analysis-grid">${renderReadinessChecklistHtml({ activeGroup: ui.readinessGroup })}${renderRoadmapPanelHtml(state)}${renderTimelineView(getTimelineReminderMap())}</section>`;
  }

  if (ui.analysisSubTab === 'cost') {
    return `${headerHtml}<section class="analysis-grid">${renderCostCalculator(state.programs, [], state.costSettings)}</section>`;
  }

  if (ui.analysisSubTab === 'map') {
    const atlas = getCachedEaAtlas();
    const mapPt = ui.trMapScoreType || state.preferredScoreType || 'EA';
    const savedSet = new Set(state.programs.map((item) => item.code));
    return `${headerHtml}${renderTurkeyRankMapViewHtml({
      atlas,
      scoreType: mapPt,
      dept: ui.trMapDept || 'ALL',
      selectedCityKey: ui.trMapSelectedCity || 'ISTANBUL',
      homeCity: state.homeCity || '',
      savedCodes: savedSet,
      escapeHtml,
    })}`;
  }

  if (!state.programs.length) {
    return `${headerHtml}<div class="empty-state">
      <h2>Analiz için program ekle</h2>
      <p>Listene eklediğin bölümlerin ÖSYM sağlık kontrolü, ağırlıklı karar skoru, kampüs haritası ve net simülatörü burada otomatik oluşur.</p>
      <button class="btn btn-primary" id="analysisAddBtn">${SF.plus} Program Ekle</button>
    </div>`;
  }

  if (ui.analysisSubTab === 'decision') {
    return `${headerHtml}<section class="analysis-grid">${renderDecisionScorePanel()}</section>`;
  }

  if (ui.analysisSubTab === 'simulator') {
    return `${headerHtml}<section class="analysis-grid">${renderSimulatorPanel()}</section>`;
  }

  const health = analyzePreferenceHealth(state.programs, state.targetRank);
  const orderAudit = auditPreferenceOrder(state.programs, state.targetRank);
  const scoreTone = health.score >= 80 ? 'green' : health.score >= 60 ? 'amber' : 'rose';
  const total = state.programs.length;

  const countBy = (fn) => {
    const map = new Map();
    for (const p of state.programs) {
      const k = fn(p) || 'Diğer';
      map.set(k, (map.get(k) || 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  };

  const cities = countBy((p) => p.city);
  const uniTypes = countBy((p) => p.universityType);
  const languages = countBy((p) => p.language);
  const risks = ['hayal', 'hedef', 'guvenli'].map((rk) => ({
    label: RISK_META[rk].label,
    color: rk === 'hayal' ? 'var(--rose)' : rk === 'hedef' ? 'var(--accent)' : 'var(--green-bright)',
    count: state.programs.filter((p) => p.risk === rk).length,
  }));

  const renderDist = (entries, color = 'var(--accent)') =>
    `<div class="dist-bar-list">
      ${entries
        .map(
          ([label, count]) => `<div class="dist-row">
            <div class="dist-row-head"><span>${escapeHtml(label)}</span><span class="tabular" style="color:var(--text-secondary)">${count} · %${Math.round((count / total) * 100)}</span></div>
            <div class="bar-track"><div class="bar-fill" style="width:${(count / total) * 100}%;background:${color};"></div></div>
          </div>`,
        )
        .join('')}
    </div>`;

  return `${headerHtml}<section class="analysis-grid">
    <!-- Unified Apple Health & Order Audit Card -->
    <div class="panel panel-full">
      <div class="health-panel-head">
        <div>
          <h3 class="panel-title" style="margin:0;">ÖSYM Liste Sağlığı &amp; Sıra Denetimi</h3>
          <div style="font-size:13px;color:var(--text-secondary);margin-top:3px;">
            ${orderAudit.healthy
              ? 'Ölü tercih ve kritik sıralama boşluğu görünmüyor.'
              : `${orderAudit.issueCount} sıra bulgusu tespit edildi — aşağıdan tek tıkla düzeltebilirsin.`}
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          ${orderAudit.deadPreferences.length && !ui.readOnlyShare
            ? `<button class="btn btn-primary btn-sm" id="autoFixOrderBtn" type="button">${SF.sparkles} Sıralamayı Otomatik Düzelt</button>`
            : ''}
          <div class="health-score-badge tabular" style="background:var(--${scoreTone}-soft);color:var(--${scoreTone});">
            ${health.score}<span style="font-size:13px;font-weight:500;opacity:0.8;">/ 100</span>
          </div>
        </div>
      </div>

      <div class="health-alerts">
        ${health.alerts
          .map(
            (a) => `<div class="health-alert ${a.level}">
              <strong>${escapeHtml(a.title)}</strong>
              <span>${escapeHtml(a.detail)}</span>
            </div>`,
          )
          .join('')}
      </div>

      ${!orderAudit.healthy
        ? `<div class="audit-issue-list" style="margin-top:12px;">
            ${orderAudit.deadPreferences
              .map(
                (dp) => `<div class="audit-issue-card dead">
                  <div style="font-size:13px;font-weight:650;color:var(--rose);display:flex;align-items:center;gap:6px;">
                    ${SF.warn} Ölü Tercih: #${dp.blockerOrder} (${escapeHtml(dp.blocker.university)} · ${formatRank(dp.blockerRank)}) üstteyken #${dp.blockedOrder} (${escapeHtml(dp.blocked.university)} · ${formatRank(dp.blockedRank)}) değerlendirilmeyebilir
                  </div>
                </div>`,
              )
              .join('')}
            ${orderAudit.rankGaps
              .map(
                (gp, idx) => `<div class="audit-issue-card gap">
                  <div style="font-size:13px;font-weight:650;color:var(--amber);display:flex;align-items:center;gap:6px;">
                    ${SF.trendDown} Sıralama Boşluğu: #${gp.fromOrder} (${formatRank(gp.lowRank)}) → #${gp.toOrder} (${formatRank(gp.highRank)}) arası ${gp.ratio}× fark
                  </div>
                  <div class="gap-fillers-row" id="gapFillers_${idx}" data-gap-low="${gp.lowRank}" data-gap-high="${gp.highRank}">
                    ${renderInlineShimmerPills(3)}
                  </div>
                </div>`,
              )
              .join('')}
            ${orderAudit.safetyWarning
              ? `<div class="audit-issue-card dead">
                  <div style="font-size:13px;font-weight:650;color:var(--rose);display:flex;align-items:center;gap:6px;">${SF.shield} ${escapeHtml(orderAudit.safetyWarning.text)}</div>
                </div>`
              : ''}
          </div>`
        : ''}
    </div>

    <div class="panel panel-full">
      <h3 class="panel-title">
        <span>Sıralama Haritası</span>
        <span style="font-size:12.5px;font-weight:500;color:var(--text-tertiary)">Detayı açmak için bir numaraya dokun</span>
      </h3>
      ${renderRankSpectrum(state.programs, state.targetRank)}
    </div>

    <!-- Unified Compact 2x2 Distribution Card -->
    <div class="panel panel-full">
      <h3 class="panel-title">Liste Dağılımı (${total} Tercih)</h3>
      <div class="overview-dist-grid">
        <div class="overview-dist-box">
          <h4>Risk Dengesi</h4>
          <div class="dist-bar-list">
            ${risks
              .map(
                (r) => `<div class="dist-row">
                  <div class="dist-row-head"><span>${r.label}</span><span class="tabular" style="color:var(--text-secondary)">${r.count} · %${Math.round((r.count / total) * 100)}</span></div>
                  <div class="bar-track"><div class="bar-fill" style="width:${(r.count / total) * 100}%;background:${r.color};"></div></div>
                </div>`,
              )
              .join('')}
          </div>
        </div>

        <div class="overview-dist-box">
          <h4>Şehir Dağılımı</h4>
          ${renderDist(cities)}
        </div>

        <div class="overview-dist-box">
          <h4>Üniversite Türü</h4>
          ${renderDist(uniTypes, 'var(--green-bright)')}
        </div>

        <div class="overview-dist-box">
          <h4>Eğitim Dili</h4>
          ${renderDist(languages, 'var(--accent)')}
        </div>
      </div>
    </div>
  </section>`;
}

// ============================================================================
// Large Centered Apple Sheet Window (Program Detail View)
// ============================================================================
function toggleEaCompareCode(code) {
  if (!code) return;
  const idx = ui.eaCompareCodes.indexOf(code);
  if (idx !== -1) {
    ui.eaCompareCodes.splice(idx, 1);
    playHapticTick('step');
  } else {
    if (ui.eaCompareCodes.length >= 4) {
      showToast('Aynı anda en fazla 4 bölüm karşılaştırabilirsin.', 'info');
      return;
    }
    ui.eaCompareCodes.push(code);
    playHapticTick('commit');
  }
  renderEaCompareDock();
  if (document.getElementById('eaCompareModalOverlay')?.classList.contains('open')) {
    if (ui.eaCompareCodes.length < 2) closeEaCompareModal();
    else renderEaCompareModalBody();
  }
}

function renderEaCompareDock() {
  const host = document.getElementById('eaCompareDockHost');
  if (!host) return;
  const atlas = getCachedEaAtlas();
  const visible =
    ui.region === 'TR' &&
    ui.tab === 'preferences' &&
    ui.eaCompareCodes.length > 0 &&
    !ui.selectMode &&
    !document.body.classList.contains('presentation-mode') &&
    Boolean(atlas);
  host.innerHTML = visible
    ? renderEaCompareDockHtml({ atlas, compareCodes: ui.eaCompareCodes, escapeHtml })
    : '';
  renderCompareDock();
  if (!visible) return;

  host.querySelectorAll('[data-ea-compare-remove]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleEaCompareCode(btn.dataset.eaCompareRemove);
      renderAll();
    });
  });
  host.querySelector('#eaCompareClearBtn')?.addEventListener('click', () => {
    ui.eaCompareCodes = [];
    playHapticTick('step');
    renderEaCompareDock();
    renderAll();
  });
  host.querySelector('#eaCompareOpenModalBtn')?.addEventListener('click', () => {
    openEaCompareModal();
  });
}

function renderEaCompareModalBody() {
  const body = document.getElementById('eaCompareModalBody');
  const atlas = getCachedEaAtlas();
  if (!body || !atlas) return;
  const savedSet = new Set(state.programs.map((item) => item.code));
  const prevTableScrollLeft = body.querySelector('.ea-cmp-table-wrap')?.scrollLeft || 0;
  withPreservedModalScroll(body, () => {
    body.innerHTML = renderEaCompareModalHtml({
      atlas,
      compareCodes: ui.eaCompareCodes,
      savedCodes: savedSet,
      readOnlyShare: ui.readOnlyShare,
      personalObp: getActivePersonalObpConfig(),
      eurTry: state.costSettings?.eurTry || 39,
      getLogoUrl,
      escapeHtml,
    });
    if (prevTableScrollLeft > 0) {
      const wrap = body.querySelector('.ea-cmp-table-wrap');
      if (wrap) wrap.scrollLeft = prevTableScrollLeft;
    }
  });

  body.querySelectorAll('[data-ea-compare-remove]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleEaCompareCode(btn.dataset.eaCompareRemove);
      renderAll();
    });
  });
  body.querySelectorAll('[data-ea-cmp-detail]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.eaCmpDetail;
      closeEaCompareModal();
      const pool = ui.eaCompareCodes.map((c) => atlas.byCode.get(c)).filter(Boolean);
      openDrawer(code, { previewPool: pool });
    });
  });
  body.querySelectorAll('[data-ea-cmp-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.eaCmpAdd;
      const hit = atlas.byCode.get(code);
      if (!hit) return;
      const full = eaAtlasProgramToFullProgram(hit, atlas.conditions);
      addProgramToState(full);
      playHapticTick('commit');
      renderAll();
      renderEaCompareModalBody();
      showToast(`${full.university} — ${full.department} tercih listene eklendi.`, 'success');
    });
  });
}

function openEaCompareModal() {
  if (ui.eaCompareCodes.length < 2) {
    showToast('Karşılaştırmak için en az 2 bölüm seç.', 'info');
    return;
  }
  renderEaCompareModalBody();
  const ov = document.getElementById('eaCompareModalOverlay');
  if (ov) {
    ov.classList.add('open');
    ov.setAttribute('aria-hidden', 'false');
    playHapticTick('commit');
  }
}

function closeEaCompareModal() {
  const ov = document.getElementById('eaCompareModalOverlay');
  if (ov) {
    ov.classList.remove('open');
    ov.setAttribute('aria-hidden', 'true');
  }
}

function getActivePersonalObpConfig() {
  if (ui.personalObpMode === 'standard') {
    return { diploma: 85, brokenObp: false, isCustom: false };
  }
  if (ui.personalObpMode === 'custom' && Number.isFinite(Number(ui.personalObpDiploma))) {
    return {
      diploma: Math.max(50, Math.min(100, Number(ui.personalObpDiploma))),
      brokenObp: Boolean(ui.personalObpBroken),
      isCustom: true,
    };
  }
  const myObp = Number(state.myNets?.obp);
  if (Number.isFinite(myObp) && myObp >= 250 && myObp <= 500) {
    const dip = Math.round((myObp / 5) * 10) / 10;
    const broken = Boolean(ui.personalObpBroken || state.yksCalculator?.brokenObp);
    return { diploma: dip, brokenObp: broken, isCustom: broken || Math.abs(dip - 85) >= 0.05 };
  }
  const calcDip = Number(state.yksCalculator?.diploma);
  if (Number.isFinite(calcDip) && calcDip >= 50 && calcDip <= 100 && (state.yksCalculator?.brokenObp || Math.abs(calcDip - 85) >= 0.05)) {
    return { diploma: calcDip, brokenObp: Boolean(state.yksCalculator?.brokenObp), isCustom: true };
  }
  return { diploma: 85, brokenObp: false, isCustom: false };
}

function getEstimatedEaRankNow() {
  const est = estimateYksRankFromNets(state.myNets);
  const activePt =
    (ui.eaAtlasFilters?.scoreType && ui.eaAtlasFilters.scoreType !== 'ALL' ? ui.eaAtlasFilters.scoreType : null) ||
    state.preferredScoreType ||
    'EA';
  const r = Number(est?.[activePt]?.rank ?? est?.EA?.rank ?? est?.TYT?.rank);
  return Number.isFinite(r) && r > 0 ? r : null;
}

function hydrateProgramTuition(p) {
  if (!p) return p;
  if (Number(p.tuition) > 0) return p;
  const hit = getCachedEaAtlas()?.byCode?.get(p.code);
  if (hit && Number(hit.tuition) > 0) p.tuition = hit.tuition;
  return p;
}

function getProgramNetsWith2026(p) {
  const existing = (Array.isArray(p?.nets) ? p.nets : []).filter((n) => !n?.estimated);
  if (existing.length) return existing;
  const atlasHit = getCachedEaAtlas()?.byCode?.get(p?.code);
  return (Array.isArray(atlasHit?.nets) ? atlasHit.nets : []).filter((n) => !n?.estimated);
}

function getDrawerPool() {
  if (Array.isArray(ui.previewPool) && ui.previewPool.length) {
    return ui.previewPool;
  }
  const list = getFilteredPrograms();
  return list.length ? list : state.programs;
}

function resolveDrawerProgramByCode(code) {
  const saved = state.programs.find((item) => item.code === code);
  if (saved) return { program: saved, isPreview: false };
  if (ui.previewProgram && ui.previewProgram.code === code) {
    return { program: ui.previewProgram, isPreview: true };
  }
  const atlas = getCachedEaAtlas();
  const hit = atlas?.byCode?.get(code);
  if (hit) {
    const full = eaAtlasProgramToFullProgram(hit, atlas.conditions);
    ui.previewProgram = {
      ...full,
      risk: suggestRisk(full.latestRank, state.targetRank),
      rating: 0,
      subRatings: {},
      questions: [],
      pros: [],
      cons: [],
      notes: '',
      checklist: {},
      links: [],
    };
    return { program: ui.previewProgram, isPreview: true };
  }
  return { program: null, isPreview: false };
}

const liveHydratedCodes = new Set();
async function hydrateLiveProgramDetailsIfMissing(program) {
  if (!program?.code) return;
  const code = String(program.code);
  const needsNets = !Array.isArray(program.nets) || program.nets.length === 0;
  const needsConds = !Array.isArray(program.conditions) || program.conditions.length === 0;
  if ((!needsNets && !needsConds) || liveHydratedCodes.has(code)) return;
  liveHydratedCodes.add(code);
  try {
    const fresh = await fetchProgramFromApi(code);
    if (!fresh) return;
    const atlas = getCachedEaAtlas();
    const atlasItem = atlas?.byCode?.get(code);
    if (atlasItem) {
      if (Array.isArray(fresh.nets) && fresh.nets.length && (!atlasItem.nets || !atlasItem.nets.length)) {
        atlasItem.nets = fresh.nets;
        atlasItem._latestNet = fresh.nets[0] || null;
        atlasItem._tytTotal = fresh.nets[0]?.tytTotal ?? null;
        atlasItem._aytTotal = fresh.nets[0]?.aytTotal ?? null;
      }
      if (Array.isArray(fresh.conditions) && fresh.conditions.length) {
        atlasItem.conditions = fresh.conditions;
        for (const c of fresh.conditions) {
          if (c?.code && c?.text && atlas.conditions) {
            atlas.conditions[c.code] = c.text;
          }
        }
        atlasItem.conditionCodes = fresh.conditions.map((c) => c.code).filter(Boolean);
      }
      if (fresh.district && !atlasItem.district) atlasItem.district = fresh.district;
    }
    const saved = state.programs.find((x) => x.code === code);
    if (saved) {
      if (Array.isArray(fresh.nets) && fresh.nets.length && (!saved.nets || !saved.nets.length)) saved.nets = fresh.nets;
      if (Array.isArray(fresh.conditions) && fresh.conditions.length && (!saved.conditions || !saved.conditions.length)) saved.conditions = fresh.conditions;
      saveState({ triggerCloud: false });
    }
    if (ui.drawerCode === code) {
      ui.drawerNetYear = getProgramNetsWith2026(resolveDrawerProgramByCode(code).program)?.[0]?.year || ui.drawerNetYear;
      renderDrawer();
    }
  } catch {
    /* keep offline catalog data gracefully */
  }
}

function openDrawer(code, { previewPool = null, initialTab = 'overview' } = {}) {
  ui.drawerCode = code;
  ui.drawerTab = initialTab;
  ui.tuitionShockFx = null;
  ui.tuitionShockPrep = null;
  ui.previewPool = Array.isArray(previewPool) && previewPool.length ? previewPool : [];
  const { program: p, isPreview } = resolveDrawerProgramByCode(code);
  if (!isPreview) ui.previewProgram = null;
  ui.drawerNetYear = getProgramNetsWith2026(p)?.[0]?.year || null;
  renderDrawer({ resetScroll: true });
  hydrateLiveProgramDetailsIfMissing(p);
  document.getElementById('drawerBackdrop').classList.add('open');
  const drawer = document.getElementById('detailDrawer');
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
  document.body.classList.add('drawer-depth-open');
  document.documentElement.style.setProperty('--sheet-depth', '1');
  syncIosInlineNavBar();
}

function closeDrawer() {
  ui.drawerCode = null;
  ui.previewProgram = null;
  ui.previewPool = [];
  document.getElementById('drawerBackdrop').classList.remove('open');
  const drawer = document.getElementById('detailDrawer');
  drawer.classList.remove('open');
  syncIosInlineNavBar();
  drawer.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('drawer-depth-open', 'drawer-depth-dragging');
  document.documentElement.style.setProperty('--sheet-depth', '0');
}

function stepDrawerProgram(delta) {
  if (!ui.drawerCode) return;
  const pool = getDrawerPool();
  const idx = pool.findIndex((item) => item.code === ui.drawerCode);
  if (idx === -1 || pool.length < 2) return;
  const next = pool[(idx + delta + pool.length) % pool.length];
  if (!next) return;
  ui.drawerCode = next.code;
  const { program: resolved, isPreview } = resolveDrawerProgramByCode(next.code);
  if (!isPreview) ui.previewProgram = null;
  if (isPreview && ui.drawerTab === 'notes') ui.drawerTab = 'overview';
  ui.drawerNetYear = getProgramNetsWith2026(resolved)?.[0]?.year || null;
  renderDrawer({ animateSwap: true, slideDir: delta > 0 ? 'next' : 'prev' });
}

const UNI_BRAND_COLORS = [
  [/boğaziçi/i, '0, 91, 172'],
  [/orta doğu|odtü/i, '185, 28, 28'],
  [/istanbul teknik|itü/i, '0, 75, 135'],
  [/koç/i, '153, 27, 27'],
  [/galatasaray/i, '200, 16, 46'],
  [/sabancı/i, '0, 51, 160'],
  [/bilkent/i, '0, 61, 165'],
  [/türk-alman/i, '0, 139, 155'],
  [/hacettepe/i, '190, 18, 60'],
  [/istanbul üniversitesi/i, '14, 116, 78'],
  [/yıldız teknik/i, '30, 58, 138'],
  [/marmara/i, '29, 78, 216'],
  [/ankara üniversitesi/i, '3, 105, 161'],
  [/ege üniversitesi/i, '2, 132, 199'],
  [/dokuz eylül/i, '0, 102, 204'],
  [/tobb/i, '15, 118, 110'],
  [/bahçeşehir/i, '23, 56, 128'],
  [/özyeğin/i, '217, 70, 39'],
  [/bilgi/i, '219, 39, 119'],
  [/gazi/i, '0, 95, 153'],
];

function resolveUniBrandRgb(uniName) {
  const name = String(uniName || '');
  for (const [re, rgb] of UNI_BRAND_COLORS) {
    if (re.test(name)) return rgb;
  }
  const palette = ['0, 122, 255', '88, 86, 214', '15, 118, 110', '29, 78, 216', '180, 83, 9', '124, 58, 237'];
  let h = 0;
  for (let i = 0; i < name.length; i += 1) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return palette[h % palette.length];
}

let drawerEdgeSwipeBound = false;
function initDrawerEdgeSwipeBack() {
  if (drawerEdgeSwipeBound) return;
  const drawer = document.getElementById('detailDrawer');
  if (!drawer) return;
  drawerEdgeSwipeBound = true;

  let tracking = false;
  let active = false;
  let startX = 0;
  let startY = 0;
  let lastDx = 0;
  let startTime = 0;

  drawer.addEventListener(
    'touchstart',
    (e) => {
      if (window.innerWidth > 680 || !drawer.classList.contains('open')) return;
      const t = e.touches?.[0];
      if (!t || t.clientX > 30) return;
      tracking = true;
      active = false;
      startX = t.clientX;
      startY = t.clientY;
      lastDx = 0;
      startTime = Date.now();
    },
    { passive: true },
  );

  drawer.addEventListener(
    'touchmove',
    (e) => {
      if (!tracking) return;
      const t = e.touches?.[0];
      if (!t) return;
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;
      if (!active) {
        if (Math.abs(dy) > Math.abs(dx) * 1.15 && Math.abs(dy) > 10) {
          tracking = false;
          return;
        }
        if (dx > 12) {
          active = true;
          drawer.classList.add('is-edge-swiping');
        }
      }
      if (active && dx >= 0) {
        lastDx = dx;
        drawer.style.transform = `translate3d(${Math.round(dx)}px, 0, 0)`;
      }
    },
    { passive: true },
  );

  const finish = () => {
    if (!tracking) return;
    const wasActive = active;
    tracking = false;
    active = false;
    drawer.classList.remove('is-edge-swiping');
    drawer.style.transform = '';
    if (!wasActive) return;
    const velocity = lastDx / Math.max(1, Date.now() - startTime);
    if (lastDx > 95 || (lastDx > 48 && velocity > 0.45)) {
      playHapticTick('step');
      closeDrawer();
    }
  };

  drawer.addEventListener('touchend', finish, { passive: true });
  drawer.addEventListener('touchcancel', finish, { passive: true });
}

function renderDrawer({ animateSwap = false, animateTab = false, slideDir = null, resetScroll = false } = {}) {
  initDrawerEdgeSwipeBack();
  const container = document.getElementById('drawerContent');
  const { program: rawP, isPreview } = resolveDrawerProgramByCode(ui.drawerCode);
  const p = hydrateProgramTuition(rawP);
  if (!container || !p) return;

  const savedDrawerScrollTop = !resetScroll && !animateSwap && !animateTab ? container.scrollTop || 0 : 0;

  const pool = getDrawerPool();
  const curIdx = pool.findIndex((item) => item.code === p.code);

  const drawerEl = document.getElementById('detailDrawer');
  drawerEl?.setAttribute('data-risk', p.risk || 'hedef');
  drawerEl?.style.setProperty('--uni-ambient', resolveUniBrandRgb(p.university));

  const drawerNets = getProgramNetsWith2026(p);
  const activeNet = drawerNets.find((n) => n.year === ui.drawerNetYear) || drawerNets[0] || null;
  const aytFields = getAytFieldsForScoreType(p.scoreType);
  const staff = p.academicStaff || {};
  const proj = compute2027Projection(p);
  const gap = compareWithMyNets({ ...p, nets: activeNet ? [activeNet] : drawerNets }, state.myNets);
  const drawerTab = ['overview', 'notes', 'research'].includes(ui.drawerTab) ? ui.drawerTab : 'overview';
  const metaPills = [
    p.city ? `${p.city}${p.district ? ` / ${p.district}` : ''}` : null,
    p.scoreType || null,
    p.language || null,
    p.scholarship || null,
    p.tuition ? formatCurrency(p.tuition) : null,
  ].filter(Boolean);

  const renderNetBars = (fields, valuesObj, diffMap = {}, fillColor = 'var(--accent)') =>
    fields
      .map((f) => {
        const val = valuesObj?.[f.key];
        const pct = val !== null && val !== undefined ? Math.min(100, Math.max(0, (val / f.max) * 100)) : 0;
        const diff = diffMap?.[f.key];
        const diffPill =
          diff !== undefined && diff !== null
            ? `<span class="${diff >= 0 ? 'net-delta-pos' : 'net-delta-neg'} tabular" style="margin-left:5px;">${formatSignedNet(diff)}</span>`
            : '';
        return `<div class="net-row">
          <div class="net-row-top">
            <span>${f.label}</span>
            <span class="tabular"><strong>${formatNet(val)}</strong> / ${f.max}${diffPill}</span>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct.toFixed(1)}%;background:${fillColor};"></div></div>
        </div>`;
      })
      .join('');

  const checkDone = PROGRAM_CHECKLIST_ITEMS.filter((it) => p.checklist?.[it.key]).length;
  const riskMeta = RISK_META[p.risk] || RISK_META.hedef;

  const getUniversityBrandRgb = (uniName) => {
    const u = String(uniName || '').toLocaleLowerCase('tr');
    if (u.includes('koç')) return '168, 25, 46';
    if (u.includes('istanbul teknik') || u.includes('i̇stanbul teknik')) return '16, 58, 128';
    if (u.includes('boğaziçi')) return '0, 114, 206';
    if (u.includes('orta doğu teknik') || u.includes('odtü')) return '178, 28, 38';
    if (u.includes('sabancı')) return '0, 72, 152';
    if (u.includes('bilkent')) return '24, 74, 158';
    if (u.includes('galatasaray')) return '164, 24, 42';
    if (u.includes('özyeğin')) return '224, 92, 22';
    if (u.includes('bahçeşehir')) return '0, 82, 165';
    if (u.includes('hacettepe')) return '176, 30, 42';
    if (u.includes('yıldız teknik')) return '28, 58, 120';
    if (u.includes('marmara')) return '0, 96, 170';
    if (u.includes('istanbul üniversitesi') || u.includes('i̇stanbul üniversitesi')) return '18, 108, 76';
    if (u.includes('tobb')) return '0, 94, 148';
    if (u.includes('bilgi')) return '208, 38, 42';
    if (u.includes('yeditepe')) return '26, 90, 148';
    if (u.includes('ankara üniversitesi')) return '196, 128, 18';
    if (u.includes('ege üniversitesi')) return '0, 122, 158';
    if (u.includes('kadir has')) return '0, 96, 156';
    if (u.includes('ted üniversitesi')) return '204, 42, 42';
    return '0, 122, 255';
  };
  const drawerBrandRgb = getUniversityBrandRgb(p.university);

  // Item #2: App Store Style Horizontal Similar Alternatives Rail (nearest 5 in same deptGroup by 2026 rank)
  const drawerAlternativesHtml = (() => {
    const atlas = getCachedEaAtlas();
    if (!atlas?.programs?.length) return '';
    const refRank = Number(p.latestRank) || 0;
    const refGroup = p.departmentGroup || p.deptGroup || '';
    const refDeptKey = String(p.department || '').split('(')[0].trim().toLocaleLowerCase('tr');
    const candidates = atlas.programs.filter((cand) => {
      if (cand.code === p.code) return false;
      if (!Number.isFinite(cand.latestRank) || cand.latestRank <= 0) return false;
      if (refGroup && cand.deptGroup === refGroup) return true;
      if (!refGroup && refDeptKey && String(cand.department || '').toLocaleLowerCase('tr').includes(refDeptKey)) return true;
      return false;
    });
    if (!candidates.length) return '';
    const scored = candidates
      .map((cand) => {
        const rankDist = refRank > 0 ? Math.abs(cand.latestRank - refRank) / Math.max(1000, refRank) : cand.latestRank;
        const sameCityBonus = cand.city && p.city && cand.city === p.city ? -0.04 : 0;
        return { cand, score: rankDist + sameCityBonus };
      })
      .sort((a, b) => a.score - b.score)
      .slice(0, 6)
      .map((x) => x.cand);
    if (!scored.length) return '';

    return `<section class="drawer-section drawer-alt-section" aria-label="Benzer alternatif bölümler">
      <div class="section-heading">
        <span>Buna Yakın Alternatifler</span>
        <span class="drawer-alt-sub">${escapeHtml(refGroup || 'Benzer Alan')} · Sıralama komşuları</span>
      </div>
      <div class="drawer-alt-rail" data-stop-swipe="1">
        ${scored
          .map((alt) => {
            const fee = getCompactTuitionBadge(alt);
            const delta = refRank > 0 ? alt.latestRank - refRank : null;
            const deltaHtml =
              delta !== null
                ? delta < 0
                  ? `<span class="alt-delta is-harder tabular">↑ ${formatRank(Math.abs(delta))} daha yüksek</span>`
                  : `<span class="alt-delta is-easier tabular">↓ ${formatRank(delta)} daha ulaşılabilir</span>`
                : '';
            return `<div class="drawer-alt-card">
              <div class="drawer-alt-top" data-alt-open="${escapeHtml(alt.code)}" role="button" tabindex="0">
                <div class="drawer-alt-head">
                  ${renderAvatar(alt)}
                  <div class="drawer-alt-titles">
                    <strong title="${escapeHtml(alt.university)}">${escapeHtml(alt.university)}</strong>
                    <span title="${escapeHtml(alt.department)}">${escapeHtml(alt.department)}</span>
                  </div>
                </div>
                <div class="drawer-alt-meta">${escapeHtml(alt.city)} · ${escapeHtml(alt.language)}${alt.scholarship ? ` · ${escapeHtml(alt.scholarship)}` : ''}</div>
                <div class="drawer-alt-stats">
                  <strong class="tabular">#${formatRank(alt.latestRank)}</strong>
                  ${deltaHtml}
                </div>
                ${fee ? `<div class="drawer-alt-fee">${escapeHtml(fee.text)}</div>` : ''}
              </div>
              <div class="drawer-alt-actions">
                <button type="button" class="btn btn-sm" data-alt-open="${escapeHtml(alt.code)}">İncele</button>
                <button type="button" class="btn btn-sm btn-soft" data-alt-compare="${escapeHtml(alt.code)}" title="Bu iki bölümü yan yana kıyasla">⇄ Kıyasla</button>
              </div>
            </div>`;
          })
          .join('')}
      </div>
    </section>`;
  })();

  const drawerTuitionCardHtml = renderTuitionAndUolpDetailHtml(p, {
    usdTry: state.costSettings?.usdTry || 38,
    eurTry: state.costSettings?.eurTry || 41,
    inflationPct: ui.tuitionShockInfl,
    fxRate: ui.tuitionShockFx,
    includePrep: ui.tuitionShockPrep,
    escapeHtml,
  });
  const drawerHasTuitionCard = Boolean(drawerTuitionCardHtml && drawerTuitionCardHtml.trim());
  const staffTotal = (staff.prof || 0) + (staff.doc || 0) + (staff.drOgr || 0) + (staff.arGor || 0);
  const drawerStaffCardHtml =
    staffTotal > 0 || p.accreditation || p.minRankRequirement
      ? `<section class="drawer-section">
    <div class="section-heading">
      <span>Akademik Kadro</span>
      ${p.accreditation ? `<span class="pill pill-accent">${escapeHtml(p.accreditation)}</span>` : ''}
    </div>
    ${staffTotal > 0
      ? `<div class="staff-grid tabular">
      <div class="staff-tile"><strong>${staff.prof || 0}</strong><span>Prof. Dr.</span></div>
      <div class="staff-tile"><strong>${staff.doc || 0}</strong><span>Doç. Dr.</span></div>
      <div class="staff-tile"><strong>${staff.drOgr || 0}</strong><span>Dr. Öğr. Üyesi</span></div>
      <div class="staff-tile"><strong>${staff.arGor || 0}</strong><span>Ar. Gör.</span></div>
    </div>`
      : ''}
    ${p.accreditationDesc ? `<div style="font-size:12px;color:var(--text-secondary);padding:0 4px;">Akreditasyon: ${escapeHtml(p.accreditationDesc)}</div>` : ''}
    ${p.minRankRequirement ? `<div style="font-size:12px;color:var(--amber);font-weight:500;padding:0 4px;">Baraj: ${escapeHtml(p.minRankRequirement)}</div>` : ''}
  </section>`
      : '';
  const drawerUniLifeCardHtml = renderUniLifeGuideCardHtml(p, { escapeHtml });
  const drawerOutcomeCardHtml = renderProgramOutcomeCardHtml(p, { eurTry: state.costSettings?.eurTry || 39, escapeHtml });

  const overviewTabHtml = `
      <section class="detail-hero-metrics tabular">
        <div class="detail-metric-tile">
          <span>${escapeHtml(p.latestYear || 2026)} Taban Sıralama</span>
          <strong>${formatRank(p.latestRank)}</strong>
        </div>
        <div class="detail-metric-tile">
          <span>2027 Tahmini Bandı</span>
          <strong style="color:var(--accent);font-size:19px;">${proj ? `${formatRank(proj.low)} – ${formatRank(proj.high)}` : '—'}</strong>
        </div>
        <div class="detail-metric-tile">
          <span>${escapeHtml(p.latestYear || 2026)} Taban Puan</span>
          <strong>${formatScore(p.latestScore)}</strong>
        </div>
        <div class="detail-metric-tile">
          <span>Kontenjan / Yerleşen</span>
          <strong>${p.quota ?? '—'} <span style="font-size:15px;font-weight:500;color:var(--text-tertiary)">/ ${p.placed ?? '—'}</span></strong>
        </div>
      </section>

      ${renderPlacementProbabilityCardHtml(p, {
        proj,
        estRanks: estimateYksRankFromNets(state.myNets),
        targetRank: state.targetRank,
        netGap: compareWithMyNets({ ...p, nets: drawerNets }, state.myNets),
        quotaInfo: getQuotaChangeInfo(p),
        proLocked: isProFeatureLocked(),
      })}

      ${renderOsymGuardBannerHtml(
        evaluateOsymGuards(p, { targetRank: state.targetRank, estimatedRanks: estimateYksRankFromNets(state.myNets) }),
        escapeHtml,
      )}

      <div class="drawer-bento-grid">
        <div class="drawer-bento-col drawer-bento-col-main">
          <section class="drawer-section">
            <div class="section-heading">
              <span>4 Yıllık Taban Trendi</span>
              <div class="segmented" role="tablist" aria-label="Detay grafik modu">
                <button class="seg-btn seg-btn-sm ${ui.drawerChartMode === 'rank' ? 'active' : ''}" data-chart-mode="rank">Sıralama</button>
                <button class="seg-btn seg-btn-sm ${ui.drawerChartMode === 'score' ? 'active' : ''}" data-chart-mode="score">Puan</button>
              </div>
            </div>
            ${proj
              ? `<div class="proj-banner">
                  <span><strong>2027 Öngörüsü:</strong> ${escapeHtml(proj.summary)}</span>
                  <span class="tabular" style="font-weight:700;">${formatRank(proj.low)} – ${formatRank(proj.high)}</span>
                </div>`
              : ''}
            ${proj?.quotaAlert ? `<div class="${proj.quotaAlert.type === 'warn' ? 'quota-alert-warn' : 'quota-alert-good'}">${escapeHtml(proj.quotaAlert.text)}</div>` : ''}
            ${renderDetailTrendChart(p.history, ui.drawerChartMode)}
            <div class="mini-table-wrap">
              <table class="mini-table tabular">
                <thead>
                  <tr><th>Yıl</th><th><span class="th-full">Taban Sıralama</span><span class="th-short">Sıralama</span></th><th><span class="th-full">Taban Puan</span><span class="th-short">Puan</span></th><th><span class="th-full">Kontenjan</span><span class="th-short">Kont.</span></th><th><span class="th-full">Yerleşen</span><span class="th-short">Yerl.</span></th></tr>
                </thead>
                <tbody>
                  ${[...(p.history || [])]
                    .reverse()
                    .map(
                      (h) => `<tr>
                        <td style="font-weight:600;">${h.year}</td>
                        <td style="font-weight:700;">${formatRank(h.rank)}</td>
                        <td>${formatScore(h.minScore)}</td>
                        <td>${h.quota ?? '—'}</td>
                        <td>${h.placed ?? '—'}</td>
                      </tr>`,
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </section>

          <section class="drawer-section">
            <div class="section-heading">
              <span>Son Yerleşen Ortalama Netleri</span>
              <div style="display:flex;align-items:center;gap:6px;">
                <button class="mini-action active" id="drawerEditMyNetsBtn" style="height:26px;font-size:11.5px;">Netlerim / PDF</button>
                ${drawerNets.length > 1
                  ? `<div class="segmented" role="tablist" aria-label="Detay net yılı">
                      ${drawerNets
                        .map(
                          (n) => `<button class="seg-btn seg-btn-sm ${activeNet?.year === n.year ? 'active' : ''}" data-net-year="${n.year}">${n.estimated ? `${n.year} Tahmin` : n.year}</button>`,
                        )
                        .join('')}
                    </div>`
                  : ''}
              </div>
            </div>
            ${activeNet
              ? `<div class="nets-grid">
                  <div class="net-box">
                    <div class="net-box-head"><span>TYT</span><span class="tabular" style="color:var(--accent)">${formatNet(activeNet.tytTotal)} / 120</span></div>
                    ${renderNetBars(TYT_FIELDS, activeNet.tyt, gap?.tytDiffs, 'var(--accent)')}
                  </div>
                  <div class="net-box">
                    ${p.scoreType === 'DİL'
                      ? `<div class="net-box-head"><span>YDT</span><span class="tabular" style="color:var(--green)">${formatNet(activeNet.ydt)} / 80</span></div>
                         <div class="net-row">
                           <div class="net-row-top"><span>YDT Neti</span><span class="tabular"><strong>${formatNet(activeNet.ydt)}</strong> / 80${gap?.aytDiff !== null && gap?.aytDiff !== undefined ? `<span class="${gap.aytDiff >= 0 ? 'net-delta-pos' : 'net-delta-neg'}" style="margin-left:5px;">${formatSignedNet(gap.aytDiff)}</span>` : ''}</span></div>
                           <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, ((activeNet.ydt || 0) / 80) * 100)}%;background:var(--green-bright)"></div></div>
                         </div>`
                      : `<div class="net-box-head"><span>AYT (${escapeHtml(p.scoreType)})</span><span class="tabular" style="color:var(--green)">${formatNet(activeNet.aytTotal)} / 80</span></div>
                         ${renderNetBars(aytFields, activeNet.ayt, gap?.aytDiffs, 'var(--green-bright)')}`}
                  </div>
                </div>`
              : `<div class="chart-empty">Bu program için YÖK Atlas net ortalaması henüz yayınlanmamış.</div>`}
          </section>

          ${(() => {
            const bkList = deriveProgramBkTags(p);
            const rawConds = Array.isArray(p.conditions) ? p.conditions : [];
            if (!bkList.length && !rawConds.length) return '';
            return `<section class="drawer-section">
              <div class="section-heading">
                <span>ÖSYM Özel Koşul Tercümanı (Bk.)</span>
                <span style="font-size:11px;color:var(--text-tertiary);font-weight:500;">Sade Türkçe</span>
              </div>
              <div class="bk-drawer-list">
                ${bkList
                  .map(
                    (bk) => `<div class="bk-drawer-card bk-tone-${bk.tone}">
                      <div style="display:flex;align-items:center;gap:7px;margin-bottom:4px;">
                        <span class="bk-pop-code mono">Bk. ${escapeHtml(bk.code)}</span>
                        <strong style="font-size:13px;">${escapeHtml(bk.title)}</strong>
                      </div>
                      <p style="margin:0;font-size:12.5px;color:var(--text-secondary);line-height:1.45;">${escapeHtml(bk.plainTr)}</p>
                    </div>`,
                  )
                  .join('')}
              </div>
              ${rawConds.length
                ? `<details class="cond-details" style="margin-top:4px;">
                    <summary>Resmi ÖSYM Ham Metinleri (${rawConds.length} madde)</summary>
                    <div class="cond-list">
                      ${rawConds
                        .map((c) => {
                          const tr = translateBkCondition(c.code, c.text);
                          return `<div class="cond-item">
                            <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;">
                              <strong class="mono">Bk. ${escapeHtml(c.code)}</strong>
                              <span style="font-size:11.5px;font-weight:600;color:var(--accent);">${escapeHtml(tr.title)}</span>
                            </div>
                            <div>${escapeHtml(c.text)}</div>
                          </div>`;
                        })
                        .join('')}
                    </div>
                  </details>`
                : ''}
            </section>`;
          })()}

          ${drawerHasTuitionCard ? drawerStaffCardHtml : ''}
          ${renderDgsTransitionCardHtml(p, { escapeHtml })}
          ${renderCareerAndTransferCardHtml(p, { escapeHtml, formatScore })}
          ${drawerOutcomeCardHtml}
          ${drawerHasTuitionCard ? drawerUniLifeCardHtml : ''}
        </div>

        <div class="drawer-bento-col drawer-bento-col-side">
          ${drawerTuitionCardHtml}

          ${renderHomeCityImpactBannerHtml(p, state.homeCity, escapeHtml)}

          ${renderCampusAndLivingCardHtml(p, {
            mode: ui.campusLivingMode || 'dorm',
            includePrep: ui.campusLivingPrep,
            eurTry: state.costSettings?.eurTry || 39,
            escapeHtml,
          })}

          ${!drawerHasTuitionCard ? drawerUniLifeCardHtml : ''}
          ${!drawerHasTuitionCard ? drawerStaffCardHtml : ''}
        </div>
      </div>

      ${drawerAlternativesHtml}

      <div style="font-size:11.5px;color:var(--text-tertiary);padding:2px 4px;">
        Son YÖK Atlas güncellemesi · ${formatRelativeTime(p.fetchedAt)}
      </div>
  `;

  const notesTabHtml = `
      <section class="drawer-section">
        <div class="section-heading">
          <span>Kişisel Değerlendirmen</span>
          ${(() => {
            const vals = PROGRAM_SUBRATING_ITEMS.map((it) => Number(p.subRatings?.[it.key]) || 0).filter((v) => v > 0);
            if (!vals.length) return '';
            const avg = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1).replace('.', ',');
            return `<span class="tabular" style="color:var(--amber);font-weight:700;">★ ${avg} / 5</span>`;
          })()}
        </div>
        <div class="sheet-card" style="display:flex;flex-direction:column;gap:14px;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <div class="segmented" role="tablist" aria-label="Detay risk kategorisi">
              ${['hayal', 'hedef', 'guvenli']
                .map(
                  (rk) => `<button class="seg-btn seg-btn-sm ${p.risk === rk ? 'active' : ''}" data-set-risk="${rk}">${RISK_META[rk].label}</button>`,
                )
                .join('')}
            </div>
            <div class="rating-stars" aria-label="Genel yıldız puanı">
              ${[1, 2, 3, 4, 5]
                .map(
                  (n) => `<button class="star-btn ${(p.rating || 0) >= n ? 'filled' : ''}" data-set-star="${n}" title="${n} yıldız">${(p.rating || 0) >= n ? SF.starFilled(18) : SF.starEmpty(18)}</button>`,
                )
                .join('')}
            </div>
          </div>

          <!-- 4 Sub-Criteria Ratings -->
          <div class="subrating-grid">
            ${PROGRAM_SUBRATING_ITEMS.map((it) => {
              const v = Number(p.subRatings?.[it.key]) || 0;
              return `<div class="subrating-row">
                <span>${escapeHtml(it.label)}</span>
                <div class="subrating-stars">
                  ${[1, 2, 3, 4, 5]
                    .map(
                      (n) => `<button class="star-btn ${v >= n ? 'filled' : ''}" data-sub-key="${it.key}" data-sub-val="${n}" title="${it.label}: ${n}/5">${v >= n ? SF.starFilled(13) : SF.starEmpty(13)}</button>`,
                    )
                    .join('')}
                </div>
              </div>`;
            }).join('')}
          </div>
        </div>
      </section>

      ${APP_STORE_AI_ENABLED ? `<section class="drawer-section">
        <div class="section-heading">
          <span>AI Bölüm Araştırması</span>
        </div>
        ${(() => {
          const resObj = ui.drawerAiResearch?.[p.code] || null;
          const parsed = resObj?.rawText ? parseProgramProsConsJson(resObj.rawText) : null;
          return `
            <div class="drawer-ai-research-box">
              <div class="drawer-ai-research-head">
                <div>
                  <strong>Gemini Bölüm Analizi</strong>
                  <span>Kampüs, kariyer, 2027 sıralama riski &amp; otomatik Artı/Eksi önerisi</span>
                </div>
                <button type="button" class="ai-ink-btn" style="height:34px;padding:0 14px;font-size:12.5px;" id="drawerAiResearchBtn" ${resObj?.loading ? 'disabled' : ''}>
                  ${resObj?.loading ? 'Araştırılıyor...' : resObj?.rawText ? 'Yeniden Araştır' : 'AI Artı / Eksi Çıkar'}
                </button>
              </div>
              ${resObj?.loading && !parsed?.cleanText
                ? `<div class="ai-typing-dots" style="padding:6px 0;"><span></span><span></span><span></span></div>${renderTextShimmerLines()}`
                : ''}
              ${resObj?.loading || parsed?.cleanText
                ? `<div class="drawer-ai-research-body" id="drawerAiResearchLive">${parsed?.cleanText ? renderAiMarkdown(parsed.cleanText) : ''}</div>`
                : ''}
              ${parsed?.result && !resObj?.loading
                ? `<div class="drawer-ai-research-apply">
                    <div class="drawer-ai-pc-preview">
                      ${parsed.result.pros.map((x) => `<span class="drawer-ai-tag is-pro">+ ${escapeHtml(x)}</span>`).join('')}
                      ${parsed.result.cons.map((x) => `<span class="drawer-ai-tag is-con">− ${escapeHtml(x)}</span>`).join('')}
                    </div>
                    <button type="button" class="ai-ink-btn" style="height:32px;padding:0 12px;font-size:12px;" id="drawerApplyProsConsBtn" ${resObj?.applied ? 'disabled' : ''}>
                      ${resObj?.applied ? '✓ Artı & Eksilere Eklendi' : 'Tek Tıkla Artı & Eksilere Ekle'}
                    </button>
                  </div>`
                : ''}
            </div>`;
        })()}
      </section>` : ''}

      <section class="drawer-section">
        <div class="section-heading">
          <span>Artılar &amp; Eksiler</span>
        </div>
        ${renderProsConsBalanceHtml(p)}
        <div class="pros-cons-grid">
          <div class="pc-box">
            <div style="font-size:12.5px;font-weight:650;color:var(--green);">Artılar</div>
            <ul class="pc-list">
              ${(p.pros || [])
                .map(
                  (item, idx) => `<li class="pc-item"><span>${escapeHtml(item)}</span><button class="btn-ghost" data-del-pro="${idx}" title="Sil">${SF.close}</button></li>`,
                )
                .join('')}
            </ul>
            <div class="pc-quick-chips" role="group" aria-label="Hızlı artı önerileri">
              ${QUICK_PRO_CHIPS.filter((c) => !(p.pros || []).includes(c))
                .slice(0, 4)
                .map((c) => `<button type="button" class="pc-quick-chip is-pro" data-quick-pro="${escapeHtml(c)}">+ ${escapeHtml(c)}</button>`)
                .join('')}
            </div>
            <form class="pc-add-row" id="addProForm">
              <input class="input" id="addProInput" placeholder="Artı ekle..." />
              <button class="btn btn-sm btn-icon" type="submit">${SF.plus}</button>
            </form>
          </div>

          <div class="pc-box">
            <div style="font-size:12.5px;font-weight:650;color:var(--rose);">Eksiler</div>
            <ul class="pc-list">
              ${(p.cons || [])
                .map(
                  (item, idx) => `<li class="pc-item"><span>${escapeHtml(item)}</span><button class="btn-ghost" data-del-con="${idx}" title="Sil">${SF.close}</button></li>`,
                )
                .join('')}
            </ul>
            <div class="pc-quick-chips" role="group" aria-label="Hızlı eksi önerileri">
              ${QUICK_CON_CHIPS.filter((c) => !(p.cons || []).includes(c))
                .slice(0, 4)
                .map((c) => `<button type="button" class="pc-quick-chip is-con" data-quick-con="${escapeHtml(c)}">− ${escapeHtml(c)}</button>`)
                .join('')}
            </div>
            <form class="pc-add-row" id="addConForm">
              <input class="input" id="addConInput" placeholder="Eksi ekle..." />
              <button class="btn btn-sm btn-icon" type="submit">${SF.plus}</button>
            </form>
          </div>
        </div>
      </section>

      <section class="drawer-section">
        <div class="section-heading">
          <span>Notların &amp; Sorulacak Sorular</span>
        </div>
        <div class="drawer-pair-grid">
          <div class="sheet-card" style="display:flex;flex-direction:column;gap:8px;">
            <label class="field-label" for="drawerNotesInput" style="margin:0;">Kişisel Notlar</label>
            <textarea id="drawerNotesInput" class="textarea" rows="4" placeholder="Kampüs, yurt, ulaşım, Erasmus ve mezun yorumları...">${escapeHtml(p.notes || '')}</textarea>
          </div>
          <div class="sheet-card" style="display:flex;flex-direction:column;gap:9px;">
            <label class="field-label" style="margin:0;">Tanıtım / Öğrenciye Sorulacak Sorular</label>
            ${(p.questions || []).length
              ? `<div style="display:flex;flex-direction:column;gap:6px;">
                  ${p.questions
                    .map(
                      (qItem, idx) => `<div class="question-row ${qItem.done ? 'done' : ''}">
                        <button type="button" class="btn-ghost" data-toggle-question="${idx}" style="display:flex;align-items:center;gap:7px;padding:0;text-align:left;flex:1;color:inherit;">
                          <span style="color:${qItem.done ? 'var(--green)' : 'var(--text-tertiary)'};font-weight:700;">${qItem.done ? '✓' : '○'}</span>
                          <span>${escapeHtml(qItem.text)}</span>
                        </button>
                        <button type="button" class="btn-ghost" data-del-question="${idx}" title="Sil">${SF.close}</button>
                      </div>`,
                    )
                    .join('')}
                </div>`
              : `<div style="font-size:12.5px;color:var(--text-tertiary);">Henüz soru eklenmedi.</div>`}
            <form class="pc-add-row" id="addQuestionForm" style="margin-top:auto;">
              <input class="input" id="addQuestionInput" placeholder="Örn: Yurt çıkma oranı ve staj imkânları nasıl?" />
              <button class="btn btn-sm btn-icon" type="submit" title="Soru ekle">${SF.plus}</button>
            </form>
          </div>
        </div>
      </section>
  `;

  const researchTabHtml = `
      <section class="drawer-section">
        <div class="section-heading">
          <span>Araştırma Kontrolü &amp; Kaynaklar</span>
          <span class="tabular">${checkDone} / ${PROGRAM_CHECKLIST_ITEMS.length}</span>
        </div>
        <div class="sheet-card" style="display:flex;flex-direction:column;gap:14px;">
          <div style="display:flex;flex-wrap:wrap;gap:7px;">
            ${PROGRAM_CHECKLIST_ITEMS.map((it) => {
              const checked = Boolean(p.checklist?.[it.key]);
              return `<button class="check-chip ${checked ? 'checked' : ''}" data-prog-check="${it.key}">
                <span>${checked ? '✓' : '○'}</span> ${escapeHtml(it.label)}
              </button>`;
            }).join('')}
          </div>

          <div style="border-top:0.5px solid var(--separator-subtle);padding-top:12px;">
            <div style="font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:8px;">Tek Tıkla Hızlı Araştırma</div>
            <div class="research-shortcuts-grid">
              ${(() => {
                const qBase = `${p.university} ${p.department}`;
                const shortcuts = [
                  { label: 'Ders Müfredatı', url: `https://www.google.com/search?q=${encodeURIComponent(`"${p.university}" "${p.department}" ders müfredatı`)}` },
                  { label: 'YouTube Yorumları', url: `https://www.youtube.com/results?search_query=${encodeURIComponent(qBase)}` },
                  { label: 'LinkedIn Mezunlar', url: `https://www.google.com/search?q=${encodeURIComponent(`site:linkedin.com/in "${p.university}" "${p.department}"`)}` },
                  { label: 'Kampüs & Yurt Haritası', url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.university} ${p.faculty || p.department} ${p.city}`)}` },
                  { label: 'Erasmus & Değişim', url: `https://www.google.com/search?q=${encodeURIComponent(`"${p.university}" "${p.department}" erasmus anlaşmaları`)}` },
                ];
                return shortcuts
                  .map((sc) => `<a class="research-shortcut-chip" href="${sc.url}" target="_blank" rel="noopener">${sc.label} ${SF.external}</a>`)
                  .join('');
              })()}
            </div>
          </div>

          <div style="border-top:0.5px solid var(--separator-subtle);padding-top:12px;">
            <div style="font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:8px;">Kaydedilen Linkler (YouTube, Müfredat PDF, Forum)</div>
            ${(p.links || []).length
              ? `<div class="link-list">
                  ${p.links
                    .map(
                      (lk, idx) => `<div class="link-row">
                        <a href="${escapeHtml(lk.url)}" target="_blank" rel="noopener">${escapeHtml(lk.title || lk.url)} ${SF.external}</a>
                        <button class="btn-ghost" data-del-link="${idx}" title="Sil">${SF.close}</button>
                      </div>`,
                    )
                    .join('')}
                </div>`
              : ''}
            <form id="addLinkForm" style="display:flex;gap:6px;flex-wrap:wrap;">
              <input class="input" id="addLinkTitle" placeholder="Başlık (ör. Ders Programı)" style="flex:1;min-width:120px;padding:6px 12px;font-size:12.5px;border-radius:999px;" />
              <input class="input" id="addLinkUrl" type="url" placeholder="https://..." style="flex:1.4;min-width:140px;padding:6px 12px;font-size:12.5px;border-radius:999px;" />
              <button class="btn btn-sm btn-icon" type="submit" title="Link ekle">${SF.plus}</button>
            </form>
          </div>
        </div>
      </section>

      <section class="drawer-section">
        <div class="section-heading">
          <span>Buna Benzer 5 Alternatif</span>
          <span style="font-size:11.5px;color:var(--text-tertiary);font-weight:500;">12.239 Katalog · 0 ms</span>
        </div>
        <div class="similar-list" id="drawerSimilarHost">
          ${renderShimmerSkeleton(3)}
        </div>
      </section>
  `;

  container.innerHTML = `
    <div class="drawer-header drawer-header-clean has-brand-glow" id="drawerHeaderBar" style="--drawer-brand-rgb:${drawerBrandRgb};">
      <div class="drawer-topbar">
        <div class="drawer-topbar-left">
          ${pool.length > 1 && curIdx !== -1
            ? `<div class="drawer-nav-cluster" title="Önceki / Sonraki bölüm (← →)">
                <button class="btn btn-ghost btn-icon btn-sm" id="drawerPrevBtn" aria-label="Önceki bölüm" style="width:26px;height:26px;">
                  <svg class="sf-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m15 18-6-6 6-6"/></svg>
                </button>
                <span class="drawer-nav-pos tabular">${curIdx + 1} / ${pool.length}</span>
                <button class="btn btn-ghost btn-icon btn-sm" id="drawerNextBtn" aria-label="Sonraki bölüm" style="width:26px;height:26px;">
                  <svg class="sf-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m9 18 6-6-6-6"/></svg>
                </button>
              </div>`
            : ''}
          ${isPreview
            ? `<span class="pill" style="background:var(--accent-soft);color:var(--accent);font-weight:600;">YÖK Atlas</span>`
            : `<span class="pill pill-risk-${escapeHtml(p.risk || 'hedef')}">${escapeHtml(riskMeta.label)}</span>`}
          <button class="pill mono drawer-code-chip" id="copyCodeBtn" title="Program kodunu kopyala">${escapeHtml(p.code)} ${SF.copy}</button>
          <div class="drawer-sticky-summary tabular" title="${escapeHtml(p.university)} — ${escapeHtml(p.department)}">
            <span class="drawer-sticky-name">${escapeHtml(p.university)} · ${escapeHtml(p.department)}</span>
            ${p.latestRank ? `<span class="drawer-sticky-stat">#${formatRank(p.latestRank)}</span>` : ''}
            ${p.latestScore ? `<span class="drawer-sticky-score">${formatScore(p.latestScore)}</span>` : ''}
          </div>
        </div>
        <div class="drawer-header-actions">
          ${isPreview
            ? `${!ui.readOnlyShare ? `<button class="btn btn-primary btn-sm" id="drawerAddFromPreviewBtn" type="button">${SF.plus} Listeme Ekle</button>` : ''}
               ${APP_STORE_AI_ENABLED ? `<button class="btn btn-soft btn-sm" id="drawerAskGeminiBtn" type="button" title="Bu bölüm hakkında Gemini AI'a soru sor">Gemini'ye Sor</button>` : ''}
               <a class="btn btn-sm drawer-desktop-only-btn" href="${escapeHtml(p.yokAtlasUrl)}" target="_blank" rel="noopener">YÖK Atlas ${SF.external}</a>
               <button class="btn btn-sm btn-icon" id="drawerShareBtn" type="button" title="Bölümü Paylaş" aria-label="Bölümü Paylaş">${SF.share}</button>
               <button class="btn btn-sm btn-icon drawer-desktop-only-btn" id="drawerPrintBtn" type="button" title="Bölüm karnesini PDF / Yazdır (⌘P)" aria-label="Yazdır / PDF">${SF.print}</button>`
            : `${APP_STORE_AI_ENABLED ? `<button class="btn btn-soft btn-sm" id="drawerAskGeminiBtn" type="button" title="Bu bölüm hakkında Gemini AI'a soru sor">Gemini'ye Sor</button>` : ''}
               <button class="btn btn-sm drawer-desktop-only-btn ${state.compareCodes.includes(p.code) ? 'btn-soft' : ''}" id="drawerCompareBtn">
                 ${state.compareCodes.includes(p.code) ? `${SF.check} Kıyasla` : `${SF.plus} Kıyasla`}
               </button>
               <a class="btn btn-sm drawer-desktop-only-btn" href="${escapeHtml(p.yokAtlasUrl)}" target="_blank" rel="noopener">YÖK Atlas ${SF.external}</a>
               ${state.programs.length >= 2 ? `<button class="btn btn-sm drawer-desktop-only-btn" id="drawerSplitViewBtn" type="button" title="iPadOS Split View ile yan yana incele">Split View</button>` : ''}
               <button class="btn btn-sm btn-icon" id="drawerShareBtn" type="button" title="Bölümü Paylaş" aria-label="Bölümü Paylaş">${SF.share}</button>
               <button class="btn btn-sm btn-icon drawer-desktop-only-btn" id="drawerPrintBtn" type="button" title="Bölüm karnesini PDF / Yazdır (⌘P)" aria-label="Yazdır / PDF">${SF.print}</button>
               ${!ui.readOnlyShare ? `<button class="btn btn-sm btn-icon drawer-desktop-only-btn" id="drawerRefreshBtn" title="YÖK Atlas verisini güncelle" aria-label="Güncelle">${SF.refresh}</button>` : ''}
               ${!ui.readOnlyShare ? `<button class="btn btn-sm btn-icon btn-danger" id="drawerDeleteBtn" title="Listeden çıkar" aria-label="Listeden çıkar">${SF.trash}</button>` : ''}`}
          <button class="drawer-close-circle" id="closeDrawerBtn" type="button" aria-label="Kapat">${SF.close}</button>
        </div>
      </div>

      <div class="drawer-identity-row">
        <div class="drawer-avatar-wrap">${renderAvatar(p)}</div>
        <div class="drawer-identity-text">
          <h2 class="drawer-title-text">${escapeHtml(p.department)}</h2>
          <div class="drawer-subtitle-text">
            <span class="drawer-uni-name">${escapeHtml(p.university)}</span>
            ${p.faculty ? `<span class="drawer-faculty-sep" aria-hidden="true">·</span><span class="drawer-faculty-name">${escapeHtml(p.faculty)}</span>` : ''}
          </div>
          ${metaPills.length
            ? `<div class="drawer-meta-pills">
                ${metaPills.map((tag) => `<span class="drawer-meta-chip">${escapeHtml(tag)}</span>`).join('')}
              </div>`
            : ''}
        </div>
      </div>

      <div class="drawer-mobile-actions-strip">
        ${!isPreview
          ? `<button type="button" class="drawer-mob-act ${state.compareCodes.includes(p.code) ? 'is-active' : ''}" id="drawerMobileCompareBtn">${state.compareCodes.includes(p.code) ? `${SF.check} Kıyaslada` : `${SF.plus} Kıyasla`}</button>`
          : ''}
        <a class="drawer-mob-act" href="${escapeHtml(p.yokAtlasUrl)}" target="_blank" rel="noopener">YÖK Atlas ${SF.external}</a>
        <button type="button" class="drawer-mob-act mono" id="drawerMobileCodeBtn">${escapeHtml(p.code)} ${SF.copy}</button>
        ${!isPreview && !ui.readOnlyShare
          ? `<button type="button" class="drawer-mob-act" id="drawerMobileRefreshBtn">${SF.refresh} Güncelle</button>`
          : ''}
      </div>

      <div class="drawer-tabs-wrap">
        <div class="segmented drawer-tab-segmented" role="tablist" aria-label="Bölüm detay sekmeleri">
          <button type="button" class="seg-btn ${drawerTab === 'overview' ? 'active' : ''}" data-drawer-tab="overview"><span class="tab-lbl-full">Veriler &amp; Netler</span><span class="tab-lbl-short">Veriler</span></button>
          ${!isPreview ? `<button type="button" class="seg-btn ${drawerTab === 'notes' ? 'active' : ''}" data-drawer-tab="notes"><span class="tab-lbl-full">Değerlendirme &amp; Notlar</span><span class="tab-lbl-short">Notlar</span></button>` : ''}
          <button type="button" class="seg-btn ${drawerTab === 'research' ? 'active' : ''}" data-drawer-tab="research"><span class="tab-lbl-full">Araştırma &amp; Benzerler</span><span class="tab-lbl-short">Benzerler</span></button>
        </div>
      </div>
    </div>

    <div class="drawer-body drawer-body-clean">
      <div class="drawer-flow ${animateTab ? 'drawer-tab-enter' : ''}">
        ${drawerTab === 'overview' ? overviewTabHtml : drawerTab === 'notes' ? notesTabHtml : researchTabHtml}
      </div>
    </div>
  `;

  if (animateSwap) {
    const swapClass =
      slideDir === 'next'
        ? 'drawer-slide-from-right'
        : slideDir === 'prev'
          ? 'drawer-slide-from-left'
          : 'drawer-swap-in';
    const bodyEl = container.querySelector('.drawer-body');
    const identityEl = container.querySelector('.drawer-identity-row');
    bodyEl?.classList.add(swapClass);
    if (slideDir) identityEl?.classList.add(swapClass);
  }
  bindDrawerEvents(p);
  bindInteractiveCharts(container);
  initSlidingSegmentedControls();

  if (container._hdrRO) {
    try { container._hdrRO.disconnect(); } catch {}
    container._hdrRO = null;
  }

  if (savedDrawerScrollTop > 0) {
    container.scrollTop = savedDrawerScrollTop;
    requestAnimationFrame(() => {
      if (container.isConnected && Math.abs(container.scrollTop - savedDrawerScrollTop) > 2) {
        container.scrollTop = savedDrawerScrollTop;
      }
    });
  } else {
    container.scrollTop = 0;
  }

  // Feature #1: Dynamic University Logo Ambient Glow on Drawer Header (0ms cached)
  const logoSrc = getProgramLogoUrl(p);
  const currentCode = p.code;
  if (logoSrc) {
    extractLogoAmbientColor(logoSrc).then((col) => {
      if (!col || ui.drawerCode !== currentCode) return;
      const hdr = document.getElementById('drawerHeaderBar');
      if (!hdr) return;
      hdr.style.setProperty('--drawer-brand-rgb', col.rgb);
      hdr.classList.add('has-brand-glow');
    });
  }

  // Feature #7: Hydrate "Buna Benzer 5 Alternatif" from Built-In 0ms Catalog when on Research tab
  if (drawerTab === 'research') {
    findSimilarProgramsInCatalog(p, {
      excludeCodes: state.programs.map((item) => item.code),
      limit: 5,
    })
      .then((similars) => {
        if (ui.drawerCode !== currentCode) return;
        const host = document.getElementById('drawerSimilarHost');
        if (!host) return;
        if (!similars.length) {
          host.innerHTML = `<div style="font-size:12.5px;color:var(--text-tertiary);padding:4px 2px;">Bu banda eklenebilecek yeni alternatif bulunamadı.</div>`;
          return;
        }
        host.innerHTML = similars
          .map(
            (item) => `<div class="similar-row">
              <div class="similar-row-info">
                ${renderAvatar(item)}
                <div style="min-width:0;flex:1;">
                  <div class="similar-row-title">${escapeHtml(item.department)}</div>
                  <div class="similar-row-sub">${escapeHtml(item.university)} · ${escapeHtml(item.city)} · <strong class="tabular">${formatRank(item.latestRank)}</strong></div>
                  <div style="font-size:11px;color:var(--accent);font-weight:600;margin-top:2px;">${escapeHtml(item.similarityReason)}</div>
                </div>
              </div>
              ${!ui.readOnlyShare
                ? `<button class="btn btn-soft btn-sm" type="button" data-similar-add="${escapeHtml(item.code)}" style="flex-shrink:0;">${SF.plus} Ekle</button>`
                : ''}
            </div>`,
          )
          .join('');

        host.querySelectorAll('[data-similar-add]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const addCode = btn.dataset.similarAdd;
            btn.disabled = true;
            btn.textContent = '...';
            try {
              const full = await fetchProgramFromApi(addCode);
              addProgramToState(full);
              renderAll();
              btn.textContent = 'Eklendi ✓';
              showToast(`${full.university} — ${full.department} listene eklendi.`, 'success');
            } catch (err) {
              btn.disabled = false;
              btn.innerHTML = `${SF.plus} Ekle`;
              showToast(err.message || 'Eklenemedi.', 'error');
            }
          });
        });
      })
      .catch(() => {});
  }

  // Feature 4 (v143): Clickable DGS Target Lisans Department Chips -> instant 4-year search
  container.querySelectorAll('[data-dgs-search-dept]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetDept = btn.dataset.dgsSearchDept;
      if (!targetDept) return;
      playHapticTick('commit');
      closeDrawer();
      ui.region = 'TR';
      ui.tab = 'preferences';
      ui.eaAtlasFilters = {
        ...createDefaultEaAtlasFilters(),
        scoreType: 'ALL',
        depts: [targetDept],
        searched: true,
      };
      renderAll();
      requestAnimationFrame(() => {
        document.getElementById('eaAtlasResultsSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  });
}

function syncEditorialPrintState() {
  const drawerOpen = Boolean(document.getElementById('detailDrawer')?.classList.contains('open'));
  const dateStr = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  const printOwnerName = state.studentName || authUser?.displayName || '';
  const profileLabel = printOwnerName ? `${printOwnerName} · ` : '';
  document.body.dataset.printStamp = `TercihAtlas · YKS 2027 · ${profileLabel}${dateStr}`;
  document.body.classList.toggle('printing-drawer', drawerOpen);
}
window.addEventListener('beforeprint', syncEditorialPrintState);
window.addEventListener('afterprint', () => document.body.classList.remove('printing-drawer'));

async function shareProgramOrList(program = null) {
  const title = program
    ? `${program.university} — ${program.department}`
    : `TercihAtlas · YKS 2027 Tercih Listem (${state.programs.length} Bölüm)`;
  const text = program
    ? [
        `${program.university} — ${program.department}`,
        `ÖSYM Kodu: ${program.code} · Puan Türü: ${program.scoreType || 'EA'}`,
        `2026 Taban Sıralama: ${program.latestRank ? `#${formatRank(program.latestRank)}` : 'Yeni'} · Puan: ${formatScore(program.latestScore)}`,
        `Şehir: ${program.city || '—'} · Dil: ${program.language || 'Türkçe'}${program.scholarship ? ` · ${program.scholarship}` : ''}`,
      ].join('\n')
    : state.programs.length
      ? state.programs
          .slice(0, 24)
          .map(
            (item, i) =>
              `${String(i + 1).padStart(2, '0')}. ${item.university} — ${item.department} (${item.latestRank ? `#${formatRank(item.latestRank)}` : 'Yeni'} · ${item.code})`,
          )
          .join('\n')
      : 'TercihAtlas ile 21.493 YKS Lisans ve Önlisans bölümünü incele.';
  const url = program?.yokAtlasUrl || '';

  const res = await shareNativeContent({ title, text, url });
  if (res.ok && res.method === 'clipboard') {
    showToast('Paylaşım metni panoya kopyalandı.', 'success');
  } else if (res.ok && (res.method === 'native' || res.method === 'webshare')) {
    playHapticTick('success');
  }
}

async function triggerEditorialPrint() {
  if (window.Capacitor?.isNativePlatform?.()) {
    const { program: openP } = ui.drawerCode ? resolveDrawerProgramByCode(ui.drawerCode) : { program: null };
    await shareProgramOrList(openP || null);
    return;
  }
  syncEditorialPrintState();
  window.print();
}

function bindDrawerEvents(p) {
  document.getElementById('drawerPrevBtn')?.addEventListener('click', () => stepDrawerProgram(-1));
  document.getElementById('drawerNextBtn')?.addEventListener('click', () => stepDrawerProgram(1));
  document.getElementById('drawerShareBtn')?.addEventListener('click', () => {
    playHapticTick('step');
    shareProgramOrList(p);
  });
  document.getElementById('drawerMobileCompareBtn')?.addEventListener('click', () => {
    document.getElementById('drawerCompareBtn')?.click();
  });
  document.getElementById('drawerMobileCodeBtn')?.addEventListener('click', () => {
    document.getElementById('copyCodeBtn')?.click();
  });
  document.getElementById('drawerMobileRefreshBtn')?.addEventListener('click', () => {
    document.getElementById('drawerRefreshBtn')?.click();
  });
  document.getElementById('drawerPrintBtn')?.addEventListener('click', () => {
    playHapticTick('step');
    triggerEditorialPrint();
  });

  // Item #2: Similar Alternatives Rail — 1-click switch & 1-click compare
  document.querySelectorAll('#drawerContent [data-alt-open]').forEach((el) => {
    el.addEventListener('click', () => {
      const altCode = el.dataset.altOpen;
      if (!altCode) return;
      playHapticTick('step');
      openDrawer(altCode, { previewPool: ui.previewPool });
    });
  });

  document.querySelectorAll('#drawerContent [data-alt-compare]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const altCode = btn.dataset.altCompare;
      if (!altCode) return;
      playHapticTick('commit');
      closeDrawer();
      ui.eaCompareCodes = [p.code, altCode];
      openEaCompareModal();
    });
  });

  // Item #4: Live 4–5 Year Inflation & FX Shock Simulator controls (0ms in-place update)
  const refreshTuitionShockBody = () => {
    const bodyEl = document.getElementById('tuitionShockSimBody');
    if (!bodyEl) return;
    bodyEl.innerHTML = renderTuitionShockSimBodyHtml(p, {
      usdTry: state.costSettings?.usdTry || 38,
      eurTry: state.costSettings?.eurTry || 41,
      inflationPct: ui.tuitionShockInfl,
      fxRate: ui.tuitionShockFx,
      includePrep: ui.tuitionShockPrep,
      escapeHtml,
    });
    const inflValEl = document.getElementById('tshockInflVal');
    if (inflValEl) inflValEl.textContent = `%${ui.tuitionShockInfl}`;
    const inflSliderEl = document.getElementById('tshockInflSlider');
    if (inflSliderEl && Number(inflSliderEl.value) !== ui.tuitionShockInfl) {
      inflSliderEl.value = String(ui.tuitionShockInfl);
    }
    const fxValEl = document.getElementById('tshockFxVal');
    if (fxValEl && ui.tuitionShockFx != null) fxValEl.textContent = `${ui.tuitionShockFx} ₺`;
    document.querySelectorAll('#tuitionShockSimBox [data-tshock-preset]').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.tshockPreset) === ui.tuitionShockInfl);
    });
  };

  document.querySelectorAll('#tuitionShockSimBox [data-tshock-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.tuitionShockInfl = Number(btn.dataset.tshockPreset) || 50;
      playHapticTick('step');
      refreshTuitionShockBody();
    });
  });

  document.getElementById('tshockInflSlider')?.addEventListener('input', (e) => {
    ui.tuitionShockInfl = Number(e.target.value) || 50;
    refreshTuitionShockBody();
  });

  document.getElementById('tshockFxSlider')?.addEventListener('input', (e) => {
    ui.tuitionShockFx = Number(e.target.value) || 40;
    refreshTuitionShockBody();
  });

  document.getElementById('tshockPrepToggle')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const isCurrentlyPrep = btn.getAttribute('aria-pressed') === 'true';
    ui.tuitionShockPrep = !isCurrentlyPrep;
    btn.setAttribute('aria-pressed', ui.tuitionShockPrep ? 'true' : 'false');
    btn.classList.toggle('active', ui.tuitionShockPrep);
    btn.textContent = ui.tuitionShockPrep ? '✓ Hazırlık Dahil (5 Yıl)' : 'Hazırlık Muaf (4 Yıl)';
    const titleEl = document.querySelector('#tuitionShockSimBox .tshock-title');
    if (titleEl) {
      titleEl.textContent = titleEl.textContent.replace(/\b[45] Yıllık\b/, `${ui.tuitionShockPrep ? 5 : 4} Yıllık`);
    }
    playHapticTick('step');
    refreshTuitionShockBody();
  });
  document.getElementById('closeDrawerBtn')?.addEventListener('click', closeDrawer);
  document.getElementById('drawerAddFromPreviewBtn')?.addEventListener('click', () => {
    const atlas = getCachedEaAtlas();
    const hit = atlas?.byCode?.get(p.code);
    const full = hit ? eaAtlasProgramToFullProgram(hit, atlas.conditions) : p;
    addProgramToState(full);
    ui.previewProgram = null;
    playHapticTick('commit');
    renderAll();
    renderDrawer();
    showToast(`${full.university} — ${full.department} tercih listene eklendi.`, 'success');
  });
  document.getElementById('copyCodeBtn')?.addEventListener('click', () => {
    navigator.clipboard?.writeText(p.code);
    showToast(`Program kodu (${p.code}) kopyalandı.`, 'success');
  });
  document.getElementById('drawerRefreshBtn')?.addEventListener('click', () => refreshProgramLive(p.code));
  document.getElementById('drawerAskGeminiBtn')?.addEventListener('click', () => {
    closeDrawer();
    openGeminiAssistant({
      prefill: `${p.university} — ${p.department} (${formatRank(p.latestRank)}) hakkında artı/eksi değerlendirmesi, 2027 taban sıralama tahmini ve mezuniyet/kariyer açısından dürüst yorumunu yazar mısın?`,
      autoSend: true,
    });
  });
  document.getElementById('drawerSplitViewBtn')?.addEventListener('click', () => {
    closeDrawer();
    openSplitView(p.code);
  });
  document.getElementById('drawerCompareBtn')?.addEventListener('click', () => {
    toggleCompare(p.code);
    renderDrawer();
  });
  document.getElementById('drawerDeleteBtn')?.addEventListener('click', () => removeProgram(p.code));
  document.getElementById('drawerEditMyNetsBtn')?.addEventListener('click', openMyNetsModal);

  document.querySelectorAll('[data-drawer-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTab = btn.dataset.drawerTab;
      if (!nextTab || ui.drawerTab === nextTab) return;
      ui.drawerTab = nextTab;
      playHapticTick('tick');
      renderDrawer({ animateTab: true });
      const bodyEl = document.querySelector('#drawerContent .drawer-body');
      if (bodyEl) bodyEl.scrollTop = 0;
    });
  });

  document.querySelectorAll('[data-chart-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.drawerChartMode = btn.dataset.chartMode;
      renderDrawer();
    });
  });

  document.querySelectorAll('[data-net-year]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.drawerNetYear = Number(btn.dataset.netYear);
      renderDrawer();
    });
  });

  document.querySelectorAll('[data-set-risk]').forEach((btn) => {
    btn.addEventListener('click', () => {
      p.risk = btn.dataset.setRisk;
      saveState();
      renderAll();
      renderDrawer();
    });
  });

  const ctCard = document.getElementById('careerTransferCard');
  if (ctCard) {
    ctCard.querySelectorAll('[data-ct-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.ctTab;
        ctCard.querySelectorAll('[data-ct-tab]').forEach((b) => b.classList.toggle('is-active', b === btn));
        ctCard.querySelectorAll('[data-ct-pane]').forEach((pane) => pane.classList.toggle('is-active', pane.dataset.ctPane === key));
        playHapticTick('tick');
      });
    });
  }

  const bindCampusLivingEvents = () => {
    const card = document.getElementById('campusLivingCard');
    if (!card) return;
    const swapInPlace = () => {
      const prevHeight = card.getBoundingClientRect().height;
      const html = renderCampusAndLivingCardHtml(p, {
        mode: ui.campusLivingMode || 'dorm',
        includePrep: ui.campusLivingPrep,
        eurTry: state.costSettings?.eurTry || 39,
        escapeHtml,
      });
      const tmp = document.createElement('div');
      tmp.innerHTML = html.trim();
      const nextEl = tmp.firstElementChild;
      if (nextEl && card.parentNode) {
        nextEl.classList.add('cl-swapping');
        card.replaceWith(nextEl);
        const nextHeight = nextEl.getBoundingClientRect().height;
        if (Math.abs(nextHeight - prevHeight) > 2) {
          nextEl.style.height = `${prevHeight}px`;
          nextEl.style.overflow = 'hidden';
          nextEl.style.transition = 'height 260ms cubic-bezier(0.22, 1, 0.36, 1)';
          requestAnimationFrame(() => {
            nextEl.style.height = `${nextHeight}px`;
            setTimeout(() => {
              nextEl.style.height = '';
              nextEl.style.overflow = '';
              nextEl.style.transition = '';
            }, 280);
          });
        }
        setTimeout(() => nextEl.classList.remove('cl-swapping'), 280);
        bindCampusLivingEvents();
        initSlidingSegmentedControls();
      }
    };
    card.querySelectorAll('[data-cl-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = btn.dataset.clMode;
        if (!m || m === ui.campusLivingMode) return;
        ui.campusLivingMode = m;
        playHapticTick('step');
        swapInPlace();
      });
    });
    card.querySelectorAll('[data-cl-prep]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextPrep = btn.dataset.clPrep === '1';
        ui.campusLivingPrep = nextPrep;
        playHapticTick('step');
        swapInPlace();
      });
    });
  };
  bindCampusLivingEvents();

  document.querySelectorAll('[data-set-star]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = Number(btn.dataset.setStar);
      p.rating = p.rating === val ? 0 : val;
      saveState();
      renderAll();
      renderDrawer();
    });
  });

  document.querySelectorAll('[data-sub-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.subKey;
      const val = Number(btn.dataset.subVal);
      p.subRatings = { ...(p.subRatings || {}) };
      p.subRatings[k] = p.subRatings[k] === val ? 0 : val;
      const vals = PROGRAM_SUBRATING_ITEMS.map((it) => Number(p.subRatings[it.key]) || 0).filter((x) => x > 0);
      if (vals.length) {
        p.rating = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
      }
      saveState();
      renderAll();
      renderDrawer();
    });
  });

  document.getElementById('addQuestionForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('addQuestionInput')?.value.trim();
    if (!val) return;
    p.questions = [...(p.questions || []), { text: val, done: false }];
    saveState();
    renderDrawer();
  });

  document.querySelectorAll('[data-toggle-question]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.toggleQuestion);
      if (!p.questions?.[idx]) return;
      p.questions[idx].done = !p.questions[idx].done;
      saveState();
      renderDrawer();
    });
  });

  document.querySelectorAll('[data-del-question]').forEach((btn) => {
    btn.addEventListener('click', () => {
      p.questions.splice(Number(btn.dataset.delQuestion), 1);
      saveState();
      renderDrawer();
    });
  });

  document.querySelectorAll('[data-prog-check]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.progCheck;
      p.checklist = { ...(p.checklist || {}), [key]: !p.checklist?.[key] };
      saveState();
      renderAll();
      renderDrawer();
    });
  });

  document.getElementById('addLinkForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const titleEl = document.getElementById('addLinkTitle');
    const urlEl = document.getElementById('addLinkUrl');
    const rawUrl = urlEl.value.trim();
    if (!rawUrl) return;
    const url = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    p.links = [...(p.links || []), { title: titleEl.value.trim() || rawUrl, url }];
    saveState();
    renderDrawer();
  });

  document.querySelectorAll('[data-del-link]').forEach((btn) => {
    btn.addEventListener('click', () => {
      p.links.splice(Number(btn.dataset.delLink), 1);
      saveState();
      renderDrawer();
    });
  });

  document.getElementById('drawerAiResearchBtn')?.addEventListener('click', async () => {
    const code = p.code;
    ui.drawerAiResearch[code] = { loading: true, rawText: '', applied: false };
    playHapticTick('commit');
    renderDrawer();
    try {
      const finalReply = await streamGeminiReply({
        messages: [{ role: 'user', text: buildProgramResearchPrompt(p) }],
        systemInstruction: buildTercihAtlasAiContext(state, {
          estimateYksRankFromNets,
          compute2027Projection,
          auditPreferenceOrder,
          activeScenarioName: getActiveScenario()?.name || 'Plan A',
          channelId: 'strategy',
          studyPlan: geminiUi.studyPlan,
          userName: state.studentName || authUser?.displayName || '',
          topicSummary: summarizeTopicsForAi(state.topicProgress),
          memorySummary: summarizeMemoriesForAi(state.aiMemories),
        }),
        model: geminiUi.model,
        think: false,
        deepSearch: true,
        onChunk: (_d, acc) => {
          ui.drawerAiResearch[code].rawText = acc;
          const liveEl = document.getElementById('drawerAiResearchLive');
          if (liveEl) {
            const parsed = parseProgramProsConsJson(acc);
            liveEl.innerHTML = renderAiMarkdown(parsed.cleanText);
          }
        },
      });
      ui.drawerAiResearch[code] = { loading: false, rawText: finalReply, applied: false };
      playHapticTick('commit');
    } catch (err) {
      ui.drawerAiResearch[code] = {
        loading: false,
        rawText: `**Bağlantı Uyarısı:** ${err?.message || 'Araştırma tamamlanamadı.'}`,
        applied: false,
      };
    }
    if (ui.drawerCode === code) renderDrawer();
  });

  document.getElementById('drawerApplyProsConsBtn')?.addEventListener('click', () => {
    const resObj = ui.drawerAiResearch?.[p.code];
    const parsed = resObj?.rawText ? parseProgramProsConsJson(resObj.rawText) : null;
    if (!parsed?.result) return;
    const existingPros = new Set((p.pros || []).map((x) => x.toLocaleLowerCase('tr')));
    const existingCons = new Set((p.cons || []).map((x) => x.toLocaleLowerCase('tr')));
    const newPros = parsed.result.pros.filter((x) => !existingPros.has(x.toLocaleLowerCase('tr')));
    const newCons = parsed.result.cons.filter((x) => !existingCons.has(x.toLocaleLowerCase('tr')));
    p.pros = [...(p.pros || []), ...newPros];
    p.cons = [...(p.cons || []), ...newCons];
    resObj.applied = true;
    saveState();
    playHapticTick('commit');
    renderAll();
    renderDrawer();
    showToast(`${newPros.length} artı ve ${newCons.length} eksi ${p.university} kartına eklendi!`, 'success');
  });

  document.getElementById('drawerUnlockProbProBtn')?.addEventListener('click', () => {
    requirePro('2027 Yerleşme Olasılığı & Net Açığı Raporu');
  });

  document.querySelectorAll('[data-quick-pro]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.quickPro;
      if (!val) return;
      p.pros = [...new Set([...(p.pros || []), val])];
      playHapticTick('step');
      saveState();
      renderAll();
      renderDrawer();
    });
  });

  document.querySelectorAll('[data-quick-con]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.quickCon;
      if (!val) return;
      p.cons = [...new Set([...(p.cons || []), val])];
      playHapticTick('step');
      saveState();
      renderAll();
      renderDrawer();
    });
  });

  document.getElementById('addProForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('addProInput').value.trim();
    if (!val) return;
    p.pros = [...(p.pros || []), val];
    saveState();
    renderAll();
    renderDrawer();
  });

  document.getElementById('addConForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('addConInput').value.trim();
    if (!val) return;
    p.cons = [...(p.cons || []), val];
    saveState();
    renderAll();
    renderDrawer();
  });

  document.querySelectorAll('[data-del-pro]').forEach((btn) => {
    btn.addEventListener('click', () => {
      p.pros.splice(Number(btn.dataset.delPro), 1);
      saveState();
      renderAll();
      renderDrawer();
    });
  });

  document.querySelectorAll('[data-del-con]').forEach((btn) => {
    btn.addEventListener('click', () => {
      p.cons.splice(Number(btn.dataset.delCon), 1);
      saveState();
      renderAll();
      renderDrawer();
    });
  });

  const notesEl = document.getElementById('drawerNotesInput');
  let noteTimer = null;
  notesEl?.addEventListener('input', () => {
    p.notes = notesEl.value;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => {
      saveState();
      renderAll();
    }, 450);
  });
}

// ============================================================================
// Spotlight Modal: Live YÖK Atlas Search + Direct Code / Link Paste
// ============================================================================
function getSpotlightNavItems() {
  return Array.from(document.querySelectorAll('#spotlightLocalHits .search-result-row, #addModalPreview .search-result-row'));
}

function highlightSpotlightIdx(nextIdx) {
  const items = getSpotlightNavItems();
  items.forEach((el) => el.classList.remove('kbd-active'));
  if (!items.length || nextIdx < 0) {
    ui.spotlightIdx = -1;
    return;
  }
  const wrapped = ((nextIdx % items.length) + items.length) % items.length;
  ui.spotlightIdx = wrapped;
  const active = items[wrapped];
  active.classList.add('kbd-active');
  active.scrollIntoView({ block: 'nearest' });
}

function openAddModal(prefillText = '') {
  ui.spotlightIdx = -1;
  const overlay = document.getElementById('addModalOverlay');
  const input = document.getElementById('programCodeInput');
  document.getElementById('addModalFeedback').innerHTML = '';
  document.getElementById('addModalPreview').innerHTML = '';
  const localHits = document.getElementById('spotlightLocalHits');
  if (localHits) localHits.innerHTML = '';
  if (input) {
    input.value = prefillText;
    autoSizeSpotlightInput(input);
    renderSpotlightLocalHits(prefillText);
    if (!isMobileTouchDevice()) {
      setTimeout(() => input.focus(), 60);
    }
  }
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  const spotBody = overlay.querySelector('.spotlight-body-v2');
  if (spotBody) spotBody.scrollTop = 0;
  if (!getCachedEaAtlas()) {
    loadEaAtlas()
      .then(() => {
        if (overlay.classList.contains('open')) {
          renderSpotlightLocalHits(document.getElementById('programCodeInput')?.value || '');
        }
      })
      .catch(() => {});
  }
  if (prefillText) handleSpotlightAction();
}

function renderSpotlightLocalHits(rawQuery) {
  const host = document.getElementById('spotlightLocalHits');
  if (!host) return;
  const q = String(rawQuery || '').trim().toLocaleLowerCase('tr');
  const quickStrip = document.getElementById('spotQuickStrip');
  if (quickStrip) quickStrip.style.display = q.length >= 2 ? 'none' : '';
  const allCmdHits = matchSpotlightCommands(rawQuery);
  const cmdHits = q.length < 2 ? allCmdHits.slice(0, 5) : allCmdHits;

  const trHits =
    q.length >= 2
      ? state.programs
          .filter((p) => {
            const hay = [
              p.code,
              p.university,
              p.department,
              p.city,
              p.notes,
              ...(p.pros || []),
              ...(p.cons || []),
              ...(p.links || []).map((l) => `${l.title} ${l.url}`),
            ]
              .filter(Boolean)
              .join(' ')
              .toLocaleLowerCase('tr');
            return hay.includes(q);
          })
          .slice(0, 5)
      : [];

  const atlas = getCachedEaAtlas();
  const savedCodesSet = new Set(state.programs.map((p) => p.code));
  const trHitCodes = new Set(trHits.map((p) => p.code));
  let eaAtlasHits = [];
  let eaAtlasTotal = 0;
  if (q.length >= 2 && atlas?.programs?.length) {
    const matched = atlas.programs.filter((p) => {
      if (trHitCodes.has(p.code)) return false;
      return matchEaOptionSearch(
        p._search || `${p.code} ${p.university} ${p.department} ${p.city} ${p.scholarship} ${p.language}`,
        rawQuery,
      );
    });
    eaAtlasTotal = matched.length;
    matched.sort((a, b) => {
      const aExact = a.code === q ? 0 : 1;
      const bExact = b.code === q ? 0 : 1;
      if (aExact !== bExact) return aExact - bExact;
      const ar = a.latestRank && a.latestRank > 0 ? a.latestRank : 9e9;
      const br = b.latestRank && b.latestRank > 0 ? b.latestRank : 9e9;
      return ar - br;
    });
    eaAtlasHits = matched.slice(0, 8);
  }

  const naturalCmds = parseNaturalSpotlightCommands(rawQuery, atlas);

  if (!naturalCmds.length && !cmdHits.length && !trHits.length && !eaAtlasHits.length) {
    host.innerHTML = '';
    return;
  }

  host.innerHTML = `
    <div class="spot-groups-stack">
      ${naturalCmds.length
        ? `<div class="spot-group">
            <div class="spotlight-group-label">Doğal Dil Komutları (${naturalCmds.length})</div>
            <div class="search-results-list spot-group-list">
              ${naturalCmds
                .map(
                  (nc, idx) => `<div class="search-result-row spot-cmd-row" style="cursor:pointer;" data-spot-natural="${idx}">
                    <div style="display:flex;align-items:center;gap:11px;min-width:0;">
                      <span class="sf-badge sf-badge-blue">${SF.sparkles}</span>
                      <div style="min-width:0;">
                        <div style="font-weight:620;font-size:14px;">${escapeHtml(nc.title)}</div>
                        <div style="font-size:12px;color:var(--text-secondary);">${escapeHtml(nc.desc)}</div>
                      </div>
                    </div>
                    <span class="pill pill-accent">${escapeHtml(nc.badge)}</span>
                  </div>`,
                )
                .join('')}
            </div>
          </div>`
        : ''}
      ${eaAtlasHits.length
        ? `<div class="spot-group">
            <div class="spotlight-group-label spotlight-group-head-row">
              <span>YÖK Atlas · 1.733 EA Programı (${eaAtlasTotal.toLocaleString('tr-TR')})</span>
              ${eaAtlasTotal > eaAtlasHits.length ? `<button type="button" class="spot-atlas-all-btn" id="spotEaOpenAllBtn">Tümünü Atlas'ta Aç ↗</button>` : ''}
            </div>
            <div class="search-results-list spot-group-list">
              ${eaAtlasHits
                .map((p) => {
                  const isSaved = savedCodesSet.has(p.code);
                  const fee = getCompactTuitionBadge(p);
                  const feeHtml = fee
                    ? `<span class="spot-fee-chip ${fee.tone === 'uolp' ? 'is-uolp' : ''}">${escapeHtml(fee.text)}</span>`
                    : '';
                  return `<div class="search-result-row spot-ea-row" style="cursor:pointer;" data-spot-ea-open="${escapeHtml(p.code)}">
                    <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1;">
                      ${renderAvatar(p)}
                      <div style="min-width:0;">
                        <div style="font-weight:630;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(p.department)}</div>
                        <div style="font-size:12px;color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(p.university)} · ${escapeHtml(p.city)} · ${escapeHtml(p.language)}${p.scholarship ? ` · ${escapeHtml(p.scholarship)}` : ''}</div>
                      </div>
                    </div>
                    <div class="spot-ea-actions">
                      ${feeHtml}
                      <span class="pill pill-accent tabular">${formatRank(p.latestRank)}</span>
                      ${!ui.readOnlyShare
                        ? `<button type="button" class="spot-ea-add-btn ${isSaved ? 'is-saved' : ''}" data-spot-ea-add="${escapeHtml(p.code)}" title="${isSaved ? 'Listende kayıtlı' : 'Tercih listene ekle'}">${isSaved ? '✓' : '+ Ekle'}</button>`
                        : ''}
                    </div>
                  </div>`;
                })
                .join('')}
            </div>
          </div>`
        : ''}
      ${trHits.length
        ? `<div class="spot-group">
            <div class="spotlight-group-label">Listendeki Tercihler & Notların (${trHits.length})</div>
            <div class="search-results-list spot-group-list">
              ${trHits
                .map(
                  (p) => `<div class="search-result-row" style="cursor:pointer;" data-spot-local-tr="${escapeHtml(p.code)}">
                    <div style="display:flex;align-items:center;gap:12px;min-width:0;">
                      ${renderAvatar(p)}
                      <div style="min-width:0;">
                        <div style="font-weight:630;font-size:14px;">${escapeHtml(p.department)}</div>
                        <div style="font-size:12px;color:var(--text-secondary);">${escapeHtml(p.university)} · ${escapeHtml(p.city)}${p.notes ? ` · "${escapeHtml(p.notes.slice(0, 48))}"` : ''}</div>
                      </div>
                    </div>
                    <span class="pill pill-accent tabular">${formatRank(p.latestRank)}</span>
                  </div>`,
                )
                .join('')}
            </div>
          </div>`
        : ''}
      ${cmdHits.length
        ? `<div class="spot-group">
            <div class="spotlight-group-label">${q.length >= 2 ? `Komutlar (${cmdHits.length})` : 'Hızlı Komutlar'}</div>
            <div class="search-results-list spot-group-list">
              ${cmdHits
                .map(
                  (c) => `<div class="search-result-row spot-cmd-row" style="cursor:pointer;" data-spot-cmd="${escapeHtml(c.id)}">
                    <div style="display:flex;align-items:center;gap:11px;min-width:0;">
                      <span class="sf-badge sf-badge-blue">${SF.sparkles}</span>
                      <div style="min-width:0;">
                        <div style="font-weight:620;font-size:14px;">${escapeHtml(c.title)}</div>
                        <div style="font-size:12px;color:var(--text-secondary);">${escapeHtml(c.desc)}</div>
                      </div>
                    </div>
                    <span class="pill pill-accent">${escapeHtml(c.badge)}</span>
                  </div>`,
                )
                .join('')}
            </div>
          </div>`
        : ''}
    </div>
  `;

  host.querySelectorAll('[data-spot-natural]').forEach((row) => {
    row.addEventListener('click', async () => {
      const nc = naturalCmds[Number(row.dataset.spotNatural)];
      if (!nc) return;
      closeAddModal();
      playHapticTick('commit');

      if (nc.type === 'set-obp') {
        ui.personalObpMode = 'custom';
        ui.personalObpDiploma = nc.diploma;
        ui.personalObpBroken = Boolean(nc.brokenObp);
        state.myNets = { ...(state.myNets || DEFAULT_MY_NETS), obp: nc.obp };
        saveState();
        renderAll();
        if (ui.drawerCode) renderDrawer();
        showToast(`OBP ${nc.obp} (Diploma ${String(nc.diploma).replace('.', ',')}) tüm 2026 tahminlerine uygulandı.`, 'success');
        return;
      }

      if (nc.type === 'list-health') {
        ui.region = 'TR';
        ui.tab = 'preferences';
        ui.listInsuranceExpanded = true;
        renderAll();
        requestAnimationFrame(() => {
          document.getElementById('listInsuranceCard')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
        return;
      }

      if (nc.type === 'ea-compare' && Array.isArray(nc.codes) && nc.codes.length >= 2) {
        ui.region = 'TR';
        ui.tab = 'preferences';
        ui.eaCompareCodes = nc.codes.slice(0, 4);
        renderAll();
        openEaCompareModal();
        return;
      }

      if (nc.type === 'ea-reachable') {
        const atlas = getCachedEaAtlas() || (await loadEaAtlas());
        const estEa = getEstimatedEaRankNow();
        if (!estEa) {
          openMyNetsModal();
          showToast('Önce Netlerim / PDF kısmından mevcut netlerini gir.', 'info');
          return;
        }
        ui.region = 'TR';
        ui.tab = 'preferences';
        ui.eaAtlasFilters = { ...createDefaultEaAtlasFilters(), onlyReachable: true, searched: true };
        ui.eaAtlasResults = filterEaAtlasPrograms(atlas, ui.eaAtlasFilters, { estimatedEaRank: estEa });
        renderAll();
        requestAnimationFrame(() => {
          document.getElementById('eaAtlasResultsSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        return;
      }

      if (nc.type === 'ea-filter' && nc.filterPatch) {
        const atlas = getCachedEaAtlas() || (await loadEaAtlas());
        ui.region = 'TR';
        ui.tab = 'preferences';
        ui.eaAtlasFilters = { ...createDefaultEaAtlasFilters(), ...nc.filterPatch, searched: true };
        ui.eaAtlasResults = filterEaAtlasPrograms(atlas, ui.eaAtlasFilters, { estimatedEaRank: getEstimatedEaRankNow() });
        renderAll();
        requestAnimationFrame(() => {
          document.getElementById('eaAtlasResultsSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    });
  });

  host.querySelectorAll('[data-spot-cmd]').forEach((row) => {
    row.addEventListener('click', () => executeSpotlightCommand(row.dataset.spotCmd));
  });

  host.querySelectorAll('[data-spot-local-tr]').forEach((row) => {
    row.addEventListener('click', () => {
      const code = row.dataset.spotLocalTr;
      closeAddModal();
      ui.region = 'TR';
      ui.tab = 'preferences';
      renderAll();
      openDrawer(code);
    });
  });

  host.querySelectorAll('[data-spot-ea-add]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const code = btn.dataset.spotEaAdd;
      if (!code || !atlas) return;
      if (state.programs.some((p) => p.code === code)) {
        showToast('Bu bölüm zaten tercih listende.', 'info');
        return;
      }
      const hit = atlas.byCode?.get(code);
      if (!hit) return;
      const full = eaAtlasProgramToFullProgram(hit, atlas.conditions);
      addProgramToState(full);
      playHapticTick('commit');
      btn.classList.add('is-saved');
      btn.textContent = '✓';
      btn.title = 'Listende kayıtlı';
    });
  });

  host.querySelectorAll('[data-spot-ea-open]').forEach((row) => {
    row.addEventListener('click', () => {
      const code = row.dataset.spotEaOpen;
      if (!code) return;
      closeAddModal();
      playHapticTick('step');
      openDrawer(code, { previewPool: eaAtlasHits.map((x) => x.code) });
    });
  });

  host.querySelector('#spotEaOpenAllBtn')?.addEventListener('click', () => {
    closeAddModal();
    ui.region = 'TR';
    ui.tab = 'preferences';
    ui.eaAtlasFilters = createDefaultEaAtlasFilters();
    ui.eaAtlasFilters.q = String(rawQuery || '').trim();
    ui.eaAtlasFilters.searched = true;
    playHapticTick('commit');
    renderAll();
    requestAnimationFrame(() => {
      document.getElementById('eaAtlasResultsSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

function closeAddModal() {
  const overlay = document.getElementById('addModalOverlay');
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
}

function autoSizeSpotlightInput(el) {
  el.style.height = 'auto';
  el.style.height = `${Math.min(92, Math.max(24, el.scrollHeight))}px`;
}

async function handleSpotlightAction() {
  const input = document.getElementById('programCodeInput');
  const raw = input.value.trim();
  const puanTuru = document.getElementById('spotPuanTuru')?.value || '';
  const uniTuru = document.getElementById('spotUniTuru')?.value || '';
  const maxRank = document.getElementById('spotMaxRank')?.value || '';
  const onlyNew = Boolean(document.getElementById('spotOnlyNew')?.checked);
  const quotaIncreased = Boolean(document.getElementById('spotQuotaUp')?.checked);

  const codes = extractProgramCodes(raw);
  if (codes.length > 0) return handleCodePreview(codes);
  if (!raw && !puanTuru && !uniTuru && !maxRank && !onlyNew && !quotaIncreased) {
    document.getElementById('addModalFeedback').innerHTML = `<div class="error-banner">Bir bölüm/üniversite adı yaz (ör. <strong>İTÜ Bilgisayar</strong>) veya 9 haneli program kodu/linki yapıştır.</div>`;
    return;
  }
  return handleLiveSearch({ q: raw, puanTuru, uniTuru, maxRank, onlyNew, quotaIncreased });
}

async function handleLiveSearch(params) {
  const feedback = document.getElementById('addModalFeedback');
  const preview = document.getElementById('addModalPreview');
  const btn = document.getElementById('fetchProgramBtn');

  btn.disabled = true;
  btn.textContent = 'Aranıyor...';
  feedback.innerHTML = '';
  preview.innerHTML = renderShimmerSkeleton(4);

  try {
    const res = await searchProgramsFromApi({ ...params, size: 20 });
    const items = res.items || [];
    if (!items.length) {
      preview.innerHTML = '';
      feedback.innerHTML = `<div class="error-banner">Eşleşen lisans programı bulunamadı. Daha genel bir ifade dene (ör. "İstanbul Bilgisayar" veya "Ankara Tıp").</div>`;
      return;
    }

    preview.innerHTML = `
      <div style="font-size:12px;color:var(--text-tertiary);display:flex;justify-content:space-between;padding:0 4px;">
        <span>YÖK Atlas'ta <strong>${res.total}</strong> program bulundu (en yüksek ${items.length} sıralama)</span>
        <span>Tek tıkla tam veriyle ekle</span>
      </div>
      <div class="search-results-list">
        ${items
          .map((item) => {
            const exists = state.programs.some((p) => p.code === item.code);
            return `<div class="search-result-row">
              <div style="display:flex;align-items:center;gap:11px;min-width:0;flex:1;">
                ${renderAvatar(item)}
                <div style="min-width:0;">
                  <div style="font-weight:650;font-size:13.5px;color:var(--text);">
                    ${escapeHtml(item.department)}
                    ${item.isNew ? `<span class="trend-new" style="margin-left:5px;">Yeni</span>` : ''}
                    ${item.quotaDelta > 0 ? `<span class="pill pill-risk-guvenli" style="margin-left:5px;padding:1px 6px;font-size:10px;">+${item.quotaDelta} kont.</span>` : ''}
                  </div>
                  <div style="font-size:12px;color:var(--text-secondary);">${escapeHtml(item.university)}</div>
                  <div style="font-size:11.5px;color:var(--text-tertiary);">${escapeHtml([item.scoreType, item.city, item.language, item.scholarship].filter(Boolean).join(' · '))} · <span class="mono">${escapeHtml(item.code)}</span></div>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:10px;flex-shrink:0;">
                <div style="text-align:right;" class="tabular">
                  <div style="font-weight:700;font-size:14px;">${formatRank(item.latestRank)}</div>
                  <div style="font-size:11px;color:var(--text-tertiary);">Kont: ${item.quota ?? '—'}</div>
                </div>
                <button class="btn btn-sm ${exists ? 'btn-soft' : 'btn-primary'}" data-search-add="${escapeHtml(item.code)}">
                  ${exists ? `${SF.check} Eklendi` : `${SF.plus} Ekle`}
                </button>
              </div>
            </div>`;
          })
          .join('')}
      </div>
    `;

    preview.querySelectorAll('[data-search-add]').forEach((addBtn) => {
      addBtn.addEventListener('click', async () => {
        const code = addBtn.dataset.searchAdd;
        addBtn.disabled = true;
        addBtn.textContent = 'Çekiliyor...';
        try {
          const full = await fetchProgramFromApi(code);
          addProgramToState(full);
          ui.region = 'TR';
          ui.tab = 'preferences';
          renderAll();
          addBtn.className = 'btn btn-sm btn-soft';
          addBtn.innerHTML = `${SF.check} Eklendi`;
          addBtn.disabled = false;
          showToast(`${full.university} — ${full.department} eklendi.`, 'success');
        } catch (err) {
          addBtn.disabled = false;
          addBtn.innerHTML = `${SF.plus} Ekle`;
          showToast(err.message || 'Eklenemedi.', 'error');
        }
      });
    });
  } catch (err) {
    preview.innerHTML = '';
    feedback.innerHTML = `<div class="error-banner">${escapeHtml(err.message || 'Arama sırasında hata oluştu.')}</div>`;
  } finally {
    btn.disabled = false;
    btn.textContent = 'YÖK Atlas';
  }
}

async function handleCodePreview(codes) {
  const feedback = document.getElementById('addModalFeedback');
  const preview = document.getElementById('addModalPreview');
  const btn = document.getElementById('fetchProgramBtn');

  btn.disabled = true;
  btn.textContent = codes.length > 1 ? `Çekiliyor (${codes.length})...` : 'Çekiliyor...';
  feedback.innerHTML = '';
  preview.innerHTML = renderShimmerSkeleton(Math.min(4, codes.length));

  const found = [];
  const errors = [];

  for (const code of codes.slice(0, 12)) {
    try {
      const prog = await fetchProgramFromApi(code);
      if (!prog.isLisans) errors.push(`${code}: Önlisans programı (yine de ekleyebilirsin).`);
      found.push(prog);
    } catch (err) {
      errors.push(`${code}: ${err.message}`);
    }
  }

  btn.disabled = false;
  btn.textContent = 'YÖK Atlas';

  if (errors.length) feedback.innerHTML = `<div class="error-banner">${errors.map(escapeHtml).join('<br/>')}</div>`;
  if (!found.length) {
    preview.innerHTML = '';
    return;
  }

  if (found.length === 1) {
    const p = found[0];
    const suggested = suggestRisk(p.latestRank, state.targetRank);
    const alreadyExists = state.programs.some((item) => item.code === p.code);
    const metaLine = [p.scoreType, p.city, p.language, p.scholarship, p.accreditation].filter(Boolean).join(' · ');

    preview.innerHTML = `<div class="preview-card">
      <div style="display:flex;gap:12px;align-items:center;">
        ${renderAvatar(p)}
        <div style="min-width:0;flex:1;">
          <div style="font-family:var(--font-display);font-size:15.5px;font-weight:650;">${escapeHtml(p.department)}</div>
          <div style="font-size:13px;color:var(--text-secondary);">${escapeHtml(p.university)}</div>
          <div style="font-size:12px;color:var(--text-tertiary);margin-top:2px;">${escapeHtml(metaLine)}</div>
        </div>
      </div>

      <div class="card-metrics">
        <div class="metric-group">
          <div class="metric-item"><span class="metric-label">${p.latestYear} Sıralama</span><span class="metric-val tabular">${formatRank(p.latestRank)}</span></div>
          <div class="metric-item"><span class="metric-label">Taban Puan</span><span class="metric-val-sub tabular">${formatScore(p.latestScore)}</span></div>
          <div class="metric-item"><span class="metric-label">Kontenjan</span><span class="metric-val-sub tabular">${p.quota ?? '—'}</span></div>
        </div>
        ${renderSparkline(p.history)}
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="font-size:12.5px;color:var(--text-secondary);font-weight:500;">Kategori</span>
          <select id="previewRiskSelect" class="select toolbar-select" style="height:31px;">
            <option value="hayal" ${suggested === 'hayal' ? 'selected' : ''}>Hayal</option>
            <option value="hedef" ${suggested === 'hedef' ? 'selected' : ''}>Hedef</option>
            <option value="guvenli" ${suggested === 'guvenli' ? 'selected' : ''}>Güvenli</option>
          </select>
        </div>
        <button class="btn btn-primary" id="confirmAddSingleBtn">
          ${alreadyExists ? 'Listede Güncelle' : `${SF.plus} Tercihlerime Ekle`}
        </button>
      </div>
    </div>`;

    document.getElementById('confirmAddSingleBtn')?.addEventListener('click', () => {
      const risk = document.getElementById('previewRiskSelect')?.value || suggested;
      addProgramToState(p, risk);
      closeAddModal();
      ui.region = 'TR';
      ui.tab = 'preferences';
      renderAll();
      showToast(`${p.department} tercihlerine eklendi.`, 'success');
    });
  } else {
    preview.innerHTML = `<div class="preview-card">
      <div style="font-family:var(--font-display);font-size:15px;font-weight:650;">${found.length} Program Bulundu</div>
      <div class="search-results-list" style="max-height:220px;">
        ${found
          .map(
            (p) => `<div class="search-result-row">
              <div><strong>${escapeHtml(p.department)}</strong><div style="color:var(--text-secondary);font-size:12px;">${escapeHtml(p.university)} · ${escapeHtml(p.city)}</div></div>
              <div class="tabular" style="font-weight:700;white-space:nowrap;">${formatRank(p.latestRank)}</div>
            </div>`,
          )
          .join('')}
      </div>
      <button class="btn btn-primary" id="confirmAddBatchBtn">${SF.plus} Tümünü Ekle (${found.length})</button>
    </div>`;

    document.getElementById('confirmAddBatchBtn')?.addEventListener('click', () => {
      for (const p of found) addProgramToState(p);
      closeAddModal();
      ui.region = 'TR';
      ui.tab = 'preferences';
      renderAll();
      showToast(`${found.length} program tercihlerine eklendi.`, 'success');
    });
  }
}

// ============================================================================
// My Nets & Dershane TYT / AYT PDF Auto-Extractor Modal
// ============================================================================
function openMyNetsModal() {
  const overlay = document.getElementById('myNetsModalOverlay');
  renderMyNetsModal();
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
}

function closeMyNetsModal() {
  const overlay = document.getElementById('myNetsModalOverlay');
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
}

function renderMyNetsModal() {
  const body = document.getElementById('myNetsModalBody');
  const mn = state.myNets || DEFAULT_MY_NETS;
  const valAttr = (v) => (v !== null && v !== undefined && v !== '' ? `value="${escapeHtml(v)}"` : '');
  const est = estimateYksRankFromNets(mn);
  const estTypes = ['SAY', 'EA', 'SÖZ', 'DİL'].filter((k) => est?.[k]);
  const reachableCount = est ? state.programs.filter((p) => isProgramCurrentlyReachable(p, est)).length : 0;

  const field = (id, label, max, val) => `
    <div>
      <label class="field-label" for="${id}">${label} <span style="color:var(--text-tertiary);font-weight:400;">/ ${max}</span></label>
      <input id="${id}" class="input tabular" type="number" inputmode="decimal" step="any" min="-10" max="${max}" ${valAttr(val)} placeholder="—" />
    </div>`;

  const html = `
    <div class="sheet-card" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;background:var(--accent-soft);">
      <div style="min-width:0;flex:1;">
        <strong style="font-size:13.5px;color:var(--accent);display:block;">YKS Puan & 2023–2026 Sıralama Hesaplama Robotu</strong>
        <span style="font-size:12px;color:var(--text-secondary);">Doğru/Yanlış ve kırık OBP desteğiyle Ham/Yerleştirme puanı ve 4 yıllık sıralama hesapla.</span>
      </div>
      <button class="btn btn-primary btn-sm" type="button" id="openYksCalcFromNetsBtn">Hesaplama Robotu →</button>
    </div>

    ${est && estTypes.length
      ? `<div class="sheet-card" style="display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
            <strong style="font-size:13px;">Mevcut Netlerinle Tahmini Sıralama</strong>
            ${state.programs.length
              ? `<span class="reachable-pill">${SF.check} ${reachableCount} / ${state.programs.length} tercihine şu an giriyorsun</span>`
              : ''}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;" class="tabular">
            ${estTypes
              .map(
                (st) => `<span class="pill pill-accent">${st}: <strong>${formatRank(est[st].rank)}</strong> (~${formatScore(est[st].score)})</span>`,
              )
              .join('')}
          </div>
        </div>`
      : ''}

    <!-- Dershane PDF Otomatik Net Okuyucu (TYT & AYT Ayrı) -->
    <div style="display:flex;flex-direction:column;gap:10px;">
      <div>
        <label class="field-label" for="pdfStudentName">PDF'de Aranacak Ad Soyad (veya Öğrenci No)</label>
        <input id="pdfStudentName" class="input" type="text" value="${escapeHtml(state.studentName || authUser?.displayName || '')}" placeholder="Adın Soyadın" />
      </div>

      <div class="pdf-upload-grid">
        <label class="pdf-drop-card" id="tytPdfDrop">
          ${SF.upload}
          <strong>TYT Deneme PDF Yükle ${renderProBadgeHtml({ compact: true })}</strong>
          <span>Tekli veya çoklu PDF seç / sürükle-bırak</span>
          <input type="file" id="tytPdfInput" accept="application/pdf,.pdf" multiple style="display:none;" />
        </label>
        <label class="pdf-drop-card" id="aytPdfDrop">
          ${SF.upload}
          <strong>AYT Deneme PDF Yükle ${renderProBadgeHtml({ compact: true })}</strong>
          <span>Tekli veya çoklu PDF seç / sürükle-bırak</span>
          <input type="file" id="aytPdfInput" accept="application/pdf,.pdf" multiple style="display:none;" />
        </label>
      </div>

      <div id="pdfParseStatus"></div>
    </div>

    ${(() => {
      const prs = computeExamPersonalRecords(state.examHistory);
      if (!prs.bestTyt && !prs.bestAyt && !prs.bestInstRank) return '';
      return `<div class="pr-strip tabular">
        <div class="pr-tile">
          <span class="sf-inline-lbl">${SF_SYM.trophy} En Yüksek TYT</span>
          <strong>${prs.bestTyt ? `${formatNet(prs.bestTyt.total)} net` : '—'}</strong>
          <small>${escapeHtml(prs.bestTyt?.examName || '—')}</small>
        </div>
        <div class="pr-tile">
          <span class="sf-inline-lbl">${SF_SYM.trophy} En Yüksek AYT</span>
          <strong>${prs.bestAyt ? `${formatNet(prs.bestAyt.total)} net` : '—'}</strong>
          <small>${escapeHtml(prs.bestAyt?.examName || '—')}</small>
        </div>
        <div class="pr-tile">
          <span class="sf-inline-lbl">${SF_SYM.trophy} En İyi Kurum Sırası</span>
          <strong>${prs.bestInstRank ? `#${prs.bestInstRank.rank}${prs.bestInstRank.totalParticipants ? ` / ${prs.bestInstRank.totalParticipants}` : ''}` : '—'}</strong>
          <small>${escapeHtml(prs.bestInstRank?.examName || '—')}</small>
        </div>
      </div>`;
    })()}

    ${(state.examHistory || []).length
      ? `<div>
          <div class="section-heading" style="margin-bottom:7px;"><span>Yüklenen Denemeler (${state.examHistory.length})</span></div>
          <div class="exam-history-list">
            ${state.examHistory
              .slice(0, 20)
              .map(
                (ex, idx) => `<div class="exam-history-row">
                  <div style="min-width:0;">
                    <span class="pill ${ex.examType === 'TYT' ? 'pill-accent' : 'pill-risk-guvenli'}" style="margin-right:6px;">${escapeHtml(ex.examType)}</span>
                    <strong>${escapeHtml(ex.examName)}</strong>
                    <div style="font-size:11.5px;color:var(--text-tertiary);margin-top:2px;">
                      ${escapeHtml(ex.examDate || ex.importedAt?.slice(0, 10) || '')} · Toplam: <strong class="tabular">${formatNet(ex.total)} net</strong>
                      ${ex.institutionRank ? ` · <span class="pill" style="padding:1px 6px;font-size:10.5px;">Kurum #${ex.institutionRank}${ex.totalParticipants ? `/${ex.totalParticipants}` : ''}</span>` : ''}
                    </div>
                  </div>
                  <div style="display:flex;gap:5px;flex-shrink:0;">
                    <button type="button" class="mini-action active" data-apply-exam="${idx}">Uygula</button>
                    <button type="button" class="mini-action" data-edit-exam="${idx}" title="Ad / tarih düzenle">Düzenle</button>
                    <button type="button" class="btn-ghost" data-del-exam="${idx}" title="Sil">${SF.close}</button>
                  </div>
                </div>`,
              )
              .join('')}
          </div>
        </div>`
      : ''}

    <hr style="border:none;border-top:0.5px solid var(--separator);margin:2px 0;" />

    <form id="myNetsForm" style="display:flex;flex-direction:column;gap:14px;">
      <div>
        <label class="field-label" for="mn_obp">Tahmini OBP Puanın (300 – 500)</label>
        <input id="mn_obp" class="input tabular" type="number" inputmode="decimal" step="any" min="250" max="500" ${valAttr(mn.obp)} placeholder="Örn: 475" style="max-width:200px;" />
      </div>

      <div>
        <div class="section-heading" style="margin-bottom:8px;"><span>TYT Netlerin</span></div>
        <div class="nets-input-grid">
          ${field('mn_tyt_turkce', 'TYT Türkçe', 40, mn.tyt?.turkce)}
          ${field('mn_tyt_matematik', 'TYT Matematik', 40, mn.tyt?.matematik)}
          ${field('mn_tyt_sosyal', 'TYT Sosyal', 20, mn.tyt?.sosyal)}
          ${field('mn_tyt_fen', 'TYT Fen', 20, mn.tyt?.fen)}
        </div>
      </div>

      <div>
        <div class="section-heading" style="margin-bottom:8px;"><span>AYT & YDT Netlerin</span></div>
        <div class="nets-input-grid">
          ${field('mn_ayt_matematik', 'AYT Matematik', 40, mn.ayt?.matematik)}
          ${field('mn_ayt_fizik', 'AYT Fizik', 14, mn.ayt?.fizik)}
          ${field('mn_ayt_kimya', 'AYT Kimya', 13, mn.ayt?.kimya)}
          ${field('mn_ayt_biyoloji', 'AYT Biyoloji', 13, mn.ayt?.biyoloji)}
          ${field('mn_ayt_edebiyat', 'AYT Edebiyat', 24, mn.ayt?.edebiyat)}
          ${field('mn_ayt_tarih1', 'AYT Tarih-1', 10, mn.ayt?.tarih1)}
          ${field('mn_ayt_cografya1', 'AYT Coğrafya-1', 6, mn.ayt?.cografya1)}
          ${field('mn_ydt', 'YDT (Dil)', 80, mn.ydt)}
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding-top:4px;">
        <button type="button" class="btn btn-ghost btn-sm" id="clearMyNetsBtn">Netleri Sıfırla</button>
        <button type="submit" class="btn btn-primary">Kaydet & Kıyasla</button>
      </div>
    </form>
  `;
  withPreservedModalScroll(body, () => {
    body.innerHTML = html;
  });

  document.getElementById('openYksCalcFromNetsBtn')?.addEventListener('click', () => {
    closeMyNetsModal();
    ui.region = 'TR';
    ui.tab = 'analysis';
    ui.analysisSubTab = 'calculator';
    renderAll();
  });

  async function handlePdfUploadBatch(fileList, examType) {
    if (!requirePro('Kurum Deneme PDF Otomatik Okuyucu')) return;
    const files = Array.from(fileList || []).filter((f) => f && (/\.pdf$/i.test(f.name) || f.type === 'application/pdf'));
    if (!files.length) return;
    const statusEl = document.getElementById('pdfParseStatus');
    const studentName = document.getElementById('pdfStudentName')?.value.trim() || state.studentName || '';
    state.studentName = studentName;

    const parsedList = [];
    const failures = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      statusEl.innerHTML = `<div class="info-banner">${examType} PDF taranıyor (${i + 1}/${files.length}): <strong>${escapeHtml(file.name)}</strong>...</div>`;
      try {
        const parsed = await parseExamPdfFile(file, { examType, studentName });
        parsedList.push(parsed);
      } catch (err) {
        failures.push(`${file.name}: ${err.message || 'Okunamadı'}`);
      }
    }

    if (parsedList.length) {
      statusEl.innerHTML = '';
      const confirmed = await openPdfReviewModal(parsedList, { failures, playHapticFn: playHapticTick });
      if (!confirmed || !confirmed.length) return;

      confirmed.forEach((item, i) => {
        state.examHistory.unshift({
          id: `ex-${Date.now()}-${i}`,
          examType,
          examName: item.examName,
          examDate: item.examDate,
          institutionRank: item.institutionRank ?? null,
          totalParticipants: item.totalParticipants ?? null,
          tyt: item.tyt || null,
          ayt: item.ayt || null,
          total: item.total,
          importedAt: new Date().toISOString(),
        });
      });

      if (state.examHistory.length > 60) state.examHistory.length = 60;

      const latest = confirmed[confirmed.length - 1];
      if (examType === 'TYT' && latest.tyt) {
        state.myNets.tyt = { ...state.myNets.tyt, ...latest.tyt };
      } else if (examType === 'AYT' && latest.ayt) {
        for (const [k, v] of Object.entries(latest.ayt)) {
          if (v !== null && v !== undefined) state.myNets.ayt[k] = v;
        }
      }
      saveState();
      renderMyNetsModal();
      renderAll();
      if (ui.drawerCode) renderDrawer();

      const freshStatus = document.getElementById('pdfParseStatus');
      if (freshStatus) {
        const lastRankTxt = latest.institutionRank
          ? ` · Kurum Sırası: #${latest.institutionRank}${latest.totalParticipants ? `/${latest.totalParticipants}` : ''}`
          : '';
        const msg =
          confirmed.length === 1
            ? `✓ ${studentName} kaydedildi (${latest.examName}) · Toplam ${formatNet(latest.total)} net${lastRankTxt}`
            : `✓ ${confirmed.length}/${files.length} ${examType} PDF onaylandı · Son deneme (${latest.examName}: ${formatNet(latest.total)} net) aktif edildi.`;
        freshStatus.innerHTML =
          `<div class="quota-alert-good">${escapeHtml(msg)}</div>` +
          (failures.length ? `<div class="error-banner" style="margin-top:6px;">${failures.map(escapeHtml).join('<br/>')}</div>` : '');
      }
      showToast(
        confirmed.length > 1 ? `${confirmed.length} ${examType} PDF'i onaylanıp kaydedildi!` : `${examType} netlerin onaylanıp kaydedildi!`,
        'success',
      );
    } else if (failures.length) {
      statusEl.innerHTML = `<div class="error-banner">${failures.map(escapeHtml).join('<br/>')}</div>`;
    }
  }

  document.getElementById('tytPdfInput')?.addEventListener('change', (e) => {
    const files = e.target.files;
    handlePdfUploadBatch(files, 'TYT');
    e.target.value = '';
  });

  document.getElementById('aytPdfInput')?.addEventListener('change', (e) => {
    const files = e.target.files;
    handlePdfUploadBatch(files, 'AYT');
    e.target.value = '';
  });

  const wirePdfDrop = (id, examType) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', (e) => {
      if (isProFeatureLocked()) {
        e.preventDefault();
        requirePro('Kurum Deneme PDF Otomatik Okuyucu');
      }
    });
    el.addEventListener('dragover', (e) => {
      e.preventDefault();
      el.classList.add('drag-active');
    });
    el.addEventListener('dragleave', () => el.classList.remove('drag-active'));
    el.addEventListener('drop', (e) => {
      e.preventDefault();
      el.classList.remove('drag-active');
      if (!requirePro('Kurum Deneme PDF Otomatik Okuyucu')) return;
      handlePdfUploadBatch(e.dataTransfer?.files, examType);
    });
  };
  wirePdfDrop('tytPdfDrop', 'TYT');
  wirePdfDrop('aytPdfDrop', 'AYT');

  body.querySelectorAll('[data-apply-exam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ex = state.examHistory[Number(btn.dataset.applyExam)];
      if (!ex) return;
      if (ex.examType === 'TYT' && ex.tyt) state.myNets.tyt = { ...state.myNets.tyt, ...ex.tyt };
      if (ex.examType === 'AYT' && ex.ayt) {
        for (const [k, v] of Object.entries(ex.ayt)) {
          if (v !== null && v !== undefined) state.myNets.ayt[k] = v;
        }
      }
      saveState();
      renderMyNetsModal();
      renderAll();
      if (ui.drawerCode) renderDrawer();
      showToast(`${ex.examName} netleri aktif edildi.`, 'success');
    });
  });

  body.querySelectorAll('[data-edit-exam]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ex = state.examHistory[Number(btn.dataset.editExam)];
      if (!ex) return;
      const res = await applePrompt({
        title: 'Deneme Bilgilerini Düzenle',
        fields: [
          { id: 'name', label: 'Deneme Adı', value: ex.examName || '', placeholder: 'Örn: 3D TYT Deneme 4' },
          { id: 'date', label: 'Tarih', value: ex.examDate || '', placeholder: 'Örn: 25.11.2026' },
        ],
        confirmLabel: 'Kaydet',
      });
      if (!res) return;
      if (res.name?.trim()) ex.examName = res.name.trim();
      if (res.date !== undefined) ex.examDate = res.date.trim() || ex.examDate;
      saveState();
      renderMyNetsModal();
      renderAll();
      showToast('Deneme bilgisi güncellendi.', 'success');
    });
  });

  body.querySelectorAll('[data-del-exam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.examHistory.splice(Number(btn.dataset.delExam), 1);
      saveState();
      renderMyNetsModal();
      renderAll();
    });
  });

  const readNum = (id) => {
    const raw = document.getElementById(id)?.value?.trim();
    if (raw === '' || raw === undefined) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  };

  document.getElementById('myNetsForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    state.studentName = document.getElementById('pdfStudentName')?.value.trim() || state.studentName;
    state.myNets = {
      obp: readNum('mn_obp'),
      tyt: {
        turkce: readNum('mn_tyt_turkce'),
        matematik: readNum('mn_tyt_matematik'),
        sosyal: readNum('mn_tyt_sosyal'),
        fen: readNum('mn_tyt_fen'),
      },
      ayt: {
        ...state.myNets.ayt,
        matematik: readNum('mn_ayt_matematik'),
        fizik: readNum('mn_ayt_fizik'),
        kimya: readNum('mn_ayt_kimya'),
        biyoloji: readNum('mn_ayt_biyoloji'),
        edebiyat: readNum('mn_ayt_edebiyat'),
        tarih1: readNum('mn_ayt_tarih1'),
        cografya1: readNum('mn_ayt_cografya1'),
      },
      ydt: readNum('mn_ydt'),
    };
    saveState();
    closeMyNetsModal();
    renderAll();
    if (ui.drawerCode) renderDrawer();
    showToast('Netlerin kaydedildi — tüm bölümlerde farklar güncellendi.', 'success');
  });

  document.getElementById('clearMyNetsBtn')?.addEventListener('click', () => {
    state.myNets = structuredClone(DEFAULT_MY_NETS);
    saveState();
    renderMyNetsModal();
    renderAll();
    if (ui.drawerCode) renderDrawer();
    showToast('Netlerin temizlendi.');
  });
}

// ============================================================================
// ÖSYM AİS Copy Assistant & Read-Only Share Link Modal
// ============================================================================
function openOsymModal() {
  const overlay = document.getElementById('osymModalOverlay');
  renderOsymModal();
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
}

function closeOsymModal() {
  const overlay = document.getElementById('osymModalOverlay');
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
}

function renderOsymModal() {
  const body = document.getElementById('osymModalBody');
  const progs = state.programs.slice(0, 24);

  const html = `
    <div style="display:flex;flex-direction:column;gap:10px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div>
          <strong style="font-size:14.5px;">Veritabanısız Paylaşım Linki (Base64 URL)</strong>
          <div style="font-size:12px;color:var(--text-tertiary);">24'lük listen ve hedef sıralaman linkin içine gömülür; sunucu gerekmeden herkeste anında açılır.</div>
        </div>
        <button class="btn btn-primary btn-sm" id="createShareLinkBtn">${SF.share} Listeyi Link Olarak Kopyala</button>
      </div>
      ${ui.lastShareUrl
        ? `<div style="display:flex;gap:8px;">
            <input class="input mono" id="shareUrlOut" value="${escapeHtml(ui.lastShareUrl)}" readonly style="font-size:12px;" />
            <button class="btn btn-sm" id="copyShareUrlBtn">Kopyala</button>
          </div>`
        : ''}
    </div>

    <hr style="border:none;border-top:0.5px solid var(--separator);margin:2px 0;" />

    <div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
        <div>
          <strong style="font-size:14.5px;">ÖSYM AİS Resmi Çıktı & Sıralı Kopyalama (${progs.length}/24)</strong>
          <div style="font-size:12px;color:var(--text-tertiary);">Tercih Sırası · Program Kodu · Üniversite · Bölüm · Puan Türü resmi formatında dışa aktar.</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-soft btn-sm" id="openOfficialOsymPdfBtn">${SF.print} Resmi ÖSYM PDF</button>
          <button class="btn btn-sm" id="copyOfficialTableBtn">${SF.copy} Tabloyu Kopyala</button>
          <button class="btn btn-sm" id="copyAllOsymBtn">${SF.copy} Kodları Kopyala</button>
        </div>
      </div>

      <div class="osym-list">
        ${progs
          .map((p, idx) => {
            const done = ui.osymCopiedCodes.has(p.code);
            return `<div class="osym-row ${done ? 'copied' : ''}">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                <span class="mono" style="font-weight:700;color:var(--text-tertiary);width:26px;">#${String(idx + 1).padStart(2, '0')}</span>
                <div style="min-width:0;">
                  <div style="font-weight:600;font-size:13px;">${escapeHtml(p.department)}</div>
                  <div style="font-size:11.5px;color:var(--text-secondary);">${escapeHtml(p.university)} · <span class="mono" style="font-weight:650;">${escapeHtml(p.code)}</span></div>
                </div>
              </div>
              <button class="btn btn-sm ${done ? 'btn-soft' : ''}" data-osym-copy="${escapeHtml(p.code)}">
                ${done ? `${SF.check} Kopyalandı` : `${SF.copy} ${escapeHtml(p.code)}`}
              </button>
            </div>`;
          })
          .join('')}
      </div>
    </div>
  `;
  withPreservedModalScroll(body, () => {
    body.innerHTML = html;
  });

  document.getElementById('createShareLinkBtn')?.addEventListener('click', () => {
    const sc = getActiveScenario();
    const encoded = encodeListToShareParam({
      title: sc?.name || 'YKS 2027 Tercih Listesi',
      targetRank: state.targetRank,
      programs: state.programs,
    });
    const shareUrl = `${window.location.origin}${window.location.pathname}?list=${encoded}`;
    ui.lastShareUrl = shareUrl;
    navigator.clipboard?.writeText(shareUrl);
    renderOsymModal();
    showToast('Sunucusuz paylaşım linki üretildi ve panoya kopyalandı!', 'success');
  });

  document.getElementById('openOfficialOsymPdfBtn')?.addEventListener('click', () => {
    if (!openOfficialOsymPrintWindow(state)) showToast('Tarayıcı açılır pencereyi engelledi.', 'error');
  });

  document.getElementById('copyOfficialTableBtn')?.addEventListener('click', () => {
    const tsv = buildOsymOfficialTableText(progs);
    navigator.clipboard?.writeText(tsv);
    showToast('Resmi ÖSYM tablosu (Excel / Word uyumlu) panoya kopyalandı.', 'success');
  });

  document.getElementById('copyShareUrlBtn')?.addEventListener('click', () => {
    navigator.clipboard?.writeText(ui.lastShareUrl);
    showToast('Paylaşım linki kopyalandı.', 'success');
  });

  document.getElementById('copyAllOsymBtn')?.addEventListener('click', () => {
    const text = progs.map((p, i) => `${i + 1}. ${p.code} — ${p.university} / ${p.department}`).join('\n');
    navigator.clipboard?.writeText(text);
    showToast(`${progs.length} tercih kodu panoya kopyalandı.`, 'success');
  });

  body.querySelectorAll('[data-osym-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.osymCopy;
      navigator.clipboard?.writeText(code);
      ui.osymCopiedCodes.add(code);
      renderOsymModal();
      showToast(`${code} kopyalandı.`, 'success');
    });
  });
}

// ============================================================================
// Feature 4: Time Machine — Preference List Snapshots & Restore Modal
// ============================================================================
function openSnapshotModal() {
  if (!requirePro('Zaman Makinesi (Liste Kayıtları)')) return;
  const overlay = document.getElementById('snapshotModalOverlay');
  if (!overlay) return;
  renderSnapshotModal();
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
}

function closeSnapshotModal() {
  const overlay = document.getElementById('snapshotModalOverlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
}

function createManualSnapshot(label) {
  syncActiveScenarioPointers();
  const sc = getActiveScenario();
  const cleanLabel =
    String(label || '').trim() ||
    `${new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })} — ${sc?.name || 'Liste'}`;
  state.snapshots.unshift({
    id: `snap-${Date.now()}`,
    label: cleanLabel,
    scenarioId: sc?.id || state.activeScenarioId,
    scenarioName: sc?.name || 'Plan A',
    targetRank: state.targetRank,
    programs: structuredClone(state.programs),
    createdAt: new Date().toISOString(),
  });
  if (state.snapshots.length > 25) state.snapshots.length = 25;
  saveState();
}

function renderSnapshotModal() {
  const body = document.getElementById('snapshotModalBody');
  if (!body) return;
  const sc = getActiveScenario();
  const defaultLbl = `${new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })} — ${sc?.name || 'Liste'}`;

  const html = `
    <div class="info-banner">
      Tercih haftasında sıralamanı değiştirirken eski versiyonları kaybetme. İstediğin an <strong>Anlık Görüntü</strong> al ve tek tıkla geri yükle.
    </div>

    <form id="createSnapshotForm" style="display:flex;gap:8px;flex-wrap:wrap;">
      <input id="snapshotLabelInput" class="input" type="text" placeholder="Örn: Rehber Hoca Sonrası (${escapeHtml(defaultLbl)})" style="flex:1;min-width:220px;" />
      <button type="submit" class="btn btn-primary" ${!state.programs.length ? 'disabled' : ''}>${SF.plus} Anlık Görüntü Al</button>
    </form>

    <div class="section-heading">
      <span>Kayıtlı Anlık Görüntüler</span>
      <span class="tabular">${state.snapshots.length} / 25</span>
    </div>

    ${state.snapshots.length
      ? `<div class="snapshot-list">
          ${state.snapshots
            .map((sn, idx) => {
              const diff = diffProgramLists(state.programs, sn.programs);
              let diffTxt = 'Mevcut listeyle birebir aynı';
              let diffTone = 'var(--green)';
              if (!diff.identical) {
                const parts = [];
                if (diff.addedSince) parts.push(`+${diff.addedSince} yeni`);
                if (diff.removedSince) parts.push(`-${diff.removedSince} eksik`);
                if (diff.movedCount) parts.push(`${diff.movedCount} sıra farkı`);
                diffTxt = parts.join(' · ');
                diffTone = 'var(--accent)';
              }
              return `<div class="snapshot-row">
                <div style="min-width:0;">
                  <div style="font-weight:650;font-size:13.5px;">${escapeHtml(sn.label)}</div>
                  <div style="font-size:11.5px;color:var(--text-secondary);margin-top:2px;">
                    ${escapeHtml(sn.scenarioName)} · <strong class="tabular">${sn.programs.length} bölüm</strong> · ${formatRelativeTime(sn.createdAt)}
                  </div>
                  <div style="font-size:11.5px;font-weight:600;color:${diffTone};margin-top:3px;" class="tabular">${escapeHtml(diffTxt)}</div>
                </div>
                <div style="display:flex;gap:6px;flex-shrink:0;">
                  <button type="button" class="btn btn-sm ${diff.identical ? 'btn-soft' : 'btn-primary'}" data-restore-snap="${idx}" ${diff.identical ? 'disabled' : ''}>
                    ${diff.identical ? 'Aktif' : 'Geri Yükle'}
                  </button>
                  <button type="button" class="btn btn-ghost btn-icon btn-sm" data-del-snap="${idx}" title="Sil">${SF.trash}</button>
                </div>
              </div>`;
            })
            .join('')}
        </div>`
      : `<div class="chart-empty">Henüz kayıtlı bir liste anlık görüntüsü yok. Yukarıdan ilk anlık görüntünü kaydedebilirsin.</div>`}
  `;
  withPreservedModalScroll(body, () => {
    body.innerHTML = html;
  });

  document.getElementById('createSnapshotForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('snapshotLabelInput')?.value.trim();
    createManualSnapshot(val || defaultLbl);
    renderSnapshotModal();
    renderAll();
    showToast('Liste anlık görüntüsü kaydedildi!', 'success');
  });

  body.querySelectorAll('[data-restore-snap]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const sn = state.snapshots[Number(btn.dataset.restoreSnap)];
      if (!sn) return;
      const ok = await appleConfirm({
        title: `"${sn.label}" geri yüklensin mi?`,
        message: `${sn.programs.length} bölümlük bu sıraya dönülecek. Mevcut sıran önce otomatik yedeklenir.`,
        confirmLabel: 'Geri Yükle',
      });
      if (!ok) return;
      // Auto-backup current state before restoring so nothing is ever lost
      const curDiff = diffProgramLists(state.programs, sn.programs);
      if (!curDiff.identical && state.programs.length) {
        createManualSnapshot(`Otomatik Yedek (Geri Yükleme Öncesi)`);
      }
      state.programs = structuredClone(sn.programs);
      if (sn.targetRank) state.targetRank = sn.targetRank;
      syncActiveScenarioPointers();
      ui.sortBy = 'manual';
      saveState();
      renderSnapshotModal();
      renderAll();
      showToast(`"${sn.label}" geri yüklendi!`, 'success');
    });
  });

  body.querySelectorAll('[data-del-snap]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.snapshots.splice(Number(btn.dataset.delSnap), 1);
      saveState();
      renderSnapshotModal();
      renderAll();
    });
  });
}

// ============================================================================
// ============================================================================
// Cloud Sync & Backup Modal
// ============================================================================
function openSyncModal() {
  if (!authUser?.uid) {
    openAuthModal({ mode: 'signin' });
    return;
  }
  ui.tab = 'settings';
  renderAll();
}

function closeSyncModal() {
  const overlay = document.getElementById('syncModalOverlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
}

function renderSyncModal() {
  // Handled natively inside Settings tab & Firebase Auth Modal (v136)
}

// ============================================================================
// Event Bindings
// ============================================================================
function bindSettingsEvents() {
  document.getElementById('settingsProfileForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (ui.readOnlyShare) return;
    const rawName = String(document.getElementById('settingsNameInput')?.value || '').trim();
    const rawRank = Number(document.getElementById('settingsTargetRankInput')?.value);
    const rawHomeCity = String(document.getElementById('settingsHomeCitySelect')?.value || '').trim();
    state.studentName = rawName;
    state.homeCity = rawHomeCity;
    if (Number.isFinite(rawRank) && rawRank >= 1) {
      state.targetRank = Math.round(rawRank);
    }
    if (authUser?.uid) {
      if (rawName) updateAuthDisplayName(rawName);
      pushUserProfileToCloud(authUser.uid, {
        displayName: rawName || authUser.displayName || '',
        email: authUser.email || '',
        targetRank: state.targetRank || 15000,
      }).catch(() => {});
    }
    playHapticTick('commit');
    updateTopbarProfileBadge();
    saveState();
    renderAll();
    showToast('Profil bilgilerin kaydedildi.', 'success');
  });

  document.getElementById('settingsHomeCitySelect')?.addEventListener('change', (e) => {
    if (ui.readOnlyShare) return;
    state.homeCity = String(e.target.value || '').trim();
    playHapticTick('step');
    saveState();
    showToast(state.homeCity ? `Ev şehrin ${state.homeCity} olarak kaydedildi.` : 'Ev şehri temizlendi.', 'success');
  });

  document.getElementById('settingsOpenAuthBtn')?.addEventListener('click', () => {
    playHapticTick('step');
    openAuthModal({ mode: 'signin' });
  });

  document.getElementById('settingsOpenAuthRowBtn')?.addEventListener('click', () => {
    playHapticTick('step');
    openAuthModal({ mode: 'signup' });
  });

  document.getElementById('settingsSyncNowBtn')?.addEventListener('click', async () => {
    playHapticTick('step');
    await syncPushNow({ silent: false });
    if (ui.tab === 'settings') renderAll();
  });

  document.getElementById('settingsVerifyEmailBtn')?.addEventListener('click', async () => {
    playHapticTick('step');
    try {
      await resendVerificationEmail();
      showToast('Doğrulama bağlantısı e-posta adresine gönderildi.', 'success');
    } catch (err) {
      showToast(translateAuthError(err), 'error');
    }
  });

  document.getElementById('settingsResetPasswordBtn')?.addEventListener('click', async () => {
    if (!authUser?.email) return;
    playHapticTick('step');
    try {
      await sendPasswordReset(authUser.email);
      showToast(`Şifre sıfırlama bağlantısı ${authUser.email} adresine gönderildi.`, 'success');
    } catch (err) {
      showToast(translateAuthError(err), 'error');
    }
  });

  document.getElementById('settingsSignOutBtn')?.addEventListener('click', () => {
    playHapticTick('step');
    handleSignOutFlow();
  });

  document.getElementById('settingsDeleteAccountBtn')?.addEventListener('click', () => {
    playHapticTick('step');
    openDeleteAccountModal();
  });

  document.getElementById('settingsOpenMyNetsBtn')?.addEventListener('click', () => {
    playHapticTick('step');
    openMyNetsModal();
  });

  document.getElementById('settingsOpenDraft24Btn')?.addEventListener('click', () => {
    playHapticTick('step');
    openWizardModal('balanced');
  });

  document.querySelectorAll('[data-settings-pt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (ui.readOnlyShare) return;
      const pt = btn.dataset.settingsPt;
      if (!['EA', 'SAY', 'SÖZ', 'DİL', 'TYT'].includes(pt)) return;
      state.preferredScoreType = pt;
      ui.eaAtlasFilters.scoreType = pt;
      ui.eaAtlasFilters.depts = [];
      playHapticTick('step');
      saveState();
      renderAll();
      showToast(`Ana puan türün ${pt} olarak güncellendi.`, 'success');
    });
  });

  document.getElementById('settingsProBtn')?.addEventListener('click', () => {
    playHapticTick('step');
    openTercihAtlasProModal({
      playHapticFn: playHapticTick,
      showToastFn: showToast,
      onOpenPrivacy: () => document.getElementById('settingsPrivacyBtn')?.click(),
      onEntitlementChange: () => {
        renderAll();
        if (ui.drawerCode) renderDrawer();
      },
    });
  });

  document.getElementById('settingsParentReportBtn')?.addEventListener('click', async () => {
    if (!requirePro('Veli & Rehberlik Karnesi')) return;
    playHapticTick('step');
    await shareParentReportCard(state, {
      nativeShareFn: shareNativeContent,
      showToast,
      openPrintFn: triggerEditorialPrint,
    });
  });

  document.getElementById('settingsStoryCardBtn')?.addEventListener('click', () => {
    if (!requirePro('“Hedefim 2027” Story Kartı')) return;
    playHapticTick('step');
    openStoryCardModal(state, { playHapticFn: playHapticTick, showToastFn: showToast });
  });

  document.getElementById('settingsQrShareBtn')?.addEventListener('click', openCurrentListQrModal);

  document.getElementById('settingsRateAppBtn')?.addEventListener('click', async () => {
    playHapticTick('commit');
    const res = await maybePromptNativeAppReview({ forceManual: true });
    if (res?.ok) {
      showToast('Desteğin için çok teşekkürler!', 'success');
    } else {
      showToast('App Store değerlendirme penceresi iPhone uygulamasında açılır. Desteğin için teşekkürler!', 'info');
    }
  });

  document.getElementById('settingsOpenScenariosBtn')?.addEventListener('click', () => {
    if (!requirePro('Sınırsız Senaryo Planları')) return;
    playHapticTick('step');
    openStageManagerModal();
  });

  document.getElementById('settingsOpenSnapshotsBtn')?.addEventListener('click', () => {
    playHapticTick('step');
    openSnapshotModal();
  });

  document.querySelectorAll('[data-settings-accent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const accent = btn.dataset.settingsAccent;
      if (!accent) return;
      applyAccent(accent);
      playHapticTick('step');
      document.querySelectorAll('[data-settings-accent]').forEach((b) => {
        const active = b.dataset.settingsAccent === accent;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    });
  });

  document.querySelectorAll('[data-settings-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.settingsTheme;
      if (!mode) return;
      applyThemeMode(mode);
      playHapticTick('step');
      document.querySelectorAll('[data-settings-theme]').forEach((b) => {
        b.classList.toggle('active', b.dataset.settingsTheme === mode);
      });
    });
  });

  document.querySelectorAll('[data-settings-surface]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const surf = btn.dataset.settingsSurface;
      if (!surf) return;
      applySurfaceStyle(surf);
      playHapticTick('step');
      document.querySelectorAll('[data-settings-surface]').forEach((b) => {
        b.classList.toggle('active', b.dataset.settingsSurface === surf);
      });
    });
  });

  document.getElementById('settingsHapticsToggle')?.addEventListener('change', (e) => {
    const enabled = Boolean(e.target.checked);
    setHapticsEnabled(enabled);
    if (enabled) playHapticTick('commit');
    showToast(enabled ? 'Dokunsal geri bildirim açıldı.' : 'Dokunsal geri bildirim kapatıldı.', 'info');
  });

  document.getElementById('settingsYksNotifToggle')?.addEventListener('change', async (e) => {
    const enabled = Boolean(e.target.checked);
    if (enabled) {
      const res = await scheduleYks2027Reminders();
      if (res.ok) {
        playHapticTick('success');
        showToast('YKS 2027 hatırlatıcı bildirimleri kuruldu.', 'success');
      } else {
        e.target.checked = false;
        showToast('Bildirim izni verilmedi. iPhone Ayarlar → TercihAtlas → Bildirimler’den açabilirsin.', 'error');
      }
      renderAll();
    } else {
      await cancelYks2027Reminders();
      playHapticTick('step');
      showToast('YKS hatırlatıcı bildirimleri kapatıldı.', 'info');
      renderAll();
    }
  });

  document.getElementById('settingsTestNotifBtn')?.addEventListener('click', async () => {
    playHapticTick('step');
    const res = await sendTestYksNotification();
    if (res.ok) {
      showToast('5 saniye içinde test bildirimi gelecek — ekranı kilitleyip veya ana ekrana dönüp görebilirsin.', 'success');
    } else if (res.reason === 'web') {
      showToast('Yerel iOS bildirimi iPhone uygulamasında çalışır.', 'info');
    } else {
      showToast('Bildirim izni kapalı görünüyor.', 'error');
    }
  });

  document.getElementById('settingsReplaySplashBtn')?.addEventListener('click', () => {
    playHapticTick('commit');
    launchGlassSplash({ force: true });
  });

  document.getElementById('settingsUsdRateInput')?.addEventListener('change', (e) => {
    if (ui.readOnlyShare) return;
    const val = Number(e.target.value);
    if (!Number.isFinite(val) || val < 20 || val > 120) return;
    const derivedEur = Math.round(val * 1.08 * 10) / 10;
    state.costSettings = { ...(state.costSettings || {}), usdTry: val, eurTry: derivedEur };
    playHapticTick('step');
    saveState();
    showToast(`Bütçe Dolar kuru ${val} ₺ olarak güncellendi.`, 'success');
  });

  document.getElementById('settingsExportJsonBtn')?.addEventListener('click', () => {
    syncActiveScenarioPointers();
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TercihAtlas_Yedek_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    playHapticTick('commit');
    showToast('JSON yedeği indirildi.', 'success');
  });

  document.getElementById('settingsImportJsonBtn')?.addEventListener('click', () => {
    document.getElementById('settingsImportJsonInput')?.click();
  });

  document.getElementById('settingsImportJsonInput')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      createSnapshot('Yedek Geri Yükleme Öncesi');
      state = normalizeState(parsed);
      saveState();
      renderAll();
      playHapticTick('commit');
      showToast(`${state.programs.length} program yedekten yüklendi.`, 'success');
    } catch (err) {
      showToast(err.message || 'Yedek dosyası okunamadı.', 'error');
    }
  });

  document.getElementById('settingsClearListBtn')?.addEventListener('click', async () => {
    if (ui.readOnlyShare) return;
    if (!state.programs.length) {
      showToast('Tercih listen zaten boş.', 'info');
      return;
    }
    const ok = await appleConfirm({
      title: 'Tercih Listesini Temizle',
      message: `Aktif plandaki ${state.programs.length} bölüm kaldırılacak. Öncesinde Zaman Makinesi’ne otomatik yedek alınır.`,
      confirmLabel: 'Listeyi Temizle',
      destructive: true,
    });
    if (!ok) return;
    createSnapshot('Liste Temizleme Öncesi');
    state.programs = [];
    state.compareCodes = [];
    saveState();
    playHapticTick('commit');
    renderAll();
    showToast('Tercih listesi temizlendi (Zaman Makinesi’nden geri alabilirsin).', 'success');
  });

  document.getElementById('settingsPrivacyBtn')?.addEventListener('click', () => {
    playHapticTick('step');
    openAppleDialog({
      title: 'Gizlilik Politikası & Veri Kullanımı',
      message:
        'TercihAtlas reklam takibi veya üçüncü parti veri satışı yapmaz. Tercih listen, deneme netlerin ve notların öncelikle cihazında yerel olarak saklanır. Bulut senkronizasyonu isteğe bağlıdır ve dilediğin zaman tüm verilerini tek tıkla silebilir veya JSON olarak dışa aktarabilirsin. Bölüm verileri kamuya açık YÖK Atlas kaynaklarından derlenmiştir; TercihAtlas, ÖSYM veya YÖK’ün resmî uygulaması değildir.',
      confirmLabel: 'Anladım',
      cancelLabel: '',
    });
  });

  document.getElementById('settingsSupportBtn')?.addEventListener('click', () => {
    playHapticTick('step');
    const overlay = document.getElementById('appleDialogOverlay');
    const box = document.getElementById('appleDialogBox');
    if (!overlay || !box) return;
    box.innerHTML = `
      <div class="apple-dialog-body ta-support-dialog">
        <h3 class="apple-dialog-title">Destek &amp; Sık Sorulan Sorular</h3>
        <div class="ta-faq-list">
          <details class="ta-faq-item" open>
            <summary>Hesap açmadan kullanabilir miyim?</summary>
            <p>Evet. Hesap oluşturmadan tüm 21.493 bölüm aramasını, tercih listesini, karşılaştırmayı ve puan hesaplamayı cihazında tamamen internetsiz kullanabilirsin.</p>
          </details>
          <details class="ta-faq-item">
            <summary>Cihazlarım arasında verilerimi nasıl eşitlerim?</summary>
            <p>Ayarlar → Bulut Senkronizasyonu üzerinden ücretsiz hesabınla giriş yaptığında tercihlerin, netlerin ve senaryoların tüm cihazlarında otomatik eşitlenir.</p>
          </details>
          <details class="ta-faq-item">
            <summary>İnternetsiz (Çevrimdışı) çalışır mı?</summary>
            <p>Evet. Tüm 21.493 Lisans ve Önlisans programı cihaz içinde hazırdır. İnternet yokken arama kutusundaki nokta kırmızıya döner, internet gelince yaptığın değişiklikler otomatik buluta aktarılır.</p>
          </details>
          <details class="ta-faq-item">
            <summary>Hesabımı ve verilerimi nasıl silerim?</summary>
            <p>Ayarlar → Hesap &amp; Bulut Eşitleme → Hesabımı Kalıcı Olarak Sil adımıyla hesabını ve tüm bulut/cihaz verilerini tek seferde kalıcı olarak silebilirsin.</p>
          </details>
          <details class="ta-faq-item">
            <summary>Veri kaynağı ve resmî kurum bildirimi</summary>
            <p>TercihAtlas bağımsız bir YKS tercih yardımcısıdır; ÖSYM veya YÖK’ün resmî uygulaması değildir. Bölüm verileri kamuya açık YÖK Atlas kayıtlarından derlenir.</p>
          </details>
          <div class="ta-faq-contact">
            <span>Hata bildirimi veya öneri için:</span>
            <a href="mailto:ysfslmery58@icloud.com">E-posta Gönder</a>
          </div>
        </div>
      </div>
      <div class="apple-dialog-actions">
        <button type="button" class="apple-dialog-btn primary" id="taSupportCloseBtn">Kapat</button>
      </div>
    `;
    const closeSupport = () => {
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      activeDialogClose = null;
    };
    activeDialogClose = closeSupport;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    document.getElementById('taSupportCloseBtn')?.addEventListener('click', closeSupport);
  });
}

function bindPreferencesEvents() {
  document.getElementById('headerScenarioSelect')?.addEventListener('change', (e) => {
    switchScenario(e.target.value);
    playHapticTick('step');
  });
  document.querySelectorAll('[data-switch-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => switchScenario(btn.dataset.switchScenario));
  });
  document.getElementById('openStageManagerBtn')?.addEventListener('click', () => {
    document.getElementById('prefActionsDropdown')?.classList.remove('open');
    openStageManager();
  });
  document.getElementById('newScenarioBtn')?.addEventListener('click', () => {
    document.getElementById('prefActionsDropdown')?.classList.remove('open');
    createScenario({ duplicateCurrent: false });
  });
  document.getElementById('dupScenarioBtn')?.addEventListener('click', () => {
    document.getElementById('prefActionsDropdown')?.classList.remove('open');
    createScenario({ duplicateCurrent: true });
  });
  document.getElementById('renameScenarioBtn')?.addEventListener('click', () => {
    document.getElementById('prefActionsDropdown')?.classList.remove('open');
    renameActiveScenario();
  });
  document.getElementById('delScenarioBtn')?.addEventListener('click', () => {
    document.getElementById('prefActionsDropdown')?.classList.remove('open');
    deleteActiveScenario();
  });

  document.getElementById('openDiscoverShortcutBtn')?.addEventListener('click', () => {
    ui.region = 'TR';
    ui.tab = 'analysis';
    ui.analysisSubTab = 'discover';
    renderAll();
  });

  document.getElementById('openRoadmapShortcutBtn')?.addEventListener('click', () => {
    ui.region = 'TR';
    ui.tab = 'analysis';
    ui.analysisSubTab = 'timeline';
    renderAll();
  });

  document.getElementById('openAuditShortcutBtn')?.addEventListener('click', () => {
    ui.region = 'TR';
    ui.tab = 'analysis';
    ui.analysisSubTab = 'overview';
    renderAll();
  });

  const prefMenuBtn = document.getElementById('prefActionsMenuBtn');
  const prefDropdown = document.getElementById('prefActionsDropdown');
  prefMenuBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = prefDropdown?.classList.toggle('open');
    prefMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  document.getElementById('heroBrandLogoBtn')?.addEventListener('click', () => {
    playHapticTick('step');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.getElementById('menuOpenGeminiBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    if (APP_STORE_AI_ENABLED) openGeminiAssistant();
  });
  document.getElementById('menuOpenAccountBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    if (authUser?.uid) {
      ui.tab = 'settings';
      renderAll();
    } else {
      openAuthModal({ mode: 'signin' });
    }
  });
  document.getElementById('menuOpenMyNetsBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    openMyNetsModal();
  });
  document.getElementById('menuOpenAppearanceBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    prefDropdown?.classList.remove('open');
    toggleAppearancePopover(e);
  });
  document.getElementById('menuOpenSyncBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    openSyncModal();
  });

  document.getElementById('openWizardMenuBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    openWizardModal();
  });
  document.getElementById('openTournamentMenuBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    openTournamentModal();
  });
  document.getElementById('openInterviewMenuBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    openInterviewModal();
  });
  document.getElementById('openTopicsMenuBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    ui.region = 'TR';
    ui.tab = 'analysis';
    ui.analysisSubTab = 'topics';
    renderAll();
  });
  document.getElementById('heroOpenWizardBtn')?.addEventListener('click', () => openWizardModal('balanced'));
  document.getElementById('emptyOpenDraft24Btn')?.addEventListener('click', () => openWizardModal('balanced'));
  document.getElementById('osymSlipWizardBtn')?.addEventListener('click', () => openWizardModal('balanced'));
  document.getElementById('osymSlipQrBtn')?.addEventListener('click', openCurrentListQrModal);
  document.getElementById('osymSlipShareBtn')?.addEventListener('click', () => {
    playHapticTick('step');
    shareProgramOrList(null);
  });
  document.getElementById('openCalcMenuBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    ui.region = 'TR';
    ui.tab = 'analysis';
    ui.analysisSubTab = 'calculator';
    renderAll();
  });
  document.getElementById('openStandbyMenuBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    openStandbyMode();
  });
  document.getElementById('openSplitMenuBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    openSplitView();
  });
  document.getElementById('openWalletMenuBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    openWalletCardModal();
  });
  document.getElementById('openStandbyQuickBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openStandbyMode();
  });
  document.getElementById('bentoOpenCalcBtn')?.addEventListener('click', () => {
    ui.region = 'TR';
    ui.tab = 'analysis';
    ui.analysisSubTab = 'calculator';
    renderAll();
  });
  document.getElementById('bentoOpenWizardBtn')?.addEventListener('click', () => openWizardModal('balanced'));
  document.getElementById('bentoOpenTourBtn')?.addEventListener('click', openTournamentModal);
  document.getElementById('bentoOpenWalletBtn')?.addEventListener('click', openWalletCardModal);
  document.getElementById('bentoOpenStageBtn')?.addEventListener('click', openStageManager);
  document.getElementById('openWidgetStudioBtn')?.addEventListener('click', () => {
    document.getElementById('prefActionsDropdown')?.classList.remove('open');
    openWidgetStudio();
  });

  document.getElementById('aiDoctorAskGeminiBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openGeminiAssistant();
  });

  const aiToggleEl = document.getElementById('aiDoctorToggle');
  aiToggleEl?.addEventListener('click', () => {
    ui.aiDoctorCollapsed = !ui.aiDoctorCollapsed;
    playHapticTick('step');
    renderAll();
  });
  aiToggleEl?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      ui.aiDoctorCollapsed = !ui.aiDoctorCollapsed;
      playHapticTick('step');
      renderAll();
    }
  });
  document.querySelectorAll('[data-ai-action]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const act = btn.dataset.aiAction;
      playHapticTick('commit');
      if (act === 'aiSmartSortBtn') {
        executeSpotlightCommand('smart-sort');
      } else if (act === 'aiOpenDiscoverBtn') {
        ui.region = 'TR'; ui.tab = 'analysis'; ui.analysisSubTab = 'discover'; renderAll();
      } else if (act === 'aiOpenSimulatorBtn') {
        ui.region = 'TR'; ui.tab = 'analysis'; ui.analysisSubTab = 'simulator'; renderAll();
      } else if (act === 'aiOpenCalcBtn') {
        ui.region = 'TR'; ui.tab = 'analysis'; ui.analysisSubTab = 'calculator'; renderAll();
      } else if (act === 'aiOpenNetsBtn') {
        openMyNetsModal();
      } else if (act === 'aiOpenSplitBtn') {
        openSplitView();
      } else if (act === 'aiOpenProgBtn' && btn.dataset.aiCode) {
        openDrawer(btn.dataset.aiCode);
      }
    });
  });

  const ringsToggle = document.getElementById('fitnessRingsToggle');
  ringsToggle?.addEventListener('click', () => {
    ui.fitnessExpanded = !ui.fitnessExpanded;
    playHapticTick('step');
    renderAll();
  });
  ringsToggle?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      ui.fitnessExpanded = !ui.fitnessExpanded;
      playHapticTick('step');
      renderAll();
    }
  });
  document.getElementById('clearCalcFilterChip')?.addEventListener('click', () => {
    ui.filterCalcRank = null;
    renderAll();
  });
  document.getElementById('refreshAllBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    refreshAllProgramsLive();
  });
  document.getElementById('openSnapshotsBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    openSnapshotModal();
  });
  document.getElementById('openPresentationBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    setPresentationMode(true);
  });
  document.getElementById('exportPngCardBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    triggerSummaryPngExport();
  });
  document.getElementById('openShortcutsMenuBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    openShortcutsModal();
  });
  document.getElementById('toggleJiggleModeBtn')?.addEventListener('click', () => {
    ui.jiggleMode = !ui.jiggleMode;
    if (ui.jiggleMode) {
      ui.selectMode = false;
      ui.selectedCodes.clear();
      ui.sortBy = 'manual';
      playHapticTick('commit');
    }
    renderAll();
  });
  document.getElementById('exitJiggleBannerBtn')?.addEventListener('click', () => {
    ui.jiggleMode = false;
    playHapticTick('commit');
    renderAll();
  });
  document.getElementById('toggleSelectModeBtn')?.addEventListener('click', () => {
    ui.selectMode = !ui.selectMode;
    if (ui.selectMode) ui.jiggleMode = false;
    if (!ui.selectMode) ui.selectedCodes.clear();
    renderAll();
  });
  document.getElementById('dismissRefreshDiffBtn')?.addEventListener('click', () => {
    ui.refreshDiff = null;
    renderAll();
  });
  document.getElementById('openOsymBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    openOsymModal();
  });
  document.getElementById('printReportBtn')?.addEventListener('click', () => {
    prefDropdown?.classList.remove('open');
    if (!openPrintableReport(state)) showToast('Tarayıcı açılır pencereyi engelledi.', 'error');
  });

  const restorePortaledSheet = (panel) => {
    if (!panel) return;
    panel.classList.remove('is-mobile-sheet-open');
    panel.style.transform = '';
    panel.style.transition = '';
    if (panel._sheetHomeParent && panel.parentElement === document.body) {
      panel._sheetHomeParent.appendChild(panel);
    }
  };

  // v176c (#3): Interactive 1:1 finger-tracking Swipe-Down to Dismiss for iOS Bottom Sheets
  const attachMobileSheetDrag = (panel, onDismiss) => {
    if (!panel || panel._taSheetDragBound) return;
    panel._taSheetDragBound = true;
    let startY = 0;
    let startT = 0;
    let curDy = 0;
    let tracking = false;

    const getScrollContainer = () => panel.querySelector('.ea-ms-list') || panel;

    panel.addEventListener(
      'touchstart',
      (e) => {
        if (!panel.classList.contains('is-mobile-sheet-open') || e.touches.length !== 1) return;
        const inHeader = Boolean(e.target.closest('.ea-ms-sheet-chrome, .ea-ms-sheet-grabber'));
        const scroller = getScrollContainer();
        const atTop = !scroller || scroller.scrollTop <= 1;
        if (!inHeader && !atTop) return;
        startY = e.touches[0].clientY;
        startT = performance.now();
        curDy = 0;
        tracking = true;
      },
      { passive: true },
    );

    panel.addEventListener(
      'touchmove',
      (e) => {
        if (!tracking || e.touches.length !== 1) return;
        const dy = e.touches[0].clientY - startY;
        if (dy <= 4) {
          if (curDy > 0) {
            curDy = 0;
            panel.style.transform = '';
          }
          return;
        }
        const scroller = getScrollContainer();
        if (scroller && scroller.scrollTop > 1 && !e.target.closest('.ea-ms-sheet-chrome')) {
          tracking = false;
          return;
        }
        curDy = dy;
        panel.style.transition = 'none';
        panel.style.transform = `translate3d(0, ${Math.round(dy)}px, 0)`;
        const bd = document.getElementById('taSheetBackdrop');
        if (bd) {
          bd.style.transition = 'none';
          bd.style.opacity = String(Math.max(0.05, 1 - dy / 340));
        }
      },
      { passive: true },
    );

    const finishDrag = () => {
      if (!tracking) return;
      tracking = false;
      const bd = document.getElementById('taSheetBackdrop');
      if (curDy <= 0) {
        panel.style.transition = '';
        panel.style.transform = '';
        if (bd) {
          bd.style.transition = '';
          bd.style.opacity = '';
        }
        return;
      }
      const elapsed = Math.max(16, performance.now() - startT);
      const vy = curDy / elapsed;
      const shouldDismiss = curDy > 95 || (curDy > 38 && vy > 0.45);
      if (shouldDismiss) {
        playHapticTick('step');
        panel.style.transition = 'transform 190ms cubic-bezier(0.32, 0.72, 0, 1)';
        panel.style.transform = 'translate3d(0, 100%, 0)';
        if (bd) {
          bd.style.transition = 'opacity 190ms ease';
          bd.style.opacity = '0';
        }
        setTimeout(() => {
          panel.style.transition = '';
          panel.style.transform = '';
          if (bd) {
            bd.style.transition = '';
            bd.style.opacity = '';
          }
          onDismiss?.();
        }, 190);
      } else {
        panel.style.transition = 'transform 240ms cubic-bezier(0.32, 0.72, 0, 1)';
        panel.style.transform = 'translate3d(0, 0, 0)';
        if (bd) {
          bd.style.transition = 'opacity 200ms ease';
          bd.style.opacity = '';
        }
        setTimeout(() => {
          panel.style.transition = '';
          panel.style.transform = '';
          if (bd) bd.style.transition = '';
        }, 245);
      }
      curDy = 0;
    };

    panel.addEventListener('touchend', finishDrag, { passive: true });
    panel.addEventListener('touchcancel', finishDrag, { passive: true });
  };

  const portalSheetToBody = (panel, homeParent, onDismiss) => {
    if (!panel) return;
    if (!panel._sheetHomeParent) panel._sheetHomeParent = homeParent || panel.parentElement;
    if (panel.parentElement !== document.body) {
      document.body.appendChild(panel);
    }
    panel.classList.add('is-mobile-sheet-open');
    attachMobileSheetDrag(panel, onDismiss);
  };

  const syncMobileSheetBackdrop = (show) => {
    let bd = document.getElementById('taSheetBackdrop');
    if (!bd && show) {
      bd = document.createElement('div');
      bd.id = 'taSheetBackdrop';
      bd.className = 'ta-sheet-backdrop';
      bd.addEventListener('click', (ev) => {
        ev.stopPropagation();
        closeAllEaMultiSelects();
        if (ui.filterPopoverOpen) {
          ui.filterPopoverOpen = false;
          const fp = document.getElementById('filterPopover');
          fp?.classList.remove('open');
          restorePortaledSheet(fp);
          document.getElementById('filterPopoverBtn')?.setAttribute('aria-expanded', 'false');
        }
        bd.classList.remove('open');
      });
      document.body.appendChild(bd);
    }
    if (bd) {
      const shouldShow = Boolean(show) && window.innerWidth <= 760;
      bd.classList.toggle('open', shouldShow);
    }
  };

  // Mini YÖK Atlas (9 EA Bölümü — YÖK Atlas tarzı aranabilir çoklu seçim)
  const closeAllEaMultiSelects = (exceptEl = null) => {
    document.querySelectorAll('.ea-ms.open').forEach((ms) => {
      if (ms === exceptEl) return;
      ms.classList.remove('open');
      ms.querySelector('.ea-ms-btn')?.setAttribute('aria-expanded', 'false');
    });
    document.querySelectorAll('body > .ea-ms-panel.is-mobile-sheet-open').forEach((p) => {
      if (exceptEl && p._sheetHomeParent === exceptEl) return;
      restorePortaledSheet(p);
    });
    if (!exceptEl && !ui.filterPopoverOpen) syncMobileSheetBackdrop(false);
  };

  const getEaFieldOptionsAndSelected = (fieldKey) => {
    const atlas = getCachedEaAtlas();
    const f = ui.eaAtlasFilters;
    if (fieldKey === 'depts') {
      const deptOpts = getScoreTypeAllDepts(atlas, f.scoreType || 'ALL');
      return {
        options: deptOpts,
        selected: f.depts || [],
        placeholder: `Tüm Bölümler (${deptOpts.length})`,
      };
    }
    if (fieldKey === 'universities') {
      const unis = getEaAtlasUniversities(atlas, {
        scoreType: f.scoreType || 'ALL',
        depts: f.depts || [],
        cities: f.cities || [],
        uniTypes: f.uniTypes || [],
      });
      const merged = [...new Set([...(f.universities || []), ...unis])].sort((a, b) => a.localeCompare(b, 'tr'));
      return {
        options: merged.map((u) => ({ value: u, label: u })),
        selected: f.universities || [],
        placeholder: `Tüm Üniversiteler (${merged.length})`,
      };
    }
    if (fieldKey === 'cities') {
      return {
        options: (atlas?.cities || []).map((c) => ({ value: c, label: c })),
        selected: f.cities || [],
      };
    }
    if (fieldKey === 'uniTypes') return { options: EA_UNI_TYPE_OPTIONS, selected: f.uniTypes || [] };
    if (fieldKey === 'scholarships') return { options: EA_SCHOLARSHIP_OPTIONS, selected: f.scholarships || [] };
    if (fieldKey === 'languages') return { options: EA_LANGUAGE_OPTIONS, selected: f.languages || [] };
    if (fieldKey === 'educationTypes') return { options: EA_EDU_TYPE_OPTIONS, selected: f.educationTypes || [] };
    if (fieldKey === 'quick') {
      const sel = [];
      for (const fl of EA_OPPORTUNITY_FLAGS) if (f[fl.key]) sel.push(`flag:${fl.key}`);
      for (const pr of EA_QUICK_PRESETS) if (pr.isActive(f)) sel.push(`preset:${pr.id}`);
      const opts = [
        ...EA_OPPORTUNITY_FLAGS.map((fl) => ({ value: `flag:${fl.key}`, label: fl.label })),
        ...EA_QUICK_PRESETS.map((pr) => ({ value: `preset:${pr.id}`, label: pr.label })),
      ];
      return { options: opts, selected: sel };
    }
    return { options: [], selected: [] };
  };

  const syncEaMultiSelectUi = (msEl) => {
    if (!msEl) return;
    const fieldKey = msEl.dataset.eaMs;
    const { options, selected, placeholder: dynPlaceholder } = getEaFieldOptionsAndSelected(fieldKey);
    const placeholder = dynPlaceholder || msEl.dataset.msPlaceholder || 'Tümü';
    if (dynPlaceholder) msEl.dataset.msPlaceholder = dynPlaceholder;
    const selSet = new Set(selected);
    const summary = formatMultiTriggerSummary(selected, options, placeholder);

    const btn = msEl.querySelector('.ea-ms-btn');
    if (btn) {
      btn.classList.toggle('has-val', selected.length > 0);
      const txt = btn.querySelector('.ea-ms-btn-text');
      if (txt) txt.textContent = summary.text;
      let badgeEl = btn.querySelector('.ea-ms-btn-badge');
      if (summary.badge) {
        if (!badgeEl) {
          badgeEl = document.createElement('span');
          badgeEl.className = 'ea-ms-btn-badge tabular';
          btn.insertBefore(badgeEl, btn.querySelector('.ea-ms-chev'));
        }
        badgeEl.textContent = summary.badge;
      } else if (badgeEl) {
        badgeEl.remove();
      }
    }

    const panelEl = msEl._eaPanel || msEl.querySelector('.ea-ms-panel') || msEl;
    panelEl.querySelectorAll('[data-ms-opt]').forEach((optBtn) => {
      const checked = selSet.has(optBtn.dataset.msOpt);
      optBtn.classList.toggle('selected', checked);
      optBtn.setAttribute('aria-selected', checked ? 'true' : 'false');
      const chk = optBtn.querySelector('.ea-ms-check');
      if (chk) chk.textContent = checked ? '✓' : '';
    });

    const clearBtn = panelEl.querySelector('[data-ms-clear]');
    if (clearBtn) clearBtn.style.visibility = selected.length ? 'visible' : 'hidden';
    const footCnt = panelEl.querySelector('.ea-ms-foot-cnt');
    if (footCnt) footCnt.textContent = selected.length ? `${selected.length} seçili` : 'Çoklu seçim';
  };

  const syncDeptPillsUi = () => {
    const deptList = Array.isArray(ui.eaAtlasFilters.depts) ? ui.eaAtlasFilters.depts : [];
    const selDepts = new Set(deptList);
    const allActive = selDepts.size === 0;
    const primaryDept = deptList[0] || null;
    document.querySelectorAll('[data-ea-dept-pill]').forEach((btn) => {
      const id = btn.dataset.eaDeptPill;
      const isPrimary = id === 'ALL' ? allActive : !allActive && primaryDept === id;
      const isMultiExtra = id !== 'ALL' && !isPrimary && selDepts.has(id);
      btn.classList.toggle('active', isPrimary);
      btn.classList.toggle('is-multi-on', isMultiExtra);
      btn.setAttribute('aria-selected', id === 'ALL' ? String(allActive) : String(selDepts.has(id)));
    });
    const island = document.getElementById('eaDeptIsland');
    if (island && island.offsetWidth > 0) {
      enhanceLiquidGlassSegmented(island, 'eaDeptIsland');
    }
  };

  const syncDetailedFilterUi = () => {
    const detailedCnt = countDetailedEaFilters(ui.eaAtlasFilters);
    const toggleBtn = document.getElementById('eaFiltersToggleBtn');
    const badgeEl = document.getElementById('eaFiltersBadge');
    const panelEl = document.getElementById('eaAdvancedFiltersPanel');
    const miniStrip = document.getElementById('eaMiniActiveStrip');

    if (toggleBtn) {
      toggleBtn.classList.toggle('is-open', ui.eaFiltersPanelOpen);
      toggleBtn.classList.toggle('has-active', detailedCnt > 0);
      toggleBtn.setAttribute('aria-expanded', ui.eaFiltersPanelOpen ? 'true' : 'false');
    }
    if (badgeEl) {
      badgeEl.textContent = String(detailedCnt);
      badgeEl.style.display = detailedCnt > 0 ? '' : 'none';
    }
    if (panelEl) {
      clearTimeout(panelEl._settleTimer);
      if (ui.eaFiltersPanelOpen) {
        panelEl.classList.add('open');
        panelEl.setAttribute('aria-hidden', 'false');
        panelEl._settleTimer = setTimeout(() => {
          if (ui.eaFiltersPanelOpen) panelEl.classList.add('settled');
        }, 290);
      } else {
        panelEl.classList.remove('settled');
        panelEl.classList.remove('open');
        panelEl.setAttribute('aria-hidden', 'true');
      }
    }
    if (miniStrip) {
      const chipsHtml = renderEaMiniActiveChipsHtml(ui.eaAtlasFilters, escapeHtml);
      miniStrip.innerHTML = chipsHtml;
      miniStrip.style.display = chipsHtml ? '' : 'none';
    }
  };

  const syncAllEaMultiSelectsUi = () => {
    document.querySelectorAll('.ea-ms[data-ea-ms]').forEach(syncEaMultiSelectUi);
    syncDeptPillsUi();
    syncDetailedFilterUi();
  };

  const rebuildEaUniversityOptionsInDom = () => {
    const uniMs = document.querySelector('.ea-ms[data-ea-ms="universities"]');
    if (!uniMs) return;
    const { options, selected } = getEaFieldOptionsAndSelected('universities');
    const selSet = new Set(selected);
    const listEl = uniMs.querySelector('.ea-ms-list');
    if (!listEl) return;
    const searchVal = uniMs.querySelector('.ea-ms-search-input')?.value || '';
    listEl.innerHTML = `${options
      .map((opt) => {
        const checked = selSet.has(opt.value);
        const hidden = searchVal && !matchEaOptionSearch(opt.label, searchVal);
        return `<button type="button" class="ea-ms-opt ${checked ? 'selected' : ''}" data-ms-opt="${escapeHtml(opt.value)}" data-ms-search-label="${escapeHtml(opt.label)}" role="option" aria-selected="${checked ? 'true' : 'false'}" ${hidden ? 'style="display:none;"' : ''}>
          <span class="ea-ms-check" aria-hidden="true">${checked ? '✓' : ''}</span>
          <span class="ea-ms-opt-lbl">${escapeHtml(opt.label)}</span>
        </button>`;
      })
      .join('')}<div class="ea-ms-empty" style="display:none;">Eşleşen seçenek yok</div>`;
    syncEaMultiSelectUi(uniMs);
  };

  const updateEaLiveCount = () => {
    const atlas = getCachedEaAtlas();
    const countEl = document.getElementById('eaAtlasLiveCount');
    if (atlas && countEl) {
      const savedSet = new Set(state.programs.map((item) => item.code));
      const hits = filterEaAtlasPrograms(atlas, ui.eaAtlasFilters, {
        estimatedEaRank: getEstimatedEaRankNow(),
        savedCodes: savedSet,
      });
      countEl.textContent = hits.length.toLocaleString('tr-TR');
    }
    const resetBtn = document.getElementById('eaAtlasResetBtn');
    if (resetBtn) {
      resetBtn.style.display = countActiveEaFilters(ui.eaAtlasFilters) > 0 ? '' : 'none';
    }
  };

  const bindEaResultsEvents = (scopeEl) => {
    if (!scopeEl) return;
    scopeEl.querySelector('#eaAtlasResetFromEmptyBtn')?.addEventListener('click', resetEaFilters);
    scopeEl.querySelector('#eaToggleReachableBtn')?.addEventListener('click', () => {
      ui.eaAtlasFilters.onlyReachable = !ui.eaAtlasFilters.onlyReachable;
      ui.eaAtlasFilters.visibleLimit = 30;
      playHapticTick('step');
      syncAllEaMultiSelectsUi();
      updateEaLiveCount();
      refreshEaResultsInPlace();
    });
    scopeEl.querySelector('#eaToggleHideSavedBtn')?.addEventListener('click', () => {
      ui.eaAtlasFilters.hideSaved = !ui.eaAtlasFilters.hideSaved;
      ui.eaAtlasFilters.visibleLimit = 30;
      playHapticTick('step');
      syncDetailedFilterUi();
      updateEaLiveCount();
      refreshEaResultsInPlace();
    });
    scopeEl.querySelector('#eaToggleUnfilledBtn')?.addEventListener('click', () => {
      ui.eaAtlasFilters.onlyUnfilled = !ui.eaAtlasFilters.onlyUnfilled;
      ui.eaAtlasFilters.visibleLimit = 30;
      playHapticTick('step');
      syncAllEaMultiSelectsUi();
      syncDetailedFilterUi();
      updateEaLiveCount();
      refreshEaResultsInPlace();
    });
    scopeEl.querySelector('#eaToggleBulkSelectBtn')?.addEventListener('click', () => {
      ui.eaBulkSelectMode = !ui.eaBulkSelectMode;
      if (!ui.eaBulkSelectMode) ui.eaBulkSelectedCodes = [];
      playHapticTick('step');
      refreshEaResultsInPlace();
    });
    scopeEl.querySelector('#eaBulkSelectAllVisibleBtn')?.addEventListener('click', () => {
      const savedSet = new Set(state.programs.map((item) => item.code));
      const limit = Math.max(30, Number(ui.eaAtlasFilters.visibleLimit) || 30);
      const visibleUnsaved = (ui.eaAtlasResults || [])
        .slice(0, limit)
        .filter((p) => !savedSet.has(p.code))
        .map((p) => p.code);
      ui.eaBulkSelectedCodes = [...new Set([...ui.eaBulkSelectedCodes, ...visibleUnsaved])];
      playHapticTick('step');
      refreshEaResultsInPlace();
    });
    scopeEl.querySelector('#eaBulkClearBtn')?.addEventListener('click', () => {
      ui.eaBulkSelectedCodes = [];
      playHapticTick('tick');
      refreshEaResultsInPlace();
    });
    scopeEl.querySelector('#eaBulkCommitBtn')?.addEventListener('click', () => {
      const atlas = getCachedEaAtlas();
      if (!atlas || !ui.eaBulkSelectedCodes.length) return;
      const savedSet = new Set(state.programs.map((item) => item.code));
      let addedCount = 0;
      for (const code of ui.eaBulkSelectedCodes) {
        if (savedSet.has(code)) continue;
        const hit = atlas.byCode?.get(code);
        if (!hit) continue;
        const full = eaAtlasProgramToFullProgram(hit, atlas.conditions);
        addProgramToState(full);
        savedSet.add(code);
        addedCount += 1;
      }
      ui.eaBulkSelectedCodes = [];
      ui.eaBulkSelectMode = false;
      playHapticTick('commit');
      renderAll();
      if (addedCount > 0) {
        showToast(`${addedCount} bölüm tercih listene eklendi ve sıralandı!`, 'success');
      }
    });
    scopeEl.querySelectorAll('[data-ea-bulk-toggle]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-ea-compare-code], [data-ea-open-detail]')) return;
        e.stopPropagation();
        const code = el.dataset.eaBulkToggle;
        if (!code) return;
        const idx = ui.eaBulkSelectedCodes.indexOf(code);
        if (idx === -1) ui.eaBulkSelectedCodes.push(code);
        else ui.eaBulkSelectedCodes.splice(idx, 1);
        playHapticTick('tick');
        refreshEaResultsInPlace();
      });
    });
    scopeEl.querySelector('#eaAtlasSortSelect')?.addEventListener('change', (e) => {
      ui.eaAtlasFilters.sort = e.target.value;
      playHapticTick('step');
      refreshEaResultsInPlace();
    });
    scopeEl.querySelectorAll('[data-ea-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.eaView;
        if (!mode) return;
        ui.eaAtlasFilters.viewMode = mode;
        playHapticTick('step');
        refreshEaResultsInPlace();
      });
    });
    scopeEl.querySelectorAll('[data-ea-clear-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.eaClearFilter;
        const val = btn.dataset.eaClearVal || '';
        if (key === 'scoreType') {
          ui.eaAtlasFilters.scoreType = 'ALL';
          ui.eaAtlasFilters.depts = [];
        } else if (key === 'rank') {
          ui.eaAtlasFilters.minRank = '';
          ui.eaAtlasFilters.maxRank = '';
        } else if (Array.isArray(ui.eaAtlasFilters[key])) {
          ui.eaAtlasFilters[key] = ui.eaAtlasFilters[key].filter((x) => x !== val);
        } else if (key in ui.eaAtlasFilters) {
          ui.eaAtlasFilters[key] = typeof ui.eaAtlasFilters[key] === 'boolean' ? false : '';
        }
        ui.eaAtlasFilters.visibleLimit = 30;
        playHapticTick('step');
        renderAll();
      });
    });
    scopeEl.querySelector('#eaAtlasCloseResultsBtn')?.addEventListener('click', () => {
      ui.eaAtlasFilters.searched = false;
      playHapticTick('step');
      renderAll();
    });
    scopeEl.querySelector('#eaAtlasLoadMoreBtn')?.addEventListener('click', () => {
      ui.eaAtlasFilters.visibleLimit = (Number(ui.eaAtlasFilters.visibleLimit) || 30) + 30;
      playHapticTick('step');
      refreshEaResultsInPlace();
    });
    scopeEl.querySelectorAll('[data-ea-stop-row]').forEach((el) => {
      el.addEventListener('click', (e) => e.stopPropagation());
    });
    scopeEl.querySelectorAll('[data-ea-compare-code]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleEaCompareCode(btn.dataset.eaCompareCode);
        refreshEaResultsInPlace();
      });
    });
    scopeEl.querySelectorAll('[data-ea-open-detail]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-ea-add-code], [data-ea-compare-code]')) return;
        const code = el.dataset.eaOpenDetail;
        if (!code) return;
        closeAllEaMultiSelects();
        playHapticTick('step');
        openDrawer(code, { previewPool: ui.eaAtlasResults });
      });
    });
    scopeEl.querySelectorAll('[data-ea-add-code]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const code = btn.dataset.eaAddCode;
        const atlas = getCachedEaAtlas();
        const hit = atlas?.byCode?.get(code);
        if (!hit) return;
        const full = eaAtlasProgramToFullProgram(hit, atlas.conditions);
        addProgramToState(full);
        playHapticTick('commit');
        renderAll();
        showToast(`${full.university} — ${full.department} tercih listene eklendi.`, 'success');
      });
    });
  };

  const refreshEaResultsInPlace = () => {
    const host = document.getElementById('eaAtlasResultsHost');
    const atlas = getCachedEaAtlas();
    if (!host || !atlas) return;
    if (!ui.eaAtlasFilters.searched) {
      host.innerHTML = '';
      return;
    }
    const prevTableScrollLeft = host.querySelector('.ea-results-table-wrap')?.scrollLeft || 0;
    const estEaRank = getEstimatedEaRankNow();
    const savedSet = new Set(state.programs.map((item) => item.code));
    ui.eaAtlasResults = filterEaAtlasPrograms(atlas, ui.eaAtlasFilters, {
      estimatedEaRank: estEaRank,
      savedCodes: savedSet,
    });
    preserveWindowScrollAround(host, () => {
      host.innerHTML = renderEaAtlasResultsHtml({
        results: ui.eaAtlasResults,
        filters: ui.eaAtlasFilters,
        savedCodes: savedSet,
        compareCodes: ui.eaCompareCodes,
        bulkSelectMode: ui.eaBulkSelectMode,
        bulkSelectedCodes: ui.eaBulkSelectedCodes,
        readOnlyShare: ui.readOnlyShare,
        estimatedEaRank: estEaRank,
        myNets: state.myNets,
        personalObp: getActivePersonalObpConfig(),
        getLogoUrl,
        escapeHtml,
      });
      bindEaResultsEvents(host);
      initSlidingSegmentedControls();
      if (prevTableScrollLeft > 0) {
        const tbl = host.querySelector('.ea-results-table-wrap');
        if (tbl) tbl.scrollLeft = prevTableScrollLeft;
      }
    });
  };

  const runEaAtlasSearch = async ({ scrollToResults = false } = {}) => {
    const qEl = document.getElementById('eaAtlasQuery');
    if (qEl) ui.eaAtlasFilters.q = qEl.value;
    const minEl = document.getElementById('eaMinRankInput');
    const maxEl = document.getElementById('eaMaxRankInput');
    if (minEl) {
      const n = parseRankFilterDigits(minEl.value);
      ui.eaAtlasFilters.minRank = n ? String(n) : '';
      minEl.value = n ? formatRank(n) : '';
    }
    if (maxEl) {
      const n = parseRankFilterDigits(maxEl.value);
      ui.eaAtlasFilters.maxRank = n ? String(n) : '';
      maxEl.value = n ? formatRank(n) : '';
    }
    const budgetEl = document.getElementById('eaMaxTuitionInput');
    if (budgetEl) {
      const n = parseRankFilterDigits(budgetEl.value);
      ui.eaAtlasFilters.maxTuition = n ? String(n) : '';
      budgetEl.value = n ? formatRank(n) : '';
    }
    closeAllEaMultiSelects();
    ui.eaFiltersPanelOpen = false;
    syncDetailedFilterUi();
    dismissMobileKeyboardIfFocused();
    try {
      const atlas = getCachedEaAtlas() || (await loadEaAtlas());
      ui.eaAtlasFilters.searched = true;
      ui.eaAtlasFilters.visibleLimit = 30;
      const savedSet = new Set(state.programs.map((item) => item.code));
      ui.eaAtlasResults = filterEaAtlasPrograms(atlas, ui.eaAtlasFilters, {
        estimatedEaRank: getEstimatedEaRankNow(),
        savedCodes: savedSet,
      });
      playHapticTick('commit');
      refreshEaResultsInPlace();
      updateEaLiveCount();
      syncDetailedFilterUi();
      if (scrollToResults) {
        requestAnimationFrame(() => {
          document.getElementById('eaAtlasResultsSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    } catch (err) {
      showToast(err?.message || 'YÖK Atlas verisi yüklenemedi, lütfen sayfayı yenileyin.', 'error');
    }
  };

  const resetEaFilters = () => {
    const keepSearched = ui.eaAtlasFilters.searched;
    ui.eaAtlasFilters = createDefaultEaAtlasFilters();
    ui.eaAtlasFilters.searched = keepSearched;
    playHapticTick('step');
    renderAll();
  };

  document.getElementById('eaAtlasSearchForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    runEaAtlasSearch({ scrollToResults: true });
  });

  // v192/v194: Min/Max Rank & Max Tuition Budget live filtering inside Detaylı Filtre
  let eaRankLiveTimer = null;
  const syncEaRankInputsFromDom = ({ formatInputs = false } = {}) => {
    const minEl = document.getElementById('eaMinRankInput');
    const maxEl = document.getElementById('eaMaxRankInput');
    const budgetEl = document.getElementById('eaMaxTuitionInput');
    const minN = minEl ? parseRankFilterDigits(minEl.value) : null;
    const maxN = maxEl ? parseRankFilterDigits(maxEl.value) : null;
    const budgetN = budgetEl ? parseRankFilterDigits(budgetEl.value) : null;
    ui.eaAtlasFilters.minRank = minN ? String(minN) : '';
    ui.eaAtlasFilters.maxRank = maxN ? String(maxN) : '';
    ui.eaAtlasFilters.maxTuition = budgetN ? String(budgetN) : '';
    if (formatInputs) {
      if (minEl) minEl.value = minN ? formatRank(minN) : '';
      if (maxEl) maxEl.value = maxN ? formatRank(maxN) : '';
      if (budgetEl) budgetEl.value = budgetN ? formatRank(budgetN) : '';
    }
    document.getElementById('eaRankRangeClearBtn')?.classList.toggle('is-visible', Boolean(minN || maxN));
    document.getElementById('eaMaxTuitionClearBtn')?.classList.toggle('is-visible', Boolean(budgetN));
    ui.eaAtlasFilters.visibleLimit = 30;
    syncDetailedFilterUi();
    updateEaLiveCount();
    if (ui.eaAtlasFilters.searched) {
      clearTimeout(eaRankLiveTimer);
      eaRankLiveTimer = setTimeout(() => refreshEaResultsInPlace(), 160);
    }
  };

  ['eaMinRankInput', 'eaMaxRankInput', 'eaMaxTuitionInput'].forEach((id) => {
    const inp = document.getElementById(id);
    if (!inp) return;
    inp.addEventListener('input', () => {
      syncEaRankInputsFromDom({ formatInputs: false });
    });
    inp.addEventListener('blur', () => {
      syncEaRankInputsFromDom({ formatInputs: true });
    });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        runEaAtlasSearch({ scrollToResults: true });
      }
    });
  });

  document.getElementById('eaMaxTuitionClearBtn')?.addEventListener('click', () => {
    const budgetEl = document.getElementById('eaMaxTuitionInput');
    if (budgetEl) budgetEl.value = '';
    ui.eaAtlasFilters.maxTuition = '';
    document.getElementById('eaMaxTuitionClearBtn')?.classList.remove('is-visible');
    playHapticTick('tick');
    syncDetailedFilterUi();
    updateEaLiveCount();
    if (ui.eaAtlasFilters.searched) refreshEaResultsInPlace();
  });

  document.getElementById('eaRankRangeClearBtn')?.addEventListener('click', () => {
    const minEl = document.getElementById('eaMinRankInput');
    const maxEl = document.getElementById('eaMaxRankInput');
    if (minEl) minEl.value = '';
    if (maxEl) maxEl.value = '';
    ui.eaAtlasFilters.minRank = '';
    ui.eaAtlasFilters.maxRank = '';
    document.getElementById('eaRankRangeClearBtn')?.classList.remove('is-visible');
    playHapticTick('tick');
    syncDetailedFilterUi();
    updateEaLiveCount();
    if (ui.eaAtlasFilters.searched) refreshEaResultsInPlace();
  });

  // Score Type Liquid Glass Switcher (Tümü | EA | SAY | SÖZ | DİL)
  document.querySelectorAll('[data-ea-score-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pt = btn.dataset.eaScoreType || 'ALL';
      if (ui.eaAtlasFilters.scoreType === pt) return;
      ui.eaAtlasFilters.scoreType = pt;
      ui.eaAtlasFilters.depts = [];
      ui.eaAtlasFilters.visibleLimit = 30;
      playHapticTick('step');
      renderAll();
    });
  });

  // Draggable Liquid Glass department island (Tümü | İşletme | İktisat | ...)
  document.querySelectorAll('[data-ea-dept-pill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.eaDeptPill;
      if (!id) return;
      ui.eaAtlasFilters.depts = id === 'ALL' ? [] : [id];
      ui.eaAtlasFilters.visibleLimit = 30;
      syncAllEaMultiSelectsUi();
      rebuildEaUniversityOptionsInDom();
      updateEaLiveCount();
      if (ui.eaAtlasFilters.searched) refreshEaResultsInPlace();
    });
  });

  // Detaylı Filtre panel toggle & close
  document.getElementById('eaFiltersToggleBtn')?.addEventListener('click', () => {
    ui.eaFiltersPanelOpen = !ui.eaFiltersPanelOpen;
    if (!ui.eaFiltersPanelOpen) closeAllEaMultiSelects();
    playHapticTick('step');
    syncDetailedFilterUi();
  });

  document.getElementById('eaFiltersCloseBtn')?.addEventListener('click', () => {
    ui.eaFiltersPanelOpen = false;
    closeAllEaMultiSelects();
    playHapticTick('step');
    syncDetailedFilterUi();
  });

  // Removable mini chips for active detailed filters when panel is closed
  document.getElementById('eaMiniActiveStrip')?.addEventListener('click', (e) => {
    if (e.target.closest('[data-ea-mini-reset]')) {
      resetEaFilters();
      return;
    }
    const chip = e.target.closest('[data-ea-mini-clear]');
    if (!chip) return;
    const key = chip.dataset.eaMiniClear;
    const val = chip.dataset.eaMiniVal || '';
    if (key === 'rank') {
      ui.eaAtlasFilters.minRank = '';
      ui.eaAtlasFilters.maxRank = '';
      const minEl = document.getElementById('eaMinRankInput');
      const maxEl = document.getElementById('eaMaxRankInput');
      if (minEl) minEl.value = '';
      if (maxEl) maxEl.value = '';
      document.getElementById('eaRankRangeClearBtn')?.classList.remove('is-visible');
    } else if (key === 'maxTuition') {
      ui.eaAtlasFilters.maxTuition = '';
      const budgetEl = document.getElementById('eaMaxTuitionInput');
      if (budgetEl) budgetEl.value = '';
      document.getElementById('eaMaxTuitionClearBtn')?.classList.remove('is-visible');
    } else if (Array.isArray(ui.eaAtlasFilters[key])) {
      ui.eaAtlasFilters[key] = ui.eaAtlasFilters[key].filter((x) => x !== val);
    } else if (key in ui.eaAtlasFilters) {
      ui.eaAtlasFilters[key] = typeof ui.eaAtlasFilters[key] === 'boolean' ? false : '';
    }
    ui.eaAtlasFilters.visibleLimit = 30;
    playHapticTick('step');
    if (key === 'cities' || key === 'uniTypes' || key === 'depts') rebuildEaUniversityOptionsInDom();
    syncAllEaMultiSelectsUi();
    updateEaLiveCount();
    if (ui.eaAtlasFilters.searched) refreshEaResultsInPlace();
  });

  const expandCompactMobileHero = ({ openAdv = false } = {}) => {
    const hero = document.getElementById('eaAtlasHeroSection');
    const wasCompact = hero?.classList.contains('is-apple-compact');
    ui.eaSearchExpanded = true;
    if (hero) {
      hero.classList.remove('is-apple-compact');
      hero.classList.add('is-apple-expanded');
    }
    if (openAdv && !ui.eaFiltersPanelOpen) {
      ui.eaFiltersPanelOpen = true;
      syncDetailedFilterUi();
    }
    if (wasCompact) {
      requestAnimationFrame(() => initSlidingSegmentedControls());
    }
  };

  document.getElementById('eaCompactExpandBtn')?.addEventListener('click', () => {
    playHapticTick('step');
    expandCompactMobileHero({ openAdv: true });
  });

  document.getElementById('eaCompactCollapseBtn')?.addEventListener('click', () => {
    playHapticTick('step');
    ui.eaSearchExpanded = false;
    ui.eaFiltersPanelOpen = false;
    closeAllEaMultiSelects();
    syncDetailedFilterUi();
    const hero = document.getElementById('eaAtlasHeroSection');
    if (hero) {
      hero.classList.add('is-apple-compact');
      hero.classList.remove('is-apple-expanded');
    }
    document.getElementById('eaAtlasQuery')?.blur();
  });

  const eaQueryEl = document.getElementById('eaAtlasQuery');
  const eaQueryClearBtn = document.getElementById('eaAtlasQueryClear');
  let eaQueryDebounce = null;
  const syncEaQueryClear = () => {
    eaQueryClearBtn?.classList.toggle('is-visible', Boolean(eaQueryEl?.value));
  };
  syncEaQueryClear();
  eaQueryEl?.addEventListener('focus', () => {
    if (window.innerWidth <= 760) expandCompactMobileHero({ openAdv: false });
  });
  eaQueryEl?.addEventListener('input', () => {
    ui.eaAtlasFilters.q = eaQueryEl.value;
    syncEaQueryClear();
    updateEaLiveCount();
    if (ui.eaAtlasFilters.searched) {
      clearTimeout(eaQueryDebounce);
      eaQueryDebounce = setTimeout(() => {
        ui.eaAtlasFilters.visibleLimit = 30;
        refreshEaResultsInPlace();
      }, 110);
    }
  });
  eaQueryClearBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!eaQueryEl) return;
    eaQueryEl.value = '';
    ui.eaAtlasFilters.q = '';
    syncEaQueryClear();
    playHapticTick('step');
    updateEaLiveCount();
    if (ui.eaAtlasFilters.searched) {
      ui.eaAtlasFilters.visibleLimit = 30;
      refreshEaResultsInPlace();
    }
    eaQueryEl.focus();
  });
  eaQueryEl?.addEventListener('search', () => {
    ui.eaAtlasFilters.q = eaQueryEl.value;
    updateEaLiveCount();
    runEaAtlasSearch({ scrollToResults: false });
    if (isMobileTouchDevice()) eaQueryEl.blur();
  });

  // v173: Position searchable multi-select dropdowns (.ea-ms-panel) tightly right under
  // the tapped button (6px gap) on both iPhone & Desktop without clipping off-screen.
  const positionEaMultiSelectPanel = (msEl, btn, panel) => {
    if (!msEl || !btn || !panel) return;
    panel.style.left = '';
    panel.style.right = '';
    panel.style.top = '';
    panel.style.bottom = '';
    panel.style.width = '';
    panel.style.maxHeight = '';

    const btnRect = btn.getBoundingClientRect();
    const msRect = msEl.getBoundingClientRect();
    const gridEl = msEl.closest('.ea-adv-grid');
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isNarrow = vw <= 760;

    // On iPhone (<=760px), portal directly onto document.body as a true native iOS Bottom Sheet
    if (isNarrow) {
      portalSheetToBody(panel, msEl, () => closeAllEaMultiSelects());
      syncMobileSheetBackdrop(true);
      return;
    }

    const panelRect = panel.getBoundingClientRect();
    if (panelRect.right > vw - 12) {
      panel.style.left = 'auto';
      panel.style.right = '0px';
    }
    const panelRect2 = panel.getBoundingClientRect();
    if (panelRect2.left < 12) {
      panel.style.left = `${Math.round(12 - msRect.left)}px`;
      panel.style.right = 'auto';
    }

    // Desktop/iPad vertical alignment: tightly hug 6px below button; flip above only if near bottom
    const availBelow = Math.floor(vh - btnRect.bottom - 20);
    const availAbove = Math.floor(btnRect.top - 72);
    if (availBelow < 175 && availAbove > availBelow) {
      panel.style.top = 'auto';
      panel.style.bottom = 'calc(100% + 6px)';
      panel.style.maxHeight = `${Math.max(170, Math.min(300, availAbove))}px`;
    } else {
      panel.style.top = 'calc(100% + 6px)';
      panel.style.bottom = 'auto';
      panel.style.maxHeight = `${Math.max(185, Math.min(320, availBelow))}px`;
    }
  };

  // Clean up any orphaned portaled mobile bottom sheets from previous renderAll()
  document.querySelectorAll('body > .ea-ms-panel, body > #filterPopover').forEach((el) => el.remove());
  document.getElementById('taSheetBackdrop')?.classList.remove('open');

  // Bind all searchable multi-select popovers (.ea-ms)
  document.querySelectorAll('.ea-ms[data-ea-ms]').forEach((msEl) => {
    const fieldKey = msEl.dataset.eaMs;
    const btn = msEl.querySelector('.ea-ms-btn');
    const panel = msEl.querySelector('.ea-ms-panel');
    msEl._eaPanel = panel;
    const searchInp = panel?.querySelector('.ea-ms-search-input');

    panel?.addEventListener('click', (e) => e.stopPropagation());

    btn?.addEventListener('click', async (e) => {
      e.stopPropagation();
      const willOpen = !msEl.classList.contains('open');
      if (willOpen && !getCachedEaAtlas()) {
        try {
          await loadEaAtlas();
          rebuildEaUniversityOptionsInDom();
          syncAllEaMultiSelectsUi();
        } catch {
          // keep fallback options
        }
      }
      closeAllEaMultiSelects(willOpen ? msEl : null);
      msEl.classList.toggle('open', willOpen);
      btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      if (willOpen) {
        positionEaMultiSelectPanel(msEl, btn, panel);
        playHapticTick('step');
        if (searchInp && !isMobileTouchDevice()) {
          requestAnimationFrame(() => searchInp.focus());
        }
      } else {
        restorePortaledSheet(panel);
        if (!ui.filterPopoverOpen) syncMobileSheetBackdrop(false);
      }
    });

    const msClearBtn = panel?.querySelector('.ea-ms-search-clear');
    searchInp?.addEventListener('input', () => {
      const q = searchInp.value;
      msClearBtn?.classList.toggle('is-visible', Boolean(q));
      let visibleCount = 0;
      panel?.querySelectorAll('[data-ms-opt]').forEach((optBtn) => {
        const lbl = optBtn.dataset.msSearchLabel || optBtn.textContent || '';
        const show = matchEaOptionSearch(lbl, q);
        optBtn.style.display = show ? '' : 'none';
        if (show) visibleCount++;
      });
      const emptyEl = panel?.querySelector('.ea-ms-empty');
      if (emptyEl) emptyEl.style.display = visibleCount === 0 ? 'block' : 'none';
    });
    msClearBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!searchInp) return;
      searchInp.value = '';
      msClearBtn.classList.remove('is-visible');
      searchInp.dispatchEvent(new Event('input'));
      playHapticTick('step');
      searchInp.focus();
    });

    msEl.querySelector('.ea-ms-list')?.addEventListener('click', (e) => {
      const optBtn = e.target.closest('[data-ms-opt]');
      if (!optBtn) return;
      const val = optBtn.dataset.msOpt;
      if (!val) return;

      if (fieldKey === 'quick') {
        if (val.startsWith('flag:')) {
          const flagKey = val.slice(5);
          if (flagKey in ui.eaAtlasFilters) {
            ui.eaAtlasFilters[flagKey] = !ui.eaAtlasFilters[flagKey];
          }
        } else if (val.startsWith('preset:')) {
          const preset = EA_QUICK_PRESETS.find((pr) => pr.id === val.slice(7));
          if (preset) {
            ui.eaAtlasFilters = preset.isActive(ui.eaAtlasFilters)
              ? preset.clear(ui.eaAtlasFilters)
              : preset.apply(ui.eaAtlasFilters);
            rebuildEaUniversityOptionsInDom();
          }
        }
        syncAllEaMultiSelectsUi();
      } else if (Array.isArray(ui.eaAtlasFilters[fieldKey])) {
        const arr = ui.eaAtlasFilters[fieldKey];
        const idx = arr.indexOf(val);
        if (idx !== -1) arr.splice(idx, 1);
        else arr.push(val);
        if (fieldKey === 'depts' || fieldKey === 'cities' || fieldKey === 'uniTypes') {
          rebuildEaUniversityOptionsInDom();
        }
        syncAllEaMultiSelectsUi();
      }

      ui.eaAtlasFilters.visibleLimit = 30;
      playHapticTick('step');
      updateEaLiveCount();
      if (ui.eaAtlasFilters.searched) refreshEaResultsInPlace();
    });

    msEl.querySelector('[data-ms-clear]')?.addEventListener('click', () => {
      if (fieldKey === 'quick') {
        for (const pr of EA_QUICK_PRESETS) {
          if (pr.isActive(ui.eaAtlasFilters)) ui.eaAtlasFilters = pr.clear(ui.eaAtlasFilters);
        }
        ui.eaAtlasFilters.onlyUnfilled = false;
        ui.eaAtlasFilters.onlyQuotaUp = false;
        ui.eaAtlasFilters.onlyRankDropped = false;
        ui.eaAtlasFilters.onlyNew = false;
        ui.eaAtlasFilters.onlyAccredited = false;
        ui.eaAtlasFilters.minRank = '';
        ui.eaAtlasFilters.maxRank = '';
        rebuildEaUniversityOptionsInDom();
      } else if (Array.isArray(ui.eaAtlasFilters[fieldKey])) {
        ui.eaAtlasFilters[fieldKey] = [];
        if (fieldKey === 'depts' || fieldKey === 'cities' || fieldKey === 'uniTypes') {
          rebuildEaUniversityOptionsInDom();
        }
      }
      if (searchInp) {
        searchInp.value = '';
        searchInp.dispatchEvent(new Event('input'));
      }
      ui.eaAtlasFilters.visibleLimit = 30;
      playHapticTick('step');
      syncAllEaMultiSelectsUi();
      updateEaLiveCount();
      if (ui.eaAtlasFilters.searched) refreshEaResultsInPlace();
    });

    msEl.querySelectorAll('[data-ms-done]').forEach((doneBtn) => {
      doneBtn.addEventListener('click', () => {
        closeAllEaMultiSelects();
        playHapticTick('step');
      });
    });
  });

  document.getElementById('eaAtlasResetBtn')?.addEventListener('click', resetEaFilters);
  document.getElementById('eaAtlasOpenGlobalSpotlightBtn')?.addEventListener('click', () => {
    closeAllEaMultiSelects();
    openAddModal('');
  });

  bindEaResultsEvents(document.getElementById('eaAtlasResultsHost'));

  document.getElementById('clearFiltersBtn')?.addEventListener('click', () => {
    ui.search = '';
    ui.filterRisk = 'all';
    ui.filterScoreType = 'all';
    ui.filterReachable = false;
    ui.filterNewOnly = false;
    ui.filterQuotaUp = false;
    ui.filterCalcRank = null;
    ui.filterCity = 'all';
    ui.filterUniType = 'all';
    ui.filterLanguage = 'all';
    ui.filterMaxRank = null;
    ui.filterPopoverOpen = false;
    renderAll();
  });

  document.getElementById('toggleListInsuranceBtn')?.addEventListener('click', () => {
    ui.listInsuranceExpanded = !ui.listInsuranceExpanded;
    playHapticTick('step');
    renderAll();
  });

  document.getElementById('smartSortDeadBtn')?.addEventListener('click', () => {
    pushUndoSnapshot('Akıllı Sıralama', state);
    const prevRects = captureProgramRects();
    state.programs.sort((a, b) => (Number(a.latestRank) || 9e9) - (Number(b.latestRank) || 9e9));
    ui.sortBy = 'manual';
    saveState();
    renderAll();
    animateProgramFlip(prevRects);
    showUndoToast('Tercihler taban sıralamasına göre dizildi.');
  });

  document.querySelectorAll('[data-quick-add]').forEach((btn) => {
    btn.addEventListener('click', () => openAddModal(btn.dataset.quickAdd));
  });

  const targetInput = document.getElementById('targetRankInput');
  targetInput?.addEventListener('change', () => {
    const v = Number(targetInput.value);
    state.targetRank = v > 0 ? v : null;
    saveState();
    playHapticTick('commit');
    renderAll();
    showToast('Hedef sıralaman güncellendi.', 'success');
  });

  const searchInput = document.getElementById('searchInput');
  const prefSearchClearBtn = document.getElementById('prefSearchClear');
  let searchDebounceTimer = null;
  searchInput?.addEventListener('input', () => {
    ui.search = searchInput.value;
    prefSearchClearBtn?.classList.toggle('is-visible', Boolean(ui.search));
    const pos = searchInput.selectionStart;
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
      const wasFocused = document.activeElement === searchInput;
      renderAll();
      const fresh = document.getElementById('searchInput');
      if (fresh && wasFocused) {
        fresh.focus({ preventScroll: true });
        if (typeof pos === 'number') fresh.setSelectionRange(pos, pos);
      }
    }, 140);
  });
  prefSearchClearBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    ui.search = '';
    playHapticTick('step');
    renderAll();
  });
  searchInput?.addEventListener('search', () => {
    if (isMobileTouchDevice()) searchInput.blur();
  });

  const positionFilterPopover = () => {
    const pop = document.getElementById('filterPopover');
    const btn = document.getElementById('filterPopoverBtn');
    if (!pop || !btn || !ui.filterPopoverOpen) return;
    pop.style.left = '';
    pop.style.right = '';
    pop.style.top = '';
    pop.style.bottom = '';
    pop.style.maxHeight = '';
    if (window.innerWidth > 760) {
      const r = pop.getBoundingClientRect();
      if (r.right > window.innerWidth - 12) {
        pop.style.left = 'auto';
        pop.style.right = '0';
      }
      const r2 = pop.getBoundingClientRect();
      if (r2.left < 12) {
        const shift = Math.round(12 - r2.left);
        pop.style.right = `${-shift}px`;
      }
    } else {
      // Mobile: portal directly onto document.body as a true native iOS Bottom Sheet
      portalSheetToBody(pop, btn.closest('.filter-popover-wrap'), () => {
        ui.filterPopoverOpen = false;
        pop.classList.remove('open');
        restorePortaledSheet(pop);
        syncMobileSheetBackdrop(false);
        btn.setAttribute('aria-expanded', 'false');
      });
      syncMobileSheetBackdrop(true);
    }
  };

  if (ui.filterPopoverOpen) {
    requestAnimationFrame(positionFilterPopover);
  }

  document.getElementById('filterPopoverBtn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    ui.filterPopoverOpen = !ui.filterPopoverOpen;
    const pop = document.getElementById('filterPopover');
    if (pop) {
      pop.classList.toggle('open', ui.filterPopoverOpen);
      if (ui.filterPopoverOpen) positionFilterPopover();
      else {
        restorePortaledSheet(pop);
        syncMobileSheetBackdrop(false);
      }
    }
    e.currentTarget.setAttribute('aria-expanded', ui.filterPopoverOpen ? 'true' : 'false');
  });

  document.getElementById('filterPopover')?.addEventListener('click', (e) => e.stopPropagation());

  document.getElementById('fpResetAllBtn')?.addEventListener('click', () => {
    ui.filterReachable = false;
    ui.filterNewOnly = false;
    ui.filterQuotaUp = false;
    ui.filterScoreType = 'all';
    ui.filterCity = 'all';
    ui.filterUniType = 'all';
    ui.filterLanguage = 'all';
    ui.filterMaxRank = null;
    ui.filterCalcRank = null;
    renderAll();
  });

  document.getElementById('fpCitySelect')?.addEventListener('change', (e) => {
    ui.filterCity = e.target.value;
    renderAll();
  });

  document.getElementById('fpUniTypeSelect')?.addEventListener('change', (e) => {
    ui.filterUniType = e.target.value;
    renderAll();
  });

  document.getElementById('fpLangSelect')?.addEventListener('change', (e) => {
    ui.filterLanguage = e.target.value;
    renderAll();
  });

  document.getElementById('fpMobileSortSelect')?.addEventListener('change', (e) => {
    ui.sortBy = e.target.value || 'manual';
    playHapticTick('tick');
    renderAll();
  });

  document.querySelector('[data-fp-jiggle]')?.addEventListener('click', () => {
    ui.jiggleMode = !ui.jiggleMode;
    if (ui.jiggleMode) {
      ui.sortBy = 'manual';
      ui.selectMode = false;
    }
    ui.filterPopoverOpen = false;
    playHapticTick('step');
    renderAll();
  });

  document.querySelector('[data-fp-select]')?.addEventListener('click', () => {
    ui.selectMode = !ui.selectMode;
    if (ui.selectMode) ui.jiggleMode = false;
    else ui.selectedCodes.clear();
    ui.filterPopoverOpen = false;
    playHapticTick('step');
    renderAll();
  });

  document.getElementById('fpMaxRankInput')?.addEventListener('change', (e) => {
    const v = Number(e.target.value);
    ui.filterMaxRank = v > 0 ? v : null;
    renderAll();
  });

  document.querySelectorAll('[data-filter-risk]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.filterRisk = btn.dataset.filterRisk;
      renderAll();
    });
  });

  document.querySelectorAll('[data-filter-reachable]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.filterReachable = !ui.filterReachable;
      if (ui.filterReachable) ui.filterRisk = 'all';
      renderAll();
    });
  });

  document.querySelectorAll('[data-filter-new]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.filterNewOnly = !ui.filterNewOnly;
      renderAll();
    });
  });

  document.querySelectorAll('[data-filter-quota-up]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.filterQuotaUp = !ui.filterQuotaUp;
      renderAll();
    });
  });

  document.querySelectorAll('[data-filter-st]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const st = btn.dataset.filterSt;
      ui.filterScoreType = ui.filterScoreType === st ? 'all' : st;
      renderAll();
    });
  });

  document.getElementById('sortSelect')?.addEventListener('change', (e) => {
    ui.sortBy = e.target.value;
    renderAll();
  });

  document.querySelectorAll('[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.viewMode = btn.dataset.view;
      localStorage.setItem('tercihatlas_view_mode', ui.viewMode);
      renderAll();
    });
  });

  // 24-Slot ÖSYM Tercih Fişi interactions
  document.querySelectorAll('[data-osym-slip-copy]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const code = btn.dataset.osymSlipCopy;
      if (!code) return;
      navigator.clipboard?.writeText(code).catch(() => {});
      ui.osymCopiedCodes.add(code);
      playHapticTick('commit');
      btn.classList.add('is-copied');
      btn.textContent = '✓';
      showToast(`ÖSYM kodu kopyalandı: ${code}`, 'success');
    });
  });

  document.querySelectorAll('[data-osym-slip-open]').forEach((card) => {
    card.addEventListener('click', () => {
      const code = card.dataset.osymSlipOpen;
      if (code) openDrawer(code);
    });
  });

  document.querySelectorAll('[data-osym-slip-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playHapticTick('step');
      openAddModal();
    });
  });

  document.getElementById('osymSlipAisBtn')?.addEventListener('click', () => {
    if (!requirePro('ÖSYM AİS Kod Giriş Asistanı')) return;
    playHapticTick('step');
    openAisCodeAssistant(state.programs, {
      renderAvatarFn: renderAvatar,
      playHapticFn: playHapticTick,
      showToastFn: showToast,
      onProgressChange: () => {
        if (ui.viewMode === 'osym-slip') renderAll();
      },
    });
  });

  document.getElementById('osymSlipParentCardBtn')?.addEventListener('click', async () => {
    if (!requirePro('Veli & Rehberlik Karnesi')) return;
    playHapticTick('step');
    await shareParentReportCard(state, {
      nativeShareFn: shareNativeContent,
      showToast,
      openPrintFn: triggerEditorialPrint,
    });
  });

  document.getElementById('eaYksCountdownPill')?.addEventListener('click', () => {
    playHapticTick('step');
    ui.tab = 'analysis';
    ui.analysisSubTab = 'timer';
    renderAll();
  });

  document.querySelectorAll('[data-osym-jump]').forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.dataset.osymJump);
      const cards = document.querySelectorAll('.osym-slip-grid .osym-slot-card');
      const target = cards[idx];
      if (target) {
        playHapticTick('tick');
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.classList.add('is-jump-flash');
        setTimeout(() => target.classList.remove('is-jump-flash'), 900);
      }
    });
  });

  document.getElementById('osymSlipPrintBtn')?.addEventListener('click', () => {
    playHapticTick('step');
    triggerEditorialPrint();
  });

  const listEl = document.getElementById('programList');
  if (!listEl) return;

  if (ui.viewMode === 'master-detail') {
    listEl.querySelectorAll('[data-md-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.masterDetailCode = btn.dataset.mdSelect;
        ui.kbdFocusCode = ui.masterDetailCode;
        playHapticTick('step');
        renderAll();
      });
    });
    listEl.querySelector('[data-md-open-drawer]')?.addEventListener('click', (e) => {
      openDrawer(e.currentTarget.dataset.mdOpenDrawer);
    });
    listEl.querySelector('[data-md-compare]')?.addEventListener('click', (e) => {
      toggleCompare(e.currentTarget.dataset.mdCompare);
    });
    listEl.querySelector('[data-md-split]')?.addEventListener('click', (e) => {
      openSplitView(e.currentTarget.dataset.mdSplit);
    });
    return;
  }

  listEl.querySelectorAll('[data-stop-card="1"]').forEach((el) => {
    el.addEventListener('click', (e) => e.stopPropagation());
  });

  listEl.querySelectorAll('[data-toggle-compare]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleCompare(btn.dataset.toggleCompare);
    });
  });

  listEl.querySelectorAll('[data-move-up]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      moveProgramStep(btn.dataset.moveUp, -1);
    });
  });

  listEl.querySelectorAll('[data-move-down]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      moveProgramStep(btn.dataset.moveDown, 1);
    });
  });

  listEl.querySelectorAll('[data-risk-trigger]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openRiskQuickPopover(btn, btn.dataset.riskTrigger);
    });
  });

  listEl.querySelectorAll('[data-bk-prog][data-bk-code]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const prog = state.programs.find((p) => p.code === btn.dataset.bkProg);
      const bk = deriveProgramBkTags(prog).find((x) => String(x.code) === String(btn.dataset.bkCode));
      if (bk) openBkPopover(btn, bk);
    });
  });

  if (ui.jiggleMode && !ui.readOnlyShare) {
    bindJigglePointerReorder(listEl, swapProgramsWithFlip);
  } else {
    bindSwipeActions(listEl, {
      disabled: ui.selectMode || ui.readOnlyShare,
      isCompared: (c) => state.compareCodes.includes(c),
      onCompare: (c) => toggleCompare(c),
      onMoveTop: (c) => moveProgramToTop(c),
      onCycleRisk: (c) => cycleProgramRisk(c),
      onDelete: (c) => removeProgram(c),
    });
  }

  listEl.querySelectorAll('[data-code]').forEach((item) => {
    const code = item.dataset.code;
    let suppressClickUntil = 0;

    item.addEventListener('click', () => {
      if (Date.now() < suppressClickUntil || ui.jiggleMode || item.classList.contains('swiping-active')) return;
      if (ui.selectMode) {
        if (ui.selectedCodes.has(code)) ui.selectedCodes.delete(code);
        else ui.selectedCodes.add(code);
        renderAll();
        return;
      }
      openDrawer(code);
    });
    item.addEventListener('contextmenu', (e) => {
      if (ui.jiggleMode) {
        e.preventDefault();
        return;
      }
      openContextMenu(e, code);
    });

    if (ui.jiggleMode) return; // Jiggle Mode owns pointer/touch drag-to-reorder cleanly

    // 520ms Long-Press Context Menu on touch devices (horizontal swipe handled by bindSwipeActions)
    let touchStartX = 0;
    let touchStartY = 0;
    let longPressCancelled = false;
    let longPressTimer = null;

    item.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 1 || e.target.closest('[data-stop-card="1"]')) return;
        const t = e.touches[0];
        touchStartX = t.clientX;
        touchStartY = t.clientY;
        longPressCancelled = false;

        clearTimeout(longPressTimer);
        if (!ui.selectMode) {
          longPressTimer = setTimeout(() => {
            if (!longPressCancelled && !item.classList.contains('swiping-active')) {
              suppressClickUntil = Date.now() + 550;
              item.classList.add('long-press-armed');
              setTimeout(() => item.classList.remove('long-press-armed'), 220);
              playHapticTick('commit');
              openContextMenu({ clientX: touchStartX, clientY: touchStartY }, code, item);
            }
          }, 420);
        }
      },
      { passive: true },
    );

    item.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length !== 1) return;
        const t = e.touches[0];
        if (Math.abs(t.clientX - touchStartX) > 10 || Math.abs(t.clientY - touchStartY) > 10) {
          longPressCancelled = true;
          clearTimeout(longPressTimer);
        }
      },
      { passive: true },
    );

    const endTouch = () => {
      clearTimeout(longPressTimer);
    };

    item.addEventListener('touchend', endTouch, { passive: true });
    item.addEventListener('touchcancel', endTouch, { passive: true });

    item.addEventListener('dragstart', (e) => {
      ui.dragCode = code;
      item.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', code);
    });

    item.addEventListener('dragend', () => {
      ui.dragCode = null;
      suppressClickUntil = Date.now() + 260;
      listEl.querySelectorAll('.dragging, .drag-over').forEach((n) => n.classList.remove('dragging', 'drag-over'));
    });

    item.addEventListener('dragover', (e) => {
      if (!ui.dragCode || ui.dragCode === code) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      item.classList.add('drag-over');
    });

    item.addEventListener('dragleave', () => item.classList.remove('drag-over'));

    item.addEventListener('drop', (e) => {
      e.preventDefault();
      item.classList.remove('drag-over');
      reorderPrograms(ui.dragCode || e.dataTransfer.getData('text/plain'), code);
    });
  });
}

function bindCompareEvents() {
  document.querySelectorAll('[data-cmp-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.compareMode = btn.dataset.cmpMode;
      renderAll();
    });
  });

  document.querySelectorAll('[data-cmp-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.compareSubTab = btn.dataset.cmpSub || 'table';
      renderAll();
    });
  });

  document.getElementById('cmpOnlyDiffToggle')?.addEventListener('click', () => {
    ui.compareOnlyDiff = !ui.compareOnlyDiff;
    playHapticTick('step');
    renderAll();
  });

  document.getElementById('cmpPrintBtn')?.addEventListener('click', () => {
    playHapticTick('step');
    triggerEditorialPrint();
  });

  document.getElementById('cmpCreateSecondScenarioBtn')?.addEventListener('click', () => {
    createScenario({ duplicateCurrent: true });
  });

  document.getElementById('cmpScenarioASelect')?.addEventListener('change', (e) => {
    ui.cmpScenarioA = e.target.value;
    renderAll();
  });

  document.getElementById('cmpScenarioBSelect')?.addEventListener('change', (e) => {
    ui.cmpScenarioB = e.target.value;
    renderAll();
  });

  document.getElementById('cmpOpenAddBtn')?.addEventListener('click', () => openAddModal());
  document.getElementById('cmpOpenInterviewBtn')?.addEventListener('click', () => openInterviewModal());
  document.getElementById('cmpOpenSplitViewBtn')?.addEventListener('click', () => openSplitView());
  document.getElementById('cmpClearBtn')?.addEventListener('click', () => {
    state.compareCodes = [];
    saveState();
    renderAll();
  });
  document.getElementById('cmpPickFirstTwoBtn')?.addEventListener('click', () => {
    state.compareCodes = state.programs.slice(0, 2).map((p) => p.code);
    saveState();
    renderAll();
  });
  document.getElementById('cmpAddSelect')?.addEventListener('change', (e) => {
    if (e.target.value) toggleCompare(e.target.value);
  });
  document.querySelectorAll('[data-cmp-remove]').forEach((btn) => {
    btn.addEventListener('click', () => toggleCompare(btn.dataset.cmpRemove));
  });
  document.querySelectorAll('[data-cmp-open-notes]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.cmpOpenNotes;
      if (!code) return;
      playHapticTick('step');
      openDrawer(code, { initialTab: 'notes' });
    });
  });

  // Module 4: Personal Scoring Matrix (1-10) live slider updates (RAF-coalesced for 60fps mobile)
  let matrixSaveTimer = null;
  let matrixRafId = 0;
  let lastWinnerCode = null;
  const flushMatrixBanner = () => {
    matrixRafId = 0;
    const selected = state.compareCodes.map((c) => state.programs.find((p) => p.code === c)).filter(Boolean);
    const ranked = computeMatrixRanking(selected);
    const winner = ranked[0];
    const runnerUp = ranked[1];
    const margin = winner && runnerUp ? winner.scores.total - runnerUp.scores.total : 0;

    for (const item of ranked) {
      const totEl = document.getElementById(`matrixTotal_${item.program.code}`);
      if (totEl) totEl.textContent = `${item.scores.total}/30`;
      const cardEl = document.querySelector(`[data-matrix-card="${item.program.code}"]`);
      cardEl?.classList.toggle('winner', Boolean(winner && winner.program.code === item.program.code && margin > 0));
    }

    const banner = document.getElementById('matrixWinnerBanner');
    if (banner && winner) {
      const newWinCode = margin > 0 ? winner.program.code : null;
      banner.innerHTML = `
        <div>
          <div style="font-size:11.5px;font-weight:650;text-transform:uppercase;letter-spacing:.04em;color:var(--green);">En Mantıklı Seçenek</div>
          <strong style="font-size:15.5px;color:var(--text);">${escapeHtml(winner.program.university)} — ${escapeHtml(winner.program.department)}</strong>
          <span style="display:block;font-size:12.5px;color:var(--text-secondary);margin-top:2px;">
            ${margin > 0 ? `2. sıradaki ${escapeHtml(runnerUp.program.university)} seçeneğinden +${margin} puan önde.` : 'İlk iki seçenek eşit puanda — kişisel önceliğine göre netleştirebilirsin.'}
          </span>
        </div>
        <div class="matrix-winner-score tabular"><span id="matrixWinScoreNum">${winner.scores.total}</span><span>/ 30</span></div>`;
      const scoreNumEl = document.getElementById('matrixWinScoreNum');
      if (scoreNumEl) animateNumberRoll(scoreNumEl, 'matrixWinnerTotal', winner.scores.total, (v) => String(Math.round(v)), { duration: 200 });
      if (newWinCode && lastWinnerCode && newWinCode !== lastWinnerCode) {
        triggerCelebrationSpark(banner);
      }
      lastWinnerCode = newWinCode;
    }
  };

  document.querySelectorAll('[data-matrix-code][data-matrix-key]').forEach((slider) => {
    slider.addEventListener('input', () => {
      const code = slider.dataset.matrixCode;
      const key = slider.dataset.matrixKey;
      const val = Math.min(10, Math.max(1, Number(slider.value) || 7));
      const prog = state.programs.find((p) => p.code === code);
      if (!prog) return;
      prog.matrixScores = { city: 7, campus: 7, interest: 7, ...(prog.matrixScores || {}), [key]: val };

      const valEl = document.getElementById(`matrixVal_${code}_${key}`);
      if (valEl) valEl.textContent = `${val} / 10`;

      if (!matrixRafId) matrixRafId = requestAnimationFrame(flushMatrixBanner);

      clearTimeout(matrixSaveTimer);
      matrixSaveTimer = setTimeout(() => saveState(), 320);
    });
  });
}

function bindAnalysisEvents() {
  document.querySelectorAll('[data-analysis-pillar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pillar = ANALYSIS_PILLARS.find((p) => p.id === btn.dataset.analysisPillar);
      if (pillar?.subs?.length) {
        ui.analysisSubTab = pillar.subs[0].key;
        renderAll();
      }
    });
  });

  document.querySelectorAll('[data-analysis-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.analysisSubTab = btn.dataset.analysisSub;
      renderAll();
    });
  });

  document.getElementById('stressAddSafetyBtn')?.addEventListener('click', () => openWizardModal('safety'));

  // v149: Interactive 81-Province Turkey Ranking Heatmap events
  document.querySelectorAll('[data-trmap-pt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.trMapScoreType = btn.dataset.trmapPt || 'ALL';
      ui.trMapDept = 'ALL';
      playHapticTick('step');
      renderAll();
    });
  });

  document.getElementById('trMapDeptSelect')?.addEventListener('change', (e) => {
    ui.trMapDept = e.target.value || 'ALL';
    playHapticTick('step');
    renderAll();
  });

  document.getElementById('trMapHomeCitySelect')?.addEventListener('change', (e) => {
    if (ui.readOnlyShare) return;
    state.homeCity = String(e.target.value || '').trim();
    playHapticTick('step');
    saveState();
    renderAll();
  });

  document.querySelectorAll('[data-trmap-city]').forEach((el) => {
    el.addEventListener('click', () => {
      const ck = el.dataset.trmapCity;
      if (!ck) return;
      ui.trMapSelectedCity = ck;
      playHapticTick('step');
      renderAll();
    });
  });

  document.getElementById('trMapOpenInAtlasBtn')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const city = btn.dataset.trmapOpenCity || '';
    const pt = btn.dataset.trmapOpenPt || 'ALL';
    const dept = btn.dataset.trmapOpenDept || 'ALL';
    ui.region = 'TR';
    ui.tab = 'preferences';
    ui.eaAtlasFilters.scoreType = pt;
    ui.eaAtlasFilters.cities = city ? [city.toLocaleUpperCase('tr')] : [];
    ui.eaAtlasFilters.depts = dept && dept !== 'ALL' ? [dept] : [];
    ui.eaAtlasFilters.q = '';
    ui.eaAtlasFilters.searched = true;
    ui.eaAtlasFilters.visibleLimit = 30;
    const atlas = getCachedEaAtlas();
    if (atlas) {
      ui.eaAtlasResults = filterEaAtlasPrograms(atlas, ui.eaAtlasFilters, { estimatedEaRank: getEstimatedEaRankNow() });
    }
    playHapticTick('commit');
    renderAll();
    requestAnimationFrame(() => {
      document.getElementById('eaAtlasResultsSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  document.querySelectorAll('[data-trmap-open-code]').forEach((row) => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('[data-trmap-add-code]')) return;
      const code = row.dataset.trmapOpenCode;
      if (!code) return;
      const atlas = getCachedEaAtlas();
      const hit = atlas?.byCode?.get(code);
      playHapticTick('step');
      openDrawer(code, { previewPool: hit ? [hit] : [] });
    });
  });

  document.querySelectorAll('[data-trmap-add-code]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const code = btn.dataset.trmapAddCode;
      const atlas = getCachedEaAtlas();
      const hit = atlas?.byCode?.get(code);
      if (!hit) return;
      const full = eaAtlasProgramToFullProgram(hit, atlas.conditions);
      addProgramToState(full);
      playHapticTick('commit');
      renderAll();
      showToast(`${full.university} — ${full.department} tercih listene eklendi.`, 'success');
    });
  });

  // v51: TYT & AYT Konu Takip Haritası bindings
  document.querySelectorAll('[data-topic-exam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.topicExamFilter = btn.dataset.topicExam;
      ui.topicSubjectFilter = 'all';
      playHapticTick('step');
      renderAll();
    });
  });

  document.querySelectorAll('[data-topic-status]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.topicStatusFilter = btn.dataset.topicStatus;
      playHapticTick('step');
      renderAll();
    });
  });

  document.getElementById('topicSubjectSelect')?.addEventListener('change', (e) => {
    ui.topicSubjectFilter = e.target.value;
    playHapticTick('step');
    renderAll();
  });

  document.querySelectorAll('[data-topic-cycle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.topicCycle;
      state.topicProgress = state.topicProgress || {};
      const cur = Number(state.topicProgress[id]) || 0;
      state.topicProgress[id] = (cur + 1) % 3;
      saveState();
      playHapticTick(state.topicProgress[id] === 2 ? 'commit' : 'step');
      renderAll();
    });
  });

  document.querySelectorAll('[data-topic-set]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.topicSet;
      const val = Number(btn.dataset.topicVal);
      state.topicProgress = state.topicProgress || {};
      state.topicProgress[id] = Number(state.topicProgress[id]) === val ? 0 : val;
      saveState();
      playHapticTick(state.topicProgress[id] === 2 ? 'commit' : 'step');
      renderAll();
    });
  });

  document.querySelectorAll('[data-topic-bulk]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const subj = YKS_TOPICS_CATALOG.find((s) => s.id === btn.dataset.topicBulk);
      if (!subj) return;
      state.topicProgress = state.topicProgress || {};
      const allDone = subj.topics.every((t) => Number(state.topicProgress[t.id]) === 2);
      const nextVal = allDone ? 0 : 2;
      subj.topics.forEach((t) => {
        state.topicProgress[t.id] = nextVal;
      });
      saveState();
      playHapticTick('commit');
      renderAll();
      showToast(`${subj.subject}: ${nextVal === 2 ? 'tüm konular tamamlandı!' : 'sıfırlandı.'}`, 'success');
    });
  });

  document.getElementById('topicsBuildAiPlanBtn')?.addEventListener('click', () => {
    openGeminiAssistant({
      channel: 'strategy',
      prefill:
        'Konu Takip Haritamdaki "Tekrar Gerekli" ve yüksek ağırlıklı eksik konulara öncelik vererek bana Pazartesi–Pazar gerçekçi bir haftalık YKS 2027 çalışma programı hazırla ve mutlaka haftalık plana aktarma kartı (`save_study_plan`) ekle.',
      autoSend: true,
    });
  });

  document.getElementById('quickExamAddForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (isProFeatureLocked() && (state.examHistory || []).length >= 3) {
      requirePro('Sınırsız Deneme Geçmişi & Analizi');
      return;
    }
    const name = document.getElementById('qeNameInput')?.value.trim();
    const total = Number(document.getElementById('qeNetInput')?.value);
    const examDate = document.getElementById('qeDateInput')?.value.trim() || new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' });
    if (!name || !Number.isFinite(total)) return;
    state.examHistory = state.examHistory || [];
    state.examHistory.unshift({
      id: `qe-${Date.now()}`,
      examType: ui.progressionType,
      examName: name,
      examDate,
      total: Number(total.toFixed(2)),
      addedAt: new Date().toISOString(),
    });
    saveState();
    renderAll();
    playHapticTick('commit');
    showToast(`${name} (${formatNet(total)} ${ui.progressionType} net) grafiğe eklendi!`, 'success');
  });

  document.getElementById('analysisAddBtn')?.addEventListener('click', () => openAddModal());
  document.getElementById('progOpenNetsBtn')?.addEventListener('click', openMyNetsModal);

  // v181: Apple Fitness Weekly YKS Activity Rings bindings
  document.getElementById('fitnessStoryCardBtn')?.addEventListener('click', () => {
    if (!requirePro('“Hedefim 2027” Story Kartı')) return;
    playHapticTick('step');
    openStoryCardModal(state, { playHapticFn: playHapticTick, showToastFn: showToast });
  });

  document.getElementById('fitnessToggleGoalsBtn')?.addEventListener('click', () => {
    ui.weeklyRingsEditOpen = !ui.weeklyRingsEditOpen;
    playHapticTick('step');
    renderAll();
  });

  document.getElementById('fitnessQuickAddExamBtn')?.addEventListener('click', () => {
    if (isProFeatureLocked() && (state.examHistory || []).length >= 3) {
      requirePro('Sınırsız Deneme Geçmişi & Analizi');
      return;
    }
    ui.quickExamFormOpen = true;
    playHapticTick('step');
    renderAll();
    requestAnimationFrame(() => {
      document.getElementById('quickExamForm')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  document.getElementById('fitnessOpenTopicsBtn')?.addEventListener('click', () => {
    ui.analysisSubTab = 'topics';
    playHapticTick('step');
    renderAll();
  });

  document.querySelectorAll('[data-fitness-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.fitnessGoal;
      const delta = Number(btn.dataset.fitnessDelta) || 0;
      if (!key || !delta) return;
      const cur = loadWeeklyYksGoals();
      const nextVal = Math.max(1, Math.min(7, (cur[key] || 2) + delta));
      saveWeeklyYksGoals({ [key]: nextVal });
      playHapticTick('step');
      renderAll();
    });
  });

  // v70: Direct Deneme Analizi PDF upload, comparison, ordering, editing & deletion
  document.getElementById('toggleQuickExamBtn')?.addEventListener('click', () => {
    if (!ui.quickExamFormOpen && isProFeatureLocked() && (state.examHistory || []).length >= 3) {
      requirePro('Sınırsız Deneme Geçmişi & Analizi');
      return;
    }
    ui.quickExamFormOpen = !ui.quickExamFormOpen;
    renderAll();
  });

  // v186: Akıllı Hata Defteri (Error Notebook + IndexedDB Photos + Spaced Repetition) bindings
  if (ui.analysisSubTab === 'mistakes') {
    hydrateErrorNotebookThumbnails();
  }

  const openMistakeFormGuarded = () => {
    const existing = loadMistakesList();
    if (!ui.mistakeFormOpen && isProFeatureLocked() && existing.length >= FREE_MISTAKE_LIMIT) {
      requirePro('Sınırsız Akıllı Hata Defteri');
      return;
    }
    ui.mistakeFormOpen = !ui.mistakeFormOpen;
    ui.pendingMistakePhoto = null;
    playHapticTick('step');
    renderAll();
  };

  document.getElementById('enToggleAddBtn')?.addEventListener('click', openMistakeFormGuarded);
  document.getElementById('enEmptyAddBtn')?.addEventListener('click', openMistakeFormGuarded);
  document.getElementById('enCancelFormBtn')?.addEventListener('click', () => {
    ui.mistakeFormOpen = false;
    ui.pendingMistakePhoto = null;
    renderAll();
  });

  const syncPendingPhotoPreviewUi = (dataUrl, fileName = '') => {
    const wrap = document.getElementById('enPhotoPreviewWrap');
    const img = document.getElementById('enPhotoPreviewImg');
    const meta = document.getElementById('enPhotoPreviewMeta');
    const statusEl = document.getElementById('enPhotoStatusText');
    if (dataUrl) {
      const approxKb = Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));
      if (img) img.src = dataUrl;
      if (meta) meta.textContent = `${fileName ? `${fileName.slice(0, 26)} · ` : ''}~${approxKb} KB · %100 Cihazda`;
      if (wrap) wrap.style.display = 'flex';
      if (statusEl) statusEl.textContent = '✓ Fotoğraf eklendi (Değiştirmek için tekrar dokun)';
    } else {
      if (img) img.removeAttribute('src');
      if (wrap) wrap.style.display = 'none';
      if (statusEl) statusEl.textContent = 'Soru fotoğrafı çek veya galeriden seç (Opsiyonel · %100 cihazda)';
    }
  };

  if (ui.pendingMistakePhoto) {
    syncPendingPhotoPreviewUi(ui.pendingMistakePhoto);
  }

  document.getElementById('enRemovePendingPhotoBtn')?.addEventListener('click', () => {
    ui.pendingMistakePhoto = null;
    const inp = document.getElementById('enPhotoInput');
    if (inp) inp.value = '';
    syncPendingPhotoPreviewUi(null);
    playHapticTick('tick');
  });

  document.getElementById('enPhotoInput')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const statusEl = document.getElementById('enPhotoStatusText');
    if (statusEl) statusEl.textContent = 'Fotoğraf sıkıştırılıyor...';
    try {
      const dataUrl = await compressQuestionImage(file);
      ui.pendingMistakePhoto = dataUrl;
      syncPendingPhotoPreviewUi(dataUrl, file.name || 'Soru fotoğrafı');
      playHapticTick('commit');
    } catch {
      ui.pendingMistakePhoto = null;
      e.target.value = '';
      syncPendingPhotoPreviewUi(null);
      if (statusEl) statusEl.textContent = 'Fotoğraf okunamadı, başka bir görsel dene.';
    }
  });

  document.getElementById('errorNotebookAddForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const list = loadMistakesList();
    if (isProFeatureLocked() && list.length >= FREE_MISTAKE_LIMIT) {
      requirePro('Sınırsız Akıllı Hata Defteri');
      return;
    }
    const examType = document.getElementById('enExamType')?.value || 'TYT';
    const subject = document.getElementById('enSubject')?.value || 'Matematik';
    const reason = document.getElementById('enReason')?.value || 'konu';
    const topic = document.getElementById('enTopic')?.value || '';
    const note = document.getElementById('enNote')?.value || '';
    const hasPhoto = Boolean(ui.pendingMistakePhoto);
    if (!topic.trim() && !note.trim() && !hasPhoto) {
      showToast('En az bir konu, not veya soru fotoğrafı eklemelisin.', 'error');
      return;
    }
    const rec = createMistakeRecord({ examType, subject, topic, reason, note, hasPhoto });
    if (hasPhoto && ui.pendingMistakePhoto) {
      await saveMistakePhoto(rec.id, ui.pendingMistakePhoto);
    }
    list.unshift(rec);
    saveMistakesList(list);
    state.mistakes = list;
    saveState();
    scheduleMistakeReviewReminder(list, { requestPermission: true }).catch(() => {});
    ui.pendingMistakePhoto = null;
    ui.mistakeFormOpen = false;
    ui.mistakeFilter = 'active';
    playHapticTick('commit');
    renderAll();
    showToast(`${examType} ${subject} sorusu Hata Defterine kaydedildi (3 gün sonra hatırlatılacak!).`, 'success');
  });

  document.querySelectorAll('[data-en-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.mistakeFilter = btn.dataset.enFilter || 'active';
      playHapticTick('tick');
      renderAll();
    });
  });

  document.getElementById('enSubjectFilter')?.addEventListener('change', (e) => {
    ui.mistakeSubject = e.target.value || 'ALL';
    playHapticTick('tick');
    renderAll();
  });

  document.querySelectorAll('[data-en-solve]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.enSolve;
      const updated = advanceMistakeReview(id, true);
      if (!updated) return;
      const nextList = loadMistakesList();
      state.mistakes = nextList;
      saveState();
      scheduleMistakeReviewReminder(nextList).catch(() => {});
      playHapticTick('commit');
      renderAll();
      showToast(
        updated.stage >= 3
          ? 'Tebrikler! Soru “Öğrendim ✓” arşivine taşındı.'
          : `Harika! Bir sonraki tekrar ${updated.stage === 1 ? '7' : '14'} gün sonraya planlandı.`,
        'success',
      );
    });
  });

  document.querySelectorAll('[data-en-retry]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.enRetry;
      advanceMistakeReview(id, false);
      const nextList = loadMistakesList();
      state.mistakes = nextList;
      saveState();
      scheduleMistakeReviewReminder(nextList).catch(() => {});
      playHapticTick('step');
      renderAll();
      showToast('Soru 3 gün sonra tekrar çözülecek şekilde işaretlendi.', 'info');
    });
  });

  document.querySelectorAll('[data-en-del]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.enDel;
      await removeMistakeRecord(id);
      const nextList = loadMistakesList();
      state.mistakes = nextList;
      saveState();
      scheduleMistakeReviewReminder(nextList).catch(() => {});
      playHapticTick('step');
      renderAll();
      showToast('Soru Hata Defterinden silindi.', 'info');
    });
  });

  document.querySelectorAll('[data-en-zoom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.enZoom;
      playHapticTick('step');
      openMistakePhotoLightbox(id, {
        playHapticFn: playHapticTick,
        onSolve: (solvedId) => {
          advanceMistakeReview(solvedId, true);
          renderAll();
          showToast('Soru sonraki tekrar aşamasına taşındı!', 'success');
        },
      });
    });
  });

  document.getElementById('progPdfStudentName')?.addEventListener('change', (e) => {
    const val = e.target.value.trim();
    if (val) {
      state.studentName = val;
      saveState();
    }
  });

  document.getElementById('progTytPdfInput')?.addEventListener('change', (e) => {
    const files = e.target.files;
    handleProgressionPdfBatch(files, 'TYT');
    e.target.value = '';
  });
  document.getElementById('progAytPdfInput')?.addEventListener('change', (e) => {
    const files = e.target.files;
    handleProgressionPdfBatch(files, 'AYT');
    e.target.value = '';
  });

  const wireProgPdfDrop = (id, examType) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', (e) => {
      if (isProFeatureLocked()) {
        e.preventDefault();
        requirePro('Kurum Deneme PDF Otomatik Okuyucu');
      }
    });
    el.addEventListener('dragover', (e) => {
      e.preventDefault();
      el.classList.add('drag-active');
    });
    el.addEventListener('dragleave', () => el.classList.remove('drag-active'));
    el.addEventListener('drop', (e) => {
      e.preventDefault();
      el.classList.remove('drag-active');
      if (!requirePro('Kurum Deneme PDF Otomatik Okuyucu')) return;
      handleProgressionPdfBatch(e.dataTransfer?.files, examType);
    });
  };
  wireProgPdfDrop('progTytPdfDrop', 'TYT');
  wireProgPdfDrop('progAytPdfDrop', 'AYT');

  document.getElementById('examCmpASelect')?.addEventListener('change', (e) => {
    ui.examCmpA = e.target.value;
    renderAll();
  });
  document.getElementById('examCmpBSelect')?.addEventListener('change', (e) => {
    ui.examCmpB = e.target.value;
    renderAll();
  });

  document.querySelectorAll('[data-exam-list-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.examListFilter = btn.dataset.examListFilter || 'ALL';
      renderAll();
    });
  });

  document.getElementById('sortExamsByDateBtn')?.addEventListener('click', sortExamHistoryByDate);

  document.querySelectorAll('[data-exam-up]').forEach((btn) => {
    btn.addEventListener('click', () => moveExamHistoryStep(Number(btn.dataset.examUp), -1));
  });
  document.querySelectorAll('[data-exam-down]').forEach((btn) => {
    btn.addEventListener('click', () => moveExamHistoryStep(Number(btn.dataset.examDown), 1));
  });
  document.querySelectorAll('[data-prog-apply-exam]').forEach((btn) => {
    btn.addEventListener('click', () => applyExamHistoryRecord(Number(btn.dataset.progApplyExam)));
  });
  document.querySelectorAll('[data-prog-edit-exam]').forEach((btn) => {
    btn.addEventListener('click', () => editExamHistoryRecord(Number(btn.dataset.progEditExam)));
  });
  document.querySelectorAll('[data-prog-del-exam]').forEach((btn) => {
    btn.addEventListener('click', () => deleteExamHistoryRecord(Number(btn.dataset.progDelExam)));
  });

  // Feature 2: Discover Wizard bindings
  document.getElementById('discPuan')?.addEventListener('change', (e) => {
    const nextPt = e.target.value || 'EA';
    ui.discover.puanTuru = nextPt;
    ui.discover.dept = '';
    const rawRank = String(document.getElementById('discRank')?.value || '').replace(/[^\d]/g, '');
    if (Number(rawRank) > 0) ui.discover.rank = Number(rawRank);
    ui.discover.city = document.getElementById('discCity')?.value || '';
    ui.discover.uniTuru = document.getElementById('discUniType')?.value || '';
    ui.discover.bands = null;
    playHapticTick('tick');
    renderAll();
  });

  document.getElementById('discoverForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    ui.discover.puanTuru = document.getElementById('discPuan')?.value || state.preferredScoreType || 'EA';
    ui.discover.dept = document.getElementById('discDept')?.value || '';
    ui.discover.city = document.getElementById('discCity')?.value || '';
    const rawRank = String(document.getElementById('discRank')?.value || '').replace(/[^\d]/g, '');
    ui.discover.rank = Number(rawRank) || state.targetRank || 15000;
    ui.discover.uniTuru = document.getElementById('discUniType')?.value || '';
    ui.discover.q = '';
    runDiscoverSearch();
  });

  document.querySelectorAll('[data-disc-chip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const deptId = btn.dataset.discChip || '';
      ui.discover.dept = ui.discover.dept === deptId ? '' : deptId;
      ui.discover.puanTuru = document.getElementById('discPuan')?.value || ui.discover.puanTuru || state.preferredScoreType || 'EA';
      ui.discover.city = document.getElementById('discCity')?.value || '';
      ui.discover.uniTuru = document.getElementById('discUniType')?.value || '';
      const rawRank = String(document.getElementById('discRank')?.value || '').replace(/[^\d]/g, '');
      if (Number(rawRank) > 0) ui.discover.rank = Number(rawRank);
      ui.discover.q = '';
      playHapticTick('tick');
      runDiscoverSearch();
    });
  });

  document.querySelectorAll('[data-disc-add]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.dataset.discAdd;
      const risk = btn.dataset.discRisk || 'hedef';
      btn.disabled = true;
      btn.textContent = '...';
      try {
        const atlas = getCachedEaAtlas() || (await loadEaAtlas());
        const hit = atlas?.byCode?.get(String(code));
        const full = hit ? eaAtlasProgramToFullProgram(hit, atlas.conditions || {}) : await fetchProgramFromApi(code);
        addProgramToState(full, risk);
        renderAll();
        showToast(`${full.university} — ${full.department} eklendi.`, 'success');
      } catch (err) {
        btn.disabled = false;
        btn.innerHTML = `${SF.plus} Ekle`;
        showToast(err.message || 'Eklenemedi.', 'error');
      }
    });
  });

  // Official ÖSYM Exam Timer bindings (v163)
  document.querySelectorAll('[data-et-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.etPreset;
      const preset = EXAM_TIMER_PRESETS.find((p) => p.id === id);
      if (!preset) return;
      examTimerState.presetId = preset.id;
      examTimerState.running = false;
      examTimerState.endsAt = 0;
      examTimerState.remainingSec = preset.durationSec;
      examTimerState.laps = [];
      examTimerState.completed = false;
      saveExamTimerState(examTimerState);
      playHapticTick('tick');
      renderAll();
    });
  });

  document.getElementById('etToggleBtn')?.addEventListener('click', () => {
    const preset = EXAM_TIMER_PRESETS.find((p) => p.id === examTimerState.presetId) || EXAM_TIMER_PRESETS[0];
    if (examTimerState.running) {
      examTimerState.remainingSec = getEffectiveRemainingSec(examTimerState);
      examTimerState.running = false;
      examTimerState.endsAt = 0;
      playHapticTick('step');
    } else {
      let rem = getEffectiveRemainingSec(examTimerState);
      if (rem <= 0) {
        rem = preset.durationSec;
        examTimerState.laps = [];
        examTimerState.completed = false;
      }
      examTimerState.remainingSec = rem;
      examTimerState.endsAt = Date.now() + rem * 1000;
      examTimerState.running = true;
      ensureExamTimerTicker();
      playHapticTick('commit');
    }
    saveExamTimerState(examTimerState);
    renderAll();
  });

  document.getElementById('etLapBtn')?.addEventListener('click', () => {
    const preset = EXAM_TIMER_PRESETS.find((p) => p.id === examTimerState.presetId) || EXAM_TIMER_PRESETS[0];
    const rem = getEffectiveRemainingSec(examTimerState);
    const elapsedSec = Math.max(1, preset.durationSec - rem);
    const prevElapsed = examTimerState.laps.length ? examTimerState.laps[examTimerState.laps.length - 1].elapsedSec : 0;
    const splitSec = Math.max(1, elapsedSec - prevElapsed);
    const cp = preset.checkpoints[examTimerState.laps.length];
    const label = cp ? cp.name : `Bölüm ${examTimerState.laps.length + 1}`;
    examTimerState.laps.push({ label, elapsedSec, splitSec });
    saveExamTimerState(examTimerState);
    playHapticTick('tick');
    renderAll();
  });

  document.getElementById('etResetBtn')?.addEventListener('click', () => {
    const preset = EXAM_TIMER_PRESETS.find((p) => p.id === examTimerState.presetId) || EXAM_TIMER_PRESETS[0];
    examTimerState.running = false;
    examTimerState.endsAt = 0;
    examTimerState.remainingSec = preset.durationSec;
    examTimerState.laps = [];
    examTimerState.completed = false;
    saveExamTimerState(examTimerState);
    playHapticTick('step');
    renderAll();
  });

  document.getElementById('etLogScoreBtn')?.addEventListener('click', (e) => {
    const t = e.currentTarget.dataset.etLogType || 'TYT';
    ui.progressionType = t === 'AYT' ? 'AYT' : 'TYT';
    ui.analysisSubTab = 'progression';
    playHapticTick('commit');
    renderAll();
    showToast(`${t} deneme sonucunu aşağıdan hızlıca ekleyebilirsin.`, 'info');
  });

  // v195: Pomodoro & Focus Study Timer bindings
  document.getElementById('pfSubjectSelect')?.addEventListener('change', (e) => {
    focusTimerState.subject = e.target.value || 'Matematik';
    playHapticTick('tick');
    renderAll();
  });

  document.querySelectorAll('[data-pf-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      focusTimerState.modeId = btn.dataset.pfMode || 'pomo25';
      focusTimerState.phase = 'work';
      focusTimerState.running = false;
      focusTimerState.startedAt = null;
      focusTimerState.elapsedBeforeMs = 0;
      playHapticTick('step');
      renderAll();
    });
  });

  document.getElementById('pfToggleRunBtn')?.addEventListener('click', () => {
    if (focusTimerState.running) {
      if (focusTimerState.startedAt) {
        focusTimerState.elapsedBeforeMs += Math.max(0, Date.now() - focusTimerState.startedAt);
      }
      focusTimerState.running = false;
      focusTimerState.startedAt = null;
    } else {
      focusTimerState.running = true;
      focusTimerState.startedAt = Date.now();
      ensureFocusTimerTicker();
    }
    playHapticTick('step');
    renderAll();
  });

  document.getElementById('pfResetBtn')?.addEventListener('click', () => {
    focusTimerState.running = false;
    focusTimerState.startedAt = null;
    focusTimerState.elapsedBeforeMs = 0;
    focusTimerState.phase = 'work';
    playHapticTick('tick');
    renderAll();
  });

  document.getElementById('pfSaveSessionBtn')?.addEventListener('click', () => {
    const mins = Math.max(1, Math.round(getFocusElapsedSec(focusTimerState) / 60));
    recordFocusSession({ subject: focusTimerState.subject, minutes: mins, mode: focusTimerState.modeId });
    focusTimerState.running = false;
    focusTimerState.startedAt = null;
    focusTimerState.elapsedBeforeMs = 0;
    focusTimerState.phase = 'work';
    playHapticTick('commit');
    renderAll();
    showToast(`${focusTimerState.subject} için ${mins} dk çalışma grafiğine eklendi!`, 'success');
    maybePromptNativeAppReview().catch(() => {});
  });

  document.getElementById('pfQuickAdd25Btn')?.addEventListener('click', () => {
    recordFocusSession({ subject: focusTimerState.subject, minutes: 25, mode: 'quick25' });
    playHapticTick('commit');
    renderAll();
    showToast(`${focusTimerState.subject} için +25 dk etüt eklendi!`, 'success');
  });

  // v195: Interactive YKS Exam & Preference Readiness Checklist bindings
  document.querySelectorAll('[data-rc-group]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.readinessGroup = btn.dataset.rcGroup === 'pref' ? 'pref' : 'exam';
      playHapticTick('tick');
      renderAll();
    });
  });

  document.querySelectorAll('[data-rc-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.rcToggle;
      if (!id) return;
      toggleReadinessItem(id);
      playHapticTick('step');
      renderAll();
    });
  });

  document.querySelectorAll('[data-prog-type]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.progressionType = btn.dataset.progType;
      ui.examCmpA = null;
      ui.examCmpB = null;
      renderAll();
    });
  });

  document.querySelectorAll('[data-prog-metric]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextMetric = btn.dataset.progMetric || 'total';
      if (nextMetric === 'subject' && isProFeatureLocked()) {
        requirePro('Ders Bazlı Net Gelişim Analizi');
        return;
      }
      ui.progressionMetric = nextMetric;
      renderAll();
    });
  });

  document.querySelectorAll('[data-prog-subject]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.progressionSubject = btn.dataset.progSubject || 'matematik';
      playHapticTick('step');
      renderAll();
    });
  });

  // Weighted Decision Score sliders (smooth live update without losing focus)
  document.querySelectorAll('[data-weight-key]').forEach((slider) => {
    const key = slider.dataset.weightKey;
    slider.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      state.decisionWeights = { ...DEFAULT_DECISION_WEIGHTS, ...(state.decisionWeights || {}), [key]: val };
      const pill = document.getElementById(`weightVal_${key}`);
      if (pill) pill.textContent = String(val);
      const listHost = document.getElementById('decisionRankedList');
      if (listHost) {
        const ranked = computeDecisionScores(state.programs, state.decisionWeights, state.costSettings);
        listHost.innerHTML = renderDecisionRankedListHtml(ranked);
        listHost.querySelectorAll('[data-open-code]').forEach((row) => {
          row.addEventListener('click', () => openDrawer(row.dataset.openCode));
        });
      }
    });
    slider.addEventListener('change', () => saveState());
  });

  document.getElementById('applyDecisionOrderBtn')?.addEventListener('click', () => {
    const ranked = computeDecisionScores(state.programs, state.decisionWeights, state.costSettings);
    if (!ranked.length) return;
    state.programs = ranked.map((r) => r.program);
    ui.sortBy = 'manual';
    ui.region = 'TR';
    ui.tab = 'preferences';
    saveState();
    renderAll();
    showToast('Tercih sıran kişisel karar skoruna göre yeniden dizildi!', 'success');
  });

  document.querySelectorAll('[data-open-code]').forEach((btn) => {
    btn.addEventListener('click', () => openDrawer(btn.dataset.openCode));
  });

  // Map city click
  document.querySelectorAll('[data-map-city]').forEach((pin) => {
    pin.addEventListener('click', () => {
      const city = pin.dataset.mapCity;
      ui.selectedMapCity = ui.selectedMapCity === city ? null : city;
      renderAll();
    });
  });
  document.getElementById('clearMapCityBtn')?.addEventListener('click', () => {
    ui.selectedMapCity = null;
    renderAll();
  });

  // ÖSYM placement simulator rank input
  document.getElementById('simPlacementRankInput')?.addEventListener('change', (e) => {
    const v = Number(e.target.value);
    if (v > 0) {
      ui.simPlacementRank = v;
      renderAll();
    }
  });
  document.getElementById('useEstRankSimBtn')?.addEventListener('click', () => {
    ui.simPlacementRank = null;
    renderAll();
  });
  document.getElementById('simExportPngBtn')?.addEventListener('click', () => {
    triggerSummaryPngExport(ui.simPlacementRank);
  });

  // Feature #8: Interactive Subject Boost bindings
  document.querySelectorAll('[data-boost-st]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.subjectBoostScoreType = btn.dataset.boostSt;
      ui.subjectBoostDeltas = {};
      renderAll();
    });
  });
  document.querySelectorAll('[data-boost-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.boostKey;
      const step = Number(btn.dataset.boostStep) || 2;
      const prev = Number(ui.subjectBoostDeltas?.[k]) || 0;
      ui.subjectBoostDeltas = { ...(ui.subjectBoostDeltas || {}), [k]: prev + step };
      renderAll();
    });
    btn.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      const k = btn.dataset.boostKey;
      const next = { ...(ui.subjectBoostDeltas || {}) };
      delete next[k];
      ui.subjectBoostDeltas = next;
      renderAll();
    });
  });
  document.getElementById('resetSubjectBoostBtn')?.addEventListener('click', () => {
    ui.subjectBoostDeltas = {};
    renderAll();
  });

  // Feature #6: Auto-Fix Dead Preference Order + Hydrate Rank Gap Fillers from 0ms Catalog
  document.getElementById('autoFixOrderBtn')?.addEventListener('click', () => {
    state.programs.sort((a, b) => {
      const ra = Number(a.latestRank) || 9e9;
      const rb = Number(b.latestRank) || 9e9;
      return ra - rb;
    });
    ui.sortBy = 'manual';
    saveState();
    renderAll();
    showToast('Tercih listesi ÖSYM taban sırasına göre otomatik düzenlendi!', 'success');
  });

  document.querySelectorAll('[data-gap-low][data-gap-high]').forEach((host) => {
    const low = Number(host.dataset.gapLow);
    const high = Number(host.dataset.gapHigh);
    findGapFillersInCatalog(low, high, { programs: state.programs, limit: 3 })
      .then((fillers) => {
        if (!document.body.contains(host)) return;
        if (!fillers.length) {
          host.innerHTML = `<span style="font-size:12px;color:var(--text-tertiary);">Bu aralıkta mevcut alanına uygun ek katalog önerisi bulunamadı.</span>`;
          return;
        }
        host.innerHTML = fillers
          .map(
            (f) => `<div class="gap-filler-item">
              <div style="min-width:0;flex:1;">
                <strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(f.university)} — ${escapeHtml(f.department)}</strong>
                <span style="font-size:11.5px;color:var(--text-secondary);">${escapeHtml(f.city)} · ${escapeHtml(f.language)} · <strong class="tabular">${formatRank(f.latestRank)}</strong></span>
              </div>
              ${!ui.readOnlyShare
                ? `<button class="btn btn-soft btn-sm" type="button" data-gap-add="${escapeHtml(f.code)}" style="flex-shrink:0;">${SF.plus} Ekle</button>`
                : ''}
            </div>`,
          )
          .join('');
        host.querySelectorAll('[data-gap-add]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const code = btn.dataset.gapAdd;
            btn.disabled = true;
            btn.textContent = '...';
            try {
              const full = await fetchProgramFromApi(code);
              addProgramToState(full);
              renderAll();
              showToast(`${full.university} — ${full.department} boşluğu doldurmak üzere eklendi.`, 'success');
            } catch (err) {
              btn.disabled = false;
              btn.innerHTML = `${SF.plus} Ekle`;
              showToast(err.message || 'Eklenemedi.', 'error');
            }
          });
        });
      })
      .catch(() => {});
  });

  // Feature #10: Roadmap Checklist & Custom Milestones
  document.querySelectorAll('[data-roadmap-check]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const id = cb.dataset.roadmapCheck;
      state.roadmapChecks = { ...(state.roadmapChecks || {}), [id]: cb.checked };
      saveState();
      renderAll();
    });
  });

  document.getElementById('addCustomMilestoneBtn')?.addEventListener('click', () => {
    const textEl = document.getElementById('customMilestoneText');
    const dateEl = document.getElementById('customMilestoneDate');
    const text = textEl?.value.trim();
    if (!text) return;
    const item = { id: `cm_${Date.now()}`, text, date: dateEl?.value || '', done: false };
    state.customMilestones = [...(state.customMilestones || []), item];
    saveState();
    renderAll();
    showToast('Kişisel hedef yol haritana eklendi.', 'success');
  });

  document.querySelectorAll('[data-custom-milestone-toggle]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const id = cb.dataset.customMilestoneToggle;
      state.customMilestones = (state.customMilestones || []).map((c) => (c.id === id ? { ...c, done: cb.checked } : c));
      saveState();
      renderAll();
    });
  });

  document.querySelectorAll('[data-custom-milestone-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.customMilestoneDel;
      state.customMilestones = (state.customMilestones || []).filter((c) => c.id !== id);
      saveState();
      renderAll();
    });
  });

  // Net simulator sliders
  document.getElementById('simTytSlider')?.addEventListener('input', (e) => {
    ui.simTytBoost = Number(e.target.value);
    renderAll();
  });
  document.getElementById('simAytSlider')?.addEventListener('input', (e) => {
    ui.simAytBoost = Number(e.target.value);
    renderAll();
  });

  // Cost settings live update
  const bindCostInput = (id, key) => {
    document.getElementById(id)?.addEventListener('change', (e) => {
      const val = Number(e.target.value);
      if (val > 0) {
        state.costSettings[key] = val;
        saveState();
        renderAll();
      }
    });
  };
  bindCostInput('costIst', 'monthlyIstanbul');
  bindCostInput('costMetro', 'monthlyMetro');
  bindCostInput('costOther', 'monthlyOther');
  bindCostInput('costMonths', 'monthsPerYear');

  // Timeline ICS download + per-milestone iOS Local Notification toggles
  document.getElementById('exportIcsBtn')?.addEventListener('click', () => {
    downloadTimelineIcs();
    showToast('YKS 2027 takvimi (.ics) Apple Takvim için indirildi.', 'success');
  });

  document.getElementById('timelineRemindAllBtn')?.addEventListener('click', async () => {
    const events = buildTimelineEvents();
    const res = await scheduleAllTimelineMilestones(events);
    playHapticTick(res.ok ? 'success' : 'error');
    if (res.ok) {
      showToast(`${res.count} YKS 2027 aşaması için hatırlatıcı kuruldu.`, 'success');
      renderAll();
    } else if (res.reason === 'denied') {
      showToast('Bildirim izni kapalı — iPhone Ayarlar > TercihAtlas bölümünden açabilirsin.', 'warn');
    }
  });

  document.querySelectorAll('[data-tl-remind]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.tlRemind;
      const ev = buildTimelineEvents().find((x) => x.id === id);
      if (!ev) return;
      const res = await toggleTimelineMilestoneReminder(ev);
      playHapticTick(res.ok ? 'commit' : 'error');
      if (res.ok) {
        showToast(res.enabled ? `${ev.title} için hatırlatıcı açıldı.` : `${ev.title} hatırlatıcısı kapatıldı.`, res.enabled ? 'success' : 'info');
        renderAll();
      } else if (res.reason === 'denied') {
        showToast('Bildirim izni kapalı — iPhone Ayarlar > TercihAtlas bölümünden açabilirsin.', 'warn');
      }
    });
  });

  // YKS Puan & Çok Yıllı Sıralama Hesaplama Robotu bindings
  bindYksCalculatorEvents();
}

function applyCalculatedRankFilter(rank, scoreType, year, { openCatalog = false } = {}) {
  const numRank = Number(rank);
  if (!Number.isFinite(numRank) || numRank <= 0) return;
  const st = ['SAY', 'EA', 'SÖZ', 'DİL'].includes(scoreType) ? scoreType : 'SAY';

  state.targetRank = numRank;
  ui.simPlacementRank = numRank;
  ui.discover.rank = numRank;
  ui.discover.puanTuru = st;
  saveState();

  if (openCatalog || state.programs.length === 0) {
    ui.region = 'TR';
    ui.tab = 'analysis';
    ui.analysisSubTab = 'discover';
    if (!ui.discover.q) ui.discover.q = st === 'EA' ? 'Ekonomi' : st === 'SÖZ' ? 'İletişim' : st === 'DİL' ? 'İngilizce' : 'Bilgisayar';
    renderAll();
    runDiscoverSearch();
    showToast(`${st} #${formatRank(numRank)} (${year}) sıralamasına göre katalog taranıyor.`, 'success');
    return;
  }

  ui.filterCalcRank = { rank: numRank, scoreType: st, year };
  ui.filterRisk = 'all';
  ui.filterReachable = false;
  ui.filterScoreType = 'all';
  ui.region = 'TR';
  ui.tab = 'preferences';
  renderAll();
  showToast(`Tercihlerin ${st} #${formatRank(numRank)} (${year}) sıralamasına göre filtrelendi.`, 'success');
}

function bindYksCalculatorEvents() {
  const host = document.getElementById('yksCalcResultsHost');
  if (!host) return;

  let calcSaveTimer = null;
  const scheduleCalcSave = () => {
    clearTimeout(calcSaveTimer);
    calcSaveTimer = setTimeout(() => saveState(), 350);
  };

  const ensureCalcState = () => {
    state.yksCalculator = normalizeCalcInput(state.yksCalculator);
    return state.yksCalculator;
  };

  const wireResultsButtons = () => {
    host.querySelectorAll('[data-calc-pick-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const calc = ensureCalcState();
        calc.selectedType = btn.dataset.calcPickType;
        refreshCalcResultsInPlace();
        scheduleCalcSave();
      });
    });

    host.querySelectorAll('[data-calc-pick-year]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const calc = ensureCalcState();
        calc.selectedYear = Number(btn.dataset.calcPickYear) || 2026;
        refreshCalcResultsInPlace();
        scheduleCalcSave();
      });
    });

    host.querySelectorAll('[data-calc-select-type]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        const calc = ensureCalcState();
        calc.selectedType = row.dataset.calcSelectType;
        refreshCalcResultsInPlace();
        scheduleCalcSave();
      });
    });

    host.querySelectorAll('[data-calc-filter-row]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const calc = ensureCalcState();
        applyCalculatedRankFilter(Number(btn.dataset.calcFilterRank), btn.dataset.calcFilterRow, calc.selectedYear || 2026);
      });
    });

    host.querySelector('#calcFilterPrefsBtn')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      applyCalculatedRankFilter(Number(btn.dataset.rank), btn.dataset.type, Number(btn.dataset.year) || 2026, { openCatalog: false });
    });

    host.querySelector('#calcDiscoverCatalogBtn')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      applyCalculatedRankFilter(Number(btn.dataset.rank), btn.dataset.type, Number(btn.dataset.year) || 2026, { openCatalog: true });
    });

    host.querySelector('[data-calc-toggle-broken]')?.addEventListener('click', () => {
      const calc = ensureCalcState();
      calc.obpBroken = !calc.obpBroken;
      const chk = document.getElementById('calcObpBrokenCheck');
      if (chk) chk.checked = calc.obpBroken;
      playHapticTick('commit');
      refreshCalcResultsInPlace();
      saveState();
    });
  };

  const refreshCalcResultsInPlace = () => {
    const calc = ensureCalcState();
    const res = calculateYksResults(calc);

    // Update OBP summary pill
    const obpSummary = document.getElementById('calcObpSummary');
    if (obpSummary) {
      obpSummary.innerHTML = `
        <span class="pill">OBP: <strong>${res.obp.toFixed(1)}</strong></span>
        <span class="pill ${res.obpBroken ? 'pill-risk-hayal' : 'pill-accent'}">
          Katkı: <strong>+${res.obpAdd.toFixed(2)} puan</strong> (${res.obpBroken ? '×0,06 Kırık' : '×0,12 Tam'})
        </span>`;
    }

    // Update TYT & AYT sub-group total net pills
    const tytBadge = document.getElementById('calcTytTotalBadge');
    if (tytBadge) {
      tytBadge.innerHTML = `Toplam: <strong>${res.tytTotalNet.toFixed(2).replace('.', ',')}</strong> net`;
    }
    const sayBadge = document.getElementById('calcAytSayTotalBadge');
    if (sayBadge) sayBadge.innerHTML = `<strong>Toplam: ${res.aytSayTotal.toFixed(2).replace('.', ',')}</strong> net`;
    const edBadge = document.getElementById('calcAytEdSos1TotalBadge');
    if (edBadge) edBadge.innerHTML = `<strong>Toplam: ${res.aytEdSos1Total.toFixed(2).replace('.', ',')}</strong> net`;
    const sos2Badge = document.getElementById('calcAytSos2TotalBadge');
    if (sos2Badge) sos2Badge.innerHTML = `<strong>Sos-2: ${res.aytSos2Total.toFixed(2).replace('.', ',')}</strong> net`;

    // Update live per-subject effective ÖSYM coefficient pills
    const liveCoeffs = getEffectiveSubjectCoefficients(calc.selectedType || 'SAY', calc.selectedYear || 2026);
    document.querySelectorAll('[data-calc-coeff]').forEach((el) => {
      const val = liveCoeffs[el.dataset.calcCoeff];
      if (val) {
        el.textContent = `×${val.toFixed(2).replace('.', ',')}`;
        el.style.display = '';
      } else {
        el.style.display = 'none';
      }
    });

    // Update each row net badge & progress hairline
    const updateGroup = (fields, group) => {
      for (const f of fields) {
        const pair = res[group][f.key];
        const netEl = document.getElementById(`calcNet_${group}_${f.key}`);
        if (netEl) netEl.innerHTML = `<strong>${pair.net.toFixed(2).replace('.', ',')}</strong><small>/${f.max}</small>`;
        const barFill = document.querySelector(`[data-calc-row="${group}.${f.key}"] .yks-field-bar i`);
        if (barFill) barFill.style.width = `${Math.max(0, Math.min(100, (pair.net / f.max) * 100)).toFixed(1)}%`;
      }
    };
    updateGroup(CALC_TYT_FIELDS, 'tyt');
    updateGroup(CALC_AYT_FIELDS, 'ayt');

    preserveWindowScrollAround(host, () => {
      host.innerHTML = renderYksResultsBlockHtml(res, {
        selectedType: calc.selectedType || 'SAY',
        selectedYear: calc.selectedYear || 2026,
      });
      const activeBranch = res.branches[calc.selectedType || 'SAY'] || res.branches.SAY;
      const yrKey = calc.selectedYear || 2026;
      const rankNum = activeBranch?.ranks?.[yrKey];
      const rawNum = activeBranch?.rawByYear?.[yrKey] ?? activeBranch?.raw;
      const placeNum = activeBranch?.placementByYear?.[yrKey] ?? activeBranch?.placement;
      if (Number.isFinite(rankNum)) {
        animateNumberRoll(document.getElementById('calcHeroRankVal'), 'calcHeroRank', rankNum, (v) => formatRank(Math.round(v)), { duration: 280 });
      }
      if (Number.isFinite(rawNum)) {
        animateNumberRoll(document.getElementById('calcHeroRawVal'), 'calcHeroRaw', rawNum, (v) => v.toFixed(3).replace('.', ','), { duration: 260 });
      }
      if (Number.isFinite(placeNum)) {
        animateNumberRoll(document.getElementById('calcHeroPlaceVal'), 'calcHeroPlace', placeNum, (v) => v.toFixed(3).replace('.', ','), { duration: 260 });
      }
      wireResultsButtons();
      initSlidingSegmentedControls();
      const wiLive = document.getElementById('whatIfLiveResult');
      if (wiLive) {
        wiLive.innerHTML = renderWhatIfResultBodyHtml(computeWhatIfSimulation(state, ui.whatIfDeltas));
      }
    });
  };

  // Diploma note input (50–100)
  const diplomaEl = document.getElementById('calcDiplomaInput');
  diplomaEl?.addEventListener('input', () => {
    const calc = ensureCalcState();
    const raw = Number(diplomaEl.value);
    if (Number.isFinite(raw)) {
      calc.diploma = raw;
      refreshCalcResultsInPlace();
      scheduleCalcSave();
    }
  });
  diplomaEl?.addEventListener('blur', () => {
    const calc = ensureCalcState();
    const clamped = Math.min(100, Math.max(50, Number(diplomaEl.value) || 50));
    calc.diploma = clamped;
    diplomaEl.value = String(clamped);
    refreshCalcResultsInPlace();
    saveState();
  });

  // Broken OBP toggle
  document.getElementById('calcObpBrokenCheck')?.addEventListener('change', (e) => {
    const calc = ensureCalcState();
    calc.obpBroken = Boolean(e.target.checked);
    refreshCalcResultsInPlace();
    saveState();
  });

  // TYT & AYT/YDT Doğru/Yanlış inputs with strict D + Y <= max validation
  document.querySelectorAll('[data-calc-group][data-calc-key][data-calc-part]').forEach((inp) => {
    inp.addEventListener('input', () => {
      const calc = ensureCalcState();
      const group = inp.dataset.calcGroup;
      const key = inp.dataset.calcKey;
      const part = inp.dataset.calcPart;
      const max = Number(inp.dataset.calcMax) || 40;

      const cur = calc[group][key] || { d: 0, y: 0 };
      let val = Math.floor(Number(inp.value) || 0);
      if (val < 0) val = 0;

      if (part === 'd') {
        if (val > max) val = max;
        const nextY = Math.min(Number(cur.y) || 0, max - val);
        calc[group][key] = { d: val, y: nextY };
        if (String(val) !== inp.value && inp.value !== '') inp.value = String(val);
        const yInp = document.querySelector(`[data-calc-group="${group}"][data-calc-key="${key}"][data-calc-part="y"]`);
        if (yInp && Number(yInp.value || 0) !== nextY) yInp.value = nextY ? String(nextY) : '';
      } else {
        const curD = Math.min(max, Math.max(0, Number(cur.d) || 0));
        const maxY = Math.max(0, max - curD);
        if (val > maxY) val = maxY;
        calc[group][key] = { d: curD, y: val };
        if (String(val) !== inp.value && inp.value !== '') inp.value = String(val);
      }

      const clean = sanitizeFieldPair(calc[group][key].d, calc[group][key].y, max);
      calc[group][key] = { d: clean.d, y: clean.y };
      refreshCalcResultsInPlace();
      scheduleCalcSave();
    });
  });

  // Pull from existing Netlerim profile
  document.getElementById('calcPullMyNetsBtn')?.addEventListener('click', () => {
    state.yksCalculator = buildCalcInputFromMyNets(state.myNets, ensureCalcState());
    saveState();
    renderAll();
    showToast('Netlerim profilindeki veriler hesaplama robotuna aktarıldı.', 'success');
  });

  // Save calculator nets as a new Exam History entry (Progression + PRs)
  document.getElementById('calcSaveExamBtn')?.addEventListener('click', async () => {
    if (isProFeatureLocked() && (state.examHistory || []).length >= 3) {
      requirePro('Sınırsız Deneme Geçmişi & Analizi');
      return;
    }
    const res = calculateYksResults(ensureCalcState());
    const tytTot = Number(res.tytTotal || 0);
    const aytTot = Number(
      (res.ayt?.matematik?.net || 0) +
        (res.ayt?.fizik?.net || 0) +
        (res.ayt?.kimya?.net || 0) +
        (res.ayt?.biyoloji?.net || 0) +
        (res.ayt?.edebiyat?.net || 0) +
        (res.ayt?.tarih1?.net || 0) +
        (res.ayt?.cografya1?.net || 0) +
        (res.ayt?.tarih2?.net || 0) +
        (res.ayt?.cografya2?.net || 0) +
        (res.ayt?.felsefe?.net || 0) +
        (res.ayt?.din?.net || 0),
    );
    if (tytTot <= 0 && aytTot <= 0) {
      showToast('Kaydetmek için önce en az bir ders neti gir.', 'error');
      return;
    }
    const label = await applePrompt({
      title: 'Deneme Geçmişine Kaydet',
      message: 'Hesapladığın netler Gelişim grafiğine ve PR rekorlarına eklenecek.',
      placeholder: 'Örn: 3D Türkiye Geneli 4',
      defaultValue: `Deneme (${new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' })})`,
      confirmText: 'Kaydet',
    });
    if (!label) return;
    const todayStr = new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' });
    state.examHistory = state.examHistory || [];
    let added = 0;
    if (tytTot > 0) {
      state.examHistory.unshift({
        id: `calc-tyt-${Date.now()}`,
        examType: 'TYT',
        examName: label,
        examDate: todayStr,
        total: Number(tytTot.toFixed(2)),
        tyt: {
          turkce: res.tyt.turkce.net,
          sosyal: res.tyt.sosyal.net,
          matematik: res.tyt.matematik.net,
          fen: res.tyt.fen.net,
        },
        addedAt: new Date().toISOString(),
      });
      added += 1;
    }
    if (aytTot > 0) {
      state.examHistory.unshift({
        id: `calc-ayt-${Date.now() + 1}`,
        examType: 'AYT',
        examName: label,
        examDate: todayStr,
        total: Number(aytTot.toFixed(2)),
        ayt: {
          matematik: res.ayt.matematik.net,
          fizik: res.ayt.fizik.net,
          kimya: res.ayt.kimya.net,
          biyoloji: res.ayt.biyoloji.net,
        },
        addedAt: new Date().toISOString(),
      });
      added += 1;
    }
    saveState();
    playHapticTick('commit');
    showToast(`"${label}" deneme geçmişine kaydedildi (${added} oturum).`, 'success');
  });

  // Save calculator nets back to Netlerim profile
  document.getElementById('calcSyncToMyNetsBtn')?.addEventListener('click', () => {
    const res = calculateYksResults(ensureCalcState());
    state.myNets = {
      ...(state.myNets || structuredClone(DEFAULT_MY_NETS)),
      obp: res.obp,
      tyt: {
        turkce: res.tyt.turkce.net,
        sosyal: res.tyt.sosyal.net,
        matematik: res.tyt.matematik.net,
        fen: res.tyt.fen.net,
      },
      ayt: {
        ...(state.myNets?.ayt || {}),
        matematik: res.ayt.matematik.net || null,
        fizik: res.ayt.fizik.net || null,
        kimya: res.ayt.kimya.net || null,
        biyoloji: res.ayt.biyoloji.net || null,
        edebiyat: res.ayt.edebiyat.net || null,
        tarih1: res.ayt.tarih1.net || null,
        cografya1: res.ayt.cografya1.net || null,
        tarih2: res.ayt.tarih2.net || null,
        cografya2: res.ayt.cografya2.net || null,
        felsefe: res.ayt.felsefe.net || null,
        din: res.ayt.din.net || null,
      },
      ydt: res.ayt.ydt.net || null,
    };
    saveState();
    renderAll();
    showToast('16 ders neti ve OBP "Netlerim" profiline kaydedildi.', 'success');
  });

  // Reset all fields to zero
  document.getElementById('calcResetBtn')?.addEventListener('click', () => {
    const emptyAyt = {};
    for (const f of CALC_AYT_FIELDS) emptyAyt[f.key] = { d: 0, y: 0 };
    state.yksCalculator = {
      diploma: 85,
      obpBroken: false,
      selectedType: ensureCalcState().selectedType || 'SAY',
      selectedYear: ensureCalcState().selectedYear || 2026,
      tyt: { turkce: { d: 0, y: 0 }, sosyal: { d: 0, y: 0 }, matematik: { d: 0, y: 0 }, fen: { d: 0, y: 0 } },
      ayt: emptyAyt,
    };
    saveState();
    renderAll();
    showToast('Hesaplama alanları sıfırlandı.');
  });

  wireResultsButtons();

  // v185: Pro unlock buttons on What-If Simulator when locked
  document.getElementById('whatIfUnlockProBtn')?.addEventListener('click', () => {
    requirePro('Canlı +Net Etkisi Simülatörü');
  });
  document.getElementById('whatIfUnlockOverlayBtn')?.addEventListener('click', () => {
    requirePro('Canlı +Net Etkisi Simülatörü');
  });

  // v182: Live "+Net Etkisi" What-If Simulator bindings (60fps in-place DOM updates)
  const syncWhatIfLive = () => {
    const sim = computeWhatIfSimulation(state, ui.whatIfDeltas);
    const liveEl = document.getElementById('whatIfLiveResult');
    if (liveEl) liveEl.innerHTML = renderWhatIfResultBodyHtml(sim);
    for (const sl of sim.sliders) {
      const v = Number(ui.whatIfDeltas[sl.id]) || 0;
      const valEl = document.querySelector(`[data-whatif-val="${sl.id}"]`);
      if (valEl) valEl.textContent = `+${v} net`;
      const inpEl = document.querySelector(`[data-whatif-slider="${sl.id}"]`);
      if (inpEl && Number(inpEl.value) !== v) inpEl.value = String(v);
    }
  };

  document.querySelectorAll('[data-whatif-slider]').forEach((range) => {
    range.addEventListener('input', () => {
      const id = range.dataset.whatifSlider;
      ui.whatIfDeltas = { ...(ui.whatIfDeltas || {}), [id]: Number(range.value) || 0 };
      syncWhatIfLive();
    });
    range.addEventListener('change', () => playHapticTick('tick'));
  });

  document.querySelectorAll('[data-whatif-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.whatifPreset;
      const sim = computeWhatIfSimulation(state, ui.whatIfDeltas);
      const next = {};
      if (preset === 'reset') {
        for (const sl of sim.sliders) next[sl.id] = 0;
      } else if (preset === 'tyt5') {
        const tytSliders = sim.sliders.filter((s) => s.group === 'tyt');
        tytSliders.forEach((s, i) => {
          next[s.id] = i === 0 ? 3 : i === 1 ? 2 : 0;
        });
      } else if (preset === 'ayt5') {
        const aytSliders = sim.sliders.filter((s) => s.group === 'ayt');
        if (aytSliders.length === 1) {
          next[aytSliders[0].id] = 5;
        } else {
          aytSliders.forEach((s, i) => {
            next[s.id] = i === 0 ? 3 : i === 1 ? 2 : 0;
          });
        }
      } else if (preset === 'both10') {
        sim.sliders.forEach((s, i) => {
          next[s.id] = i < 2 ? 3 : 2;
        });
      }
      ui.whatIfDeltas = next;
      playHapticTick('step');
      syncWhatIfLive();
    });
  });
}

// ============================================================================
// Bootstrap & Read-Only Share Loader
// ============================================================================
async function loadSharedLinkIfPresent() {
  const params = new URLSearchParams(window.location.search);

  // 1. Serverless Base64URL list share (?list=...) — zero database, 0ms catalog lookup
  const listParam = params.get('list');
  if (listParam) {
    const decoded = decodeListFromShareParam(listParam);
    if (decoded && decoded.items.length) {
      const resolved = [];
      for (const item of decoded.items) {
        const full = await lookupProgramInCatalog(item.code).catch(() => null);
        if (full) {
          resolved.push({
            ...full,
            risk: item.risk || suggestRisk(full.latestRank, decoded.targetRank),
          });
        }
      }
      if (resolved.length) {
        ui.readOnlyShare = {
          title: decoded.title || 'Paylaşılan Tercih Listesi',
          ownerName: 'URL Paylaşımı',
          sharedAt: new Date().toISOString(),
        };
        state = normalizeState({
          targetRank: decoded.targetRank,
          programs: resolved,
          abroadPrograms: [],
        });
        renderAll();
        return true;
      }
    }
  }

  // 2. Legacy worker share ID (?share=...)
  const shareId = params.get('share');
  if (!shareId) return false;
  try {
    const res = await fetchShareSnapshot(shareId);
    if (res?.data) {
      ui.readOnlyShare = {
        title: res.data.title || 'Paylaşılan Tercih Listesi',
        ownerName: res.data.ownerName || '',
        sharedAt: res.data.sharedAt,
      };
      state = normalizeState({
        targetRank: res.data.targetRank,
        programs: res.data.programs || [],
        abroadPrograms: res.data.abroadPrograms || [],
      });
      renderAll();
      return true;
    }
  } catch (err) {
    showToast(err.message || 'Paylaşım linki yüklenemedi.', 'error');
  }
  return false;
}

function initOverlayA11yAndScrollLock() {
  const overlaySel = '.modal-overlay, #detailDrawer, #standbyOverlay';
  let lastTriggerEl = null;
  let wasLocked = false;

  const getOpenOverlays = () => Array.from(document.querySelectorAll('.modal-overlay.open, #detailDrawer.open, #standbyOverlay.open'));

  const syncLock = () => {
    const openOnes = getOpenOverlays();
    const locked = openOnes.length > 0;
    document.body.classList.toggle('overlay-scroll-locked', locked);

    const mobileTouch = isMobileTouchDevice();

    if (locked && !wasLocked) {
      lastTriggerEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const topOverlay = openOnes[openOnes.length - 1];
      if (mobileTouch) {
        // Never auto-focus text inputs on phone when opening overlays/sheets (prevents unwanted keyboard pop-up)
        dismissMobileKeyboardIfFocused();
      } else {
        const firstFocusable = topOverlay?.querySelector('input:not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (firstFocusable && !topOverlay.contains(document.activeElement)) {
          requestAnimationFrame(() => {
            try { firstFocusable.focus({ preventScroll: true }); } catch { /* ignore */ }
          });
        }
      }
    } else if (!locked && wasLocked) {
      if (mobileTouch) {
        dismissMobileKeyboardIfFocused();
      } else if (lastTriggerEl && document.body.contains(lastTriggerEl)) {
        try { lastTriggerEl.focus({ preventScroll: true }); } catch { /* ignore */ }
      }
      lastTriggerEl = null;
    }
    wasLocked = locked;
  };

  if (typeof MutationObserver !== 'undefined') {
    const mo = new MutationObserver(syncLock);
    document.querySelectorAll(overlaySel).forEach((el) => {
      mo.observe(el, { attributes: true, attributeFilter: ['class'] });
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const openOnes = getOpenOverlays();
    if (!openOnes.length) return;
    const topOverlay = openOnes[openOnes.length - 1];
    const focusables = Array.from(
      topOverlay.querySelectorAll('a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'),
    ).filter((el) => el.offsetParent !== null);
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
}

async function init() {
  launchGlassSplash({
    onFinish: () => {
      authUi.splashFinished = true;
      if (authUi.pendingWelcomeAfterSplash) {
        authUi.pendingWelcomeAfterSplash = false;
        maybeShowFirstLaunchWelcome();
      }
    },
  });
  initTheme();
  // Dedicated full-screen detail view on iPhone closes cleanly via top-right × button (no accidental pull-to-dismiss)
  initOverlayA11yAndScrollLock();
  updateTopbarProfileBadge();

  document.getElementById('authModalOverlay')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget && !authUi.authBusy) {
      closeAuthModal();
    }
  });

  document.getElementById('deleteAccountOverlay')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget && !authUi.deleteBusy) {
      closeDeleteAccountModal();
    }
  });

  document.getElementById('brandHome')?.addEventListener('click', (e) => {
    e.preventDefault();
    ui.region = 'TR';
    ui.tab = 'preferences';
    renderAll();
  });

  const handleMainNavSelect = (target) => {
    dismissMobileKeyboardIfFocused();
    ui.region = 'TR';
    ui.tab = target === 'abroad' ? 'settings' : target;
    renderAll();
  };

  const initialNavKey = ui.tab || 'preferences';
  const desktopNavEl = document.getElementById('desktopNav');
  if (desktopNavEl) {
    desktopLgNav = createLiquidGlassTabBar(desktopNavEl, {
      variant: 'desktop',
      ariaLabel: 'Ana sekmeler',
      initialId: initialNavKey,
      items: [
        { id: 'preferences', label: 'Tercihlerim', icon: LG_ICONS.preferences, hasBadge: false },
        { id: 'compare', label: 'Karşılaştır', icon: LG_ICONS.compare, hasBadge: false },
        { id: 'analysis', label: 'Analiz', icon: LG_ICONS.analysis, hasBadge: false },
        { id: 'settings', label: 'Ayarlar', icon: LG_ICONS.settings, hasBadge: false },
      ],
      onChange: handleMainNavSelect,
    });
  }

  const mobileNavEl = document.getElementById('mobileNav');
  if (mobileNavEl) {
    mobileLgNav = createLiquidGlassTabBar(mobileNavEl, {
      variant: 'mobile',
      ariaLabel: 'Mobil navigasyon',
      initialId: initialNavKey,
      items: [
        { id: 'preferences', label: 'Tercihler', icon: LG_ICONS.preferences, hasBadge: false },
        { id: 'compare', label: 'Karşılaştır', icon: LG_ICONS.compare, hasBadge: false },
        { id: 'analysis', label: 'Analiz', icon: LG_ICONS.analysis, hasBadge: false },
        { id: 'settings', label: 'Ayarlar', icon: LG_ICONS.settings, hasBadge: false },
      ],
      onChange: handleMainNavSelect,
    });
  }

  document.getElementById('appearancePopover')?.addEventListener('click', (e) => e.stopPropagation());

  document.querySelectorAll('#accentSwatches [data-accent-pick]').forEach((btn) => {
    btn.addEventListener('click', () => applyAccent(btn.dataset.accentPick));
  });

  document.querySelectorAll('#surfaceStyleSegmented [data-surface-pick]').forEach((btn) => {
    btn.addEventListener('click', () => applySurfaceStyle(btn.dataset.surfacePick));
  });

  syncHapticsUI();
  document.querySelectorAll('#hapticsSegmented [data-haptics-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setHapticsEnabled(btn.dataset.hapticsPick === 'on');
      syncHapticsUI();
      initSlidingSegmentedControls();
    });
  });

  syncLiveActivityUI();
  document.querySelectorAll('#liveActivitySegmented [data-live-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setLiveActivityEnabled(btn.dataset.livePick === 'on');
      syncLiveActivityUI();
      renderLiveActivityHost();
      initSlidingSegmentedControls();
    });
  });

  // Clean up legacy Focus Mode state if previously enabled
  document.body.classList.remove('focus-mode');
  try {
    localStorage.removeItem('tercihatlas_focus_mode_v1');
  } catch {
    /* ignore */
  }

  document.getElementById('quickLookOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'quickLookOverlay') closeQuickLook();
  });

  document.getElementById('stageManagerOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'stageManagerOverlay') closeStageManager();
  });

  document.getElementById('splitViewOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'splitViewOverlay') closeSplitView();
  });

  document.getElementById('openWidgetStudioPopoverBtn')?.addEventListener('click', openWidgetStudio);
  document.getElementById('closeWidgetStudioBtn')?.addEventListener('click', closeWidgetStudio);
  document.getElementById('widgetStudioModalOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'widgetStudioModalOverlay') closeWidgetStudio();
  });

  document.getElementById('closeWizardModalBtn')?.addEventListener('click', closeWizardModal);
  document.getElementById('wizardModalOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'wizardModalOverlay') closeWizardModal();
  });

  document.getElementById('closeTournamentModalBtn')?.addEventListener('click', closeTournamentModal);
  document.getElementById('tournamentModalOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'tournamentModalOverlay') closeTournamentModal();
  });
  document.getElementById('closeInterviewModalBtn')?.addEventListener('click', closeInterviewModal);
  document.getElementById('interviewModalOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'interviewModalOverlay') closeInterviewModal();
  });

  document.getElementById('closeEaCompareModalBtn')?.addEventListener('click', closeEaCompareModal);
  document.getElementById('eaCompareModalOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'eaCompareModalOverlay') closeEaCompareModal();
  });

  document.getElementById('closeWalletCardBtn')?.addEventListener('click', closeWalletCardModal);
  document.getElementById('walletCardModalOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'walletCardModalOverlay') closeWalletCardModal();
  });

  initDesktopGlassPhysics();

  document.getElementById('exitPresentationBtn')?.addEventListener('click', () => setPresentationMode(false));

  document.getElementById('openAddBtn')?.addEventListener('click', () => openAddModal());
  document.getElementById('closeAddModalBtn')?.addEventListener('click', closeAddModal);
  document.getElementById('addModalOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'addModalOverlay') closeAddModal();
  });
  document.getElementById('fetchProgramBtn')?.addEventListener('click', handleSpotlightAction);

  document.getElementById('spotFilterToggleBtn')?.addEventListener('click', () => {
    const drawer = document.getElementById('spotAdvDrawer');
    const btn = document.getElementById('spotFilterToggleBtn');
    if (!drawer || !btn) return;
    const isOpen = drawer.classList.toggle('open');
    drawer.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    btn.classList.toggle('is-open', isOpen);
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    playHapticTick('step');
  });

  document.querySelectorAll('[data-sample-query]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const inp = document.getElementById('programCodeInput');
      if (!inp) return;
      inp.value = btn.dataset.sampleQuery;
      autoSizeSpotlightInput(inp);
      renderSpotlightLocalHits(inp.value);
      inp.focus();
      playHapticTick('step');
    });
  });

  const spotlightInput = document.getElementById('programCodeInput');
  spotlightInput?.addEventListener('input', () => {
    ui.spotlightIdx = -1;
    autoSizeSpotlightInput(spotlightInput);
    renderSpotlightLocalHits(spotlightInput.value);
  });
  spotlightInput?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      const items = getSpotlightNavItems();
      if (items.length) {
        e.preventDefault();
        highlightSpotlightIdx(ui.spotlightIdx + 1);
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      const items = getSpotlightNavItems();
      if (items.length) {
        e.preventDefault();
        highlightSpotlightIdx(ui.spotlightIdx <= 0 ? items.length - 1 : ui.spotlightIdx - 1);
      }
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const items = getSpotlightNavItems();
      if (ui.spotlightIdx >= 0 && items[ui.spotlightIdx]) {
        const activeRow = items[ui.spotlightIdx];
        const addBtn = activeRow.querySelector('[data-search-add]');
        if (addBtn) addBtn.click();
        else activeRow.click();
        return;
      }
      handleSpotlightAction();
    }
  });

  document.getElementById('openGeminiBtn')?.addEventListener('click', () => openGeminiAssistant());
  document.getElementById('geminiOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'geminiOverlay') closeGeminiAssistant();
  });

  document.getElementById('openMyNetsBtn')?.addEventListener('click', () => {
    closeAppearancePopover();
    openMyNetsModal();
  });
  document.getElementById('closeMyNetsBtn')?.addEventListener('click', closeMyNetsModal);
  document.getElementById('myNetsModalOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'myNetsModalOverlay') closeMyNetsModal();
  });

  document.getElementById('closeOsymModalBtn')?.addEventListener('click', closeOsymModal);
  document.getElementById('osymModalOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'osymModalOverlay') closeOsymModal();
  });

  // v174 #1: Auto-flush queued offline edits silently the moment internet returns
  window.addEventListener('online', async () => {
    if (!authUser?.uid || ui.readOnlyShare) return;
    if (!hasPendingOfflineSync()) return;
    const ok = await syncPushNow({ silent: true });
    if (ok) {
      showToast('İnternet bağlandı · Çevrimdışı değişikliklerin buluta eşitlendi.', 'success');
    }
  });

  // v174 #2: Auto-dismiss iOS virtual keyboard when user starts scrolling results
  let kbTouchStartY = 0;
  document.addEventListener(
    'touchstart',
    (e) => {
      kbTouchStartY = e.touches?.[0]?.clientY || 0;
    },
    { passive: true },
  );
  document.addEventListener(
    'touchmove',
    (e) => {
      const active = document.activeElement;
      if (!active || (active.tagName !== 'INPUT' && active.tagName !== 'TEXTAREA')) return;
      const isSearchField =
        active.type === 'search' ||
        active.id === 'eaAtlasQuery' ||
        active.id === 'searchInput' ||
        active.id === 'programCodeInput' ||
        active.classList.contains('ea-ms-search-input');
      if (!isSearchField) return;
      if (e.target === active) return;
      const cy = e.touches?.[0]?.clientY || 0;
      if (Math.abs(cy - kbTouchStartY) > 12) {
        active.blur();
      }
    },
    { passive: true },
  );

  document.getElementById('closeSnapshotModalBtn')?.addEventListener('click', closeSnapshotModal);
  document.getElementById('snapshotModalOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'snapshotModalOverlay') closeSnapshotModal();
  });

  document.getElementById('closeShortcutsModalBtn')?.addEventListener('click', closeShortcutsModal);
  document.getElementById('shortcutsModalOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'shortcutsModalOverlay') closeShortcutsModal();
  });

  document.getElementById('openSyncBtn')?.addEventListener('click', () => {
    closeAppearancePopover();
    openSyncModal();
  });
  document.getElementById('closeSyncModalBtn')?.addEventListener('click', closeSyncModal);
  document.getElementById('syncModalOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'syncModalOverlay') closeSyncModal();
  });

  document.getElementById('drawerBackdrop')?.addEventListener('click', closeDrawer);

  window.addEventListener('scroll', () => {
    updateCollapsingHeader();
    closeActiveSwipe();
  }, { passive: true });
  let lastResizeW = window.innerWidth;
  let resizeRafId = 0;
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastResizeW) return; // Ignore iOS Safari URL-bar height-only resize storms during scroll
    lastResizeW = window.innerWidth;
    if (resizeRafId) return;
    resizeRafId = requestAnimationFrame(() => {
      resizeRafId = 0;
      updateDesktopNavThumb({ animate: false });
      updateMobileNavThumb({ animate: false });
      initSlidingSegmentedControls();
    });
  });
  document.fonts?.ready?.then?.(() => {
    updateDesktopNavThumb({ animate: false });
    updateMobileNavThumb({ animate: false });
    initSlidingSegmentedControls();
  });
  document.addEventListener('click', () => {
    closeActiveSwipe();
    closeContextMenu();
    closeBkPopover();
    closeAppearancePopover();
    document.getElementById('prefActionsDropdown')?.classList.remove('open');
    document.querySelectorAll('.ea-ms.open').forEach((ms) => {
      ms.classList.remove('open');
      ms.querySelector('.ea-ms-btn')?.setAttribute('aria-expanded', 'false');
    });
    document.querySelectorAll('body > .ea-ms-panel.is-mobile-sheet-open, body > #filterPopover.is-mobile-sheet-open').forEach((p) => {
      p.classList.remove('is-mobile-sheet-open', 'open');
      if (p._sheetHomeParent) p._sheetHomeParent.appendChild(p);
    });
    if (ui.filterPopoverOpen) {
      ui.filterPopoverOpen = false;
      document.getElementById('filterPopover')?.classList.remove('open');
    }
    document.getElementById('taSheetBackdrop')?.classList.remove('open');
  });

  document.getElementById('bkPopover')?.addEventListener('click', (e) => e.stopPropagation());

  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable;
    const anyModalOpen = Boolean(document.querySelector('.modal-overlay.open'));

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openAddModal();
      return;
    }

    if (APP_STORE_AI_ENABLED && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') {
      e.preventDefault();
      const ov = document.getElementById('geminiOverlay');
      if (ov?.classList.contains('open')) closeGeminiAssistant();
      else openGeminiAssistant();
      return;
    }

    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !isTyping && !ui.readOnlyShare) {
      e.preventDefault();
      performUndo();
      return;
    }

    if (e.key === 'Escape') {
      if (authUi.deleteOpen) {
        if (!authUi.deleteBusy) closeDeleteAccountModal();
        return;
      }
      if (authUi.authOpen) {
        if (!authUi.authBusy) closeAuthModal();
        return;
      }
      if (authUi.welcomeOpen || authUi.mergeOpen) {
        return;
      }
      if (activeDialogClose) {
        activeDialogClose();
        return;
      }
      if (standbyCtrl?.isOpen()) {
        closeStandbyMode();
        return;
      }
      if (ui.quickLookCode) {
        closeQuickLook();
        return;
      }
      if (document.body.classList.contains('presentation-mode') && !ui.drawerCode) {
        setPresentationMode(false);
      }
      if (ui.selectMode) {
        ui.selectMode = false;
        ui.selectedCodes.clear();
        renderAll();
      }
      closeActiveSwipe();
      closeContextMenu();
      closeBkPopover();
      closeAppearancePopover();
      document.getElementById('prefActionsDropdown')?.classList.remove('open');
      document.querySelectorAll('.ea-ms.open').forEach((ms) => {
        ms.classList.remove('open');
        ms.querySelector('.ea-ms-btn')?.setAttribute('aria-expanded', 'false');
      });
      closeDrawer();
      closeAddModal();
      closeMyNetsModal();
      closeOsymModal();
      closeSnapshotModal();
      closeSyncModal();
      closeShortcutsModal();
      closeWalletCardModal();
      closeQuickLook();
      closeStageManager();
      closeSplitView();
      closeStandbyMode();
      closeWidgetStudio();
      closeWizardModal();
      closeTournamentModal();
      closeInterviewModal();
      closeEaCompareModal();
      closeGeminiAssistant();
      if (ui.filterPopoverOpen) {
        ui.filterPopoverOpen = false;
        document.getElementById('filterPopover')?.classList.remove('open');
      }
      if (ui.jiggleMode) {
        ui.jiggleMode = false;
        renderAll();
      }
      return;
    }

    if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

    // Quick Look keyboard controls (Space closes, Enter expands into full drawer)
    if (ui.quickLookCode) {
      if (e.key === ' ') {
        e.preventDefault();
        closeQuickLook();
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        const codeToOpen = ui.quickLookCode;
        closeQuickLook();
        openDrawer(codeToOpen);
        return;
      }
      return;
    }

    // Tournament keyboard picking (← / →)
    if (ui.tournamentEngine && !ui.tournamentEngine.done && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      const side = e.key === 'ArrowLeft' ? 'left' : 'right';
      document.querySelector(`#tournamentModalBody [data-tour-pick="${side}"]`)?.click();
      return;
    }

    // Drawer left/right navigation
    if (ui.drawerCode && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      stepDrawerProgram(e.key === 'ArrowLeft' ? -1 : 1);
      return;
    }

    // '?' toggles macOS Keyboard Shortcuts Overlay
    if (e.key === '?') {
      e.preventDefault();
      const ov = document.getElementById('shortcutsModalOverlay');
      if (ov?.classList.contains('open')) closeShortcutsModal();
      else openShortcutsModal();
      return;
    }

    if (anyModalOpen) return;

    // 1..5 instant tab navigation
    if (e.key === '1') {
      ui.region = 'TR';
      ui.tab = 'preferences';
      renderAll();
      return;
    }
    if (e.key === '2') {
      ui.region = 'TR';
      ui.tab = 'compare';
      renderAll();
      return;
    }
    if (e.key === '3') {
      ui.region = 'TR';
      ui.tab = 'analysis';
      renderAll();
      return;
    }
    if (e.key === '4') {
      ui.region = 'TR';
      ui.tab = 'settings';
      renderAll();
      return;
    }
    if (e.key === '5') {
      ui.region = 'TR';
      ui.tab = 'analysis';
      ui.analysisSubTab = 'timeline';
      renderAll();
      return;
    }

    const lower = e.key.toLowerCase();
    if (lower === 'p') {
      e.preventDefault();
      setPresentationMode(!document.body.classList.contains('presentation-mode'));
      return;
    }

    if (lower === 's' && ui.region === 'TR' && ui.tab === 'preferences' && !ui.readOnlyShare && state.programs.length) {
      e.preventDefault();
      ui.selectMode = !ui.selectMode;
      if (!ui.selectMode) ui.selectedCodes.clear();
      renderAll();
      return;
    }

    // Preferences list keyboard navigation (J/K, Space, Shift+ArrowUp/Down)
    if (ui.region === 'TR' && ui.tab === 'preferences' && state.programs.length) {
      const visible = getFilteredPrograms();
      if (!visible.length) return;
      const curIdx = visible.findIndex((p) => p.code === ui.kbdFocusCode);

      if (lower === 'j' || (!e.shiftKey && e.key === 'ArrowDown')) {
        e.preventDefault();
        const nextIdx = curIdx === -1 ? 0 : Math.min(visible.length - 1, curIdx + 1);
        ui.kbdFocusCode = visible[nextIdx].code;
        if (ui.viewMode === 'master-detail') {
          ui.masterDetailCode = ui.kbdFocusCode;
          playHapticTick('step');
          renderAll();
          return;
        }
        document.querySelectorAll('#programList [data-code]').forEach((el) => {
          el.classList.toggle('kbd-focused', el.dataset.code === ui.kbdFocusCode);
        });
        document.querySelector(`#programList [data-code="${ui.kbdFocusCode}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        return;
      }

      if (lower === 'k' || (!e.shiftKey && e.key === 'ArrowUp')) {
        e.preventDefault();
        const nextIdx = curIdx <= 0 ? 0 : curIdx - 1;
        ui.kbdFocusCode = visible[nextIdx].code;
        if (ui.viewMode === 'master-detail') {
          ui.masterDetailCode = ui.kbdFocusCode;
          playHapticTick('step');
          renderAll();
          return;
        }
        document.querySelectorAll('#programList [data-code]').forEach((el) => {
          el.classList.toggle('kbd-focused', el.dataset.code === ui.kbdFocusCode);
        });
        document.querySelector(`#programList [data-code="${ui.kbdFocusCode}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        return;
      }

      if (e.key === ' ' && ui.kbdFocusCode) {
        e.preventDefault();
        if (ui.quickLookCode === ui.kbdFocusCode) closeQuickLook();
        else openQuickLook(ui.kbdFocusCode);
        return;
      }

      if (e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && ui.kbdFocusCode && !ui.readOnlyShare) {
        e.preventDefault();
        moveProgramStep(ui.kbdFocusCode, e.key === 'ArrowUp' ? -1 : 1);
      }
    }
  });

  initIosNativeBridge();
  const isWebSwOrigin =
    (window.location.protocol === 'https:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1') &&
    !window.Capacitor?.isNativePlatform?.();
  if ('serviceWorker' in navigator && isWebSwOrigin) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let swReloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !swReloading) {
        swReloading = true;
        window.location.reload();
      }
    });
    navigator.serviceWorker
      .register('./sw.js', { updateViaCache: 'none' })
      .then((reg) => reg.update().catch(() => {}))
      .catch(() => {});
  }

  window.addEventListener('pageshow', () => {
    dismissMobileKeyboardIfFocused();
  });

  loadEaAtlas()
    .then(() => {
      const healed = healMissingProgramUniversityIds({ pushIfHealed: true });
      if (healed || (ui.region === 'TR' && ui.tab === 'preferences')) {
        renderAll();
        if (ui.drawerCode) renderDrawer();
      }
    })
    .catch(() => {});

  renderAll();
  dismissMobileKeyboardIfFocused();
  refreshStoreKitEntitlement({ onUpdate: () => renderAll() }).catch(() => {});

  // v183: Native iOS WidgetKit deep-link router (tercihatlas://open?tab=...)
  window.__taHandleDeepLink = (rawUrl) => {
    try {
      const u = new URL(String(rawUrl || ''));
      const target = (u.searchParams.get('tab') || '').toLowerCase();
      if (!target) return;
      ui.region = 'TR';
      if (target === 'osym') {
        ui.tab = 'preferences';
        ui.viewMode = 'osym-slip';
      } else if (target === 'preferences') {
        ui.tab = 'preferences';
      } else if (target === 'compare') {
        ui.tab = 'compare';
      } else if (target === 'settings') {
        ui.tab = 'settings';
      } else if (['calculator', 'progression', 'mistakes', 'timer', 'map', 'timeline', 'topics', 'discover', 'cost'].includes(target)) {
        ui.tab = 'analysis';
        ui.analysisSubTab = target;
      }
      playHapticTick('step');
      renderAll();
      window.scrollTo({ top: 0, behavior: 'instant' });
    } catch {
      /* ignore malformed deep link */
    }
  };
  if (window.__taPendingDeepLink) {
    const pendingUrl = window.__taPendingDeepLink;
    window.__taPendingDeepLink = null;
    window.__taHandleDeepLink(pendingUrl);
  }
  const loadedShare = await loadSharedLinkIfPresent();
  if (!loadedShare) {
    const { readyPromise } = initAuthListener((user, { initial }) => {
      if (authUi.reconcilingAuth) return;
      if (user?.uid) {
        authUser = user;
        syncAuxiliaryUserScopes(user.uid);
        markOnboardingDone();
        const saved = loadLocalState();
        if (isStateMeaningful(saved)) state = saved;
        syncMistakesFromStateIfNeeded();
        if (!state.studentName && user.displayName) state.studentName = user.displayName;
        updateTopbarProfileBadge();
        renderAll();
        startRealtimeFirebaseSync();
      } else {
        authUser = null;
        syncAuxiliaryUserScopes(null);
        stopFirebaseLiveSync();
        updateSyncIndicator('local', 'Yalnızca Cihazda');
        if (!initial) {
          state = loadLocalState();
          syncMistakesFromStateIfNeeded();
          updateTopbarProfileBadge();
          renderAll();
        }
      }
    });

    await Promise.race([readyPromise, new Promise((r) => setTimeout(r, 2200))]);
    authUi.authReady = true;
    if (!authUser?.uid) {
      maybeShowFirstLaunchWelcome();
    }
  }
}

init();
