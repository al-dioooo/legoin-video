// The app's three faces, loaded from Google Fonts by Remotion so no system font is needed.
import { loadFont as loadDelaGothicOne } from "@remotion/google-fonts/DelaGothicOne";
import { loadFont as loadDMSans } from "@remotion/google-fonts/DMSans";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";

export const font = {
  /** Dela Gothic One: display, one weight, never bold. */
  display: loadDelaGothicOne("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily,
  /** DM Sans: everything readable. */
  sans: loadDMSans("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] })
    .fontFamily,
  /** JetBrains Mono: counts, part ids and small uppercase labels. */
  mono: loadJetBrainsMono("normal", { weights: ["500", "700", "800"], subsets: ["latin"] })
    .fontFamily,
} as const;
