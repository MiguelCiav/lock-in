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
