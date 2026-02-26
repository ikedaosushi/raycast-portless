import { Action, ActionPanel, Color, Icon, List, open, showToast, Toast } from "@raycast/api";
import { useEffect, useState } from "react";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

interface RouteMapping {
  hostname: string;
  port: number;
  pid: number;
}

interface ProxyInfo {
  dir: string;
  port: number;
  tls: boolean;
}

const USER_STATE_DIR = path.join(os.homedir(), ".portless");
const SYSTEM_STATE_DIR = "/tmp/portless";

function readPortFromDir(dir: string): number | null {
  try {
    const raw = fs.readFileSync(path.join(dir, "proxy.port"), "utf-8").trim();
    const port = parseInt(raw, 10);
    return isNaN(port) ? null : port;
  } catch {
    return null;
  }
}

function readTlsMarker(dir: string): boolean {
  try {
    fs.readFileSync(path.join(dir, "proxy.tls"), "utf-8");
    return true;
  } catch {
    return false;
  }
}

function loadRoutesFromDir(dir: string): RouteMapping[] {
  try {
    const raw = fs.readFileSync(path.join(dir, "routes.json"), "utf-8");
    const routes = JSON.parse(raw) as RouteMapping[];
    return routes.filter((r) => {
      try {
        process.kill(r.pid, 0);
        return true;
      } catch {
        return false;
      }
    });
  } catch {
    return [];
  }
}

function detectProxyInfo(): ProxyInfo | null {
  const userPort = readPortFromDir(USER_STATE_DIR);
  if (userPort !== null) {
    return { dir: USER_STATE_DIR, port: userPort, tls: readTlsMarker(USER_STATE_DIR) };
  }
  const systemPort = readPortFromDir(SYSTEM_STATE_DIR);
  if (systemPort !== null) {
    return { dir: SYSTEM_STATE_DIR, port: systemPort, tls: readTlsMarker(SYSTEM_STATE_DIR) };
  }
  return null;
}

function formatUrl(hostname: string, proxyPort: number, tls: boolean): string {
  const protocol = tls ? "https" : "http";
  const defaultPort = tls ? 443 : 80;
  if (proxyPort === defaultPort) {
    return `${protocol}://${hostname}`;
  }
  return `${protocol}://${hostname}:${proxyPort}`;
}

export default function Command() {
  const [routes, setRoutes] = useState<RouteMapping[]>([]);
  const [proxyInfo, setProxyInfo] = useState<ProxyInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  function refresh() {
    setIsLoading(true);
    const info = detectProxyInfo();
    setProxyInfo(info);
    if (info) {
      setRoutes(loadRoutesFromDir(info.dir));
    } else {
      setRoutes([]);
    }
    setIsLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  if (!proxyInfo && !isLoading) {
    return (
      <List isLoading={false}>
        <List.EmptyView
          icon={Icon.ExclamationMark}
          title="Portless is not running"
          description="Start portless with: portless start"
        />
      </List>
    );
  }

  return (
    <List
      isLoading={isLoading}
      navigationTitle="Portless Routes"
      searchBarPlaceholder="Search routes..."
    >
      {routes.length === 0 && !isLoading ? (
        <List.EmptyView
          icon={Icon.Globe}
          title="No active routes"
          description="Add a route with: portless add <name> <port>"
        />
      ) : (
        routes.map((route) => {
          const url = formatUrl(route.hostname, proxyInfo!.port, proxyInfo!.tls);
          return (
            <List.Item
              key={route.hostname}
              icon={proxyInfo?.tls ? { source: Icon.LockUnlocked, tintColor: Color.Green } : Icon.Globe}
              title={route.hostname}
              subtitle={`→ localhost:${route.port}`}
              accessories={[
                { text: url, tooltip: "Click to open in browser" },
                { icon: Icon.CircleFilled, tintColor: Color.Green, tooltip: `PID: ${route.pid}` },
              ]}
              actions={
                <ActionPanel>
                  <Action
                    title="Open in Browser"
                    icon={Icon.Globe}
                    onAction={async () => {
                      await open(url);
                      await showToast({ style: Toast.Style.Success, title: "Opened", message: url });
                    }}
                  />
                  <Action.CopyToClipboard
                    title="Copy URL"
                    content={url}
                    shortcut={{ modifiers: ["cmd"], key: "c" }}
                  />
                  <Action
                    title="Refresh"
                    icon={Icon.ArrowClockwise}
                    shortcut={{ modifiers: ["cmd"], key: "r" }}
                    onAction={refresh}
                  />
                </ActionPanel>
              }
            />
          );
        })
      )}
    </List>
  );
}
