import 'server-only';
import { wc } from '../woocommerce';

export async function getAvisByProduct(idProduit) {
  return wc((api) =>
    api.get('products/reviews', { product: idProduit, status: 'approved', per_page: 100 })
  );
}