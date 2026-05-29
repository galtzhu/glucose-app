-- ============================================================
-- 糖记 · GI 食品 seed 数据
-- 先运行 supabase_gi_meal_schema.sql，再运行本文件。
-- ============================================================

insert into public.food_gi_items
  (canonical_name, name_zh, name_en, category, gi, carbs_per_100g, source, source_ref, confidence, notes)
values
  ('white_bread', '白面包', 'White bread', 'bread', 75, 49.0, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; carbs are approximate per 100g and must be reviewed before clinical use'),
  ('corn_tortilla', '玉米饼', 'Corn tortilla', 'bread', 46, 44.6, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; carbs are approximate per 100g and must be reviewed before clinical use'),
  ('bagel', '贝果', 'Bagel', 'bread', 72, 53.0, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; carbs are approximate per 100g and must be reviewed before clinical use'),
  ('wheat_bread', '全麦面包', 'Wheat bread', 'bread', 74, 43.0, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; carbs are approximate per 100g and must be reviewed before clinical use'),
  ('baked_potato', '烤土豆', 'Baked potato', 'vegetable', 85, 21.2, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; carbs are approximate per 100g and must be reviewed before clinical use'),
  ('white_rice', '白米饭', 'White rice', 'grain', 87, 28.2, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; cooked rice carbs vary by water ratio'),
  ('pasta', '意大利面', 'Pasta', 'pasta_noodle', 49, 30.9, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; cooked texture changes glycemic response'),
  ('sweet_potato', '红薯', 'Sweet potato', 'vegetable', 54, 20.7, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; preparation method changes glycemic response'),
  ('barley', '大麦', 'Barley', 'grain', 25, 28.2, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; cooked grain approximate carbs'),
  ('brown_rice', '糙米饭', 'Brown rice', 'grain', 55, 25.6, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; cooked rice carbs vary by water ratio'),
  ('oatmeal', '燕麦粥', 'Oatmeal', 'cereal', 61, 12.0, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; cooked oatmeal approximate carbs'),
  ('couscous', '古斯米', 'Couscous', 'grain', 65, 23.2, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; cooked couscous approximate carbs'),
  ('cows_milk', '牛奶', 'Cow''s milk', 'dairy', 37, 4.8, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; plain milk approximate carbs'),
  ('soy_milk', '豆奶', 'Soy milk', 'dairy_alternative', 34, 2.9, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; product sugar content varies'),
  ('rice_milk', '米浆', 'Rice milk', 'dairy_alternative', 86, 9.2, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; product sugar content varies'),
  ('yogurt', '酸奶', 'Yogurt', 'dairy', 41, 4.7, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; sweetened yogurt differs greatly'),
  ('pineapple', '菠萝', 'Pineapple', 'fruit', 66, 13.1, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; ripeness changes sugar content'),
  ('orange', '橙子', 'Orange', 'fruit', 43, 11.8, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; whole fruit differs from juice'),
  ('mango', '芒果', 'Mango', 'fruit', 51, 15.0, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; ripeness changes sugar content'),
  ('pear', '梨', 'Pear', 'fruit', 33, 15.2, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; whole fruit differs from juice'),
  ('apple', '苹果', 'Apple', 'fruit', 36, 13.8, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; whole fruit differs from juice'),
  ('banana', '香蕉', 'Banana', 'fruit', 51, 22.8, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; ripeness changes GI and carbs'),
  ('watermelon', '西瓜', 'Watermelon', 'fruit', 76, 7.6, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; GI is high but typical GL can be low because carbs per serving are low'),
  ('grapes', '葡萄', 'Grapes', 'fruit', 46, 18.1, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; portion size matters'),
  ('carrots', '胡萝卜', 'Carrots', 'vegetable', 39, 8.2, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; cooked/raw values differ'),
  ('corn', '玉米', 'Corn', 'vegetable', 52, 21.0, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; sweet corn approximate carbs'),
  ('peas', '豌豆', 'Peas', 'legume', 51, 15.6, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; cooked peas approximate carbs'),
  ('chickpeas', '鹰嘴豆', 'Chickpeas', 'legume', 28, 27.4, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; cooked chickpeas approximate carbs'),
  ('kidney_beans', '芸豆', 'Kidney beans', 'legume', 24, 22.8, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; cooked beans approximate carbs'),
  ('black_beans', '黑豆', 'Black beans', 'legume', 30, 23.7, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; cooked beans approximate carbs'),
  ('peanuts', '花生', 'Peanuts', 'nut', 7, 16.1, 'VA Whole Health CC + USDA/FDC approximate carbs', 'https://www.va.gov/wholehealthlibrary/tools/glycemic-index.asp', 0.7, 'GI from VA common-food table; roasted/salted products vary')
on conflict (canonical_name) do update set
  name_zh = excluded.name_zh,
  name_en = excluded.name_en,
  category = excluded.category,
  gi = excluded.gi,
  carbs_per_100g = excluded.carbs_per_100g,
  source = excluded.source,
  source_ref = excluded.source_ref,
  confidence = excluded.confidence,
  notes = excluded.notes,
  updated_at = now();

insert into public.food_aliases (food_id, alias, lang)
select id, name_zh, 'zh' from public.food_gi_items where name_zh is not null
on conflict (food_id, alias) do nothing;

insert into public.food_aliases (food_id, alias, lang)
select id, name_en, 'en' from public.food_gi_items where name_en is not null
on conflict (food_id, alias) do nothing;

with alias_seed(canonical_name, alias, lang) as (
  values
    ('white_bread', '白吐司', 'zh'), ('white_bread', '吐司', 'zh'), ('white_bread', '切片面包', 'zh'), ('white_bread', '面包片', 'zh'), ('white_bread', '白方包', 'zh'), ('white_bread', 'toast', 'en'),
    ('corn_tortilla', '墨西哥玉米饼', 'zh'), ('corn_tortilla', '玉米薄饼', 'zh'), ('corn_tortilla', 'tortilla', 'en'),
    ('bagel', '百吉饼', 'zh'),
    ('wheat_bread', '麦面包', 'zh'), ('wheat_bread', '小麦面包', 'zh'), ('wheat_bread', '全麦吐司', 'zh'), ('wheat_bread', 'whole wheat bread', 'en'),
    ('baked_potato', '烤马铃薯', 'zh'), ('baked_potato', '焗土豆', 'zh'), ('baked_potato', '焗马铃薯', 'zh'),
    ('white_rice', '米饭', 'zh'), ('white_rice', '白饭', 'zh'), ('white_rice', '大米饭', 'zh'), ('white_rice', '熟米饭', 'zh'), ('white_rice', '蒸米饭', 'zh'), ('white_rice', 'cooked rice', 'en'), ('white_rice', 'steamed rice', 'en'),
    ('pasta', '意面', 'zh'), ('pasta', '通心粉', 'zh'), ('pasta', '西式面', 'zh'), ('pasta', 'spaghetti', 'en'),
    ('sweet_potato', '地瓜', 'zh'), ('sweet_potato', '番薯', 'zh'), ('sweet_potato', '甘薯', 'zh'), ('sweet_potato', '烤红薯', 'zh'), ('sweet_potato', '蒸红薯', 'zh'),
    ('barley', '大麦饭', 'zh'), ('barley', '薏麦', 'zh'),
    ('brown_rice', '糙米', 'zh'), ('brown_rice', '玄米', 'zh'),
    ('oatmeal', '燕麦', 'zh'), ('oatmeal', '麦片', 'zh'), ('oatmeal', '即食燕麦', 'zh'), ('oatmeal', '煮燕麦', 'zh'), ('oatmeal', 'oats', 'en'),
    ('couscous', '库斯库斯', 'zh'), ('couscous', '蒸粗麦粉', 'zh'),
    ('cows_milk', '纯牛奶', 'zh'), ('cows_milk', '鲜奶', 'zh'), ('cows_milk', '全脂牛奶', 'zh'), ('cows_milk', '低脂牛奶', 'zh'), ('cows_milk', 'milk', 'en'),
    ('soy_milk', '豆浆', 'zh'), ('soy_milk', '无糖豆浆', 'zh'), ('soy_milk', 'soybean milk', 'en'),
    ('rice_milk', '米奶', 'zh'),
    ('yogurt', '优格', 'zh'), ('yogurt', '无糖酸奶', 'zh'), ('yogurt', '希腊酸奶', 'zh'), ('yogurt', 'yoghurt', 'en'),
    ('pineapple', '凤梨', 'zh'),
    ('orange', '橙', 'zh'), ('orange', '甜橙', 'zh'),
    ('pear', '梨子', 'zh'), ('pear', '雪梨', 'zh'), ('pear', '香梨', 'zh'),
    ('apple', '蘋果', 'zh'),
    ('grapes', '提子', 'zh'),
    ('carrots', '红萝卜', 'zh'), ('carrots', '甘笋', 'zh'),
    ('corn', '甜玉米', 'zh'), ('corn', '玉米粒', 'zh'), ('corn', '煮玉米', 'zh'), ('corn', 'sweet corn', 'en'),
    ('peas', '青豆', 'zh'), ('peas', '豌豆粒', 'zh'),
    ('chickpeas', '鸡豆', 'zh'), ('chickpeas', '雪莲子', 'zh'),
    ('kidney_beans', '腰豆', 'zh'), ('kidney_beans', '红腰豆', 'zh'),
    ('peanuts', '花生米', 'zh'), ('peanuts', '落花生', 'zh')
)
insert into public.food_aliases (food_id, alias, lang)
select f.id, a.alias, a.lang
from alias_seed a
join public.food_gi_items f on f.canonical_name = a.canonical_name
on conflict (food_id, alias) do nothing;
