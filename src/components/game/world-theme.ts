import type { CSSProperties } from "react";
import { worldAsset, type WorldConfig } from "@/worlds";

export function worldThemeStyle(world: WorldConfig): CSSProperties {
  const ui = world.ui;
  return {
    "--fm-background": ui.background,
    "--fm-surface": ui.surface,
    "--fm-elevated": ui.elevated,
    "--fm-ink": ui.ink,
    "--fm-muted": ui.muted,
    "--fm-accent": ui.accent,
    "--fm-accent-ink": ui.accentInk,
    "--fm-border": ui.border,
    "--fm-success": ui.success,
    "--fm-danger": ui.danger,
    "--fm-radius": ui.radius,
    "--fm-border-width": ui.borderWidth,
    "--fm-font": ui.fontFamily,
    "--fm-frame": ui.frame ? `url("${worldAsset(world, ui.frame)}")` : "none",
    "--hp": ui.danger,
  } as CSSProperties;
}
