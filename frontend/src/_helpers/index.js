import history from "./history.helper";
import store from "./store.helper";
import headers from "./headers.helper";
import { notify } from "./notify.jsx";
const helpers = {
  history,
  store,
  headers,
  notify,
};

/**
 * @function isBetween
 * @description Checks if a number is within a numerica constraint
 * @param {Number} number
 * @param {Number} min
 * @param {Number} max
 * @returns
 */
export function isBetween(number, min, max) {
  return number >= min && number <= max;
}

export function deepObjectStringify(obj) {
  return (
    obj &&
    Object.values(obj)
      .map(
        (val) => (typeof val === "object" && deepObjectStringify(val)) || val
      )
      .join("")
  );
}

export function queryToObject(searchQuery) {
  return (
    searchQuery?.length &&
    JSON.parse(
      '{"' +
      decodeURI(searchQuery)
        .replace(/"/g, `"`)
        .replace(/&/g, `","`)
        .replace(/=/g, `":"`) +
      '"}'
    )
  );
}

export function formatNumbers(n) {
  if (n < 1e3) return n;
  if (n >= 1e3 && n < 1e6) return +(n / 1e3).toFixed(2) + "K";
  if (n >= 1e6 && n < 1e9) return +(n / 1e6).toFixed(2) + "M";
  if (n >= 1e9 && n < 1e12) return +(n / 1e9).toFixed(2) + "B";
  if (n >= 1e12) return +(n / 1e12).toFixed(2) + "T";
}

export function toCapitalize(string) {
  return (string.charAt(0).toUpperCase() + string.slice(1).toLowerCase()).replace(/_/g, ` `)
}


export function nFixed(value) {
  if (value >= 0) {
    return value.toString().match(/^-?\d*(?:\.\d{0,8})?/)[0]
  }
}

export const announcementOptn = [
  { id: 1, value: 'event', label: 'Event' },
  { id: 2, value: 'platform_announcement', label: 'Platform Announcement' }
];

export default helpers;
