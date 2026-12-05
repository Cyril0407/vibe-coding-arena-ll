import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

const source = readFileSync(new URL("../../public/worlds/ambience-battle.js", import.meta.url), "utf8");

class TestStyle {
  left = "";
  top = "";
  width = "";
  transform = "";
  properties = new Map<string, string>();
  setProperty(name: string, value: string) { this.properties.set(name, value); }
}

class TestNode {
  className = "";
  dataset: Record<string, string> = {};
  style = new TestStyle();
  attributes = new Map<string, string>();
  children: TestNode[] = [];
  parent: TestNode | null = null;
  textContent = "";
  innerHTML = "";
  clientWidth = 390;
  clientHeight = 320;
  box = { left: 100, top: 200, width: 780, height: 640 };

  constructor(readonly tagName = "div") {}

  get classList() {
    const entries = () => this.className.split(/\s+/).filter(Boolean);
    return {
      add: (value: string) => { this.className = [...new Set([...entries(), value])].join(" "); },
      remove: (value: string) => { this.className = entries().filter((entry) => entry !== value).join(" "); },
      contains: (value: string) => entries().includes(value),
    };
  }

  appendChild(node: TestNode) { node.parent = this; this.children.push(node); return node; }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter((node) => node !== this); this.parent = null; }
  setAttribute(name: string, value: string) { this.attributes.set(name, value); }
  getBoundingClientRect() { return this.box; }

  matches(selector: string): boolean {
    return selector.split(",").some((option) => {
      const value = option.trim();
      if (value.startsWith(".")) return this.classList.contains(value.slice(1));
      if (value.startsWith("[role=")) return this.attributes.get("role") === value.slice(7, -2);
      return this.tagName === value;
    });
  }

  closest(selector: string): TestNode | null { return this.matches(selector) ? this : this.parent?.closest(selector) ?? null; }

  querySelectorAll(selector: string): TestNode[] {
    const descendants = this.children.flatMap((node): TestNode[] => [node, ...node.querySelectorAll("*")]);
    if (selector === "*") return descendants;
    return descendants.filter((node) => selector.split(",").some((option) => {
      const parts = option.trim().split(/\s+/);
      if (!node.matches(parts.pop()!)) return false;
      let ancestor = node.parent;
      for (const part of parts.reverse()) {
        while (ancestor && !ancestor.matches(part)) ancestor = ancestor.parent;
        if (!ancestor) return false;
        ancestor = ancestor.parent;
      }
      return true;
    }));
  }

  querySelector(selector: string): TestNode | null { return this.querySelectorAll(selector)[0] ?? null; }
}

function battle(world = "espace", options: { paused?: boolean; offscreen?: boolean; reduced?: boolean; hidden?: boolean } = {}) {
  const root = new TestNode();
  root.dataset.worldId = world;
  if (options.paused) root.className = "fm-motion-paused";
  if (options.offscreen) root.classList.add("fm-offscreen");
  const stage = root.appendChild(new TestNode());
  stage.className = "fm-battle-stage";
  const enemy = stage.appendChild(new TestNode("img"));
  enemy.className = "fm-enemy";
  enemy.box = { left: 300, top: 300, width: 256, height: 256 };
  const player = stage.appendChild(new TestNode("img"));
  player.className = "fm-player-back";
  player.box = { left: 600, top: 600, width: 160, height: 160 };
  const hearts = root.appendChild(new TestNode());
  hearts.className = "fm-demo-hearts";
  for (let index = 0; index < 5; index++) hearts.appendChild(new TestNode()).className = "fm-heart";
  const timers = new Map<number, () => void>();
  let nextTimer = 0;
  const context = {
    URL,
    FLAMEL_ASSET_BASE: "https://flamel.test/worlds/",
    document: { createElement: (tag: string) => new TestNode(tag), hidden: !!options.hidden },
    matchMedia: () => ({ matches: !!options.reduced }),
    setTimeout: (callback: () => void) => { timers.set(++nextTimer, callback); return nextTimer; },
    clearTimeout: (id: number) => timers.delete(id),
    FLAMEL_BATTLE: undefined as { play(root: TestNode, kind: string): void; reset(root: TestNode): void; destroy(root: TestNode): void } | undefined,
  };
  runInNewContext(source, context);
  if (!context.FLAMEL_BATTLE) throw new Error("Module de combat absent");
  return { root, stage, enemy, player, hearts, timers, api: context.FLAMEL_BATTLE };
}

