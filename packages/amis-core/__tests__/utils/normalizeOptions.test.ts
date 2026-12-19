import {normalizeOptions} from '../../src/utils/normalizeOptions';

test('normalizeOptions shares options with custom valueField', () => {
  const share = {values: [] as Array<any>, options: [] as Array<any>};
  const first = normalizeOptions('a,b', share, 'id');
  const second = normalizeOptions('a,c', share, 'id');
  expect(first[0]).toEqual({label: 'a', id: 'a'});
  // 相同值应复用 share 里已有的 option 对象
  expect(second[0]).toBe(first[0]);
  expect(share.values).toEqual(['a', 'b', 'c']);

  const share2 = {values: [] as Array<any>, options: [] as Array<any>};
  const fromObject = normalizeOptions({a: 'A'}, share2, 'id');
  const again = normalizeOptions({a: 'A'}, share2, 'id');
  expect(again[0]).toBe(fromObject[0]);
  expect(share2.values).toEqual(['a']);
});
