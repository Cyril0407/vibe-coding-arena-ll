import { DemoGame } from "@/components/game/DemoGame";
import { ShortDemoGame } from "@/components/game/ShortDemoGame";
import { getWorlds } from "@/worlds";

export default async function DemoPage({
  searchParams,
}: {
  searchParams: Promise<{ world?: string; mode?: string }>;
}) {
  const { world, mode } = await searchParams;
  const worlds = getWorlds();
  const initialWorld = worlds.find((entry) => entry.id === world)?.id ?? "hantee";
  return mode === "full"
    ? <DemoGame key={`full:${initialWorld}`} worlds={worlds} initialWorldId={initialWorld} />
    : <ShortDemoGame key={`short:${initialWorld}`} worlds={worlds} initialWorldId={initialWorld} />;
}
