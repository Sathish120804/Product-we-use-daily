const emptyModule = {};
export function createRequire() {
  return () => emptyModule;
}
export default emptyModule;
