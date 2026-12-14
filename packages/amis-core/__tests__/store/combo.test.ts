import {RendererStore} from '../../src/store/index';
import {ComboStore, IComboStore} from '../../src/store/combo';
import {FormStore, IFormStore} from '../../src/store/form';
import {FormItemStore, IFormItemStore} from '../../src/store/formItem';

function createComboWithUniqueItems(options: {
  creatable?: boolean;
  maxLength?: number;
  selectedValues: string[];
  optionValues: string[];
}) {
  const root = RendererStore.create({});
  const combo = root.addStore({
    id: 'combo-1',
    path: '/combo',
    storeType: ComboStore.name
  }) as IComboStore;

  combo.config({
    multiple: true,
    maxLength: options.maxLength ?? 0,
    length: options.selectedValues.length
  });

  const normalizedOptions = options.optionValues.map(v => ({
    label: v,
    value: v
  }));

  options.selectedValues.forEach((val, idx) => {
    const form = root.addStore({
      id: `form-${idx}`,
      path: `/combo/${idx}`,
      storeType: FormStore.name,
      parentId: combo.id
    }) as IFormStore;
    combo.addForm(form);

    const item = root.addStore({
      id: `item-${idx}`,
      path: `/combo/${idx}/key`,
      storeType: FormItemStore.name,
      parentId: form.id,
      name: 'key'
    }) as IFormItemStore;

    item.config({
      name: 'key',
      unique: true,
      creatable: options.creatable ?? false
    });
    combo.bindUniuqueItem(item);
    item.changeTmpValue(val, 'initialValue');
    item.setOptions(normalizedOptions);
  });

  return {root, combo};
}

describe('ComboStore.addable with unique and creatable', () => {
  it('returns false when unique non-creatable options are exhausted', () => {
    const {combo} = createComboWithUniqueItems({
      creatable: false,
      optionValues: ['a', 'b'],
      selectedValues: ['a', 'b']
    });
    expect(combo.addable).toBe(false);
  });

  it('returns true when unique item is creatable even if selected count >= option count', () => {
    const {combo} = createComboWithUniqueItems({
      creatable: true,
      optionValues: ['a', 'b'],
      selectedValues: ['a', 'b']
    });
    expect(combo.addable).toBe(true);
  });

  it('still respects explicit maxLength even when unique item is creatable', () => {
    const {combo} = createComboWithUniqueItems({
      creatable: true,
      maxLength: 2,
      optionValues: ['a', 'b'],
      selectedValues: ['a', 'b']
    });
    expect(combo.addable).toBe(false);
  });

  it('returns true when unique non-creatable options are not yet exhausted', () => {
    const {combo} = createComboWithUniqueItems({
      creatable: false,
      optionValues: ['a', 'b'],
      selectedValues: ['a']
    });
    expect(combo.addable).toBe(true);
  });

  it('reactively updates addable when creatable config changes', () => {
    const {combo} = createComboWithUniqueItems({
      creatable: true,
      optionValues: ['a', 'b'],
      selectedValues: ['a', 'b']
    });
    expect(combo.addable).toBe(true);

    combo.forms.forEach(form => {
      form.items.forEach(item => item.config({creatable: false}));
    });
    expect(combo.addable).toBe(false);
  });

  it('still caps addable when another unique non-creatable group is full', () => {
    const {root, combo} = createComboWithUniqueItems({
      creatable: true,
      optionValues: ['a', 'b'],
      selectedValues: ['a', 'b']
    });

    const catOptions = [
      {label: 'X', value: 'x'},
      {label: 'Y', value: 'y'}
    ];
    combo.forms.forEach((form, idx) => {
      const catItem = root.addStore({
        id: `cat-${idx}`,
        path: `/combo/${idx}/cat`,
        storeType: FormItemStore.name,
        parentId: form.id,
        name: 'cat'
      }) as IFormItemStore;
      catItem.config({
        name: 'cat',
        unique: true,
        creatable: false
      });
      combo.bindUniuqueItem(catItem);
      catItem.changeTmpValue(idx === 0 ? 'x' : 'y', 'initialValue');
      catItem.setOptions(catOptions);
    });

    expect(combo.addable).toBe(false);
  });
});
