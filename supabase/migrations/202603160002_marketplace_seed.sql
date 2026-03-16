insert into public.profiles (
  id,
  legacy_user_id,
  display_name,
  rating_average,
  rating_count
)
values
  ('11111111-1111-4111-8111-111111111111', 'user-adi-levi', 'עדי לוי', 4.9, 18),
  ('22222222-2222-4222-8222-222222222222', 'user-noam-cohen', 'נועם כהן', 4.8, 14),
  ('33333333-3333-4333-8333-333333333333', 'user-shira-mizrahi', 'שירה מזרחי', 5.0, 11);

insert into public.profile_contacts (profile_id, email)
values
  ('11111111-1111-4111-8111-111111111111', 'adi@apex-pingpong.co.il'),
  ('22222222-2222-4222-8222-222222222222', 'noam@apex-pingpong.co.il'),
  ('33333333-3333-4333-8333-333333333333', 'shira@apex-pingpong.co.il');

insert into public.listings (
  id,
  legacy_product_id,
  seller_profile_id,
  title,
  brand,
  product_type,
  condition,
  status,
  price,
  original_price,
  speed,
  spin,
  control,
  description,
  primary_image_url,
  is_featured_deal,
  is_new_arrival,
  listed_at
)
values
  (
    '10000000-0000-4000-8000-000000000001',
    'blade-viscaria-fl',
    '11111111-1111-4111-8111-111111111111',
    'Viscaria FL',
    'Butterfly',
    'blade',
    'used_excellent',
    'active',
    1280,
    1390,
    9,
    8,
    7,
    'אחד העצים המבוקשים בסבב התחרותי, עם תחושת קרבון חדה ויציאה מהירה מהיד.',
    'https://images.unsplash.com/photo-1662386392847-8849cf0e6189?auto=format&fit=crop&w=900&q=80',
    true,
    true,
    '2026-03-08'
  ),
  (
    '10000000-0000-4000-8000-000000000002',
    'rubber-dignics-09c',
    '11111111-1111-4111-8111-111111111111',
    'Dignics 09C',
    'Butterfly',
    'rubber',
    'used_excellent',
    'active',
    319,
    369,
    8,
    10,
    8,
    'גומיה היברידית עם אחיזה חזקה, קשת גבוהה ויציבות מעולה על פתיחה קצרה.',
    'https://images.unsplash.com/photo-1770189993552-04e03bc324a0?auto=format&fit=crop&w=900&q=80',
    true,
    false,
    '2026-03-06'
  ),
  (
    '10000000-0000-4000-8000-000000000003',
    'blade-carbonado-145',
    '22222222-2222-4222-8222-222222222222',
    'Carbonado 145',
    'Stiga',
    'blade',
    'good',
    'active',
    940,
    null,
    9,
    8,
    6,
    'עץ מהיר במיוחד עם פידבק ישיר, מתאים לשחקני לחץ ו-first ball attack.',
    'https://images.unsplash.com/photo-1516703713542-594d741f66c1?auto=format&fit=crop&w=900&q=80',
    false,
    true,
    '2026-03-05'
  ),
  (
    '10000000-0000-4000-8000-000000000004',
    'rubber-hurricane-3-neo',
    '33333333-3333-4333-8333-333333333333',
    'Hurricane 3 Neo Provincial Blue Sponge',
    'DHS',
    'rubber',
    'new_in_box',
    'active',
    249,
    null,
    7,
    10,
    8,
    'הבחירה הקלאסית ללופ ראשון כבד, סרב ספיני ושליטה מעולה במשחק קצר.',
    'https://images.unsplash.com/photo-1516703713542-594d741f66c1?auto=format&fit=crop&w=900&q=80',
    false,
    true,
    '2026-03-10'
  ),
  (
    '10000000-0000-4000-8000-000000000005',
    'blade-acoustic-inner',
    '33333333-3333-4333-8333-333333333333',
    'Acoustic Inner Carbon',
    'Nittaku',
    'blade',
    'new_in_box',
    'active',
    1110,
    null,
    8,
    8,
    9,
    'עץ מאוזן עם dwell time ארוך יותר, מתאים לשחקנים שמחפשים תחושה עשירה ודיוק.',
    'https://images.unsplash.com/photo-1662386392847-8849cf0e6189?auto=format&fit=crop&w=900&q=80',
    true,
    false,
    '2026-03-09'
  ),
  (
    '10000000-0000-4000-8000-000000000006',
    'rubber-rakza-z',
    '22222222-2222-4222-8222-222222222222',
    'Rakza Z Extra Hard',
    'Yasaka',
    'rubber',
    'used_excellent',
    'active',
    229,
    null,
    8,
    9,
    8,
    'גומיה היברידית עם ספין גבוה על חצי מרחק ותגובה יציבה ב-counter topspin.',
    'https://images.unsplash.com/photo-1662386392847-8849cf0e6189?auto=format&fit=crop&w=900&q=80',
    false,
    false,
    '2026-03-04'
  ),
  (
    '10000000-0000-4000-8000-000000000007',
    'blade-hugo-hal',
    '22222222-2222-4222-8222-222222222222',
    'Hugo HAL',
    'Xiom',
    'blade',
    'used_excellent',
    'active',
    1030,
    null,
    8,
    8,
    8,
    'עץ OFF מאוזן עם sweet spot רחב, מתאים לשחקן התקפי שמעריך דיוק ביציאה.',
    'https://images.unsplash.com/photo-1770189993552-04e03bc324a0?auto=format&fit=crop&w=900&q=80',
    false,
    false,
    '2026-03-03'
  ),
  (
    '10000000-0000-4000-8000-000000000008',
    'rubber-k3',
    '11111111-1111-4111-8111-111111111111',
    'K3',
    'Tibhar',
    'rubber',
    'new_in_box',
    'active',
    279,
    325,
    8,
    9,
    7,
    'בחירה אגרסיבית לשחקן modern hybrid עם יציאה חדה ו-grip גבוה על הכדור.',
    'https://images.unsplash.com/photo-1516703713542-594d741f66c1?auto=format&fit=crop&w=900&q=80',
    true,
    false,
    '2026-03-07'
  ),
  (
    '10000000-0000-4000-8000-000000000009',
    'blade-rosewood-nct-v',
    '33333333-3333-4333-8333-333333333333',
    'Rosewood NCT V',
    'Stiga',
    'blade',
    'good',
    'active',
    870,
    null,
    8,
    7,
    8,
    'חמש שכבות עץ מלא עם תחושה קלאסית ומהלך חבטה נקי למי שמעדיף עץ טבעי.',
    'https://images.unsplash.com/photo-1516703713542-594d741f66c1?auto=format&fit=crop&w=900&q=80',
    false,
    false,
    '2026-03-01'
  );

