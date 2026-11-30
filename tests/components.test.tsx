// @vitest-environment jsdom
import axe from 'axe-core';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement, createRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { hydrateRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { examples } from '../src/examples.ts';
import { manifest } from '../src/ai/manifest.data.ts';
import * as P from '../src/index.ts';

// jsdom has no layout, modals or popovers, so these stand in for them.
beforeEach(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
  };
  // jsdom hides popovers and has no way to open them, and what's hidden can't take focus.
  HTMLElement.prototype.showPopover ??= function (this: HTMLElement) {
    this.style.display = 'block';
  };
  HTMLElement.prototype.hidePopover ??= () => {};
  HTMLElement.prototype.setPointerCapture ??= () => {};
  HTMLElement.prototype.hasPointerCapture ??= () => false;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  act(() => P.toast.dismiss());
});

const all = manifest.components.flatMap((c) =>
  Object.entries(examples[c.slug]!).map(([name, Example]) => ({ id: `${c.name} ${name}`, Example, props: name === 'Playground' ? c.playground! : {} })),
);

describe.each(all)('$id', ({ Example, props }) => {
  it('renders on the server and matches in the browser, without warnings', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const html = renderToString(createElement(Example, props));
    const host = document.createElement('div');
    host.innerHTML = html;
    document.body.append(host);
    const root = await act(async () => hydrateRoot(host, createElement(Example, props)));
    expect(error.mock.calls.map((c) => String(c[0]).slice(0, 200))).toEqual([]);
    expect(html).not.toMatch(/class="[^"]*\b(undefined|null|false|NaN)\b/);
    await act(async () => root.unmount());
    host.remove();
    error.mockRestore();
  });

  it('has no accessibility problems that can be found without a browser', async () => {
    const { container } = render(createElement(Example, props));
    const { violations } = await axe.run(container, { rules: { region: { enabled: false }, 'color-contrast': { enabled: false }, 'heading-order': { enabled: false } } });
    expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html.slice(0, 160)}`)).toEqual([]);
  });
});

describe('what version 1 got wrong', () => {
  it('Switch tells the parent when it changes', () => {
    const onCheckedChange = vi.fn();
    const onChange = vi.fn();
    render(<P.Switch label="Night" onCheckedChange={onCheckedChange} onChange={onChange} />);
    fireEvent.click(screen.getByRole('switch'));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(onChange).toHaveBeenCalledOnce();
    expect(screen.getByRole<HTMLInputElement>('switch').checked).toBe(true);
  });

  it('TextField passes on what is typed', () => {
    const onValueChange = vi.fn();
    render(<P.TextField label="Name" onValueChange={onValueChange} />);
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Mara' } });
    expect(onValueChange).toHaveBeenCalledWith('Mara');
    expect(screen.getByLabelText<HTMLInputElement>('Name').value).toBe('Mara');
  });

  it('Button needs no handler, and a disabled link goes nowhere', () => {
    render(<P.Button>Go</P.Button>);
    fireEvent.click(screen.getByRole('button'));
    const { container } = render(<P.Button href="/x" disabled>Link</P.Button>);
    expect(container.querySelector('a')!.hasAttribute('href')).toBe(false);
  });

  it('Toast goes away by itself and says so', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<P.Toast title="Saved" duration={2} onClose={onClose} />);
    act(() => void vi.advanceTimersByTime(1900));
    expect(onClose).not.toHaveBeenCalled();
    act(() => void vi.advanceTimersByTime(200));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('IconButton is a button', () => {
    const onClick = vi.fn();
    render(<P.IconButton label="Add" icon="+" onClick={onClick} />);
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('behavior', () => {
  it('controlled values stay with the parent', () => {
    render(<P.Switch label="Locked" checked={false} />);
    fireEvent.click(screen.getByRole('switch'));
    expect(screen.getByRole<HTMLInputElement>('switch').checked).toBe(false);
  });

  it('a loading button keeps its name and refuses clicks', () => {
    const onClick = vi.fn();
    render(<P.Button loading onClick={onClick}>Save</P.Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(button.getAttribute('aria-busy')).toBe('true');
  });

  it('a loading submit button does not submit', () => {
    const onSubmit = vi.fn((e: { preventDefault(): void }) => e.preventDefault());
    render(<form onSubmit={onSubmit}><P.Button type="submit" loading>Send</P.Button></form>);
    fireEvent.click(screen.getByRole('button'));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('render keeps the element, its props and its children', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<P.Button ref={ref} className="a" render={<a href="/docs" className="b" />}>Docs</P.Button>);
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link.getAttribute('href')).toBe('/docs');
    expect(link.className).toContain('a');
    expect(link.className).toContain('b');
    expect(link.hasAttribute('type')).toBe(false);
    expect(ref.current).toBe(link);
  });

  it('NumberField keeps numbers inside its limits', () => {
    const onValueChange = vi.fn();
    render(<P.NumberField label="Guests" defaultValue={2} min={1} max={4} onValueChange={onValueChange} />);
    const input = screen.getByRole<HTMLInputElement>('spinbutton');
    fireEvent.change(input, { target: { value: '40' } });
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.blur(input);
    expect(onValueChange).toHaveBeenLastCalledWith(4);
    fireEvent.change(input, { target: { value: 'abc' } });
    fireEvent.blur(input);
    expect(input.value).toBe('4');
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Increase' }).disabled).toBe(true);
  });

  it('NumberField steps without rounding errors', () => {
    const onValueChange = vi.fn();
    render(<P.NumberField label="Dose" defaultValue={0.1} step={0.1} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Increase' }));
    fireEvent.click(screen.getByRole('button', { name: 'Increase' }));
    expect(onValueChange).toHaveBeenLastCalledWith(0.3);
  });

  it('ColorField only reports colors', () => {
    const onValueChange = vi.fn();
    render(<P.ColorField label="Base" defaultValue="#ffffff" onValueChange={onValueChange} />);
    const input = screen.getByLabelText<HTMLInputElement>('Base');
    fireEvent.change(input, { target: { value: 'nonsense' } });
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: '#1a2b3c' } });
    expect(onValueChange).toHaveBeenCalledWith('#1a2b3c');
    fireEvent.change(input, { target: { value: 'oops' } });
    fireEvent.blur(input);
    expect(input.value).toBe('#1a2b3c');
  });

  it('Dial turns from the keyboard and stops at the end', () => {
    const onValueChange = vi.fn();
    render(<P.Dial label="Level" min={0} max={10} defaultValue={9} onValueChange={onValueChange} />);
    const dial = screen.getByRole('slider', { name: 'Level' });
    fireEvent.keyDown(dial, { key: 'ArrowUp' });
    fireEvent.keyDown(dial, { key: 'ArrowUp' });
    expect(onValueChange.mock.calls).toEqual([[10]]);
    fireEvent.keyDown(dial, { key: 'Home' });
    expect(dial.getAttribute('aria-valuenow')).toBe('0');
  });

  it('an endless Dial comes back round', () => {
    const onValueChange = vi.fn();
    render(<P.Dial endless label="Light" min={-180} max={180} defaultValue={179} onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' });
    expect(onValueChange).toHaveBeenLastCalledWith(-180);
    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowLeft' });
    expect(onValueChange).toHaveBeenLastCalledWith(179);
  });

  it('Tabs move with the arrow keys and skip what is unavailable', () => {
    render(<P.Tabs label="t" items={[{ value: 'a', label: 'A', content: 'one' }, { value: 'b', label: 'B', disabled: true }, { value: 'c', label: 'C', content: 'three' }]} />);
    fireEvent.keyDown(screen.getByRole('tab', { name: 'A' }), { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: 'C' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tabpanel').textContent).toBe('three');
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'C' }));
  });

  it('Menu opens, moves, chooses and gives focus back', () => {
    const onSelect = vi.fn();
    render(<P.Menu label="m" trigger={<P.Button>More</P.Button>} items={[{ label: 'Rename' }, { label: 'Off', disabled: true }, { label: 'Share', onSelect }]} />);
    const trigger = screen.getByRole('button', { name: 'More' });
    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement!.textContent).toBe('Rename');
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowDown' });
    expect(document.activeElement!.textContent).toBe('Share');
    fireEvent.keyDown(document.activeElement!, { key: 'r' });
    expect(document.activeElement!.textContent).toBe('Rename');
    fireEvent.click(screen.getByText('Share'));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('Dialog leaves closing to the parent', () => {
    const onClose = vi.fn();
    const { container } = render(<P.Dialog open onClose={onClose} heading="Sure?">body</P.Dialog>);
    const dialog = container.querySelector('dialog')!;
    expect(dialog.open).toBe(true);
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledTimes(2);
    expect(dialog.open).toBe(true);
  });

  it('a persistent Dialog ignores clicks outside', () => {
    const onClose = vi.fn();
    const { container } = render(<P.Dialog persistent open onClose={onClose} heading="Form">body</P.Dialog>);
    fireEvent.click(container.querySelector('dialog')!);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('CommandMenu searches and chooses from the keyboard', async () => {
    const onSelect = vi.fn();
    function Host() {
      const [open, setOpen] = useState(false);
      return <P.CommandMenu open={open} onOpenChange={setOpen} onSelect={onSelect} items={[{ id: 'a', title: 'New survey' }, { id: 'b', title: 'Settings', keywords: ['preferences'] }]} />;
    }
    render(<Host />);
    fireEvent.keyDown(document, { key: 'k', ctrlKey: true });
    const box = screen.getByRole('combobox');
    await act(async () => void fireEvent.change(box, { target: { value: 'prefrences' } }));
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Settings']);
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(onSelect.mock.calls[0]![0].id).toBe('b');
    expect(screen.queryByRole('combobox')).toBeNull();
  });

  it('toasts queue, replace each other by id, and pause while hovered', () => {
    vi.useFakeTimers();
    render(<P.Toaster limit={2} duration={3} />);
    act(() => void (P.toast('One'), P.toast('Two'), P.toast('Three')));
    expect(document.querySelectorAll('.pw-toast')).toHaveLength(2);
    act(() => void vi.advanceTimersByTime(3100));
    expect(document.querySelector('.pw-toast')!.textContent).toContain('Three');
    act(() => void (P.toast.dismiss(), P.toast('Saving', { id: 's', duration: 0 }), P.toast('Saved', { id: 's' })));
    expect([...document.querySelectorAll('.pw-toast')].map((t) => t.textContent)).toEqual(['Saved']);
    fireEvent.pointerEnter(document.querySelector('.pw-toast')!);
    act(() => void vi.advanceTimersByTime(20_000));
    expect(document.querySelectorAll('.pw-toast')).toHaveLength(1);
    fireEvent.pointerLeave(document.querySelector('.pw-toast')!);
    act(() => void vi.advanceTimersByTime(3100));
    expect(document.querySelectorAll('.pw-toast')).toHaveLength(0);
  });

  it('Pagination keeps its width while you move through it', () => {
    const widths = new Set<number>();
    for (let page = 1; page <= 20; page++) widths.add(P.pageRange(page, 20, 1).length);
    expect([...widths]).toEqual([7]);
    expect(P.pageRange(1, 20)).toEqual([1, 2, 3, 4, 5, 0, 20]);
    expect(P.pageRange(10, 20)).toEqual([1, 0, 9, 10, 11, 0, 20]);
    expect(P.pageRange(20, 20)).toEqual([1, 0, 16, 17, 18, 19, 20]);
    expect(P.pageRange(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it('Theme nests, passing on what it does not set', () => {
    const seen: unknown[] = [];
    const Probe = () => (seen.push(P.useTheme()), null);
    const { container } = render(<P.Theme base="#28233f" light={20}><P.Theme accent="#ffffff"><Probe /></P.Theme></P.Theme>);
    expect(seen[0]).toEqual({ base: '#28233f', light: 20, accent: '#ffffff' });
    const [outer, inner] = container.querySelectorAll<HTMLElement>('[data-pillow]');
    expect(outer!.dataset['pwScheme']).toBe('dark');
    expect(inner!.style.getPropertyValue('--pw-base')).toBe('');
  });

  it('SegmentedControl, RadioGroup, Checkbox and Select report what was chosen', () => {
    const seen: unknown[] = [];
    render(
      <>
        <P.SegmentedControl label="s" options={['A', 'B']} onValueChange={(v) => seen.push(v)} />
        <P.RadioGroup label="r" options={['C', 'D']} onValueChange={(v) => seen.push(v)} />
        <P.Checkbox label="E" onCheckedChange={(v) => seen.push(v)} />
        <P.Select label="Pick" options={['F', 'G']} onValueChange={(v) => seen.push(v)} />
      </>,
    );
    fireEvent.click(screen.getByRole('radio', { name: 'B' }));
    fireEvent.click(screen.getByRole('radio', { name: 'D' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'E' }));
    fireEvent.change(screen.getByLabelText('Pick'), { target: { value: 'G' } });
    expect(seen).toEqual(['B', 'D', true, 'G']);
  });
});
