/** A new format each time, as an old one keeps the zone that it was made in. */
export const getDeviceZone = () =>
  Intl.DateTimeFormat().resolvedOptions().timeZone;
