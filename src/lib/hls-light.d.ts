// hls.js ships no types for its light build, which is the same player without subtitles, extra
// audio tracks and copy protection.
declare module "hls.js/light" {
  export { default } from "hls.js";
}
