import { orderMenuItems } from "../app/order-data";

/**
 * Clover inventory IDs are merchant-specific. Amon must authorize the Kunduz
 * merchant account before these can be filled. Keeping the map explicit
 * prevents a website dish from being attached to the wrong POS item.
 */
export const cloverMenuItemIds = Object.fromEntries(
  orderMenuItems.map((dish) => [dish.id, null]),
) as Record<string, string | null>;

export const cloverOrderableDishIds = orderMenuItems
  .filter((dish) => dish.orderable)
  .map((dish) => dish.id);

export function cloverCatalogProgress() {
  const mapped = cloverOrderableDishIds.filter(
    (dishId) => Boolean(cloverMenuItemIds[dishId]),
  ).length;

  return {
    mapped,
    required: cloverOrderableDishIds.length,
    complete: mapped === cloverOrderableDishIds.length,
  };
}
