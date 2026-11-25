"use client";

import { useCallback, useRef, useState } from "react";

type ContactLinkProps = {
  href: string;
  onHrefChange: (href: string) => void;
  linkType?: "email";
  children: string;
};

export function ContactLink({ href, onHrefChange, linkType, children }: ContactLinkProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const [urlEditing, setUrlEditing] = useState(false);
  const savedLabelRef = useRef("");

  const startInlineUrlEdit = useCallback(() => {
    const link = linkRef.current;
    if (!link) return;
    if (urlEditing) {
      link.focus();
      return;
    }
    savedLabelRef.current = link.textContent ?? "";
    link.textContent = href;
    link.classList.add("contact-link-editing-url");
    link.title = "编辑链接地址，Enter 确认，Esc 取消";
    setUrlEditing(true);
    link.focus();
    requestAnimationFrame(() => {
      const range = document.createRange();
      range.selectNodeContents(link);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    });
  }, [href, urlEditing]);

  const finishInlineUrlEdit = useCallback(() => {
    const link = linkRef.current;
    if (!link || !urlEditing) return;

    let url = link.textContent?.trim() ?? "";
    if (!url) {
      url = href;
    } else {
      onHrefChange(url);
    }

    const savedLabel = savedLabelRef.current;
    if (linkType === "email" && /^mailto:/i.test(url)) {
      link.textContent = url.replace(/^mailto:/i, "");
    } else {
      link.textContent = savedLabel || link.textContent;
    }

    link.classList.remove("contact-link-editing-url");
    link.removeAttribute("title");
    setUrlEditing(false);
  }, [href, linkType, onHrefChange, urlEditing]);

  const cancelInlineUrlEdit = useCallback(() => {
    const link = linkRef.current;
    if (!link || !urlEditing) return;
    link.textContent = savedLabelRef.current;
    link.classList.remove("contact-link-editing-url");
    link.removeAttribute("title");
    setUrlEditing(false);
  }, [urlEditing]);

  return (
    <>
      <a
        ref={linkRef}
        href={href}
        className="contact-link"
        contentEditable
        suppressContentEditableWarning
        target="_blank"
        rel="noopener noreferrer"
        data-type={linkType}
        onClick={(e) => {
          if (urlEditing) return;
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            if (href) {
              window.open(href, "_blank", "noopener,noreferrer");
            }
          } else {
            e.preventDefault();
            linkRef.current?.focus();
          }
        }}
        onDoubleClick={(e) => {
          e.preventDefault();
          startInlineUrlEdit();
        }}
        onBlur={() => {
          if (urlEditing) finishInlineUrlEdit();
        }}
        onKeyDown={(e) => {
          if (!urlEditing) return;
          if (e.key === "Enter") {
            e.preventDefault();
            linkRef.current?.blur();
          } else if (e.key === "Escape") {
            e.preventDefault();
            cancelInlineUrlEdit();
            linkRef.current?.blur();
          }
        }}
      >
        {children}
      </a>
      <button
        type="button"
        className="edit-url-hint row-action-hint"
        title="在原字段编辑网址"
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          startInlineUrlEdit();
        }}
      >
        ✏️
      </button>
    </>
  );
}