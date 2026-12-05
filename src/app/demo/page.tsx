import { DemoGame } from "@/components/game/DemoGame";
import { getWorlds } from "@/worlds";

export default async function DemoPage({
  searchParams,
}: {
  searchParams: Promise<{ world?: string }>;
}) {
  const { world } = await searchParams;
  const worlds = getWorlds();
  const initialWorld = worlds.find((entry) => entry.id === world)?.id ?? "hantee";
  return <DemoGame worlds={worlds} initialWorldId={initialWorld} />;
}
