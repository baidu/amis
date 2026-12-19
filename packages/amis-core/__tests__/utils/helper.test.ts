import {parsePrimitiveQueryString} from '../../src/utils/helper';

test('parsePrimitiveQueryString respects primitiveTypes', () => {
  expect(
    parsePrimitiveQueryString(
      {a: 'true', b: 'false', c: '123'},
      {primitiveTypes: ['number']}
    )
  ).toEqual({a: 'true', b: 'false', c: 123});
  expect(
    parsePrimitiveQueryString(
      {a: 'true', b: 'false', c: '123'},
      {primitiveTypes: ['boolean']}
    )
  ).toEqual({a: true, b: false, c: '123'});
});
