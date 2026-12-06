import { FlamelBrand } from "@/components/game/FlamelBrand";
import styles from "@/components/game/capture.module.css";

export default function LoadingDemo() {
  return <main className={styles.loading} aria-busy="true"><FlamelBrand /><p role="status">Flamel prépare ton univers…</p></main>;
}
