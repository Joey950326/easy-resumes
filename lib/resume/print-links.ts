type AnchorSnapshot = {
  el: HTMLAnchorElement;
  contentEditable: string | null;
  href: string | null;
  text: string | null;
};

/** Normalize sidebar / contact anchors so Chrome print-to-PDF emits link annotations. */
export function normalizePrintLinkHref(anchor: HTMLAnchorElement): string | null {
  let href = anchor.getAttribute("href")?.trim() ?? "";
  const text = anchor.textContent?.trim() ?? "";

  if (anchor.dataset.urlEditing === "1") {
    const draft = text || href;
    if (draft) href = draft;
    anchor.classList.remove("contact-link-editing-url");
    anchor.removeAttribute("title");
    delete anchor.dataset.urlEditing;
    delete anchor.dataset.savedLabel;
  }

  if (anchor.dataset.type === "email") {
    const email = (text || href.replace(/^mailto:/i, "")).trim();
    if (email.includes("@")) {
      href = `mailto:${email.replace(/^mailto:/i, "")}`;
      anchor.textContent = email.replace(/^mailto:/i, "");
    }
  } else if (!href && text) {
    href = text;
  }

  if (!href || href === "#" || /^javascript:/i.test(href)) {
    return null;
  }

  if (
    anchor.dataset.type !== "email" &&
    !/^https?:\/\//i.test(href) &&
    !/^mailto:/i.test(href) &&
    !/^tel:/i.test(href)
  ) {
    href = `https://${href}`;
  }

  return href;
}

/**
 * Drop contenteditable on print anchors (Chromium often omits PDF links otherwise).
 * Returns restore callback for afterprint.
 */
export function applyPrintLinkPrepare(): (() => void) | null {
  const container = document.getElementById("resume-container");
  if (!container) return null;

  const snapshots: AnchorSnapshot[] = [];

  container.querySelectorAll("a[href]").forEach((node) => {
    if (!(node instanceof HTMLAnchorElement)) return;

    snapshots.push({
      el: node,
      contentEditable: node.getAttribute("contenteditable"),
      href: node.getAttribute("href"),
      text: node.textContent,
    });

    const href = normalizePrintLinkHref(node);
    if (href) {
      node.setAttribute("href", href);
    }
    node.removeAttribute("contenteditable");
  });

  return () => {
    snapshots.forEach(({ el, contentEditable, href, text }) => {
      if (text != null) el.textContent = text;
      if (href != null) el.setAttribute("href", href);
      else el.removeAttribute("href");
      if (contentEditable != null) el.setAttribute("contenteditable", contentEditable);
      else el.removeAttribute("contenteditable");
    });
  };
}