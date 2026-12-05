"use client";

import { useEffect, useState, useTransition } from "react";
import { removePushSubscription, savePushSubscription, sendTestPush } from "@/app/(app)/einstellungen/actions";
import { t } from "@/lib/i18n/de-CH";
import { Button, Notice } from "./ui";

type State = "loading" | "unsupported" | "ios-install" | "denied" | "off" | "on";

function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export function PushManager({ vapidKey }: { vapidKey: string }) {
  const [state, setState] = useState<State>("loading");
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    (async () => {
      const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true;
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !vapidKey) {
        setState(ios && !standalone ? "ios-install" : "unsupported");
        return;
      }
      if (Notification.permission === "denied") return setState("denied");
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      setState(sub ? "on" : "off");
    })().catch(() => setState("unsupported"));
  }, [vapidKey]);

  const enable = () =>
    start(async () => {
      setMsg(null);
      try {
        const permission = await Notification.requestPermission();
        if (permission !== "granted") return setState(permission === "denied" ? "denied" : "off");
        const reg = await navigator.serviceWorker.ready;
        const sub =
          (await reg.pushManager.getSubscription()) ??
          (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(vapidKey) }));
        const res = await savePushSubscription(JSON.parse(JSON.stringify(sub)));
        if (!res.ok) throw new Error();
        setState("on");
      } catch {
        setMsg({ tone: "error", text: t.errors.generic });
      }
    });

  const disable = () =>
    start(async () => {
      setMsg(null);
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await removePushSubscription(sub.endpoint);
        await sub.unsubscribe();
      }
      setState("off");
    });

  const test = () =>
    start(async () => {
      const res = await sendTestPush();
      setMsg(res.ok ? { tone: "success", text: t.settings.testSent } : { tone: "error", text: t.errors.generic });
    });

  return (
    <div className="flex flex-col gap-3">
      <p className="font-semibold">{t.settings.push}</p>
      {state === "loading" && <p className="text-ink-2">…</p>}
      {state === "unsupported" && <Notice>{t.settings.pushUnsupported}</Notice>}
      {state === "ios-install" && <Notice>{t.settings.pushIosHint}</Notice>}
      {state === "denied" && <Notice tone="error">{t.settings.pushDenied}</Notice>}
      {state === "off" && (
        <>
          <p className="text-ink-2">{t.settings.pushOff}</p>
          <Button onClick={enable} disabled={pending}>
            {t.settings.pushEnable}
          </Button>
        </>
      )}
      {state === "on" && (
        <>
          <p className="font-semibold text-ok">{t.settings.pushOn}</p>
          <Button variant="secondary" onClick={test} disabled={pending}>
            {t.settings.test}
          </Button>
          <Button variant="ghost" onClick={disable} disabled={pending}>
            {t.settings.pushDisable}
          </Button>
        </>
      )}
      <div aria-live="polite">{msg && <Notice tone={msg.tone}>{msg.text}</Notice>}</div>
    </div>
  );
}
