export const DEFAULT_MODEL_PATH = 'resources/models/default-avatar.vrm'

export const PRESET_PROMPTS = [
  { label: 'Anime Girl', prompt: 'cute anime girl with pink hair, large eyes, school uniform, chibi style' },
  { label: 'Anime Boy', prompt: 'cool anime boy with blue spiky hair, hoodie, confident expression' },
  { label: 'Cat Girl', prompt: 'kawaii catgirl with cat ears, long white hair, maid outfit, tail' },
  { label: 'Robot', prompt: 'friendly humanoid robot, smooth white body, glowing blue eyes, sleek design' },
  { label: 'Fantasy Elf', prompt: 'elegant elf character, pointed ears, long silver hair, green cloak' },
  { label: 'Chibi Mascot', prompt: 'adorable chibi mascot character, round body, big head, colorful outfit' }
] as const

export const BACKGROUND_OPTIONS = [
  { label: 'Transparent', value: 'transparent' },
  { label: 'Green Screen', value: '#00ff00' },
  { label: 'Blue Screen', value: '#0000ff' },
  { label: 'Dark', value: '#0f0f14' }
] as const
