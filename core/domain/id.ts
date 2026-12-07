const MAX_TIMESTAMP_MS = 0xffffffffffff;
const UUID_V7_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

const HEX: readonly string[] = Array.from({ length: 256 }, (_, i) =>
  i.toString(16).padStart(2, '0'),
);

/**
 * Deterministic RFC 9562 UUIDv7 generator.
 * Caller supplies timestampMs and at least 10 bytes of entropy (80 bits for rand_a + rand_b).
 */
export function createUuidV7(
  timestampMs: number,
  entropyBytes: Uint8Array,
): string {
  if (
    !Number.isInteger(timestampMs) ||
    timestampMs < 0 ||
    timestampMs > MAX_TIMESTAMP_MS
  ) {
    throw new RangeError(
      `timestampMs must be an integer in [0, ${MAX_TIMESTAMP_MS}], received ${timestampMs}`,
    );
  }
  if (!(entropyBytes instanceof Uint8Array) || entropyBytes.length < 10) {
    throw new RangeError(
      `entropyBytes must be a Uint8Array with at least 10 bytes, received ${entropyBytes?.length ?? 0}`,
    );
  }

  const bytes = new Uint8Array(16);

  // 48-bit big-endian Unix timestamp in milliseconds
  let ts = timestampMs;
  for (let i = 5; i >= 0; i -= 1) {
    bytes[i] = ts & 0xff;
    ts = Math.floor(ts / 256);
  }

  // Version 7 (0111) + high 4 bits of rand_a
  bytes[6] = 0x70 | (entropyBytes[0] & 0x0f);
  // Low 8 bits of rand_a
  bytes[7] = entropyBytes[1];
  // Variant RFC 9562 (10) + high 6 bits of rand_b
  bytes[8] = 0x80 | (entropyBytes[2] & 0x3f);
  // Remaining 56 bits of rand_b
  for (let i = 0; i < 7; i += 1) {
    bytes[9 + i] = entropyBytes[3 + i];
  }

  return (
    HEX[bytes[0]] +
    HEX[bytes[1]] +
    HEX[bytes[2]] +
    HEX[bytes[3]] +
    '-' +
    HEX[bytes[4]] +
    HEX[bytes[5]] +
    '-' +
    HEX[bytes[6]] +
    HEX[bytes[7]] +
    '-' +
    HEX[bytes[8]] +
    HEX[bytes[9]] +
    '-' +
    HEX[bytes[10]] +
    HEX[bytes[11]] +
    HEX[bytes[12]] +
    HEX[bytes[13]] +
    HEX[bytes[14]] +
    HEX[bytes[15]]
  );
}

export function isValidUuidV7(value: string): boolean {
  return UUID_V7_REGEX.test(value);
}

function mix32(value: number): number {
  let h = value >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

/**
 * Derives 10 deterministic entropy bytes from Exact's launch seed, timestamp,
 * and a monotonic sequence counter (Hermes-safe; no Date.now or Math.random).
 */
export function deriveUuidV7Entropy(
  seed: number,
  nowMs: number,
  sequence: number,
): Uint8Array {
  const safeSeed = Number.isFinite(seed) ? Math.trunc(seed) : 0;
  const safeNow = Number.isFinite(nowMs) ? Math.trunc(nowMs) : 0;
  const safeSeq = Number.isFinite(sequence) ? Math.trunc(sequence) : 0;

  const seedLo = safeSeed >>> 0;
  const nowLo = safeNow >>> 0;
  const nowHi = Math.floor(safeNow / 0x100000000) >>> 0;
  const seqLo = safeSeq >>> 0;
  const seqHi = Math.floor(safeSeq / 0x100000000) >>> 0;

  let state = mix32(seedLo ^ 0x9e3779b9);
  state = mix32(state ^ nowHi);
  state = mix32(state ^ nowLo);
  state = mix32(state ^ seqHi);
  state = mix32(state ^ seqLo);

  const w0 = mix32(state ^ 0x243f6a88);
  const w1 = mix32(w0 ^ state ^ 0x85a308d3);
  const w2 = mix32(w1 ^ state ^ 0x13198a2e);

  return new Uint8Array([
    (w0 >>> 24) & 0xff,
    (w0 >>> 16) & 0xff,
    (w0 >>> 8) & 0xff,
    w0 & 0xff,
    (w1 >>> 24) & 0xff,
    (w1 >>> 16) & 0xff,
    (w1 >>> 8) & 0xff,
    w1 & 0xff,
    (w2 >>> 24) & 0xff,
    (w2 >>> 16) & 0xff,
  ]);
}
