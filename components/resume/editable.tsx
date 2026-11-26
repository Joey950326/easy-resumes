import type { HTMLAttributes, ReactNode } from "react";

type EditableProps = HTMLAttributes<HTMLElement> & {
  as?: keyof HTMLElementTagNameMap;
  children: ReactNode;
};

export function Editable({
  as: Tag = "div",
  children,
  suppressContentEditableWarning = true,
  spellCheck = false,
  ...props
}: EditableProps) {
  return (
    <Tag
      contentEditable
      spellCheck={spellCheck}
      suppressContentEditableWarning={suppressContentEditableWarning}
      {...props}
    >
      {children}
    </Tag>
  );
}