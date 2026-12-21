// The hero scan the captures show: scn_YIv7GJbuxIctbC62, the 29-piece photo from the
// detector's test split (photos_29_IMG_20201127_001359.jpg). Boxes are 0–1 fractions of
// the photo, exactly as legoin-api returned them.

export type Detection = {
  part: string;
  color: string;
  confidence: number;
  x: number;
  y: number;
  w: number;
  h: number;
};

export const detections: readonly Detection[] = [
  { part: "plate-2x4", color: "blue", confidence: 0.4644, x: 0.7851, y: 0.501, w: 0.1884, h: 0.1243 },
  { part: "brick-1x4", color: "dark-gray", confidence: 0.4645, x: 0.6311, y: 0.6824, w: 0.1496, h: 0.1251 },
  { part: "brick-1x2", color: "red", confidence: 0.4751, x: 0.4275, y: 0.1178, w: 0.0866, h: 0.0714 },
  { part: "brick-1x4", color: "yellow", confidence: 0.4946, x: 0.3795, y: 0.7847, w: 0.1748, h: 0.0822 },
  { part: "brick-1x2", color: "red", confidence: 0.6315, x: 0.537, y: 0.0541, w: 0.0849, h: 0.071 },
  { part: "brick-2x3", color: "blue", confidence: 0.4788, x: 0.6604, y: 0.4415, w: 0.1265, h: 0.0645 },
  { part: "brick-2x4", color: "blue", confidence: 0.6564, x: 0.2586, y: 0.0502, w: 0.1356, h: 0.1317 },
  { part: "brick-1x2", color: "black", confidence: 0.7842, x: 0.8604, y: 0.2456, w: 0.0961, h: 0.0702 },
  { part: "brick-2x2", color: "dark-gray", confidence: 0.4539, x: 0.553, y: 0.4282, w: 0.1015, h: 0.0775 },
  { part: "brick-1x2", color: "red", confidence: 0.5981, x: 0.2236, y: 0.498, w: 0.0875, h: 0.0684 },
  { part: "brick-2x3", color: "yellow", confidence: 0.3271, x: 0.1239, y: 0.4069, w: 0.146, h: 0.1012 },
  { part: "brick-2x4", color: "black", confidence: 0.7673, x: 0.1451, y: 0.189, w: 0.1038, h: 0.1267 },
  { part: "brick-2x4", color: "orange", confidence: 0.441, x: 0.0676, y: 0, w: 0.1494, h: 0.1307 },
  { part: "brick-1x1", color: "dark-gray", confidence: 0.0096, x: 0.4294, y: 0.6791, w: 0.092, h: 0.0559 },
  { part: "brick-1x4", color: "dark-gray", confidence: 0.499, x: 0.6855, y: 0.2428, w: 0.0876, h: 0.1218 },
  { part: "brick-1x4", color: "yellow", confidence: 0.4194, x: 0.616, y: 0.1276, w: 0.157, h: 0.0624 },
  { part: "tile-1x2", color: "dark-gray", confidence: 0.0005, x: 0.8719, y: 0.4361, w: 0.1014, h: 0.0506 },
  { part: "brick-1x2", color: "yellow", confidence: 0.7769, x: 0.3834, y: 0.4471, w: 0.0859, h: 0.0488 },
  { part: "brick-1x4", color: "yellow", confidence: 0.5548, x: 0.5874, y: 0.0001, w: 0.1502, h: 0.0801 },
  { part: "brick-1x2", color: "dark-gray", confidence: 0.0594, x: 0.8348, y: 0.1621, w: 0.064, h: 0.0611 },
  { part: "brick-1x1", color: "brown", confidence: 0.5982, x: 0.6739, y: 0.563, w: 0.0636, h: 0.0464 },
  { part: "brick-2x2", color: "light-gray", confidence: 0.0019, x: 0.2671, y: 0.186, w: 0.2115, h: 0.1957 },
  { part: "brick-1x2", color: "black", confidence: 0.3438, x: 0.7998, y: 0.3543, w: 0.0982, h: 0.0586 },
  { part: "brick-1x1", color: "brown", confidence: 0.5956, x: 0.518, y: 0.2922, w: 0.0619, h: 0.0443 },
  { part: "slope-2x2", color: "dark-gray", confidence: 0.4298, x: 0.3168, y: 0.6449, w: 0.1147, h: 0.0887 },
  { part: "brick-1x4", color: "blue", confidence: 0.5152, x: 0.3688, y: 0.5194, w: 0.0634, h: 0.1263 },
  { part: "slope-2x2", color: "blue", confidence: 0.6895, x: 0.7129, y: 0.0001, w: 0.0771, h: 0.0456 },
  { part: "brick-1x2", color: "black", confidence: 0.0022, x: 0.5129, y: 0.2191, w: 0.1502, h: 0.055 },
  { part: "plate-2x2", color: "black", confidence: 0.4649, x: 0.3707, y: 0, w: 0.0876, h: 0.0364 },
];

/** The photo is 900×1200; public/captures/scan-photo.jpg is the original file. */
export const PHOTO = { file: "captures/scan-photo.jpg", width: 900, height: 1200 } as const;
