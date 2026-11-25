import type { HTMLAttributes, ReactNode } from "react";

type EditableProps = HTMLAttributes<HTMLElement> & {
  as?: keyof HTMLElementTagNameMap;
  children: ReactNode;
};

export function Editable({
  as: Tag = "div",
  children,
  suppressContentEditableWarning = true,
  ...props
}: EditableProps) {
  return (
    <Tag contentEditable suppressContentEditableWarning={suppressContentEditableWarning} {...props}>
      {children}
    </Tag>
  );
}