describe("combats de vaisseaux", () => {
  it("tire du joueur vers l’ennemi en tenant compte du zoom et nettoie après l’impact", () => {
    const { api, root, stage, enemy, player, timers } = battle();
    api.play(root, "hit");
    expect(stage.querySelector(".fm-space-volley")?.style).toMatchObject({ left: "290px", top: "240px" });
    expect(stage.querySelector(".fm-space-impact")?.style).toMatchObject({ left: "164px", top: "114px" });
    expect(enemy.classList.contains("fm-battle-react")).toBe(true);
    expect(player.classList.contains("fm-battle-react")).toBe(false);
    expect(stage.querySelector(".fm-impact-slash")).toBeNull();
    expect(timers.size).toBe(1);
    [...timers.values()][0]();
    expect(stage.querySelector(".fm-space-volley")).toBeNull();
    expect(stage.querySelector(".fm-space-impact")).toBeNull();
    expect(enemy.classList.contains("fm-battle-react")).toBe(false);
  });

  it("fait riposter l’ennemi, retire un point de bouclier et restaure sans conserver d’effets", () => {
    const { api, root, stage, player, hearts, timers } = battle();
    api.play(root, "hurt");
    expect(stage.querySelector(".fm-space-volley")?.style).toMatchObject({ left: "164px", top: "114px" });
    expect(stage.querySelector(".fm-space-impact")?.style).toMatchObject({ left: "290px", top: "240px" });
    expect(player.classList.contains("fm-battle-react")).toBe(true);
    expect(hearts.querySelectorAll(".is-lost")).toHaveLength(1);
    expect(hearts.attributes.get("aria-label")).toBe("Bouclier : 4 sur 5");
    api.reset(root);
    expect(hearts.querySelectorAll(".is-lost")).toHaveLength(0);
    expect(hearts.attributes.get("aria-label")).toBe("Bouclier : 5 sur 5");
    expect(stage.querySelector(".fm-space-volley")).toBeNull();
    expect(root.querySelector(".fm-heart-burst")).toBeNull();
    expect(player.classList.contains("fm-battle-react")).toBe(false);
    expect(timers.size).toBe(0);
    api.play(root, "hit");
    api.destroy(root);
    expect(stage.querySelector(".fm-space-impact")).toBeNull();
    expect(root.querySelector(".fm-battle-status")).toBeNull();
    expect(timers.size).toBe(0);
  });

  it.each([{ paused: true }, { reduced: true }, { hidden: true }])("conserve le résultat sans animation avec %j", (options) => {
    const { api, root, stage, hearts, timers } = battle("espace", options);
    api.play(root, "hurt");
    expect(hearts.attributes.get("aria-label")).toBe("Bouclier : 4 sur 5");
    expect(root.querySelector(".fm-battle-status")?.textContent).toContain("bouclier");
    expect(stage.querySelector(".fm-space-volley")).toBeNull();
    expect(root.querySelector(".fm-heart-burst")).toBeNull();
    expect(timers.size).toBe(0);
  });

  it("garde l’impact habituel dans les autres univers", () => {
    const { api, root, stage } = battle("fantasy-toon");
    api.play(root, "hit");
    expect(stage.querySelector(".fm-impact-slash")).not.toBeNull();
    expect(stage.querySelector(".fm-space-volley")).toBeNull();
    expect(root.querySelector(".fm-battle-status")?.textContent).toContain("monstre");
  });
});

