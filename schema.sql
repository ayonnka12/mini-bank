-- Educational virtual currency only. Run in a NEW Supabase project.
create table public.accounts (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 name text not null check(char_length(btrim(name)) between 1 and 50),
 kind text not null check(kind in ('checking','savings')),
 balance bigint not null default 0 check(balance>=0),
 created_at timestamptz not null default now()
);
create table public.transactions (
 id uuid primary key default gen_random_uuid(),
 account_id uuid not null references public.accounts(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check(kind in ('deposit','withdraw','interest')),
 amount bigint not null check(amount>0),
 fee bigint not null default 0 check(fee>=0),
 balance_after bigint not null check(balance_after>=0),
 created_at timestamptz not null default now()
);
create index on public.transactions(user_id,created_at);
alter table public.accounts enable row level security;
alter table public.transactions enable row level security;
revoke all on public.accounts,public.transactions from anon,authenticated;
grant select on public.accounts,public.transactions to authenticated;
grant insert(user_id,name,kind) on public.accounts to authenticated;
create policy own_accounts on public.accounts for select to authenticated using(user_id=(select auth.uid()));
create policy new_account on public.accounts for insert to authenticated with check(user_id=(select auth.uid()) and balance=0);
create policy own_history on public.transactions for select to authenticated using(user_id=(select auth.uid()));
create function public.daily_withdrawn() returns bigint language sql stable set search_path='' as $$
 select coalesce(sum(amount),0)::bigint from public.transactions
 where user_id=auth.uid() and kind='withdraw'
 and created_at>=date_trunc('day',now(),'UTC')
$$;
create function public.bank_operation(p_account uuid,p_kind text,p_amount bigint)
returns void language plpgsql security definer set search_path='' as $$
declare a public.accounts%rowtype; uid uuid:=auth.uid(); fee bigint:=0; qty bigint:=p_amount; next_balance bigint; used bigint;
begin
 if uid is null then raise exception 'Session required'; end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
 select * into a from public.accounts where id=p_account and user_id=uid for update;
 if not found then raise exception 'Account not found'; end if;
 if p_kind in ('deposit','withdraw') and (qty is null or qty<1 or qty>100000000) then raise exception 'Invalid amount'; end if;
 if p_kind='deposit' then next_balance:=a.balance+qty;
 elsif p_kind='withdraw' then
   fee:=case when a.kind='savings' then 1 else 0 end;
   select coalesce(sum(amount),0)::bigint into used from public.transactions where user_id=uid and kind='withdraw' and created_at>=date_trunc('day',now(),'UTC');
   if used+qty>500 then raise exception 'Daily withdrawal limit: 500 Gold'; end if;
   if a.balance<qty+fee then raise exception 'Insufficient balance'; end if;
   next_balance:=a.balance-qty-fee;
 elsif p_kind='interest' then
   if a.kind<>'savings' then raise exception 'Savings only'; end if;
   qty:=a.balance/20;
   if qty<1 then raise exception 'Balance must be at least 20 Gold'; end if;
   next_balance:=a.balance+qty;
 else raise exception 'Invalid operation'; end if;
 update public.accounts set balance=next_balance where id=a.id;
 insert into public.transactions(account_id,user_id,kind,amount,fee,balance_after) values(a.id,uid,p_kind,qty,fee,next_balance);
end;
$$;
revoke all on function public.daily_withdrawn() from public,anon;
revoke all on function public.bank_operation(uuid,text,bigint) from public,anon;
grant execute on function public.daily_withdrawn() to authenticated;
grant execute on function public.bank_operation(uuid,text,bigint) to authenticated;
