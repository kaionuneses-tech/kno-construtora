-- ============================================================
--  Aviso por e-mail a cada pedido novo (tabela leads), via Resend.
--
--  Como aplicar: Supabase → SQL Editor → cole este arquivo → Run.
--  Pode rodar mais de uma vez.
--
--  A chave do Resend NÃO fica aqui: guarde em Supabase → Integrations →
--  Vault com o nome  resend_api_key . Sem ela, o pedido é gravado
--  normalmente e nenhum e-mail sai.
-- ============================================================

create extension if not exists pg_net;

create or replace function public.avisar_lead_novo()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  chave  text;
  imovel text;
begin
  select decrypted_secret into chave
    from vault.decrypted_secrets where name = 'resend_api_key';
  if chave is null then
    return new;
  end if;

  select titulo into imovel from public.unidades where id = new.unidade_id;

  -- shortcut: remetente de teste do Resend, que só entrega ao e-mail dono da
  -- conta; trocar "from" quando o domínio for verificado no Resend.
  perform net.http_post(
    url     := 'https://api.resend.com/emails',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || trim(chave)),
    body    := jsonb_strip_nulls(jsonb_build_object(
      'from', 'Site Enterprise <onboarding@resend.dev>',
      'to', jsonb_build_array('financeiro@enterpriseconstrucoes.com.br'),
      'reply_to', case when new.email ~ '^[^@\s<>,;]+@[^@\s<>,;]+\.[^@\s<>,;]+$' then new.email end,
      'subject', 'Novo pedido pelo site: ' || left(regexp_replace(new.nome, '\s+', ' ', 'g'), 80),
      'text', concat_ws(E'\n',
        'Nome: ' || new.nome,
        'E-mail: ' || new.email,
        'WhatsApp: ' || coalesce(new.whatsapp, 'não informado'),
        'Imóvel: ' || imovel,
        '',
        left(new.mensagem, 5000),
        '',
        'Ver no painel: https://enterpriseconstrucoes.com.br/admin.html'))));
  return new;
exception when others then
  -- o aviso nunca pode impedir a gravação do pedido
  raise warning 'aviso de lead falhou: %', sqlerrm;
  return new;
end;
$$;

revoke all on function public.avisar_lead_novo() from public, anon, authenticated;

drop trigger if exists avisar_lead_novo on public.leads;
create trigger avisar_lead_novo
  after insert on public.leads
  for each row execute function public.avisar_lead_novo();