describe("combats navals pirates", () => {
  it("fait partir une salve du canon du joueur vers la coque adverse au bon endroit malgré le zoom", () => {
    const { api, root, stage, enemy, player, timers } = battle("pirate");
    api.play(root, "hit");
    const volley = stage.querySelector(".fm-naval-volley");
    const impact = stage.querySelector(".fm-naval-impact");
    expect(volley?.style).toMatchObject({ left: "268.4px", top: "260px" });
    expect(impact?.style).toMatchObject({ left: "180.64px", top: "146px" });
    expect(Number.parseFloat(volley?.style.properties.get("--shot-x") ?? "")).toBeCloseTo(-87.76);
    expect(Number.parseFloat(volley?.style.properties.get("--shot-y") ?? "")).toBe(-114);
    expect(volley?.querySelectorAll(".fm-naval-ball")).toHaveLength(3);
    expect(stage.querySelector(".fm-naval-muzzle")).not.toBeNull();
    expect(impact?.querySelectorAll(".fm-naval-spray")).toHaveLength(7);
    expect(enemy.classList.contains("fm-battle-react")).toBe(true);
    expect(player.classList.contains("fm-battle-react")).toBe(false);
    expect(root.querySelector(".fm-battle-status")?.textContent).toContain("salve de canon");
    expect(stage.querySelector(".fm-impact-slash")).toBeNull();
    expect(stage.querySelector(".fm-space-volley")).toBeNull();
    [...timers.values()][0]();
    expect(stage.querySelector(".fm-naval-volley")).toBeNull();
    expect(stage.querySelector(".fm-naval-muzzle")).toBeNull();
    expect(stage.querySelector(".fm-naval-impact")).toBeNull();
    expect(enemy.classList.contains("fm-battle-react")).toBe(false);
  });

  it("inverse la salve pendant la riposte et retire un point de coque", () => {
    const { api, root, stage, player, hearts } = battle("pirate");
    api.play(root, "hurt");
    const volley = stage.querySelector(".fm-naval-volley");
    expect(volley?.style).toMatchObject({ left: "198.56px", top: "146px" });
    expect(stage.querySelector(".fm-naval-impact")?.style).toMatchObject({ left: "279.6px", top: "260px" });
    expect(Number.parseFloat(volley?.style.properties.get("--shot-x") ?? "")).toBeCloseTo(81.04);
    expect(Number.parseFloat(volley?.style.properties.get("--shot-y") ?? "")).toBe(114);
    expect(player.classList.contains("fm-battle-react")).toBe(true);
    expect(hearts.querySelectorAll(".is-lost")).toHaveLength(1);
    expect(hearts.attributes.get("aria-label")).toBe("Coque : 4 sur 5");
    expect(root.querySelector(".fm-battle-status")?.textContent).toContain("coque perd un point");
  });

  it("arrête les pertes à zéro et répare la coque sans conserver de projectile ni minuterie", () => {
    const { api, root, stage, player, hearts, timers } = battle("pirate");
    for (let index = 0; index < 6; index++) api.play(root, "hurt");
    expect(hearts.querySelectorAll(".is-lost")).toHaveLength(5);
    expect(hearts.attributes.get("aria-label")).toBe("Coque : 0 sur 5");
    expect(root.querySelector(".fm-battle-status")?.textContent).toContain("Répare-la");
    expect(stage.querySelector(".fm-naval-volley")).toBeNull();
    expect(timers.size).toBe(0);
    api.reset(root);
    expect(hearts.querySelectorAll(".is-lost")).toHaveLength(0);
    expect(hearts.attributes.get("aria-label")).toBe("Coque : 5 sur 5");
    expect(root.querySelector(".fm-battle-status")?.textContent).toContain("Coque réparée");
    expect(player.classList.contains("fm-battle-react")).toBe(false);
    api.play(root, "hurt");
    api.reset(root);
    expect(root.querySelector(".fm-heart-burst")).toBeNull();
    expect(stage.querySelector(".fm-naval-impact")).toBeNull();
    expect(stage.querySelector(".fm-naval-muzzle")).toBeNull();
    expect(timers.size).toBe(0);
    api.play(root, "hit");
    api.destroy(root);
    expect(stage.querySelector(".fm-naval-volley")).toBeNull();
    expect(stage.querySelector(".fm-naval-impact")).toBeNull();
    expect(root.querySelector(".fm-battle-status")).toBeNull();
    expect(timers.size).toBe(0);
  });

  it.each([{ paused: true }, { offscreen: true }, { reduced: true }, { hidden: true }])("applique la riposte sans mouvement avec %j", (options) => {
    const { api, root, stage, hearts, timers } = battle("pirate", options);
    api.play(root, "hurt");
    expect(hearts.attributes.get("aria-label")).toBe("Coque : 4 sur 5");
    expect(root.querySelector(".fm-battle-status")?.textContent).toContain("coque");
    expect(stage.querySelector(".fm-naval-volley")).toBeNull();
    expect(stage.querySelector(".fm-naval-impact")).toBeNull();
    expect(root.querySelector(".fm-heart-burst")).toBeNull();
    expect(playerReacting(root)).toBe(false);
    expect(timers.size).toBe(0);
  });
});

function playerReacting(root: TestNode) {
  return root.querySelector(".fm-player-back")?.classList.contains("fm-battle-react") ?? false;
}
