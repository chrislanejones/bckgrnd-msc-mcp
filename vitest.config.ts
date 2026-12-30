import { defineConfig } from 'vitest/config';

// Most of these tests render audio or run ffmpeg. The default limit of 5 s is about how
// busy the machine is, not about them: on a loaded one, three timed out while passing.
export default defineConfig({ test: { testTimeout: 30_000, hookTimeout: 30_000 } });
