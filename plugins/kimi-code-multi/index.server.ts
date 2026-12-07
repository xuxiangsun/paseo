import type { PluginServerContext } from "@getpaseo/plugin/server";
import { createKimiCodeProvider } from "./server/provider.js";

/**
 * Plugin entry point. Registers the single Kimi Code provider only; this plugin
 * deliberately does not register or modify any usage source.
 */
export default function contribute(server: PluginServerContext) {
  const provider = createKimiCodeProvider();
  server.registerProvider(provider);
  return async () => {
    await provider.dispose();
  };
}
