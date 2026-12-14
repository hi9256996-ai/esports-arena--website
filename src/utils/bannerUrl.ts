import { PRESET_BANNERS } from '../data/sampleData';

export interface BannerUrlValidationResult {
  valid: boolean;
  normalizedUrl: string;
  isPreset: boolean;
  error?: string;
}

export interface ApkUrlValidationResult {
  valid: boolean;
  normalizedUrl: string;
  isConfigured: boolean;
  error?: string;
}

export interface ExternalUrlValidationResult {
  valid: boolean;
  normalizedUrl: string;
  error?: string;
}

const MAX_URL_LENGTH = 2048;

export function isPresetBannerUrl(url: string): boolean {
  const trimmed = url.trim();
  return PRESET_BANNERS.some((preset) => preset.url === trimmed);
}

/**
 * Validates a banner image URL for storage in Cloud Firestore.
 * Accepts built-in preset banner assets or valid HTTPS external image URLs.
 * Rejects inline data URIs, javascript: schemes, and malformed URLs.
 */
export function validateBannerUrl(rawUrl: string): BannerUrlValidationResult {
  const trimmed = rawUrl.trim();

  if (!trimmed) {
    return {
      valid: false,
      normalizedUrl: '',
      isPreset: false,
      error: 'Enter an HTTPS image URL or choose one of the built-in banner presets.',
    };
  }

  if (trimmed.length > MAX_URL_LENGTH) {
    return {
      valid: false,
      normalizedUrl: trimmed,
      isPreset: false,
      error: `Image URL must be ${MAX_URL_LENGTH} characters or fewer.`,
    };
  }

  if (isPresetBannerUrl(trimmed)) {
    return {
      valid: true,
      normalizedUrl: trimmed,
      isPreset: true,
    };
  }

  if (/^(data:|javascript:|blob:|file:)/i.test(trimmed)) {
    return {
      valid: false,
      normalizedUrl: trimmed,
      isPreset: false,
      error: 'Inline data URIs and non-HTTPS schemes are not allowed. Use a direct HTTPS image URL.',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      normalizedUrl: trimmed,
      isPreset: false,
      error: 'Enter a valid image URL starting with https:// (for example: https://example.com/banner.jpg).',
    };
  }

  if (parsed.protocol !== 'https:') {
    return {
      valid: false,
      normalizedUrl: trimmed,
      isPreset: false,
      error: 'External image URLs must use HTTPS (https://).',
    };
  }

  if (!parsed.hostname || !parsed.hostname.includes('.')) {
    return {
      valid: false,
      normalizedUrl: trimmed,
      isPreset: false,
      error: 'Enter a valid domain name for the external image URL.',
    };
  }

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    isPreset: false,
  };
}

/**
 * Validates a real Android app screenshot URL (strictly external HTTPS image URL).
 */
export function validateScreenshotUrl(rawUrl: string): ExternalUrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalizedUrl: '',
      error: 'Enter a direct HTTPS image URL for the Android app screenshot.',
    };
  }
  if (trimmed.length > MAX_URL_LENGTH) {
    return {
      valid: false,
      normalizedUrl: trimmed,
      error: `Screenshot URL must be ${MAX_URL_LENGTH} characters or fewer.`,
    };
  }
  if (/^(data:|javascript:|blob:|file:)/i.test(trimmed)) {
    return {
      valid: false,
      normalizedUrl: trimmed,
      error: 'Only direct HTTPS image URLs are allowed for screenshots.',
    };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      normalizedUrl: trimmed,
      error: 'Enter a valid HTTPS image URL (for example: https://cdn.yourdomain.com/screen-1.png).',
    };
  }
  if (parsed.protocol !== 'https:' || !parsed.hostname || !parsed.hostname.includes('.')) {
    return {
      valid: false,
      normalizedUrl: trimmed,
      error: 'Screenshot URLs must use HTTPS with a valid domain name.',
    };
  }
  return {
    valid: true,
    normalizedUrl: parsed.toString(),
  };
}

/**
 * Validates an external community or support link (https:// or mailto:).
 */
export function validateExternalLinkUrl(rawUrl: string): ExternalUrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalizedUrl: '',
      error: 'Enter a valid https:// URL.',
    };
  }
  if (trimmed.length > MAX_URL_LENGTH) {
    return {
      valid: false,
      normalizedUrl: trimmed,
      error: `Link URL must be ${MAX_URL_LENGTH} characters or fewer.`,
    };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      normalizedUrl: trimmed,
      error: 'Enter a valid URL starting with https:// (for example: https://discord.gg/yourserver).',
    };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'mailto:') {
    return {
      valid: false,
      normalizedUrl: trimmed,
      error: 'Only https:// or mailto: links are allowed.',
    };
  }
  if (parsed.protocol === 'https:' && (!parsed.hostname || !parsed.hostname.includes('.'))) {
    return {
      valid: false,
      normalizedUrl: trimmed,
      error: 'Enter a valid domain name for this link.',
    };
  }
  return {
    valid: true,
    normalizedUrl: parsed.toString(),
  };
}

/**
 * Determines whether an APK download URL is a genuine externally hosted HTTPS URL.
 * Empty strings, anchor placeholders (#...), and unhosted relative paths return false
 * so the public showcase honestly renders "Coming Soon" instead of a fake download.
 */
export function isRealApkDownloadUrl(rawUrl: string | undefined | null): boolean {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && Boolean(parsed.hostname) && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

/**
 * Validates the APK download URL input in Admin -> App Configuration.
 * Blank is explicitly allowed (publishes "Coming Soon" on the public showcase).
 * Non-blank values must be valid external https:// URLs.
 */
export function validateApkUrlInput(rawUrl: string): ApkUrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      valid: true,
      normalizedUrl: '',
      isConfigured: false,
    };
  }
  if (trimmed.length > MAX_URL_LENGTH) {
    return {
      valid: false,
      normalizedUrl: trimmed,
      isConfigured: false,
      error: `APK URL must be ${MAX_URL_LENGTH} characters or fewer.`,
    };
  }
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) {
    return {
      valid: false,
      normalizedUrl: trimmed,
      isConfigured: false,
      error: 'Enter a real hosted HTTPS APK URL (https://...) or leave blank to display "Coming Soon".',
    };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      normalizedUrl: trimmed,
      isConfigured: false,
      error: 'Enter a valid HTTPS APK download URL (e.g. https://releases.yourdomain.com/esports-arena.apk) or leave blank for Coming Soon.',
    };
  }
  if (parsed.protocol !== 'https:' || !parsed.hostname || !parsed.hostname.includes('.')) {
    return {
      valid: false,
      normalizedUrl: trimmed,
      isConfigured: false,
      error: 'APK download links must use HTTPS with a valid domain name, or be left blank for Coming Soon.',
    };
  }
  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    isConfigured: true,
  };
}
