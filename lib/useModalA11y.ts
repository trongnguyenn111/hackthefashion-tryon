"use client";

import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  'input:not([disabled]):not([type="hidden"])',
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "object",
  "embed",
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(",");

const SKIP_INERT_TAGS = new Set(["SCRIPT", "STYLE", "LINK", "META", "NOSCRIPT", "TEMPLATE"]);

interface InertRecord {
  count: number;
  origInert: boolean;
  origAriaHidden: string | null;
}

const inertRegistry = new WeakMap<HTMLElement, InertRecord>();
let scrollLockCount = 0;
let originalBodyOverflow = "";

function isElementVisible(el: HTMLElement): boolean {
  if (el.hasAttribute("disabled")) return false;
  if (el.closest("[inert]") || el.closest('[aria-hidden="true"]')) return false;
  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") return false;
  return el.getClientRects().length > 0;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const nodes = container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
  const out: HTMLElement[] = [];
  for (const el of nodes) {
    if (el.tabIndex < 0) continue;
    if (isElementVisible(el)) out.push(el);
  }
  return out;
}

function topLevelBodyChild(node: HTMLElement): HTMLElement | null {
  let cur: HTMLElement | null = node;
  while (cur && cur.parentElement && cur.parentElement !== document.body) {
    cur = cur.parentElement;
  }
  return cur && cur.parentElement === document.body ? cur : null;
}

function lockBackgroundSiblings(dialogContainer: HTMLElement): HTMLElement[] {
  const keepActive = topLevelBodyChild(dialogContainer);
  const locked: HTMLElement[] = [];

  for (const child of Array.from(document.body.children)) {
    if (!(child instanceof HTMLElement)) continue;
    if (child === dialogContainer || child === keepActive) continue;
    if (SKIP_INERT_TAGS.has(child.tagName)) continue;

    const existing = inertRegistry.get(child);
    if (existing) {
      existing.count += 1;
    } else {
      inertRegistry.set(child, {
        count: 1,
        origInert: child.inert,
        origAriaHidden: child.getAttribute("aria-hidden"),
      });
    }
    child.inert = true;
    child.setAttribute("aria-hidden", "true");
    locked.push(child);
  }

  return locked;
}

function unlockBackgroundSiblings(locked: HTMLElement[]) {
  for (const el of locked) {
    const rec = inertRegistry.get(el);
    if (!rec) continue;
    rec.count -= 1;
    if (rec.count <= 0) {
      inertRegistry.delete(el);
      el.inert = rec.origInert;
      if (rec.origAriaHidden === null) {
        el.removeAttribute("aria-hidden");
      } else {
        el.setAttribute("aria-hidden", rec.origAriaHidden);
      }
    }
  }
}

function lockBodyScroll() {
  if (scrollLockCount === 0) {
    originalBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  scrollLockCount += 1;
}

function unlockBodyScroll() {
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) {
    document.body.style.overflow = originalBodyOverflow;
  }
}

export interface UseModalA11yOptions {
  open: boolean;
  containerRef: RefObject<HTMLElement | null>;
  initialFocusRef?: RefObject<HTMLElement | null>;
  onClose: () => void;
}

/**
 * Full WAI-ARIA modal dialog behavior for portaled overlays:
 * - Marks all background siblings under document.body as `inert` + `aria-hidden="true"`
 * - Traps Tab / Shift+Tab and guards `focusin` inside the dialog container
 * - Closes on Escape
 * - Locks body scroll
 * - Restores background inert state BEFORE restoring focus to the triggering control
 */
export function useModalA11y({
  open,
  containerRef,
  initialFocusRef,
  onClose,
}: UseModalA11yOptions): void {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const container = containerRef.current;
    if (!container) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    container.inert = false;
    container.removeAttribute("aria-hidden");

    const lockedSiblings = lockBackgroundSiblings(container);
    lockBodyScroll();

    const initialTarget =
      (initialFocusRef?.current && isElementVisible(initialFocusRef.current)
        ? initialFocusRef.current
        : null) ??
      getFocusableElements(container)[0] ??
      container;
    initialTarget.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab") return;

      const dialog = containerRef.current;
      if (!dialog) return;
      const focusables = getFocusableElements(dialog);
      if (focusables.length === 0) {
        e.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;

      if (e.shiftKey) {
        if (!active || !dialog.contains(active) || active === first || active === dialog) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (!active || !dialog.contains(active) || active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    function onFocusIn(e: FocusEvent) {
      const dialog = containerRef.current;
      if (!dialog) return;
      const target = e.target;
      if (target instanceof Node && !dialog.contains(target)) {
        const focusables = getFocusableElements(dialog);
        (focusables[0] ?? dialog).focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      unlockBodyScroll();
      // Restore background inert/aria-hidden FIRST so focus() succeeds on the trigger element.
      unlockBackgroundSiblings(lockedSiblings);
      if (previouslyFocused && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      } else {
        document.getElementById("main")?.focus();
      }
    };
  }, [open, containerRef, initialFocusRef]);
}
