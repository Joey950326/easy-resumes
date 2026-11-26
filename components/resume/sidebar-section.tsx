"use client";

import { useEffect, useRef, useState } from "react";

import { ContactIconSlot } from "@/components/resume/contact-icon-slot";
import { EmploymentStatusIcon } from "@/components/resume/employment-status-icon";
import { ContactLink } from "@/components/resume/contact-link";
import { DeleteJobHint } from "@/components/resume/delete-job-hint";
import { DeleteRowHint } from "@/components/resume/delete-row-hint";
import { ResumeAddButton } from "@/components/resume/resume-add-button";
import { Editable } from "@/components/resume/editable";
import {
  type ContactLinkItem,
  type ContactPresetKey,
  presetToContactLink,
} from "@/lib/resume/contact-presets";
import { nextResumeEditorId } from "@/lib/resume/editor-id";

const INITIAL_EXTRA_LINKS: ContactLinkItem[] = [
  {
    id: "link-seed-website",
    icon: { kind: "emoji", emoji: "🌐" },
    label: "个人网站",
    href: "https://yourwebsite.com",
  },
  {
    id: "link-seed-github",
    icon: { kind: "github" },
    label: "GitHub",
    href: "https://github.com/yourname",
  },
  {
    id: "link-seed-linkedin",
    icon: { kind: "linkedin" },
    label: "LinkedIn",
    href: "https://linkedin.com/in/yourname",
  },
];

const MENU_ITEMS: { preset: ContactPresetKey | "custom"; label: string }[] = [
  { preset: "website", label: "个人网站" },
  { preset: "github", label: "github" },
  { preset: "leetcode", label: "leetcode" },
  { preset: "linkedin", label: "Linkedin" },
  { preset: "upwork", label: "upwork" },
  { preset: "custom", label: "自定义" },
];

function ContactLinkRow({
  item,
  onHrefChange,
  onRemove,
}: {
  item: ContactLinkItem;
  onHrefChange: (id: string, href: string) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <p className="sidebar-info-row contact-row">
      <ContactIconSlot icon={item.icon} />
      <span className="sidebar-info-body">
        <ContactLink href={item.href} onHrefChange={(href) => onHrefChange(item.id, href)}>
          {item.label}
        </ContactLink>
        <DeleteRowHint
          className="delete-row-hint row-action-hint"
          title="删除该行"
          aria-label="删除该行"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onRemove(item.id);
          }}
        />
      </span>
    </p>
  );
}

function ContactTagAdd({ onAdd }: { onAdd: (preset: ContactPresetKey | "custom") => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onDocumentClick(ev: MouseEvent) {
      if (!rootRef.current?.contains(ev.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("click", onDocumentClick);
    return () => document.removeEventListener("click", onDocumentClick);
  }, []);

  return (
    <div className="contact-tag-add" id="contactTagAdd" ref={rootRef}>
      <ResumeAddButton
        surface="sidebar"
        id="addContactTagBtn"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
      >
        + 增加标签
      </ResumeAddButton>
      <ul className={`contact-tag-menu${open ? " open" : ""}`} id="contactTagMenu" role="menu">
        {MENU_ITEMS.map((item) => (
          <li
            key={item.preset}
            role="menuitem"
            data-preset={item.preset}
            onClick={(e) => {
              e.stopPropagation();
              onAdd(item.preset);
              setOpen(false);
            }}
          >
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SidebarSection() {
  const [emailHref, setEmailHref] = useState("mailto:your.email@gmail.com");
  const [extraLinks, setExtraLinks] = useState<ContactLinkItem[]>(INITIAL_EXTRA_LINKS);

  function updateLinkHref(id: string, href: string) {
    setExtraLinks((prev) => prev.map((link) => (link.id === id ? { ...link, href } : link)));
  }

  function removeLink(id: string) {
    setExtraLinks((prev) => prev.filter((link) => link.id !== id));
  }

  function appendContactTag(presetKey: ContactPresetKey | "custom") {
    if (presetKey === "custom") {
      const label = window.prompt("显示名称：", "自定义链接");
      if (label === null || !label.trim()) return;
      const href = window.prompt("链接地址：", "https://");
      if (href === null || !href.trim()) return;
      setExtraLinks((prev) => [
        ...prev,
        {
          id: nextResumeEditorId("link"),
          icon: { kind: "emoji", emoji: "🔗" },
          label: label.trim(),
          href: href.trim(),
        },
      ]);
      return;
    }

    const preset = presetToContactLink(presetKey);
    setExtraLinks((prev) => [
      ...prev,
      {
        id: nextResumeEditorId("link"),
        ...preset,
      },
    ]);
  }

  return (
    <div className="sidebar">
      <h3>个人信息</h3>
      <p className="sidebar-info-row" id="sidebar-location">
        <span className="sidebar-info-icon" aria-hidden="true">
          📍
        </span>
        <Editable as="span" className="sidebar-info-body">
          上海
        </Editable>
      </p>
      <p className="sidebar-info-row employment-status-row">
        <span className="sidebar-info-icon employment-status-icon" aria-hidden="true">
          <EmploymentStatusIcon />
        </span>
        <Editable
          as="span"
          className="sidebar-info-body"
          id="employmentStatusTag"
          spellCheck={false}
          onBlur={(e) => {
            const el = e.currentTarget;
            if (!el.textContent?.trim()) {
              el.textContent = "在职";
            }
          }}
        >
          在职
        </Editable>
      </p>
      <p className="sidebar-info-row contact-row" data-no-delete="true">
        <span className="sidebar-info-icon" aria-hidden="true">
          ✉️
        </span>
        <span className="sidebar-info-body">
          <ContactLink href={emailHref} onHrefChange={setEmailHref} linkType="email">
            your.email@gmail.com
          </ContactLink>
        </span>
      </p>
      <p className="sidebar-info-row">
        <span className="sidebar-info-icon" aria-hidden="true">
          📞
        </span>
        <Editable as="span" className="sidebar-info-body">
          138****1234
        </Editable>
      </p>
      <div id="contact-link-rows">
        {extraLinks.map((item) => (
          <ContactLinkRow key={item.id} item={item} onHrefChange={updateLinkHref} onRemove={removeLink} />
        ))}
      </div>

      <ContactTagAdd onAdd={appendContactTag} />

      <h3 style={{ marginTop: 28 }}>教育经历</h3>
      <div id="education-list">
        <div className="education-item">
          <div className="education-item-header">
            <Editable as="p" className="edu-title">
              学士
            </Editable>
            <DeleteJobHint
              target="delete-education-hint"
              title="删除此教育经历"
              aria-label="删除此教育经历"
            />
          </div>
          <Editable as="p" className="edu-school">
            大学名称 计算机科学与技术
          </Editable>
          <Editable as="p" className="edu-period" style={{ color: "#ddd" }}>
            2006/09 - 2010/07
          </Editable>
        </div>
      </div>
      <ResumeAddButton surface="sidebar" className="add-education-btn" type="button">
        + 增加教育经历
      </ResumeAddButton>
    </div>
  );
}