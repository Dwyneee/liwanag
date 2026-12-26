const db = supabase.createClient(
  'https://hbfdtcomkyvdsiojfwso.supabase.co',
  'sb_publishable_nCtYNSU8IWI0AUnQcmV57Q_beXFeKYZ'
);

db.rpc('sky_info', { p_slug: 'test' })
  .then(result => console.log('Supabase says:', result));