import type { Campaign } from "@/types";

import { campaigns1975 } from "./campaigns/1975";
import { campaigns1979 } from "./campaigns/1979";
import { campaigns1991 } from "./campaigns/1991";
import { campaigns1999 } from "./campaigns/1999";
import { campaigns2005 } from "./campaigns/2005";
import { campaigns2011 } from "./campaigns/2011";
import { campaigns2013 } from "./campaigns/2013";
import { campaigns2015 } from "./campaigns/2015";
import { campaigns2016 } from "./campaigns/2016";
import { campaigns2020 } from "./campaigns/2020";
import { campaigns2021 } from "./campaigns/2021";
import { campaigns2023 } from "./campaigns/2023";
import { campaigns2025 } from "./campaigns/2025";

export const campaigns: Campaign[] = [
  ...campaigns1975,
  ...campaigns1979,
  ...campaigns1991,
  ...campaigns1999,
  ...campaigns2005,
  ...campaigns2011,
  ...campaigns2013,
  ...campaigns2015,
  ...campaigns2016,
  ...campaigns2020,
  ...campaigns2021,
  ...campaigns2023,
  ...campaigns2025,
];
