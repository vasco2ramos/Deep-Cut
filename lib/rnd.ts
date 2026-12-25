/** Fixed pseudo-random numbers, so scenery doesn't jump between renders. */
export const rnd = (i: number) => {
  const x = Math.sin(i * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};
