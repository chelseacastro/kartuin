export const rupiah = (n: number) => `Rp${Math.floor(n + 1e-6).toLocaleString('en-US')}`;
export const million = (n: number) => (n === 0 ? 'Rp0' : `Rp${(n / 1_000_000).toLocaleString('en-US')} million`);
export const whole = (n: number) => Math.floor(n + 1e-6).toLocaleString('en-US');
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
