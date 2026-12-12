export const frameworks = ['astro', 'react', 'react-native', 'solid', 'svelte', 'vue'] as const;
export type Framework = typeof frameworks[number];
