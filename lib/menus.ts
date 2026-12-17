import "server-only";
import { Pool } from "pg";
import type { FranchiseMenusItem } from "@/lib/Fastfood";

export async function getMenus(): Promise<FranchiseMenusItem[]> {
  const result = await pool.query<FranchiseMenusItem>(
    `
    select
      id, name, brand, category, price,
      calories::float8    as calories,
      carbs_g::float8     as carbs_g,
      protein_g::float8   as protein_g,
      fat_g::float8       as fat_g,
      sugar_g::float8     as sugar_g,
      sodium_mg::float8   as sodium_mg,
      caffeine_mg::float8 as caffeine_mg,
      custom_options, image_url, source_url
    from franchise_menus
    order by brand, name
        `,
  );
  return result.rows;
}
