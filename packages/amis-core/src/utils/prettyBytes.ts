const UNITS = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

export const prettyBytes = (num: number, step = 1000) => {
  if (num && typeof num === 'string') {
    // 说明已经转过了
    if ((num as string).endsWith('B')) {
      return num;
    }
    num = parseFloat(num);
  }

  if (!Number.isFinite(num)) {
    throw new TypeError(`Expected a finite number, got ${typeof num}: ${num}`);
  }

  const neg = num < 0;

  if (neg) {
    num = -num;
  }

  if (num < 1) {
    return (neg ? '-' : '') + num + ' B';
  }

  let exponent = Math.min(
    Math.floor(Math.log(num) / Math.log(step)),
    UNITS.length - 1
  );
  let numStr = Number((num / Math.pow(step, exponent)).toPrecision(3));
  // 四舍五入后达到进位门槛时升级单位，避免出现 1000 KB 这种结果
  if (numStr >= step && exponent < UNITS.length - 1) {
    exponent += 1;
    numStr = Number((num / Math.pow(step, exponent)).toPrecision(3));
  }
  const unit = UNITS[exponent];

  return (neg ? '-' : '') + numStr + ' ' + unit;
};
