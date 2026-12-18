import { EnvironmentId, ThreadId } from "@t3tools/contracts";
import { afterEach, expect, it, vi } from "vite-plus/test";

import { render } from "../../test/render";
import { DesktopThreadHandoff } from "./DesktopThreadHandoff";

const threadRef = {
  environmentId: EnvironmentId.make("remote"),
  threadId: ThreadId.make("mcp:42"),
};

afterEach(() => {
  localStorage.removeItem("t3code:stay-in-browser-for-threads");
  vi.unstubAllGlobals();
});

it("offers the current thread and remembers dismissal across mounts", async () => {
  await using first = await render(<DesktopThreadHandoff threadRef={threadRef} />);
  expect(first.getByRole("link", { name: "Open in T3 Code (Beta)" }).element().getAttribute("href")).toBe(
    "t3code://threads/remote/mcp%3A42",
  );
  await first.getByRole("button", { name: "Don't show this again" }).click();
  expect(first.container.querySelector("a")).toBeNull();
  await first.unmount();
  await using next = await render(<DesktopThreadHandoff threadRef={threadRef} />);
  expect(next.container.querySelector("a")).toBeNull();
});

it("omits the handoff inside desktop", async () => {
  vi.stubGlobal("desktopBridge", {});
  await using screen = await render(<DesktopThreadHandoff threadRef={threadRef} />);
  expect(screen.container.querySelector("a")).toBeNull();
});

it("omits the handoff on a phone", async () => {
  using _agent = vi.spyOn(navigator, "userAgent", "get").mockReturnValue("iPhone");
  await using screen = await render(<DesktopThreadHandoff threadRef={threadRef} />);
  expect(screen.container.querySelector("a")).toBeNull();
});
