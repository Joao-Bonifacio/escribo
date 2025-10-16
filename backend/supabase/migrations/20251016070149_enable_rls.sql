ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY users_self_select
  ON users
  FOR SELECT
  USING (id::uuid = auth.uid());

CREATE POLICY users_self_update
  ON users
  FOR UPDATE
  USING (id::uuid = auth.uid())
  WITH CHECK (id::uuid = auth.uid());

CREATE POLICY products_public_select
  ON products
  FOR SELECT
  USING (true);

CREATE POLICY products_owner_crud
  ON products FOR ALL
  USING (user_id::uuid = auth.uid())
  WITH CHECK (user_id::uuid = auth.uid());

CREATE POLICY orders_customer_insert
  ON orders FOR INSERT
  WITH CHECK (user_id::uuid = auth.uid());

CREATE POLICY orders_seller_select
  ON orders FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM order_items oi
      JOIN products p ON p.id = oi.product_id
      WHERE oi.order_id = orders.id AND p.user_id::uuid = auth.uid()
    )
  );

CREATE POLICY orders_customer_select
  ON orders FOR SELECT
  USING (user_id::uuid = auth.uid());

CREATE POLICY order_items_customer_select
  ON order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_items.order_id AND o.user_id::uuid = auth.uid()
    )
  );

CREATE POLICY order_items_customer_insert
  ON order_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_items.order_id AND o.user_id::uuid = auth.uid()
    )
  );

CREATE POLICY order_items_customer_modify
  ON order_items FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_items.order_id AND o.user_id::uuid = auth.uid()
    )
  );