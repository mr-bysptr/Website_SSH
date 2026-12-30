import eeba from "@/assets/eeba-catalog.jpg";
import scba from "@/assets/scba.jpg";
import arap from "@/assets/ARAP.png";
// Menggunakan gambar dari Unsplash sementara karena gambar asli (116KB) terlalu kecil (pecah)
import heroRefinery from "@/assets/hero-refinery.webp";
import confinedSpace from "@/assets/confined-space.webp";
import calibrationLab from "@/assets/calibration-lab.webp";
import h2sService from "@/assets/h2s-service.webp";
import productPortable from "@/assets/product-portable.webp";

// Product images
import ventisPro5 from "@/assets/ventis_pro5.webp";
import ventisMx4 from "@/assets/mx4.webp";
import mx6Ibrid from "@/assets/MX6_iBrid.webp";
import tangoTx2 from "@/assets/tango-tx2.webp";
import tangoTx1 from "@/assets/tango-tx1.webp";
import gasBadge from "@/assets/gasBadge.webp";
import t40 from "@/assets/t40.webp";
import radiusBz1 from "@/assets/radius-bz1.webp";
import dsxDocking from "@/assets/dsx_docking_station.webp";

import gtd2000ex from "@/assets/gtd-2000ex.webp";
import gtd2000tx from "@/assets/gtd-2000tx.webp";
import gtd3000ex from "@/assets/gtd-3000ex.webp";
import gtd1000ex from "@/assets/gtd-1000ex.webp";
import gir3000 from "@/assets/gir-3000.webp";
import gFinderMulti from "@/assets/g-finder-multi.webp";
import gFinderSingle from "@/assets/g-finder-single.webp";
import gFinderPump from "@/assets/g-finder-pump-multi.webp";
import gtf1100u from "@/assets/gtf-1100u.webp";
import asc100 from "@/assets/asc-100.jpg";
import gtl200 from "@/assets/gtl-200.webp";

export const img = {
  hero: heroRefinery,
  confinedSpace,
  calibrationLab,
  h2sService,
  productPortable,
  ventisPro5,
  ventisMx4,
  mx6Ibrid,
  tangoTx2,
  tangoTx1,
  gasBadge,
  t40,
  radiusBz1,
  dsxDocking,
  gtd2000ex,
  gtd2000tx,
  gtd3000ex,
  gtd1000ex,
  gir3000,
  gFinderMulti,
  gFinderSingle,
  gFinderPump,
  gtf1100u,
  asc100,
  gtl200,
} as const;

export function resolveImg(key: string): string {
  const cleaned = key.replace(/^\/img\//, "").replace(/\.(jpg|png|webp)$/, "");
  switch (cleaned) {
    case "eeba":
      return eeba;
    case "scba":
      return scba;
    case "ARAP":
    case "arap":
      return arap;
    case "hero-refinery":
      return img.hero;
    case "confined-space":
      return img.confinedSpace;
    case "calibration-lab":
      return img.calibrationLab;
    case "h2s-service":
      return img.h2sService;
    case "product-portable":
      return img.productPortable;

    // Product slugs
    case "ventis-pro5":
      return img.ventisPro5;
    case "ventis-mx4":
      return img.ventisMx4;
    case "mx6-ibrid":
      return img.mx6Ibrid;
    case "tango-tx2":
      return img.tangoTx2;
    case "m40":
      return img.ventisMx4;
    case "tango-tx1":
      return img.tangoTx1;
    case "gasbadge-pro":
      return img.gasBadge;
    case "t40-ii-rattler":
      return img.t40;
    case "radius-bz1":
      return img.radiusBz1;
    case "dsx-docking-station":
      return img.dsxDocking;
    case "t-dock":
      return img.dsxDocking;

    case "gastron-gtd-2000ex":
      return img.gtd2000ex;
    case "gastron-gtd-2000tx":
      return img.gtd2000tx;
    case "gastron-gtd-2000voc":
      return img.gtd2000tx;
    case "gastron-gtd-3000ex":
      return img.gtd3000ex;
    case "gastron-gtd-1000ex":
      return img.gtd1000ex;
    case "gastron-gtd-5000ex":
      return img.gtd3000ex;
    case "gastron-gtd-5000f-ex":
      return img.gtd3000ex;
    case "gastron-gtd-5000f-voc":
      return img.gtd3000ex;
    case "gastron-gir-3000":
      return img.gir3000;
    case "gastron-gir-3000a":
      return img.gir3000;
    case "gastron-g-finder-multi":
      return img.gFinderMulti;
    case "gastron-g-finder-single":
      return img.gFinderSingle;
    case "gastron-gfu-b1":
      return img.gFinderMulti;
    case "gastron-g-finder-pump":
      return img.gFinderPump;
    case "gastron-gtf-1100u":
      return img.gtf1100u;
    case "gastron-asc-100":
      return img.asc100;
    case "gastron-gtl-200":
      return img.gtl200;

    default:
      return img.productPortable;
  }
}
