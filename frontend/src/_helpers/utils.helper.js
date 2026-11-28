export function camelCase(str) {
  return str
    .replace(/(?:^\w|[A-Z]|\b\w)/g, function (word, index) {
      return index === 0 ? word.toLowerCase() : word.toUpperCase();
    })
    .replace(/\s+/g, "");
}

export function keysToLowerCase(obj = {}) {
  let key, keys = Object.keys(obj);
  let n = keys.length;
  let newObj = {};
  while (n--) {
    key = keys[n];
    newObj[key.toLowerCase()] = obj[key];
  }
  return newObj;
}
export function formatToFixed(value) {
  if (!value) {
    return null;
  }
  return Number(value).toFixed(3);
}

export function objectToQuery(obj) {
  if (!obj) {
    return "";
  }
  if (typeof obj === "string") return `?${obj.split("?")[1]}`;
  return `?${new URLSearchParams(obj).toString()}`;
}

export function financial(x, precision = 2) {
  return (Number.parseFloat(x) || 0).toFixed(precision);
}

export function pointDecimal(number, decimal) {
  let val = parseFloat(number).toFixed(8)
  let num = val.toString();
  num = num.slice(0, (num.indexOf(".")) + (decimal + 1));
  return num
}

export function ConvertKRlocalString(number) {
  let formatter = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 10 });
  return formatter.format(number);
}
export function ConverKROrderbook(number, decimal) {
  if (typeof number === 'string') {
    number = number.replace(/,/g, '')
  }
  number = parseFloat(number);
  return number?.toLocaleString('ko-KR', { minimumFractionDigits: decimal, maximumFractionDigits: decimal })
}


export const SITUATION_BY_ID2 = {
  '0': 'In Progress',
  '1': 'Winner',
  '2': 'Not Winning',
  '3': 'Special Case',
  '4': 'Half Winner',
  '5': 'Anti America Winning',
  '7': 'Cancel',
  '8': 'Hit Exception'
};

export const bagdeColor = {
  '0': 'primary',
  '1': 'success',
  '2': 'danger',
  '3': 'info',
  '4': 'secondary',
  '5': 'warning',
  '7': 'danger',
  '8': 'danger'
}

export const bagdeColorGame = {
  '0': 'secondary',
  '1': 'primary',
  '3': 'danger',
  '7': 'danger',
  '8': 'danger'

}
export const SITUATION_BY_ID = {
  '0': 'Waiting',
  '1': 'In Progress',
  '3': 'Game Ended',
  '7': 'Cancel',
  '8': 'HIT_EXCEPTION'

}



export const colorAmount = (val) => {
  if (Number(val) > 0) {
    return "text-primary"
  } else if (val < 0) {
    return "text-danger"
  } else {
    return ""
  }
}