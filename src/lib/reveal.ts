/** Settles once the loader starts to lift. The landing entrance waits for it. */
let open: () => void = () => {};
export const revealed = new Promise<void>((r) => { open = r; });
export const reveal = () => open();
// Never hold the page back, whatever happens to the loader
if (typeof window !== "undefined") setTimeout(reveal, 9000);
