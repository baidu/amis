import {prettyBytes} from '../../src/utils/prettyBytes';

test('prettyBytes rounds up to the next unit', () => {
  expect(prettyBytes(999)).toEqual('999 B');
  expect(prettyBytes(1000)).toEqual('1 KB');
  expect(prettyBytes(999499)).toEqual('999 KB');
  expect(prettyBytes(999999)).toEqual('1 MB');
  expect(prettyBytes(1024, 1024)).toEqual('1 KB');
  expect(prettyBytes(-999999)).toEqual('-1 MB');
});
