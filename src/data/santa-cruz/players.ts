import type { Player } from "@/types";

import { players1975 } from "./players/1975";
import { players1979 } from "./players/1979";
import { players1991 } from "./players/1991";
import { players1999 } from "./players/1999";
import { players2005 } from "./players/2005";
import { players2011 } from "./players/2011";
import { players2013 } from "./players/2013";
import { players2015 } from "./players/2015";
import { players2016 } from "./players/2016";
import { players2020 } from "./players/2020";
import { players2021 } from "./players/2021";
import { players2023 } from "./players/2023";
import { players2025 } from "./players/2025";

export const players: Player[] = [
  ...players1975,
  ...players1979,
  ...players1991,
  ...players1999,
  ...players2005,
  ...players2011,
  ...players2013,
  ...players2015,
  ...players2016,
  ...players2020,
  ...players2021,
  ...players2023,
  ...players2025,
];
