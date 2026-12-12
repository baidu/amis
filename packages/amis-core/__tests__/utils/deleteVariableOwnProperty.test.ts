import {destroy} from 'mobx-state-tree';
import {RendererStore, IFormStore} from '../../src/store';
import {deleteVariable} from '../../src/utils/helper';

describe('deleteVariable own property checks', () => {
  it.each(['stored value', false, 0])(
    'deletes a direct field when hasOwnProperty is %p',
    hasOwnProperty => {
      const data = {hasOwnProperty, value: 'remove', other: 'keep'};

      deleteVariable(data, 'value');

      expect(data).toEqual({hasOwnProperty, other: 'keep'});
    }
  );

  it.each(['stored value', false, 0])(
    'deletes a nested field when hasOwnProperty is %p',
    hasOwnProperty => {
      const group = {hasOwnProperty, value: 'remove', other: 'keep'};
      const data = {group, value: 'root'};

      deleteVariable(data, 'group.value');

      expect(data).toEqual({
        group: {hasOwnProperty, other: 'keep'},
        value: 'root'
      });
      expect(data.group).not.toBe(group);
      expect(group).toEqual({hasOwnProperty, value: 'remove', other: 'keep'});
    }
  );

  it.each(['stored value', false, 0])(
    'keeps data for an absent field when hasOwnProperty is %p',
    hasOwnProperty => {
      const data = {hasOwnProperty, other: 'keep'};

      deleteVariable(data, 'missing');

      expect(data).toEqual({hasOwnProperty, other: 'keep'});
    }
  );

  it('deletes an own field from a null-prototype dictionary', () => {
    const data = Object.assign(Object.create(null), {
      value: 'remove',
      other: 'keep'
    });

    deleteVariable(data, 'value');

    expect(data).toEqual({other: 'keep'});
    expect(Object.getPrototypeOf(data)).toBeNull();
  });

  it('deletes hasOwnProperty as an ordinary field', () => {
    const data = {hasOwnProperty: false, other: 'keep'};

    deleteVariable(data, 'hasOwnProperty');

    expect(data).toEqual({other: 'keep'});
  });

  it('deletes a nested hasOwnProperty field', () => {
    const data = {group: {hasOwnProperty: false, other: 'keep'}};

    deleteVariable(data, 'group.hasOwnProperty');

    expect(data).toEqual({group: {other: 'keep'}});
  });

  it('preserves literal dotted key precedence with a shadowed method', () => {
    const data = {
      'hasOwnProperty': 'stored value',
      'group.value': 'remove',
      'group': {value: 'nested'}
    };

    deleteVariable(data, 'group.value');

    expect(data).toEqual({
      hasOwnProperty: 'stored value',
      group: {value: 'nested'}
    });
  });

  it('keeps inherited fields', () => {
    const prototype = {value: 'inherited'};
    const data = Object.create(prototype);
    data.other = 'keep';

    deleteVariable(data, 'value');

    expect(Object.keys(data)).toEqual(['other']);
    expect(data.value).toBe('inherited');
    expect(prototype).toEqual({value: 'inherited'});
  });

  it('deletes an ordinary direct field', () => {
    const data = {value: 'remove', other: 'keep'};

    deleteVariable(data, 'value');

    expect(data).toEqual({other: 'keep'});
  });

  it('deletes an ordinary nested field', () => {
    const data = {group: {value: 'remove', other: 'keep'}};

    deleteVariable(data, 'group.value');

    expect(data).toEqual({group: {other: 'keep'}});
  });

  it('keeps an ordinary dictionary for an absent field', () => {
    const data = {other: 'keep'};

    deleteVariable(data, 'missing');

    expect(data).toEqual({other: 'keep'});
  });
});

describe('FormStore.deleteValueByName own property checks', () => {
  it.each(['stored value', false, 0])(
    'deletes a nested field when hasOwnProperty is %p',
    hasOwnProperty => {
      const renderer = RendererStore.create({});
      const form = renderer.addStore({
        id: `delete-own-property-${hasOwnProperty}`,
        path: 'form',
        storeType: 'FormStore',
        data: {group: {hasOwnProperty, value: 'remove', other: 'keep'}}
      }) as IFormStore;
      const previous = form.data;

      try {
        form.deleteValueByName('group.value');

        expect(form.data).toEqual({group: {hasOwnProperty, other: 'keep'}});
        expect(form.data.group).not.toBe(previous.group);
        expect(previous).toEqual({
          group: {hasOwnProperty, value: 'remove', other: 'keep'}
        });
      } finally {
        renderer.removeStore(form);
        destroy(renderer);
      }
    }
  );
});
