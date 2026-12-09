import React = require('react');
import {render, act, cleanup} from '@testing-library/react';
import OverflowTpl from '../../src/components/OverflowTpl';

type ResizeCallback = (entries: any[]) => void;

let resizeCallbacks: ResizeCallback[] = [];
const originalResizeObserver = (global as any).ResizeObserver;

beforeEach(() => {
  resizeCallbacks = [];
  (global as any).ResizeObserver = class {
    constructor(cb: ResizeCallback) {
      resizeCallbacks.push(cb);
    }
    observe() {}
    disconnect() {}
  };
});

afterEach(() => {
  cleanup();
  (global as any).ResizeObserver = originalResizeObserver;
});

function setSize(
  el: Element,
  size: {
    scrollWidth: number;
    clientWidth: number;
    scrollHeight: number;
    clientHeight: number;
  }
) {
  Object.entries(size).forEach(([key, value]) =>
    Object.defineProperty(el, key, {value, configurable: true})
  );
}

function resize(el: Element) {
  act(() => {
    resizeCallbacks.forEach(cb => cb([{target: el}]));
  });
}

test('Components:OverflowTpl shows the tooltip when the text overflows horizontally', () => {
  const {container} = render(<OverflowTpl>a long text</OverflowTpl>);
  const el = container.querySelector('.cxd-OverflowTpl')!;

  setSize(el, {
    scrollWidth: 200,
    clientWidth: 100,
    scrollHeight: 20,
    clientHeight: 20
  });
  resize(el);

  expect(container.querySelector('.cxd-OverflowTpl')).toHaveClass(
    'cxd-OverflowTpl--with-tooltip'
  );
});

test('Components:OverflowTpl shows the tooltip when the text overflows vertically', () => {
  const {container} = render(<OverflowTpl>a long text</OverflowTpl>);
  const el = container.querySelector('.cxd-OverflowTpl')!;

  // a multi-line clamp overflows in height only
  setSize(el, {
    scrollWidth: 100,
    clientWidth: 100,
    scrollHeight: 60,
    clientHeight: 20
  });
  resize(el);

  expect(container.querySelector('.cxd-OverflowTpl')).toHaveClass(
    'cxd-OverflowTpl--with-tooltip'
  );
});

test('Components:OverflowTpl has no tooltip when the text fits', () => {
  const {container} = render(<OverflowTpl>a long text</OverflowTpl>);
  const el = container.querySelector('.cxd-OverflowTpl')!;

  setSize(el, {
    scrollWidth: 100,
    clientWidth: 100,
    scrollHeight: 20,
    clientHeight: 20
  });
  resize(el);

  expect(container.querySelector('.cxd-OverflowTpl')).not.toHaveClass(
    'cxd-OverflowTpl--with-tooltip'
  );
});
