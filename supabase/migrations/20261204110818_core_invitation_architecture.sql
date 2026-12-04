-- Core application tables; no customer-facing persistence or public publishing enabled here.
create table public."eventCategories" (
 id text primary key check(id ~ '^[a-z0-9-]{1,64}$'), name text not null, description text not null, icon text not null, "hindiLabel" text, "sortOrder" integer not null default 0, "isActive" boolean not null default true, "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now()
);
create table public.templates (
 id text primary key check(id ~ '^[a-z0-9-]{1,100}$'), "eventId" text not null references public."eventCategories"(id), name text not null, styles text[] not null default '{}', tier text not null check(tier in ('Free','Premium')), theme text not null, "imageUrl" text not null, "sampleContent" jsonb not null check(jsonb_typeof("sampleContent")='object'), popularity integer not null default 0 check(popularity>=0), "isActive" boolean not null default true, "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now(),
 unique(id,"eventId")
);
create table public.invitations (
 id uuid primary key default gen_random_uuid(), "userId" uuid not null references public.profiles(id) on delete cascade,
 "eventId" text not null references public."eventCategories"(id), "templateId" text not null,
 title text not null check(char_length(btrim(title)) between 1 and 200),
 content jsonb not null check(jsonb_typeof(content)='object' and octet_length(content::text)<=65536),
 "schemaVersion" integer not null default 1 check("schemaVersion">0),
 "eventAt" timestamptz, "eventTimezone" text not null default 'Asia/Kolkata' check(char_length("eventTimezone") between 1 and 100),
 status text not null default 'draft' check(status in ('draft','published','archived')),
 "publishedAt" timestamptz, "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now(),
 foreign key("templateId","eventId") references public.templates(id,"eventId"),
 check(status<>'published' or "publishedAt" is not null)
);
create table public."invitationLinks" (
 id uuid primary key default gen_random_uuid(), "invitationId" uuid not null references public.invitations(id) on delete cascade,
 slug text not null unique default replace(gen_random_uuid()::text,'-','') check(slug ~ '^[a-z0-9-]{16,100}$'),
 "isActive" boolean not null default false, "expiresAt" timestamptz, "publishedContent" jsonb check("publishedContent" is null or (jsonb_typeof("publishedContent")='object' and octet_length("publishedContent"::text)<=65536)), "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now()
);
create table public.guests (
 id uuid primary key default gen_random_uuid(), "invitationId" uuid not null references public.invitations(id) on delete cascade,
 name text not null check(char_length(btrim(name)) between 1 and 160), email text check(char_length(email)<=254), "mobileNumber" text check("mobileNumber" ~ '^\\+?[0-9]{7,15}$'), "partySize" integer not null default 1 check("partySize" between 1 and 100), "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now(),
 unique(id,"invitationId")
);
create table public."rsvpResponses" (
 id uuid primary key default gen_random_uuid(), "invitationId" uuid not null references public.invitations(id) on delete cascade,
 "guestId" uuid not null unique, status text not null check(status in ('pending','accepted','declined','maybe')), "attendeeCount" integer not null default 0 check("attendeeCount" between 0 and 100), message text check(char_length(message)<=1000), "respondedAt" timestamptz, "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now(),
 foreign key("guestId","invitationId") references public.guests(id,"invitationId") on delete cascade
);
-- Payment readiness only. No customer-write access, provider integration or paid entitlement yet.
create table public.orders (
 id uuid primary key default gen_random_uuid(), "userId" uuid not null references public.profiles(id) on delete restrict,
 "invitationId" uuid references public.invitations(id) on delete set null, "amountMinor" bigint not null check("amountMinor">=0),
 currency text not null default 'INR' check(currency ~ '^[A-Z]{3}$'), status text not null default 'pending' check(status in ('pending','paid','failed','cancelled','refunded')), "providerOrderId" text unique, "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now()
);
create table public.payments (
 id uuid primary key default gen_random_uuid(), "orderId" uuid not null references public.orders(id) on delete restrict, provider text not null, "providerPaymentId" text not null unique, "amountMinor" bigint not null check("amountMinor">=0), currency text not null default 'INR' check(currency ~ '^[A-Z]{3}$'), status text not null check(status in ('pending','captured','failed','refunded')), "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now()
);
create index "templatesEventIdIdx" on public.templates("eventId");
create index "invitationsUserUpdatedIdx" on public.invitations("userId","updatedAt" desc);
create index "invitationsTemplateEventIdx" on public.invitations("templateId","eventId");
create index "invitationsEventIdIdx" on public.invitations("eventId");
create index "invitationLinksInvitationIdIdx" on public."invitationLinks"("invitationId");
create index "guestsInvitationIdIdx" on public.guests("invitationId");
create index "rsvpInvitationIdIdx" on public."rsvpResponses"("invitationId");
create index "ordersUserIdIdx" on public.orders("userId");
create index "ordersInvitationIdIdx" on public.orders("invitationId");
create index "paymentsOrderIdIdx" on public.payments("orderId");
alter table public."eventCategories" enable row level security;
revoke all on public."eventCategories" from public, anon, authenticated;
create trigger "touchUpdatedAt" before update on public."eventCategories" for each row execute function private.touch_invitation_profile();
alter table public."templates" enable row level security;
revoke all on public."templates" from public, anon, authenticated;
create trigger "touchUpdatedAt" before update on public."templates" for each row execute function private.touch_invitation_profile();
alter table public."invitations" enable row level security;
revoke all on public."invitations" from public, anon, authenticated;
create trigger "touchUpdatedAt" before update on public."invitations" for each row execute function private.touch_invitation_profile();
alter table public."invitationLinks" enable row level security;
revoke all on public."invitationLinks" from public, anon, authenticated;
create trigger "touchUpdatedAt" before update on public."invitationLinks" for each row execute function private.touch_invitation_profile();
alter table public."guests" enable row level security;
revoke all on public."guests" from public, anon, authenticated;
create trigger "touchUpdatedAt" before update on public."guests" for each row execute function private.touch_invitation_profile();
alter table public."rsvpResponses" enable row level security;
revoke all on public."rsvpResponses" from public, anon, authenticated;
create trigger "touchUpdatedAt" before update on public."rsvpResponses" for each row execute function private.touch_invitation_profile();
alter table public."orders" enable row level security;
revoke all on public."orders" from public, anon, authenticated;
create trigger "touchUpdatedAt" before update on public."orders" for each row execute function private.touch_invitation_profile();
alter table public."payments" enable row level security;
revoke all on public."payments" from public, anon, authenticated;
create trigger "touchUpdatedAt" before update on public."payments" for each row execute function private.touch_invitation_profile();
grant select on public."eventCategories",public.templates to anon,authenticated;
create policy "readActiveCategories" on public."eventCategories" for select to anon,authenticated using ("isActive");
create policy "readActiveTemplates" on public.templates for select to anon,authenticated using ("isActive" and exists(select 1 from public."eventCategories" e where e.id="eventId" and e."isActive"));
grant select on public.invitations to authenticated;
grant insert (id,"userId","eventId","templateId",title,content,"schemaVersion","eventAt","eventTimezone") on public.invitations to authenticated;
grant update ("eventId","templateId",title,content,"schemaVersion","eventAt","eventTimezone") on public.invitations to authenticated;
create policy "readOwnInvitations" on public.invitations for select to authenticated using ("userId"=(select auth.uid()));
create policy "insertOwnDrafts" on public.invitations for insert to authenticated with check ("userId"=(select auth.uid()) and status='draft');
create policy "updateOwnDrafts" on public.invitations for update to authenticated using ("userId"=(select auth.uid()) and status='draft') with check ("userId"=(select auth.uid()) and status='draft');
-- Future workflows: only owners may read related rows; no direct write grants until feature-specific validation.
grant select on public."invitationLinks" to authenticated;
create policy "readOwnInvitationChildren" on public."invitationLinks" for select to authenticated using (exists(select 1 from public.invitations i where i.id="invitationId" and i."userId"=(select auth.uid())));
grant select on public."guests" to authenticated;
create policy "readOwnInvitationChildren" on public."guests" for select to authenticated using (exists(select 1 from public.invitations i where i.id="invitationId" and i."userId"=(select auth.uid())));
grant select on public."rsvpResponses" to authenticated;
create policy "readOwnInvitationChildren" on public."rsvpResponses" for select to authenticated using (exists(select 1 from public.invitations i where i.id="invitationId" and i."userId"=(select auth.uid())));
grant select on public.orders,public.payments to authenticated;
create policy "readOwnOrders" on public.orders for select to authenticated using ("userId"=(select auth.uid()));
create policy "readOwnPayments" on public.payments for select to authenticated using (exists(select 1 from public.orders o where o.id="orderId" and o."userId"=(select auth.uid())));
insert into public."eventCategories"(id,name,description,icon,"hindiLabel","sortOrder") values
('wedding','Wedding','Ceremony, vows & bilingual cards','heart','शुभ विवाह',0),
('engagement','Engagement / Roka','Ring ceremony & Roka announcements','gem',null,1),
('haldi','Haldi','Marigold & Phoolon Ki Holi','sun','शुभ हल्दी',2),
('mehendi','Mehendi','Henna afternoon & garden brunch','flower',null,3),
('sangeet','Sangeet','Music, dance & evening gala','music',null,4),
('reception','Reception','Evening dinner & celebration','wine',null,5),
('birthday','Birthday','First birthdays to milestone dinners','cake',null,6),
('anniversary','Anniversary','Silver, golden & family dinners','sparkles',null,7),
('baby-shower','Baby Shower','Godh Bharai & welcoming brunch','baby',null,8),
('housewarming','Housewarming','Griha Pravesh & new home puja','home','गृह प्रवेश',9),
('party','Party','Cocktail nights & house gatherings','party',null,10),
('festival','Festival & Puja','Diwali, Holi, Eid & festive pujas','lamp',null,11),
('other','Other Special Event','Graduation, naming & custom events','calendar',null,12);
insert into public.templates(id,"eventId",name,styles,tier,theme,"imageUrl","sampleContent",popularity) values
('udaipur-heritage-vivah','wedding','Udaipur Heritage Vivah',array['Royal','Indian','Traditional'],'Free','royal','/images/invite/gold-lotus.png','{"heading":"॥ श्री गणेशाय नमः ॥","names":"Vikram & Devika","details":"18 Jan 2027 • City Palace, Jaipur"}'::jsonb,98),
('sage-botanical-vows','wedding','Sage Botanical Vows',array['Minimal','Floral','Western'],'Free','sage','/images/invite/sage-wreath.png','{"heading":"Together Forever","names":"Rohan & Maya","details":"07 Feb 2027 • The Manor, New Delhi"}'::jsonb,91),
('blush-rose-engagement','engagement','Blush Rose Engagement',array['Floral','Elegant','Western'],'Free','blush','/images/invite/blush-roses.png','{"heading":"She Said Yes","names":"Siddharth & Tara","details":"12 Dec 2026 • Olive Bistro, Hyderabad"}'::jsonb,88),
('marigold-haldi-morning','haldi','Marigold Haldi Morning',array['Indian','Traditional','Fun'],'Premium','marigold','/images/invite/gold-lotus.png','{"heading":"शुभ हल्दी समारोह","names":"Haldi & Phoolon Ki Holi","details":"13 Dec 2026 • Courtyard Lawn"}'::jsonb,84),
('ivory-milestone-soiree','birthday','Ivory Milestone Soirée',array['Modern','Minimal','Elegant'],'Free','ivory','/images/invite/blush-roses.png','{"heading":"Thirty Years","names":"Neha''s 30th Dinner","details":"Saturday, 8:00 PM • Bastian, Mumbai"}'::jsonb,79),
('griha-pravesh-blessing','housewarming','Griha Pravesh Blessing',array['Indian','Traditional'],'Premium','marigold','/images/invite/gold-lotus.png','{"heading":"॥ गृह प्रवेश निमंत्रण ॥","names":"New Home Puja","details":"Verma Family • Indiranagar, Bengaluru"}'::jsonb,72),
('sangeet-starlight-night','sangeet','Sangeet Starlight Night',array['Royal','Modern'],'Free','night','/images/invite/gold-lotus.png','{"heading":"Dance & Music","names":"Mehendi & Sangeet","details":"13 Dec 2026 • 7:30 PM • Royal Courtyard"}'::jsonb,86),
('little-cloud-godh-bharai','baby-shower','Little Cloud Godh Bharai',array['Minimal','Fun'],'Premium','sage','/images/invite/sage-wreath.png','{"heading":"Baby Shower Brunch","names":"Honoring Priya Kapoor","details":"24 Jan 2027 • Garden Terrace"}'::jsonb,69),
('champagne-reception-minimal','reception','Champagne Reception Minimal',array['Minimal','Elegant','Western'],'Free','ivory','/images/invite/blush-roses.png','{"heading":"Reception","names":"Arjun & Clara","details":"Dinner & Cocktails • Taj Lands End, Mumbai"}'::jsonb,81);
notify pgrst, 'reload schema';
