import {arraySlice} from '../../src/utils/arraySlice';

test(`arrayslice:test`, () => {
  const testArray = [0, 1, 2, 3, 4, 5];
  expect(arraySlice(testArray, ':')).toEqual([0, 1, 2, 3, 4, 5]);
  expect(arraySlice(testArray, '0,3,4')).toEqual([0, 3, 4]);
  expect(arraySlice(testArray, '1:2')).toEqual([1]);
  expect(arraySlice(testArray, '0:-2')).toEqual([0, 1, 2, 3]);
  expect(arraySlice(testArray, '1:-2')).toEqual([1, 2, 3]);
  expect(arraySlice(testArray, '0,1:-2')).toEqual([0, 1, 2, 3]);
  expect(arraySlice(testArray, '-1')).toEqual([5]);
  expect(arraySlice(testArray, '0,-1')).toEqual([0, 5]);
  expect(arraySlice(testArray, '-10')).toEqual([]);
  expect(arraySlice(testArray, '-2:')).toEqual([4, 5]);
  expect(arraySlice(testArray, '-3:-1')).toEqual([3, 4]);
  expect(arraySlice(testArray, '-10:')).toEqual([0, 1, 2, 3, 4, 5]);
});
