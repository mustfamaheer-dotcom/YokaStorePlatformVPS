/**
 * Migration 026: Add performance indexes for hot queries across SWM & ECP
 * Covers inventory_balances, swm_sales_invoices, expenses, ecp_orders,
 * products, stock_transfers, ecp_shipping_rates, ecp_payment_methods, and product_variants.
 */

const INDEXES = [
  { name: 'idx_inv_balances_variant', table: 'inventory_balances', cols: '(variant_id)' },
  { name: 'idx_inv_balances_branch_qty', table: 'inventory_balances', cols: '(branch_id, available_qty)' },
  { name: 'idx_sales_inv_status_date', table: 'swm_sales_invoices', cols: '(status, invoice_date)' },
  { name: 'idx_sales_inv_branch_status_date', table: 'swm_sales_invoices', cols: '(branch_id, status, invoice_date)' },
  { name: 'idx_expenses_status_date', table: 'expenses', cols: '(status, expense_date)' },
  { name: 'idx_expenses_recorded_by', table: 'expenses', cols: '(recorded_by)' },
  { name: 'idx_ecp_orders_branch_status_created', table: 'ecp_orders', cols: '(fulfilling_branch_id, order_status, created_at)' },
  { name: 'idx_products_status_id_desc', table: 'products', cols: '(status, id DESC)' },
  { name: 'idx_products_status_ecom_sold', table: 'products', cols: '(status, is_ecom_listed, total_sold DESC)' },
  { name: 'idx_stock_transfers_from_date', table: 'stock_transfers', cols: '(from_branch_id, transfer_date DESC)' },
  { name: 'idx_stock_transfers_to_date', table: 'stock_transfers', cols: '(to_branch_id, transfer_date DESC)' },
  { name: 'idx_ecp_shipping_rates_active', table: 'ecp_shipping_rates', cols: '(is_active)' },
  { name: 'idx_ecp_payment_methods_active_order', table: 'ecp_payment_methods', cols: '(is_active, display_order)' },
  { name: 'idx_product_variants_lower_color', table: 'product_variants', cols: '(LOWER(color))', pgOnly: true },
  { name: 'idx_product_variants_lower_size', table: 'product_variants', cols: '(LOWER(size))', pgOnly: true },
];

exports.up = async function (knex) {
  const isPg = knex.client.config.client === 'pg';

  for (const idx of INDEXES) {
    if (idx.pgOnly && !isPg) continue;
    const exists = await knex.schema.hasTable(idx.table);
    if (!exists) continue;
    try {
      await knex.raw(`CREATE INDEX IF NOT EXISTS ${idx.name} ON ${idx.table} ${idx.cols}`);
    } catch (err) {
      // Ignore if index already exists or dialect syntax differs
    }
  }
};

exports.down = async function (knex) {
  for (const idx of INDEXES) {
    try {
      await knex.raw(`DROP INDEX IF EXISTS ${idx.name}`);
    } catch (err) {
      // Ignore
    }
  }
};
