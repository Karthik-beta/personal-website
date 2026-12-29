// What shows in an image's place until it arrives, when there is no small copy of it to blur: a
// quiet tint that breathes, still under reduced motion. next/image removes it once the image has
// loaded. Half-clear grey-green, so it suits both themes.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" preserveAspectRatio="none" viewBox="0 0 8 8"><style>@media (prefers-reduced-motion:no-preference){rect{animation:b 1.6s ease-in-out infinite alternate}}@keyframes b{to{opacity:.45}}</style><rect width="8" height="8" fill="#6f9490" fill-opacity=".32"/></svg>`;

export const skeleton: `data:image/${string}` = `data:image/svg+xml,${encodeURIComponent(svg)}`;
