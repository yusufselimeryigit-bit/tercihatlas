/** Only account-specific keys are removed; device preferences and other accounts stay intact. */
export const USER_SCOPED_KEYS = [
  'tercihatlas_user_state', 'tercihatlas_mistakes_v1', 'tercihatlas_ais_entered_v1',
  'tercihatlas_weekly_goals_v1', 'tercihatlas_focus_log_v1', 'tercihatlas_focus_timer_v1', 'tercihatlas_focus_goal_v1', 'tercihatlas_readiness_v1',
  'tercihatlas_pending_sync_v1', 'tercihatlas_sync_base_v2', 'tercihatlas_sync_backup_v2',
  'tercihatlas_exam_timer_v1', 'tercihatlas_standby_stats_v1',
];
export function getScopedUserKeys(uid) {
  if (!uid) throw new Error('Geçersiz kullanıcı kimliği.');
  return [
    ...USER_SCOPED_KEYS.map(key => `${key}_${uid}`),
    // Removed assistant's historical per-user cache names.
    `tercihatlas_gemini_channels_v1_u_${uid}_`,
    `tercihatlas_study_plan_v1_u_${uid}_`,
  ];
}
export function deleteScopedUserStorage(uid, storage = localStorage) {
  const keys = getScopedUserKeys(uid);
  for (const key of keys) storage.removeItem(key);
  // Verify rather than report a successful deletion when storage is inaccessible.
  for (const key of keys) if (storage.getItem(key) !== null) throw new Error('Cihazdaki veri silinemedi.');
}
