import { PhoneCaptureScreen } from "@/components/game/PhoneCaptureScreen";
import { worldThemeStyle } from "@/components/game/world-theme";
import { isRelayCode } from "@/lib/relay/photo-relay";
import { getWorlds } from "@/worlds";
import styles from "@/components/game/demo.module.css";

/** Page ouverte par le QR code de l'écran photo : le téléphone y photographie le cours pour l'écran du site. */
export default async function CapturePage({ searchParams }: { searchParams: Promise<{ c?: string; world?: string }> }) {
  const { c, world } = await searchParams;
  const worlds = getWorlds();
  const theme = worlds.find((entry) => entry.id === world) ?? worlds[0];
  return (
    <main className={`${styles.shell} flamel-screen`} style={theme ? worldThemeStyle(theme) : undefined}>
      {isRelayCode(c)
        ? <PhoneCaptureScreen code={c} />
        : <p className="cam-status">Ce lien n’est plus valable. Scanne de nouveau le QR code affiché à l’écran.</p>}
    </main>
  );
}
