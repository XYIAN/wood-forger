import { inventoryStore } from '@/hooks/useInventory';
import { ordersStore } from '@/hooks/useOrders';
import { projectsStore } from '@/hooks/useProjects';

/** Puts inventory, projects and orders back to the sample data and removes the stored copies. */
export function resetSampleData(): void {
  inventoryStore.reset();
  projectsStore.reset();
  ordersStore.reset();
}
