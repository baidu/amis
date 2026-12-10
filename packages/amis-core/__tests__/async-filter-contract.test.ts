import {asyncFilter, registerTplEnginer} from '../src/utils/tpl';

describe('asyncFilter Promise contract', () => {
  test.each([
    ['plain text', {}, 'plain text'],
    ['before \\$amount', {}, 'before $amount'],
    ['<%= data.name %>', {name: 'Baidu'}, 'Baidu'],
    ['${name}', {name: 'Baidu'}, 'Baidu'],
    ['${name}', {name: '<b>Baidu</b>'}, '&lt;b&gt;Baidu&lt;/b&gt;'],
    ['', {}, ''],
    [undefined, {}, ''],
    [null, {}, ''],
    [42, {}, '']
  ])('returns a Promise for %p', async (template, data, expected) => {
    const result = asyncFilter(template, data);
    expect(result).toBeInstanceOf(Promise);
    expect(await result.then(value => value)).toBe(expected);
  });

  test('supports then and catch for literal templates', async () => {
    const handler = jest.fn((value: string) => value.toUpperCase());
    const failure = jest.fn();
    const result = asyncFilter('Baidu').then(handler).catch(failure);
    expect(await result).toBe('BAIDU');
    expect(handler).toHaveBeenCalledWith('Baidu');
    expect(failure).not.toHaveBeenCalled();
  });

  test('adopts a custom engine Promise without changing its value', async () => {
    const name = 'async-filter-contract-sync';
    registerTplEnginer(name, {
      test: template => template === '[contract-sync]',
      compile: () => 'custom result',
      asyncCompile: async () => 'custom result'
    });
    try {
      await expect(asyncFilter('[contract-sync]')).resolves.toBe(
        'custom result'
      );
    } finally {
      registerTplEnginer(name, {
        test: () => false,
        compile: template => template,
        asyncCompile: async template => template
      });
    }
  });

  test('rejects synchronous failures from a custom async compiler', async () => {
    const name = 'async-filter-contract-throw';
    const error = new Error('custom async compiler failed');
    registerTplEnginer(name, {
      test: template => template === '[contract-throw]',
      compile: () => '',
      asyncCompile: () => {
        throw error;
      }
    });
    try {
      const result = asyncFilter('[contract-throw]');
      expect(result).toBeInstanceOf(Promise);
      await expect(result).rejects.toBe(error);
      await expect(
        asyncFilter('[contract-throw]').catch(failure => failure)
      ).resolves.toBe(error);
    } finally {
      registerTplEnginer(name, {
        test: () => false,
        compile: template => template,
        asyncCompile: async template => template
      });
    }
  });
});
