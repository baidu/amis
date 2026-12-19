import {isId, isId15, isId18} from '../../src/utils/validateId';

test('validateId rejects nonexistent birthdays', () => {
  // 2020 年是闰年，2 月 29 日存在，校验码正确
  expect(isId18('110101202002290017')).toEqual(true);
  expect(isId('110101202002290017')).toEqual(true);
  // 2 月 30 日不存在，校验码本身是按规则算对的，以前会被自动进位后放行
  expect(isId18('110101202002300019')).toEqual(false);
  // 13 月不存在，校验码同样算对
  expect(isId18('110101202013010017')).toEqual(false);
  // 15 位身份证同样校验，1999 年 2 月 29 日不存在
  expect(isId15('110101990229001')).toEqual(false);
  expect(isId15('110101990228001')).toEqual(true);
});