insert into public.listing_images (listing_id, image_url, sort_order)
values
  ('10000000-0000-4000-8000-000000000001', 'https://images.unsplash.com/photo-1662386392847-8849cf0e6189?auto=format&fit=crop&w=900&q=80', 0),
  ('10000000-0000-4000-8000-000000000002', 'https://images.unsplash.com/photo-1770189993552-04e03bc324a0?auto=format&fit=crop&w=900&q=80', 0),
  ('10000000-0000-4000-8000-000000000003', 'https://images.unsplash.com/photo-1516703713542-594d741f66c1?auto=format&fit=crop&w=900&q=80', 0),
  ('10000000-0000-4000-8000-000000000004', 'https://images.unsplash.com/photo-1516703713542-594d741f66c1?auto=format&fit=crop&w=900&q=80', 0),
  ('10000000-0000-4000-8000-000000000005', 'https://images.unsplash.com/photo-1662386392847-8849cf0e6189?auto=format&fit=crop&w=900&q=80', 0),
  ('10000000-0000-4000-8000-000000000006', 'https://images.unsplash.com/photo-1662386392847-8849cf0e6189?auto=format&fit=crop&w=900&q=80', 0),
  ('10000000-0000-4000-8000-000000000007', 'https://images.unsplash.com/photo-1770189993552-04e03bc324a0?auto=format&fit=crop&w=900&q=80', 0),
  ('10000000-0000-4000-8000-000000000008', 'https://images.unsplash.com/photo-1516703713542-594d741f66c1?auto=format&fit=crop&w=900&q=80', 0),
  ('10000000-0000-4000-8000-000000000009', 'https://images.unsplash.com/photo-1516703713542-594d741f66c1?auto=format&fit=crop&w=900&q=80', 0);

insert into public.inquiries (
  id,
  legacy_transaction_id,
  buyer_profile_id,
  status,
  total_items,
  total_amount,
  submitted_at
)
values
  (
    '30000000-0000-4000-8000-000000000001',
    'txn-1001',
    '22222222-2222-4222-8222-222222222222',
    'pending',
    1,
    1280,
    '2026-03-09T10:15:00+02:00'
  ),
  (
    '30000000-0000-4000-8000-000000000002',
    'txn-1002',
    '11111111-1111-4111-8111-111111111111',
    'completed',
    1,
    249,
    '2026-03-10T16:40:00+02:00'
  ),
  (
    '30000000-0000-4000-8000-000000000003',
    'txn-1003',
    '22222222-2222-4222-8222-222222222222',
    'in_review',
    1,
    1110,
    '2026-03-11T09:20:00+02:00'
  );

insert into public.inquiry_items (
  inquiry_id,
  listing_id,
  seller_profile_id,
  item_title,
  item_brand,
  quantity,
  unit_price
)
values
  (
    '30000000-0000-4000-8000-000000000001',
    '10000000-0000-4000-8000-000000000001',
    '11111111-1111-4111-8111-111111111111',
    'Viscaria FL',
    'Butterfly',
    1,
    1280
  ),
  (
    '30000000-0000-4000-8000-000000000002',
    '10000000-0000-4000-8000-000000000004',
    '33333333-3333-4333-8333-333333333333',
    'Hurricane 3 Neo Provincial Blue Sponge',
    'DHS',
    1,
    249
  ),
  (
    '30000000-0000-4000-8000-000000000003',
    '10000000-0000-4000-8000-000000000005',
    '33333333-3333-4333-8333-333333333333',
    'Acoustic Inner Carbon',
    'Nittaku',
    1,
    1110
  );
