'use client';
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from '../../lib/icons.tsx';
import { search, type Searchable } from './search.ts';

export interface CommandItem extends Searchable {
  id: string;
  /** The heading it's listed under. */
  group?: string;
  /** A second line under the title. */
  detail?: ReactNode;
  icon?: ReactNode;
  /** Called when the item is chosen. */
  onSelect?: () => void;
}

export interface CommandMenuProps {
  /** Whether the menu is showing. */
  open: boolean;
  /**
   * Called when it should close, and by the shortcut when it should open.
   * @control none
   */
  onOpenChange: (open: boolean) => void;
  /** Everything that can be found. */
  items: readonly CommandItem[];
  /**
   * Called with the chosen item, after its own `onSelect`.
   * @control none
   */
  onSelect?: (item: CommandItem) => void;
  /** Ids to offer before anything is typed. The first items, unless you say otherwise. */
  suggested?: readonly string[];
  /**
   * The name of the search box.
   * @default Search
   */
  label?: string;
  /**
   * Shown in the empty search box.
   * @default Search
   */
  placeholder?: string;
  /** Shown when nothing is found. */
  empty?: ReactNode;
  /**
   * Opens on Ctrl+K and Command+K.
   * @default true
   */
  shortcut?: boolean;
  /** A line at the bottom of the menu. */
  footer?: ReactNode;
}

export function CommandMenu({
  open,
  onOpenChange,
  items,
  onSelect,
  suggested,
  label = 'Search',
  placeholder = 'Search',
  empty = 'Nothing matches that. Try fewer or shorter words.',
  shortcut = true,
  footer,
}: CommandMenuProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const late = useDeferredValue(query);

  const found = useMemo(() => {
    if (late.trim()) return search(items, late, 24);
    if (!suggested) return items.slice(0, 8);
    const byId = new Map(items.map((item) => [item.id, item]));
    return suggested.map((s) => byId.get(s)).filter((item): item is CommandItem => Boolean(item));
  }, [items, late, suggested]);

  // Results are ranked across groups, and groups come in the order of their best result.
  const groups = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    for (const item of found) map.set(item.group ?? '', [...(map.get(item.group ?? '') ?? []), item]);
    return [...map];
  }, [found]);
  const flat = useMemo(() => groups.flatMap(([, rows]) => rows), [groups]);

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [shortcut, open, onOpenChange]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal?.();
      setQuery('');
      setActive(0);
      input.current?.focus();
    }
    if (!open && el.open) el.close();
  }, [open]);

  useEffect(() => setActive(0), [late]);
  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView?.({ block: 'nearest' });
  }, [active, flat]);

  const choose = (item: CommandItem | undefined) => {
    if (!item) return;
    onOpenChange(false);
    item.onSelect?.();
    onSelect?.(item);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const n = flat.length;
    if (event.key === 'ArrowDown') setActive((a) => (n ? (a + 1) % n : 0));
    else if (event.key === 'ArrowUp') setActive((a) => (n ? (a + n - 1) % n : 0));
    else if (event.key === 'Enter' && !event.nativeEvent.isComposing) choose(flat[active]);
    // Browsers would only empty the search box.
    else if (event.key === 'Escape') onOpenChange(false);
    else return;
    event.preventDefault();
  };
  return (
    <dialog
      ref={dialog}
      className="pw-command pw-raised"
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onOpenChange(false);
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onOpenChange(false);
      }}
    >
      {open && (
        <div className="pw-command-body" onKeyDown={onKeyDown}>
          <div className="pw-command-box">
            <Icon name="search" />
            <input
              ref={input}
              type="search"
              className="pw-field-input"
              role="combobox"
              aria-label={label}
              aria-expanded="true"
              aria-controls={`${id}-list`}
              aria-activedescendant={flat[active] ? `${id}-${active}` : undefined}
              aria-autocomplete="list"
              placeholder={placeholder}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <button type="button" className="pw-field-action" aria-label="Close search" onClick={() => onOpenChange(false)}>
              <Icon name="close" />
            </button>
          </div>
          <div ref={list} id={`${id}-list`} role="listbox" aria-label="Results" className="pw-command-list">
            {groups.map(([group, rows], g) => (
              <div key={group || g} role="group" aria-labelledby={group ? `${id}-g${g}` : undefined} aria-label={group ? undefined : 'Results'}>
                {group && (
                  <div id={`${id}-g${g}`} className="pw-command-group">
                    {group}
                  </div>
                )}
                {rows.map((item) => {
                  const at = flat.indexOf(item);
                  return (
                    <div
                      key={item.id}
                      id={`${id}-${at}`}
                      role="option"
                      aria-selected={at === active}
                      className="pw-command-item"
                      onPointerMove={() => at !== active && setActive(at)}
                      onClick={() => choose(item)}
                    >
                      {item.icon && <span className="pw-button-icon">{item.icon}</span>}
                      <span className="pw-list-text">
                        <span>{item.title}</span>
                        {item.detail && <span className="pw-field-hint">{item.detail}</span>}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          {!flat.length && (
            <p className="pw-command-empty" role="status">
              {empty}
            </p>
          )}
          {footer && <div className="pw-command-footer">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}
