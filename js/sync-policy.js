/** Deterministic optimistic-concurrency checks. Legacy envelopes are compared exactly. */
export function readCloudEnvelope(value) {
  if (value == null) return null;
  if (typeof value !== 'object' || typeof value.payloadJson !== 'string') throw new Error('Bulut kaydı okunamadı; yerel veriler korunuyor.');
  let data;
  try { data = JSON.parse(value.payloadJson); } catch { throw new Error('Bulut kaydı bozuk; yerel veriler korunuyor.'); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Geçersiz bulut kaydı.');
  const token = typeof value.revision === 'string' && value.revision
    ? 'rev:' + value.revision
    : 'legacy:' + JSON.stringify([value.updatedAt ?? null, value.deviceId ?? null, value.payloadJson]);
  return { token, data, payloadJson: value.payloadJson, updatedAt: value.updatedAt || null, deviceId: value.deviceId || null };
}

export function mayWriteCloudValue(current, expectedToken) {
  if (expectedToken === undefined) return false;
  try { return (readCloudEnvelope(current)?.token ?? null) === expectedToken; } catch { return false; }
}

/** A dirty local copy never loses to a newer cloud snapshot automatically. */
export function classifyCloudSnapshot({ remote, baseToken, dirty, localExists, localPayload }) {
  const remoteToken = remote?.token ?? null;
  if (baseToken !== undefined && remoteToken === baseToken) return dirty ? 'push' : 'same';
  if (remote && remote.payloadJson === localPayload) return 'same';
  if (!localExists && !dirty) return remote ? 'pull' : 'same';
  if (baseToken === undefined) return remote ? 'conflict' : 'push';
  if (dirty || !remote) return 'conflict';
  return 'pull';
}
