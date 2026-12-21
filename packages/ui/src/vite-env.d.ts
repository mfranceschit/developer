/// <reference types="vite/client" />

// This package has no direct `vite` dependency, so the reference above resolves to nothing and
// the bundler-handled asset imports need declaring here.
declare module '*.ttf?url' {
  const src: string;
  export default src;
}
