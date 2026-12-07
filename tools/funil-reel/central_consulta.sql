-- 📋 Consulta da Central (banco do Lovable "Workshop - Central de Métricas e eventos"), uma edição por vez.
-- Troque o id da edição na 1ª linha (ids: tabela workshops). Salve o resultado (JSON) e rode:
--   FUNIL_SENHA=... python3 central.py importar <arquivo.json> "o:dez/26 sábado"
-- Presença: a Central só guarda "Visitante 123***45" (3 primeiros e 2 últimos do CPF); liga pelo CPF do ingresso.
with W as (select '076bb933-f7a4-4586-ad57-599a48338733'::uuid id),
tk as (select distinct on (1) right(regexp_replace(buyer_phone,'\D','','g'),8) t8, left(regexp_replace(cpf,'\D','','g'),3)||right(regexp_replace(cpf,'\D','','g'),2) m, lower(buyer_email) em, status st, amount v, to_char(purchased_at at time zone 'America/Sao_Paulo','DD/MM') pg from workshop_ticket_buyers,W where workshop_id=W.id and buyer_phone is not null order by 1,(status='Paga') desc, purchased_at desc),
pres as (select distinct array_to_string(regexp_match(p.name,'(\d{3})\*\*\*(\d{2})'),'') m from participants p join participant_attendance a on a.participant_id=p.id,W where a.workshop_id=W.id),
pq as (select distinct on (2) right(regexp_replace(coalesce(telefone_normalizado,whatsapp,''),'\D','','g'),8) t8, lower(email) em, score_faixa f, score_total s, raw::jsonb->'resposta'->>'renda_mensal' rm, fonte_renda fr, raw::jsonb->'resposta'->>'atuacao' atu, left(array_to_string(objetivos,' · '),90) ob from workshop_pesquisa_respostas,W where workshop_id=W.id and not coalesce(is_test,false) order by 2, responded_at desc nulls last),
ap as (select distinct on (1) right(regexp_replace(whatsapp,'\D','','g'),8) t8, to_char(created_at at time zone 'America/Sao_Paulo','DD/MM HH24:MI') em, status s, purchase_status ps, to_char(purchased_at at time zone 'America/Sao_Paulo','DD/MM HH24:MI') pa, preferred_time h, investment_range i, left(commitment_reason,160) mo, left(decision_reason,120) d from interview_applications,W where workshop_id=W.id order by 1, created_at desc),
dg as (select distinct on (1) right(regexp_replace(whatsapp,'\D','','g'),8) t8, to_char(created_at at time zone 'America/Sao_Paulo','DD/MM') em, left(niche_subniche,80) n, has_product hp, left(products_details,80) pd, left(main_audience_pain,90) dor, monthly_revenue r from diagnosis_requests,W where workshop_id=W.id order by 1, created_at desc),
k as (select t8 from tk union select t8 from ap union select t8 from dg union select t8 from pq)
select json_object_agg(k.t8, json_strip_nulls(json_build_object(
 'tk',(select json_build_object('st',st,'v',v,'pg',pg) from tk where tk.t8=k.t8),
 'pr',(select 1 from tk join pres on pres.m=tk.m where tk.t8=k.t8 limit 1),
 'pq',(select json_build_object('f',f,'s',s,'rm',rm,'fr',fr,'at',atu,'ob',ob) from pq where pq.t8=k.t8 or pq.em=(select em from tk where tk.t8=k.t8) limit 1),
 'ap',(select json_build_object('em',em,'s',s,'ps',ps,'pa',pa,'h',h,'i',i,'mo',mo,'d',d) from ap where ap.t8=k.t8),
 'dg',(select json_build_object('em',em,'n',n,'hp',hp,'pd',pd,'dor',dor,'r',r) from dg where dg.t8=k.t8)))) j
from k where length(k.t8)=8
