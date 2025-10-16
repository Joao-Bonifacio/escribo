/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable camelcase */
// @ts-nocheck
import { serve } from 'https://deno.land/std/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { btoa } from 'https://deno.land/std/encoding/base64.ts'
import 'https://deno.land/x/dotenv/load.ts'

function generateCSV(items: any[]) {
  if (!items || items.length === 0) {
    return 'product_name,quantity,unit_price\n'
  }
  const headers = 'product_name,quantity,unit_price'
  const rows = items
    .map((item) => `${item.product_name},${item.quantity},${item.unit_price}`)
    .join('\n')
  return `${headers}\n${rows}`
}

serve(async (req) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const { record: order } = await req.json()
    if (!order || !order.id) {
      return new Response('Payload inválido vindo do gatilho', { status: 400 })
    }
    const order_id = order.id

    const { data, error } = await supabase
      .from('order_summary_view')
      .select('*, order_items(*)')
      .eq('order_id', order_id)
      .single()

    if (error || !data) {
      console.error('Pedido não encontrado na view:', error?.message)
      return new Response('Pedido não encontrado', { status: 404 })
    }

    const csvContent = generateCSV(data.order_items)
    const csvBase64 = btoa(csvContent)

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Escribo <joaojunior.b22@dominio.com>', // substituir
        to: data.customer_email,
        subject: `Detalhes do seu pedido #${data.order_id}`,
        html: `
          <h1>Obrigado pelo seu pedido, ${data.customer_name}!</h1>
          <p>O seu pedido #${data.order_id} foi concluído com sucesso.</p>
          <p><strong>Total:</strong> R$ ${data.total}</p>
          <p>Em anexo, você encontrará um arquivo CSV com os detalhes dos itens.</p>
        `,
        attachments: [
          {
            filename: `pedido_${data.order_id}.csv`,
            content: csvBase64,
          },
        ],
      }),
    })

    if (!res.ok) {
      const errorBody = await res.json()
      console.error('Falha ao enviar email:', errorBody)
      return new Response('Falha ao enviar email', { status: 500 })
    }

    const { error: updateError } = await supabase
      .from('orders')
      .update({ status: 'closed' })
      .eq('id', order_id)

    if (updateError) {
      console.error('Falha ao atualizar status:', updateError.message)
      return new Response('Falha ao atualizar status do pedido', {
        status: 500,
      })
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('Erro interno na função:', err)
    return new Response('Erro interno do servidor', { status: 500 })
  }
})
