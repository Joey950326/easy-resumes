export type AppMessageOptions = {
  title?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
};

type AlertRequest = {
  kind: "alert";
  message: string;
  title: string;
  resolve: () => void;
};

type ConfirmRequest = {
  kind: "confirm";
  message: string;
  title: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive: boolean;
  resolve: (confirmed: boolean) => void;
};

export type AppMessageRequest = AlertRequest | ConfirmRequest;

type AppMessageBridge = {
  enqueue: (request: AppMessageRequest) => void;
};

let bridge: AppMessageBridge | null = null;

export function registerAppMessageBridge(next: AppMessageBridge) {
  bridge = next;
}

export function unregisterAppMessageBridge() {
  bridge = null;
}

export function appAlert(message: string, options?: AppMessageOptions): Promise<void> {
  return new Promise((resolve) => {
    if (!bridge) {
      window.alert(message);
      resolve();
      return;
    }
    bridge.enqueue({
      kind: "alert",
      message,
      title: options?.title ?? "提示",
      resolve,
    });
  });
}

export function appConfirm(message: string, options?: AppMessageOptions): Promise<boolean> {
  return new Promise((resolve) => {
    if (!bridge) {
      resolve(window.confirm(message));
      return;
    }
    bridge.enqueue({
      kind: "confirm",
      message,
      title: options?.title ?? "请确认",
      confirmLabel: options?.confirmLabel ?? "确定",
      cancelLabel: options?.cancelLabel ?? "取消",
      destructive: options?.destructive ?? false,
      resolve,
    });
  });
}