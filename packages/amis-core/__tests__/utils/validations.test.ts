import {validations} from '../../src/utils/validations';

test('validations isFloat', () => {
  const isFloat = (value: string) => validations.isFloat({}, value);
  expect(isFloat('1')).toEqual(true);
  expect(isFloat('1.')).toEqual(true);
  expect(isFloat('.5')).toEqual(true);
  expect(isFloat('-2.5e-3')).toEqual(true);
  expect(isFloat('1e10')).toEqual(true);
  expect(isFloat('.')).toEqual(false);
  expect(isFloat('e10')).toEqual(false);
  expect(isFloat('.e10')).toEqual(false);
  expect(isFloat('1e')).toEqual(false);
  expect(isFloat('abc')).toEqual(false);
});
