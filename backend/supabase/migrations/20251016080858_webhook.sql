CREATE OR REPLACE FUNCTION public.update_order_total()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER AS $$
DECLARE
  order_id_to_update uuid;
BEGIN
  IF (TG_OP = 'DELETE') THEN
    order_id_to_update := OLD.order_id::uuid;
  ELSE
    order_id_to_update := NEW.order_id::uuid;
  END IF;

  UPDATE public.orders
  SET total = (
    SELECT COALESCE(SUM(quantity * unit_price), 0)
    FROM public.order_items
    WHERE order_id::uuid = order_id_to_update
  )
  WHERE id::uuid = order_id_to_update;

  IF (TG_OP = 'DELETE') THEN
    RETURN OLD;
  ELSE
    RETURN NEW;
  END IF;
END;
$$;

DROP TRIGGER IF EXISTS update_total_after_insert ON public.order_items;
CREATE TRIGGER update_total_after_insert
AFTER INSERT ON public.order_items
FOR EACH ROW EXECUTE FUNCTION public.update_order_total();

DROP TRIGGER IF EXISTS update_total_after_update ON public.order_items;
CREATE TRIGGER update_total_after_update
AFTER UPDATE ON public.order_items
FOR EACH ROW EXECUTE FUNCTION public.update_order_total();

DROP TRIGGER IF EXISTS update_total_after_delete ON public.order_items;
CREATE TRIGGER update_total_after_delete
AFTER DELETE ON public.order_items
FOR EACH ROW EXECUTE FUNCTION public.update_order_total();

CREATE OR REPLACE FUNCTION handle_order_closed()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER AS $$
BEGIN
  PERFORM net.http_post(
    url:='https://hfchblvaqozjlztlgivr.supabase.co/functions/v1/send-confirmation-email',
    headers:=jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || secrets.get('SUPABASE_ANON_KEY')
    ),
    body:=jsonb_build_object('record', new)
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_order_closed_trigger ON public.orders;
CREATE TRIGGER on_order_closed_trigger
AFTER UPDATE ON public.orders
FOR EACH ROW
WHEN (OLD.status IS DISTINCT FROM 'closed' AND NEW.status = 'closed')
EXECUTE FUNCTION handle_order_closed();