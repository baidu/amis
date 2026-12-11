import cloneDeep from 'lodash/cloneDeep';
import {deleteVariable} from '../../src/utils/object';

describe('deleteVariable missing nested paths', () => {
  it.each([
    {
      label: 'the first parent is absent',
      data: {value: 'root'},
      path: 'missing.value'
    },
    {
      label: 'the parent is null',
      data: {group: null, value: 'root'},
      path: 'group.value'
    },
    {
      label: 'the parent is undefined',
      data: {group: undefined, value: 'root'},
      path: 'group.value'
    },
    {
      label: 'the parent is false',
      data: {group: false, value: 'root'},
      path: 'group.value'
    },
    {
      label: 'the parent is zero',
      data: {group: 0, value: 'root'},
      path: 'group.value'
    },
    {
      label: 'the parent is an empty string',
      data: {group: '', value: 'root'},
      path: 'group.value'
    },
    {
      label: 'a deeper parent is absent',
      data: {group: {value: 'group', other: 1}},
      path: 'group.missing.value'
    },
    {
      label: 'a third-level parent is absent',
      data: {group: {inner: {value: 'inner', other: 1}}},
      path: 'group.inner.missing.value'
    },
    {
      label: 'the first parent of a deeper path is absent',
      data: {value: 'root', other: 1},
      path: 'missing.inner.value'
    },
    {
      label: 'a bracket-quoted parent is absent',
      data: {group: {value: 'group', other: 1}},
      path: 'group["missing"].value'
    }
  ])('keeps unrelated ancestor fields when $label', ({data, path}) => {
    const original = cloneDeep(data);
    deleteVariable(data, path);
    expect(data).toStrictEqual(original);
  });
});

describe('deleteVariable existing behavior', () => {
  it('deletes an existing direct own field', () => {
    const data = {value: 'remove', other: 1};
    deleteVariable(data, 'value');
    expect(data).toEqual({other: 1});
  });

  it('gives an existing literal dotted key precedence over a nested path', () => {
    const data = {'group.value': 'remove', 'group': {value: 'nested'}};
    deleteVariable(data, 'group.value');
    expect(data).toEqual({group: {value: 'nested'}});
  });

  it('deletes an existing nested leaf without mutating the original nested object', () => {
    const group = {value: 'remove', other: 1};
    const data = {group, value: 'root'};
    deleteVariable(data, 'group.value');
    expect(data).toEqual({group: {other: 1}, value: 'root'});
    expect(data.group).not.toBe(group);
    expect(group).toEqual({value: 'remove', other: 1});
  });

  it('deletes an existing bracket-quoted nested leaf', () => {
    const data = {group: {value: 'remove', other: 1}, value: 'root'};
    deleteVariable(data, 'group["value"]');
    expect(data).toEqual({group: {other: 1}, value: 'root'});
  });

  it('keeps data when a direct field is absent', () => {
    const data = {value: 'root'};
    deleteVariable(data, 'missing');
    expect(data).toEqual({value: 'root'});
  });

  it('keeps an unrelated root field when only the nested leaf is absent', () => {
    const data = {group: {other: 1}, value: 'root'};
    deleteVariable(data, 'group.value');
    expect(data).toEqual({group: {other: 1}, value: 'root'});
  });

  it('allows a successful nested deletion to be repeated', () => {
    const data = {group: {value: 'remove', other: 1}, value: 'root'};
    deleteVariable(data, 'group.value');
    deleteVariable(data, 'group.value');
    expect(data).toEqual({group: {other: 1}, value: 'root'});
  });

  it('does not delete a field owned only by the prototype', () => {
    const prototype = {value: 'inherited'};
    const data = Object.create(prototype);
    deleteVariable(data, 'value');
    expect(Object.prototype.hasOwnProperty.call(data, 'value')).toBe(false);
    expect(prototype.value).toBe('inherited');
  });

  it('retains the existing exception for a truthy non-object parent', () => {
    const data = {group: 'not an object', value: 'root'};
    expect(() => deleteVariable(data, 'group.value')).toThrow(
      '目标路径不是纯对象，不能修改'
    );
    expect(data).toEqual({group: 'not an object', value: 'root'});
  });

  it('retains the existing empty-data guard', () => {
    expect(() =>
      deleteVariable(null as unknown as Record<string, unknown>, 'group.value')
    ).not.toThrow();
  });
});
