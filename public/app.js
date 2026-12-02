/**
 * Stylife storefront
 * Catalogue, shopping bag, checkout, and order tracking
 */

const state = {
  lang: 'bn',
  products: [],
  catalogLoaded: false,
  selectedVariants: {},
  cardQuantities: {},
  searchQuery: '',
  sortBy: 'featured',
  heroId: null,
  cart: [],
  selectedZone: 'coxs_bazar',
  selectedPayment: 'cod',
  currentCategory: 'all',
  settings: {
    contact_phone: '01711237482',
    contact_whatsapp: '8801711237482',
    contact_email: 'shafiulazam7482@gmail.com',
    mobile_payment_number: '01313602221',
  },
};

const HERO_CAROUSEL_INTERVAL_MS = 1500;
let heroCarouselTimer = null;

const i18n = {
  "bn": {
    "announcement_badge": "স্পেশাল অফার",
    "announcement_text": "ছাড়কৃত মূল্যে পোলো টি-শার্ট কিনুন",
    "brand_slogan": "হোলসেল • আউটলেট • এক্সপোর্ট",
    "nav_shop": "সব পণ্য",
    "nav_bundles": "স্পেশাল অফার",
    "nav_wholesale": "পাইকারি",
    "nav_looks": "স্টাইল গাইড",
    "nav_story": "আমাদের কথা",
    "nav_guide": "সহায়তা",
    "nav_faq": "প্রশ্নোত্তর",
    "nav_track": "অর্ডার ট্র্যাকিং",
    "cart_label": "ব্যাগ",
    "hero_tag": "Stylife ফ্যাশন আউটলেট",
    "hero_title_accent": "ছাড়কৃত মূল্যে",
    "hero_title_main": "পোলো টি-শার্ট কিনুন",
    "hero_desc": "পোলো, টি-শার্ট, প্যান্ট, জুতা ও অ্যাকসেসরিজের কালেকশন। অনলাইনে কেনাকাটা করুন, কক্সবাজার আউটলেটে আসুন অথবা পাইকারি ও এক্সপোর্ট অর্ডারের জন্য যোগাযোগ করুন।",
    "hero_cta": "পোলো দেখুন",
    "hero_bundles_cta": "কম্বো অফার দেখুন",
    "trust_1": "পাইকারি অর্ডার",
    "trust_2": "কক্সবাজার আউটলেট",
    "trust_3": "দেশজুড়ে ডেলিভারি",
    "float_offer": "পোলোতে ছাড়",
    "float_outlet": "হোলসেল ও আউটলেট",
    "featured_badge": "পোলো অফার",
    "badge_everyday": "এভরিডে কালেকশন",
    "badge_footwear": "ফুটওয়্যার",
    "add_btn": "ব্যাগে নিন",
    "choose_size": "সাইজ বেছে নিন",
    "shop_tag": "ক্যাটালগ",
    "shop_title": "Stylife ফ্যাশন কালেকশন",
    "demo_note": "প্রদর্শিত পণ্য, ছবি, দাম ও স্টক নমুনা।",
    "tab_all": "সব পণ্য",
    "tab_polo": "পোলো",
    "tab_tshirt": "টি-শার্ট",
    "tab_pants": "প্যান্ট",
    "tab_shoes": "জুতা",
    "tab_accessories": "অ্যাকসেসরিজ",
    "sort_label": "সাজান",
    "sort_featured": "ফিচার্ড",
    "sort_asc": "দাম কম থেকে বেশি",
    "sort_desc": "দাম বেশি থেকে কম",
    "sort_name": "নাম অনুসারে",
    "search_placeholder": "পোলো, জুতা, প্যান্ট খুঁজুন…",
    "in_stock": "ইন স্টক",
    "out_of_stock": "স্টক শেষ",
    "quick_view": "বিস্তারিত দেখুন",
    "bundles_tag": "কম্বো ডিল",
    "bundles_title": "Stylife স্পেশাল অফার",
    "bundles_subtitle": "একক পণ্যের ছাড় মিলিয়ে কম্বোর দাম দেখুন। প্রতিটি পণ্যের সাইজ আলাদা করে বেছে নিন।",
    "bundle_duo_tag": "পোলো অফার",
    "bundle_duo_title": "পোলো ডুও",
    "bundle_duo_desc": "দুই রঙের পোলো, একসঙ্গে।",
    "bundle_daily_tag": "ডেইলি ওয়্যার",
    "bundle_daily_title": "এভরিডে এসেনশিয়ালস",
    "bundle_daily_desc": "টি-শার্ট, চিনো ও ক্যাপের সহজ ক্যাজুয়াল সেট।",
    "bundle_complete_tag": "ফুল আউটফিট",
    "bundle_complete_title": "কমপ্লিট লুক কম্বো",
    "bundle_complete_desc": "পোলো, প্যান্ট, জুতা ও বেল্ট দিয়ে সাজানো সেট।",
    "set_size_action": "সাইজ বেছে নিন",
    "set_add_action": "সেটটি ব্যাগে নিন",
    "shop_ways_tag": "কেনাকাটার উপায়",
    "shop_ways_title": "আউটলেট, পাইকারি ও এক্সপোর্ট",
    "shop_ways_subtitle": "নিজের জন্য কেনাকাটা বা ব্যবসার জন্য বাল্ক অর্ডার করুন।",
    "retail_tag": "রিটেইল ও আউটলেট",
    "retail_title": "নিজের জন্য কেনাকাটা",
    "retail_1": "সাইজ ও দাম দেখে অনলাইনে পণ্য অর্ডার করুন।",
    "retail_2": "কক্সবাজার আউটলেটে এসে কালেকশন দেখুন।",
    "retail_3": "পোলো ও পোশাকের চলতি অফার দেখুন।",
    "retail_4": "অর্ডার কোড ও মোবাইল নম্বর দিয়ে অর্ডার ট্র্যাক করুন।",
    "wholesale_tag": "পাইকারি ও এক্সপোর্ট",
    "wholesale_title": "ব্যবসার জন্য বাল্ক অর্ডার",
    "wholesale_1": "দোকান, রিসেলার ও বুটিকের জন্য পাইকারি অর্ডার।",
    "wholesale_2": "সাইজ, রঙ ও পরিমাণ উল্লেখ করে কোটেশন নিন।",
    "wholesale_3": "এক্সপোর্টের গন্তব্য ও চাহিদা জানিয়ে যোগাযোগ করুন।",
    "wholesale_contact": "পাইকারি ও এক্সপোর্টের জন্য WhatsApp করুন",
    "pillar_1_title": "ফ্যাশন আউটলেট",
    "pillar_1_desc": "কক্সবাজারে সরাসরি কালেকশন দেখুন।",
    "pillar_2_title": "হোলসেল কোটেশন",
    "pillar_2_desc": "বাল্ক অর্ডারের জন্য সাইজ ও পরিমাণ জানান।",
    "pillar_3_title": "কুরিয়ার ডেলিভারি",
    "pillar_3_desc": "অর্ডার দেওয়ার সময় এলাকার চার্জ দেখুন।",
    "pillar_4_title": "সাইজ সহায়তা",
    "pillar_4_desc": "ফিট বা মাপ জানতে WhatsApp করুন।",
    "looks_tag": "স্টাইল গাইড",
    "looks_title": "তিনভাবে সাজান আপনার লুক",
    "looks_subtitle": "ছবির লুক পছন্দ হলে সেটের পণ্যগুলো নিজের সাইজে বেছে নিন।",
    "look_smart_tag": "স্মার্ট ক্যাজুয়াল",
    "look_smart_title": "পোলো ও চিনো",
    "look_smart_desc": "নেভি পোলো আর স্যান্ড চিনোতে অফিস-পরবর্তী আড্ডা বা ডিনারের জন্য সহজ লুক।",
    "look_weekend_tag": "উইকেন্ড",
    "look_weekend_title": "আইভরি পোলো ও স্নিকার্স",
    "look_weekend_desc": "হালকা রঙের পোলো ও স্নিকার্সে ছুটির দিনের পোশাক।",
    "look_city_tag": "সিটি ক্যাজুয়াল",
    "look_city_title": "টি-শার্ট, চিনো ও ক্যাপ",
    "look_city_desc": "চারকোল টি-শার্ট, হালকা চিনো ও নেভি ক্যাপে প্রতিদিনের লুক।",
    "look_items": "এই লুকের পণ্য",
    "story_head": "Stylife",
    "story_head_accent": "কক্সবাজার ফ্যাশন আউটলেট",
    "story_p1": "Stylife-এ পোলো, টি-শার্ট, প্যান্ট, জুতা ও অ্যাকসেসরিজ পাওয়া যায়। নিজের জন্য একক পণ্য বা মিলিয়ে সাজানো আউটফিট বেছে নিতে পারেন।",
    "story_p2": "আউটলেটের কালেকশন দেখতে কক্সবাজারে আসুন। দোকান, রিসেলার বা এক্সপোর্ট অর্ডারের জন্য পণ্য ও পরিমাণ জানিয়ে WhatsApp-এ যোগাযোগ করুন।",
    "high_1_title": "আউটলেট ও অনলাইন",
    "high_1_desc": "দোকানে এসে দেখুন অথবা অনলাইনে অর্ডার করুন।",
    "high_2_title": "পাইকারি ও এক্সপোর্ট",
    "high_2_desc": "বাল্ক অর্ডারের মূল্য ও স্টক জানতে যোগাযোগ করুন।",
    "guide_title": "কেনাকাটার সহায়তা",
    "guide_whatsapp": "WhatsApp-এ কথা বলুন",
    "guide_1_title": "পোশাকের সাইজ",
    "guide_1_desc": "পোলো বা টি-শার্টের জন্য আপনার পছন্দের পোশাকটি সমতল জায়গায় রেখে বুকের প্রস্থ মাপুন। মাপ মিলিয়ে নিতে ইনবক্সে জিজ্ঞাসা করুন।",
    "guide_1_link": "পোলো কালেকশন",
    "guide_2_title": "জুতার মাপ",
    "guide_2_desc": "আপনার বর্তমান জুতার EU সাইজ দেখে শুরু করুন। দুই সাইজের মাঝামাঝি হলে পায়ের দৈর্ঘ্য জানিয়ে ফিট সম্পর্কে জিজ্ঞাসা করুন।",
    "guide_2_link": "জুতার কালেকশন",
    "guide_3_title": "অর্ডারের খবর",
    "guide_3_desc": "অর্ডার দেওয়ার পরে কোডটি সংরক্ষণ করুন। একই মোবাইল নম্বর দিয়ে বর্তমান স্ট্যাটাস দেখতে পারবেন।",
    "guide_3_link": "অর্ডার ট্র্যাক করুন",
    "guide_4_title": "আউটলেট ভিজিট",
    "guide_4_desc": "আউটলেটে আসার আগে পছন্দের পণ্যের সাইজ ও স্টক WhatsApp-এ জেনে নিতে পারেন। ঠিকানা নিচে দেওয়া আছে।",
    "guide_4_link": "ঠিকানা দেখুন",
    "faq_tag": "প্রশ্নোত্তর",
    "faq_title": "সচরাচর জিজ্ঞাসা",
    "faq_subtitle": "সাইজ, পাইকারি অর্ডার, ডেলিভারি ও পেমেন্টের তথ্য।",
    "faq_1_q": "পোলো, টি-শার্ট ও জুতার সাইজ কীভাবে বেছে নেব?",
    "faq_1_a": "পণ্যের কার্ডে যে সাইজগুলো আছে সেখান থেকে বেছে নিন। প্যান্টের সাইজ কোমরের ইঞ্চি মাপে এবং জুতার সাইজ EU মাপে দেওয়া। ফিট নিয়ে প্রশ্ন থাকলে WhatsApp করুন।",
    "faq_2_q": "পাইকারি ও এক্সপোর্টের জন্য কীভাবে যোগাযোগ করব?",
    "faq_2_a": "WhatsApp-এ পণ্যের নাম, সাইজ, পরিমাণ ও গন্তব্য লিখুন। মূল্য, স্টক ও ডেলিভারির তথ্য আলোচনা করে অর্ডার নির্ধারণ করা হবে।",
    "faq_3_q": "ডেলিভারি চার্জ কোথায় দেখব?",
    "faq_3_a": "চেকআউটে কক্সবাজার শহর বা শহরের বাইরে নির্বাচন করলে ডেলিভারি ফি ও মোট মূল্য দেখা যাবে।",
    "faq_4_q": "কোন পেমেন্ট মাধ্যম ব্যবহার করতে পারব?",
    "faq_4_a": "ক্যাশ অন ডেলিভারি অথবা bKash, Nagad ও Rocket বেছে নিতে পারেন। মোবাইল পেমেন্টের নম্বর চেকআউটে ও অর্ডার কনফার্মেশনে দেখা যাবে।",
    "faq_5_q": "কক্সবাজার আউটলেট কোথায়?",
    "faq_6_q": "ভুল পণ্য পেলে বা সাইজ না মিললে কী করব?",
    "faq_6_a": "অর্ডার কোড, পণ্যের ছবি ও সমস্যাটি WhatsApp-এ পাঠান। পরিবর্তন বা ফেরতের শর্ত জানতে যোগাযোগ করুন।",
    "cart_drawer_title": "আপনার শপিং ব্যাগ",
    "cart_empty": "আপনার শপিং ব্যাগ খালি।",
    "cart_subtotal_label": "পণ্যের মূল্য",
    "cart_delivery_note": "ডেলিভারি চার্জ",
    "cart_est_total": "মোট প্রদেয়",
    "proceed_checkout": "চেকআউট করুন",
    "checkout_title": "অর্ডার সম্পন্ন করুন",
    "form_name": "আপনার পূর্ণ নাম",
    "form_phone": "১১ ডিজিটের মোবাইল নম্বর",
    "form_address": "সম্পূর্ণ ডেলিভারি ঠিকানা",
    "form_zone": "ডেলিভারি এলাকা নির্বাচন করুন",
    "zone_inside_title": "কক্সবাজার শহর",
    "zone_inside_desc": "শহরের ঠিকানায় ডেলিভারি",
    "zone_outside_title": "কক্সবাজার শহরের বাইরে",
    "zone_outside_desc": "কুরিয়ার ডেলিভারি",
    "form_payment": "পেমেন্ট মাধ্যম",
    "pay_cod": "ক্যাশ অন ডেলিভারি",
    "payment_manual": "ম্যানুয়াল যাচাই",
    "payment_cod_instruction": "পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন।",
    "form_notes": "অর্ডার নোট (ঐচ্ছিক)",
    "confirm_order_btn": "অর্ডার নিশ্চিত করুন",
    "order_success_title": "অর্ডার গ্রহণ করা হয়েছে",
    "order_success_desc": "অর্ডার ট্র্যাক করতে নিচের কোডটি সংরক্ষণ করুন।",
    "order_code_label": "আপনার অর্ডার কোড",
    "success_whatsapp_note": "হোয়াটসঅ্যাপে অর্ডারের তথ্য পাঠাতে নিচের বাটনটি ব্যবহার করুন।",
    "success_whatsapp_action": "WhatsApp-এ অর্ডার পাঠান",
    "continue_shopping": "শপিং চালিয়ে যান",
    "track_title": "অর্ডার ট্র্যাকিং",
    "track_subtitle": "অর্ডার কোড এবং মোবাইল নম্বর দিয়ে বর্তমান অবস্থা জানুন।",
    "track_code_label": "অর্ডার কোড *",
    "track_phone_label": "মোবাইল নম্বর *",
    "track_btn": "অর্ডার ট্র্যাক করুন",
    "footer_brand_desc": "কক্সবাজারে Stylife-এর পোশাক, জুতা ও অ্যাকসেসরিজের আউটলেট। হোলসেল ও এক্সপোর্টের জন্য যোগাযোগ করুন।",
    "footer_col_shop": "পণ্যের ক্যাটাগরি",
    "footer_col_policy": "নীতিমালা ও সেবা",
    "footer_col_contact": "যোগাযোগ ও ঠিকানা",
    "footer_rights": "সর্বস্বত্ব সংরক্ষিত।",
    "store_address": "এন্ডারসন রোড, ইউজানা সেন্টার, নিচতলা, ১ম গলি, কক্সবাজার",
    "payment_number_label": "bKash, Nagad ও Rocket",
    "policy_shipping": "ডেলিভারি তথ্য",
    "policy_refund": "রিটার্ন ও এক্সচেঞ্জ",
    "policy_privacy": "গোপনীয়তা নীতি",
    "policy_terms": "শর্তাবলী",
    "ticker_1": "ছাড়কৃত মূল্যে পোলো টি-শার্ট",
    "ticker_2": "কক্সবাজার ফ্যাশন আউটলেট",
    "ticker_3": "সারাদেশে কুরিয়ার ডেলিভারি",
    "ticker_4": "স্পেশাল কম্বো অফার",
    "ticker_5": "ক্যাশ অন ডেলিভারি",
    "ticker_6": "হোলসেল ও এক্সপোর্ট অর্ডার",
    "ticker_7": "জুতা ও অ্যাকসেসরিজ",
    "ticker_8": "হোয়াটসঅ্যাপে সাইজ সহায়তা"
  },
  "en": {
    "announcement_badge": "Special Offer",
    "announcement_text": "Shop Polo Shirts at Special Prices",
    "brand_slogan": "Wholesale • Outlet • Export",
    "nav_shop": "Shop",
    "nav_bundles": "Offers",
    "nav_wholesale": "Wholesale",
    "nav_looks": "Style Guide",
    "nav_story": "Our Story",
    "nav_guide": "Help",
    "nav_faq": "FAQ",
    "nav_track": "Track Order",
    "cart_label": "Bag",
    "hero_tag": "Stylife Fashion Outlet",
    "hero_title_accent": "Polo shirts",
    "hero_title_main": "at special prices",
    "hero_desc": "Shop polos, tees, pants, shoes, and accessories online or at our Cox’s Bazar outlet. Get in touch for wholesale and export orders.",
    "hero_cta": "Shop Polos",
    "hero_bundles_cta": "Explore Combo Offers",
    "trust_1": "Wholesale Orders",
    "trust_2": "Cox’s Bazar Outlet",
    "trust_3": "Nationwide Delivery",
    "float_offer": "Polo Offers",
    "float_outlet": "Wholesale & Outlet",
    "featured_badge": "Polo Offer",
    "badge_everyday": "Everyday",
    "badge_footwear": "Footwear",
    "add_btn": "Add to Bag",
    "choose_size": "Choose Size",
    "shop_tag": "Catalogue",
    "shop_title": "The Stylife Collection",
    "demo_note": "Products, photos, prices, and stock shown are samples.",
    "tab_all": "All Products",
    "tab_polo": "Polos",
    "tab_tshirt": "T-Shirts",
    "tab_pants": "Pants",
    "tab_shoes": "Shoes",
    "tab_accessories": "Accessories",
    "sort_label": "Sort by",
    "sort_featured": "Featured",
    "sort_asc": "Price, Low to High",
    "sort_desc": "Price, High to Low",
    "sort_name": "Name",
    "search_placeholder": "Search polos, shoes, pants…",
    "in_stock": "In Stock",
    "out_of_stock": "Sold Out",
    "quick_view": "Quick View",
    "bundles_tag": "Combo Deals",
    "bundles_title": "Stylife Special Offers",
    "bundles_subtitle": "See the combined savings on sale items and choose the size for each piece.",
    "bundle_duo_tag": "Polo Offer",
    "bundle_duo_title": "Polo Duo",
    "bundle_duo_desc": "Two polos in complementary colors.",
    "bundle_daily_tag": "Daily Wear",
    "bundle_daily_title": "Everyday Essentials",
    "bundle_daily_desc": "A casual set with a tee, chinos, and a cap.",
    "bundle_complete_tag": "Full Outfit",
    "bundle_complete_title": "Complete Look Combo",
    "bundle_complete_desc": "A complete outfit with polo, pants, shoes, and belt.",
    "set_size_action": "Choose Sizes",
    "set_add_action": "Add Set to Bag",
    "shop_ways_tag": "Ways to Shop",
    "shop_ways_title": "Outlet, Wholesale & Export",
    "shop_ways_subtitle": "Shop for yourself or enquire about bulk orders for your business.",
    "retail_tag": "Retail & Outlet",
    "retail_title": "Shop for Yourself",
    "retail_1": "Check sizes and prices before ordering online.",
    "retail_2": "Browse the collection at our Cox’s Bazar outlet.",
    "retail_3": "Explore current offers on polos and more.",
    "retail_4": "Track an order using your order code and mobile number.",
    "wholesale_tag": "Wholesale & Export",
    "wholesale_title": "Bulk Orders for Businesses",
    "wholesale_1": "Wholesale orders for shops, resellers, and boutiques.",
    "wholesale_2": "Request a quote with sizes, colors, and quantities.",
    "wholesale_3": "Share your destination and requirements for export enquiries.",
    "wholesale_contact": "Enquire on WhatsApp",
    "pillar_1_title": "Fashion Outlet",
    "pillar_1_desc": "See the collection in Cox’s Bazar.",
    "pillar_2_title": "Wholesale Quotes",
    "pillar_2_desc": "Send your sizes and quantities for a bulk quote.",
    "pillar_3_title": "Courier Delivery",
    "pillar_3_desc": "See the delivery fee for your area before ordering.",
    "pillar_4_title": "Sizing Help",
    "pillar_4_desc": "Ask about measurements and fit on WhatsApp.",
    "looks_tag": "Style Guide",
    "looks_title": "Three Ways to Style Your Outfit",
    "looks_subtitle": "Pick an outfit and select your size for each featured piece.",
    "look_smart_tag": "Smart Casual",
    "look_smart_title": "Polo & Chinos",
    "look_smart_desc": "A navy polo and sand chinos for dinner or catching up after work.",
    "look_weekend_tag": "Weekend",
    "look_weekend_title": "Ivory Polo & Sneakers",
    "look_weekend_desc": "Keep it light with an ivory polo and matching sneakers.",
    "look_city_tag": "City Casual",
    "look_city_title": "Tee, Chinos & Cap",
    "look_city_desc": "A charcoal tee, light chinos, and a navy cap for everyday wear.",
    "look_items": "Shop the Look",
    "story_head": "Stylife",
    "story_head_accent": "Cox’s Bazar Fashion Outlet",
    "story_p1": "Stylife brings polos, tees, pants, shoes, and accessories together. Buy individual pieces or put together a matching outfit.",
    "story_p2": "Visit our Cox’s Bazar outlet to browse the collection. For resale and export, send us your product list and quantities on WhatsApp.",
    "high_1_title": "Outlet & Online",
    "high_1_desc": "Browse at the outlet or place an order online.",
    "high_2_title": "Wholesale & Export",
    "high_2_desc": "Get in touch for bulk pricing and stock.",
    "guide_title": "Shopping Help",
    "guide_whatsapp": "Chat on WhatsApp",
    "guide_1_title": "Clothing Size",
    "guide_1_desc": "Lay a well-fitting top flat and measure the chest width. Message us to compare measurements before ordering.",
    "guide_1_link": "Browse Polos",
    "guide_2_title": "Shoe Size",
    "guide_2_desc": "Start with the EU size of a pair you already wear. If you are between sizes, tell us your foot length.",
    "guide_2_link": "Browse Shoes",
    "guide_3_title": "Order Updates",
    "guide_3_desc": "Save the code you receive after ordering. Use it with the same phone number to check the current status.",
    "guide_3_link": "Track Your Order",
    "guide_4_title": "Visit the Outlet",
    "guide_4_desc": "Ask us on WhatsApp about size and stock before visiting. Find the outlet address below.",
    "guide_4_link": "See the Address",
    "faq_tag": "FAQ",
    "faq_title": "Frequently Asked Questions",
    "faq_subtitle": "Sizing, wholesale orders, delivery, and payments.",
    "faq_1_q": "How do I choose a size for polos, tees, or shoes?",
    "faq_1_a": "Choose from the sizes listed on each product. Trouser sizes are waist measurements in inches. Shoes use EU sizing. Message us on WhatsApp for fit help.",
    "faq_2_q": "How do I enquire about wholesale or export?",
    "faq_2_a": "Send the product names, sizes, quantities, and destination on WhatsApp. We can discuss pricing, stock, and delivery for your order.",
    "faq_3_q": "Where do I find the delivery fee?",
    "faq_3_a": "Select Cox’s Bazar city or outside Cox’s Bazar at checkout to see the delivery fee and total.",
    "faq_4_q": "Which payment methods are available?",
    "faq_4_a": "Choose cash on delivery, bKash, Nagad, or Rocket. The mobile payment number appears at checkout and in the order confirmation.",
    "faq_5_q": "Where is the Cox’s Bazar outlet?",
    "faq_6_q": "What if I receive the wrong item or the size does not fit?",
    "faq_6_a": "Send your order code, photos, and a description on WhatsApp. Contact the store for exchange or return terms.",
    "cart_drawer_title": "Your Shopping Bag",
    "cart_empty": "Your shopping bag is empty.",
    "cart_subtotal_label": "Subtotal",
    "cart_delivery_note": "Delivery Fee",
    "cart_est_total": "Estimated Total",
    "proceed_checkout": "Proceed to Checkout",
    "checkout_title": "Complete Your Order",
    "form_name": "Full Name",
    "form_phone": "11-Digit Mobile Number",
    "form_address": "Full Delivery Address",
    "form_zone": "Select Delivery Area",
    "zone_inside_title": "Cox’s Bazar City",
    "zone_inside_desc": "Delivery within the city",
    "zone_outside_title": "Outside Cox’s Bazar City",
    "zone_outside_desc": "Courier Delivery",
    "form_payment": "Payment Method",
    "pay_cod": "Cash on Delivery",
    "payment_manual": "Manual Verification",
    "payment_cod_instruction": "Pay when you receive the order.",
    "form_notes": "Order Notes (Optional)",
    "confirm_order_btn": "Confirm Order",
    "order_success_title": "Order Received",
    "order_success_desc": "Save the code below to track your order.",
    "order_code_label": "Your Order Code",
    "success_whatsapp_note": "Use the button below to share the order details on WhatsApp.",
    "success_whatsapp_action": "Send Order on WhatsApp",
    "continue_shopping": "Continue Shopping",
    "track_title": "Order Tracking",
    "track_subtitle": "Enter your order code and phone number to check its status.",
    "track_code_label": "Order Code *",
    "track_phone_label": "Phone Number *",
    "track_btn": "Track Order",
    "footer_brand_desc": "Clothing, shoes, and accessories in Cox’s Bazar. Contact Stylife for wholesale and export.",
    "footer_col_shop": "Categories",
    "footer_col_policy": "Policies & Help",
    "footer_col_contact": "Contact & Location",
    "footer_rights": "All rights reserved.",
    "store_address": "Anderson Road, Ujana Center, ground floor, 1st lane, Cox’s Bazar",
    "payment_number_label": "bKash, Nagad & Rocket",
    "policy_shipping": "Shipping & Delivery",
    "policy_refund": "Returns & Exchanges",
    "policy_privacy": "Privacy Policy",
    "policy_terms": "Terms of Service",
    "ticker_1": "Polo Shirts at Special Prices",
    "ticker_2": "Cox’s Bazar Fashion Outlet",
    "ticker_3": "Nationwide Courier Delivery",
    "ticker_4": "Special Combo Offers",
    "ticker_5": "Cash on Delivery",
    "ticker_6": "Wholesale & Export Orders",
    "ticker_7": "Shoes & Accessories",
    "ticker_8": "Sizing Help on WhatsApp"
  }
};

const t = (key) => i18n[state.lang][key];
const isBn = () => state.lang === 'bn';
const byId = (id) => document.getElementById(id);
const productName = (product) => isBn() ? product.name_bn : product.name_en;
const money = (value) => `৳${new Intl.NumberFormat(isBn() ? 'bn-BD' : 'en-BD').format(value)}`;
const paymentNames = { bkash: 'bKash', nagad: 'Nagad', rocket: 'Rocket' };
const zoneKeys = { coxs_bazar: 'zone_inside_title', outside_coxs_bazar: 'zone_outside_title' };
const defaults = { coxs_bazar: 70, outside_coxs_bazar: 150 };
const badgeKeys = { 'Polo Offer': 'featured_badge', Everyday: 'badge_everyday', Footwear: 'badge_footwear' };
const cartKey = 'stylife_cart';

function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value ?? '').replace(/[&<>"']/g, (character) => entities[character]);
}

function defaultVariant(product) {
  return product.variants.find((v) => v.is_default && v.stock > 0)
    || product.variants.find((v) => v.stock > 0)
    || product.variants[0];
}

function currentVariant(product) {
  return product.variants.find((v) => v.id === state.selectedVariants[product.id]) || defaultVariant(product);
}

function remainingStock(variant) {
  const inBag = state.cart.find((item) => item.variantId === variant.id);
  return Math.max(0, variant.stock - (inBag?.quantity || 0));
}

function cartItem(product, variant, quantity) {
  return {
    variantId: variant.id,
    name_bn: product.name_bn,
    name_en: product.name_en,
    size_label: variant.size_label,
    price: variant.price,
    quantity,
    image: product.primary_image,
  };
}

function restoreCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey) || '[]');
    if (!Array.isArray(saved)) return;
    for (const item of saved) {
      const product = state.products.find((p) => p.variants.some((v) => v.id === item.variantId));
      if (!product || !Number.isSafeInteger(item.quantity) || item.quantity < 1) continue;
      const variant = product.variants.find((v) => v.id === item.variantId);
      const quantity = Math.min(item.quantity, remainingStock(variant));
      if (quantity > 0) state.cart.push(cartItem(product, variant, quantity));
    }
  } catch (error) {
    console.error('Could not restore shopping bag:', error);
  }
}

function saveCart() {
  try {
    localStorage.setItem(cartKey, JSON.stringify(state.cart));
  } catch (error) {
    console.error('Could not save shopping bag:', error);
  }
  updateCartUI();
  refreshSetCards();
  state.products.forEach(refreshProductCard);
}

document.addEventListener('DOMContentLoaded', () => {
  byId('lang-toggle-btn').addEventListener('click', () => {
    state.lang = isBn() ? 'en' : 'bn';
    byId('lang-current-label').textContent = isBn() ? 'EN' : 'বাং';
    document.documentElement.lang = state.lang;
    applyLanguage();
  });
  window.addEventListener('scroll', () => byId('site-header').classList.toggle('scrolled', window.scrollY > 20));
  initEventListeners();
  fetchSettings();
  fetchProducts();
});

function applyLanguage() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const translation = t(el.dataset.i18n);
    if (translation) el.textContent = translation;
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  renderProducts();
  renderHero();
  refreshSetCards();
  updateStoreDetails();
}

async function fetchSettings() {
  try {
    const response = await fetch('/api/settings');
    if (!response.ok) return;
    Object.assign(state.settings, await response.json());
    updateStoreDetails();
  } catch (error) {
    console.error('Could not load store settings:', error);
  }
}

function updateStoreDetails() {
  const { contact_phone, contact_whatsapp, contact_email, mobile_payment_number } = state.settings;
  const general = isBn() ? 'হ্যালো, Stylife-এর পণ্য সম্পর্কে জানতে চাই।' : 'Hello, I would like to ask about Stylife products.';
  const wholesale = isBn() ? 'হ্যালো, Stylife-এর পাইকারি বা এক্সপোর্ট অর্ডার সম্পর্কে জানতে চাই।' : 'Hello, I would like to ask about Stylife wholesale or export orders.';
  document.querySelectorAll('[data-store-whatsapp]').forEach((link) => {
    const message = { general, wholesale }[link.dataset.storeWhatsapp];
    link.href = `https://wa.me/${contact_whatsapp}${message ? '?text=' + encodeURIComponent(message) : ''}`;
  });
  const topContact = byId('top-whatsapp-number');
  if (topContact) topContact.textContent = contact_whatsapp.replace(/^88(?=01)/, '');
  document.querySelectorAll('[data-store-phone]').forEach((link) => {
    link.href = `tel:${contact_phone}`;
    link.textContent = contact_phone;
  });
  document.querySelectorAll('[data-store-email]').forEach((link) => {
    link.href = `mailto:${contact_email}`;
    link.textContent = contact_email;
  });
  document.querySelectorAll('[data-payment-number]').forEach((el) => {
    el.textContent = mobile_payment_number;
  });

  document.querySelectorAll('[data-zone-fee]').forEach((el) => {
    el.textContent = money(deliveryFee(el.dataset.zoneFee));
  });
  selectPaymentMethod(state.selectedPayment);
  updateCartUI();
}

function selectCategory(category) {
  state.currentCategory = category;
  document.querySelectorAll('.tab-btn').forEach((tab) => {
    const active = tab.dataset.cat === category;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-pressed', active);
  });
  renderProducts();
}

function resetProductSearch() {
  byId('product-search-input').value = '';
  state.searchQuery = '';
}

function initEventListeners() {
  byId('cart-toggle-btn').addEventListener('click', openCartDrawer);
  byId('close-drawer-btn').addEventListener('click', closeCartDrawer);
  byId('drawer-backdrop').addEventListener('click', closeCartDrawer);
  byId('drawer-checkout-btn').addEventListener('click', () => {
    closeCartDrawer();
    openCheckoutModal();
  });

  document.querySelectorAll('.tab-btn').forEach((tab) => {
    tab.addEventListener('click', () => selectCategory(tab.dataset.cat));
  });
  document.querySelectorAll('[data-category]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      resetProductSearch();
      selectCategory(link.dataset.category);
      byId('shop').scrollIntoView({ behavior: 'smooth' });
    });
  });
  byId('product-search-input').addEventListener('input', (event) => {
    state.searchQuery = event.target.value.toLowerCase().trim();
    renderProducts();
  });
  byId('product-sort-select').addEventListener('change', (event) => {
    state.sortBy = event.target.value;
    renderProducts();
  });

  byId('hero-quick-add-btn').addEventListener('click', () => openProductModal(state.heroId));
  byId('hero-carousel-prev').addEventListener('click', () => {
    navigateHeroProduct(-1);
    startHeroCarousel();
  });
  byId('hero-carousel-next').addEventListener('click', () => {
    navigateHeroProduct(1);
    startHeroCarousel();
  });
  initHeroCarousel();
  document.querySelectorAll('[data-open-set]').forEach((button) => {
    button.addEventListener('click', () => openSetModal(button.closest('[data-set-products]')));
  });

  byId('checkout-form').addEventListener('submit', handleCheckoutSubmit);
  byId('order-track-form').addEventListener('submit', handleTrackingSubmit);
  initSecretAdminTrigger();
}

// Secret Admin Triple Click Trigger Handler
function initSecretAdminTrigger() {
  const triggerEl = document.getElementById('admin-secret-trigger');
  const footerWrap = document.getElementById('footer-copyright-trigger');
  let clickCount = 0;
  let clickTimer = null;

  function triggerAdminRedirect() {
    clickCount = 0;
    clearTimeout(clickTimer);
    showToast('🔒 অ্যাডমিন পোর্টাল ওপেন হচ্ছে...');
    setTimeout(() => {
      window.location.href = '/admin';
    }, 280);
  }

  function handleAdminClick(e) {
    clickCount++;
    clearTimeout(clickTimer);

    if (clickCount >= 3) {
      triggerAdminRedirect();
      return;
    }

    // Reset count if user doesn't complete 3 clicks within 1.5 seconds
    clickTimer = setTimeout(() => {
      clickCount = 0;
    }, 1500);
  }

  if (triggerEl) {
    triggerEl.addEventListener('click', (e) => {
      e.stopPropagation();
      handleAdminClick(e);
    });
  }

  if (footerWrap) {
    footerWrap.addEventListener('click', (e) => {
      handleAdminClick(e);
    });
  }

  // Keyboard shortcut: Ctrl+Shift+A or Cmd+Shift+A
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
      e.preventDefault();
      triggerAdminRedirect();
    }
  });
}

async function fetchProducts() {
  try {
    const response = await fetch('/api/products');
    if (!response.ok) throw new Error('Catalogue unavailable');
    state.products = (await response.json()).filter((product) => product.variants.length > 0);
    state.cart = [];
    restoreCart();
    state.catalogLoaded = true;
    renderProducts();
    renderHero();
    saveCart();
  } catch (error) {
    console.error('Could not load products:', error);
    byId('products-grid').textContent = isBn()
      ? 'পণ্য লোড করা যায়নি। পৃষ্ঠাটি রিফ্রেশ করুন।'
      : 'The catalogue could not be loaded. Please refresh the page.';
  }
}

function productBadge(product) {
  return t(badgeKeys[product.badge]) || '';
}

function renderHero() {
  const product = state.products.find((p) => p.id === state.heroId)
    || state.products.find((p) => p.slug === 'classic-navy-polo') || state.products[0];
  if (!product) return;

  state.heroId = product.id;
  switchHeroProduct(product.id);
  byId('hero-carousel-prev').setAttribute('aria-label', isBn() ? 'আগের পণ্য' : 'Previous product');
  byId('hero-carousel-next').setAttribute('aria-label', isBn() ? 'পরের পণ্য' : 'Next product');
  const controlsDisabled = state.products.length < 2;
  byId('hero-carousel-prev').disabled = controlsDisabled;
  byId('hero-carousel-next').disabled = controlsDisabled;
  startHeroCarousel();
}

function switchHeroProduct(productId) {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return;
  state.heroId = productId;

  const img = byId('hero-featured-img');
  img.src = product.primary_image;
  img.alt = productName(product);
  byId('hero-caption-name').textContent = productName(product);
  byId('hero-caption-sub').textContent = isBn() ? product.short_desc_bn : product.short_desc_en;
  byId('hero-quick-price').textContent = money(currentVariant(product).price);
  byId('hero-quick-add-btn').disabled = product.variants.every((variant) => variant.stock === 0);

  const badge = byId('hero-stage-badge');
  badge.textContent = productBadge(product);
  badge.hidden = !badge.textContent;
}

function navigateHeroProduct(direction) {
  if (state.products.length < 2) return;
  const currentIndex = state.products.findIndex((product) => product.id === state.heroId);
  const nextIndex = (currentIndex + direction + state.products.length) % state.products.length;
  switchHeroProduct(state.products[nextIndex].id);
}

function startHeroCarousel() {
  if (heroCarouselTimer !== null) window.clearInterval(heroCarouselTimer);
  heroCarouselTimer = null;

  const showcase = byId('hero-showcase');
  const interactionActive = showcase.matches(':hover') || showcase.contains(document.activeElement);
  if (state.products.length < 2 || document.hidden || interactionActive) return;

  heroCarouselTimer = window.setInterval(() => navigateHeroProduct(1), HERO_CAROUSEL_INTERVAL_MS);
}

function initHeroCarousel() {
  const showcase = byId('hero-showcase');
  showcase.addEventListener('pointerenter', startHeroCarousel);
  showcase.addEventListener('pointerleave', startHeroCarousel);
  showcase.addEventListener('focusin', startHeroCarousel);
  showcase.addEventListener('focusout', () => {
    window.setTimeout(startHeroCarousel, 0);
  });
  document.addEventListener('visibilitychange', startHeroCarousel);

  const imageWrap = byId('hero-stage-img-wrap');
  let swipeStart = null;
  imageWrap.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    swipeStart = { x: event.clientX, y: event.clientY };
  });
  imageWrap.addEventListener('pointerup', (event) => {
    if (!swipeStart) return;
    const deltaX = event.clientX - swipeStart.x;
    const deltaY = event.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(deltaX) < 45 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    navigateHeroProduct(deltaX < 0 ? 1 : -1);
    startHeroCarousel();
  });
  imageWrap.addEventListener('pointercancel', () => {
    swipeStart = null;
  });
}

function priceMarkup(variant, priceClass = 'price-currency') {
  return `<div class="price-line">
    <span class="${priceClass}" data-sale-price>${money(variant.price)}</span>
    <s class="offer-regular-price" data-regular-price${variant.regular_price > variant.price ? '' : ' hidden'}>${money(variant.regular_price)}</s>
  </div>`;
}

function variantButtons(product, callback) {
  const active = currentVariant(product);
  return product.variants.map((variant) => `
    <button type="button" data-variant="${variant.id}" class="variant-chip${variant.id === active.id ? ' active' : ''}"
      aria-pressed="${variant.id === active.id}" onclick="${callback}(${product.id}, ${variant.id})">
      ${escapeHtml(variant.size_label)}
    </button>`).join('');
}

function renderProducts() {
  if (!state.catalogLoaded) return;
  const grid = byId('products-grid');
  const { currentCategory, searchQuery, sortBy } = state;
  const products = state.products.filter((p) => {
    if (currentCategory !== 'all' && p.category !== currentCategory) return false;
    return [p.name_bn, p.name_en, p.short_desc_bn, p.short_desc_en, p.slug,
      i18n.bn[`tab_${p.category}`], i18n.en[`tab_${p.category}`]]
      .some((value) => value?.toLowerCase().includes(searchQuery));
  });

  if (sortBy === 'price-asc') products.sort((a, b) => currentVariant(a).price - currentVariant(b).price);
  if (sortBy === 'price-desc') products.sort((a, b) => currentVariant(b).price - currentVariant(a).price);
  if (sortBy === 'name') products.sort((a, b) => productName(a).localeCompare(productName(b), state.lang));

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="no-products">
        <p>${isBn() ? 'কোনো পণ্য খুঁজে পাওয়া যায়নি।' : 'No products were found.'}</p>
        <button type="button" class="btn-secondary" id="reset-product-search">${t('tab_all')}</button>
      </div>`;
    byId('reset-product-search').addEventListener('click', () => {
      resetProductSearch();
      selectCategory('all');
    });
    return;
  }

  grid.innerHTML = products.map((product) => {
    const { id, slug } = product;
    const name = escapeHtml(productName(product));
    const desc = escapeHtml(isBn() ? product.short_desc_bn : product.short_desc_en);
    const badge = productBadge(product);
    return `
      <article class="product-card" id="product-card-${slug}">
        ${badge ? `<span class="product-card-badge">${badge}</span>` : ''}
        <div class="product-img-container" onclick="openProductModal(${id})">
          <img src="${escapeHtml(product.primary_image)}" alt="${name}" class="product-thumbnail" loading="lazy" width="414" height="414">
          <button type="button" class="product-quick-view-btn" onclick="event.stopPropagation(); openProductModal(${id})">${t('quick_view')}</button>
        </div>
        <span class="product-category-label">${t(`tab_${product.category}`)}</span>
        <h3 class="product-title" onclick="openProductModal(${id})">${name}</h3>
        <p class="product-short-desc">${desc}</p>
        <div class="variant-selector">${variantButtons(product, 'handleVariantSelect')}</div>
        <div class="product-card-controls">
          <div class="card-qty-row">
            <div class="product-price-box">
              ${priceMarkup(currentVariant(product))}
              <span class="stock-tag" data-stock-label></span>
            </div>
            <div class="qty-stepper">
              <button type="button" class="qty-btn" data-quantity-down onclick="changeCardQty(${id}, -1)" aria-label="${isBn() ? 'পরিমাণ কমান' : 'Decrease quantity'}">−</button>
              <span class="qty-num" data-card-quantity>1</span>
              <button type="button" class="qty-btn" data-quantity-up onclick="changeCardQty(${id}, 1)" aria-label="${isBn() ? 'পরিমাণ বাড়ান' : 'Increase quantity'}">+</button>
            </div>
          </div>
          <div class="card-action-btns-row">
            <button type="button" class="btn-card-add" data-stock-action onclick="handleCardAddCart(${id})">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
              <span>${t('add_btn')}</span>
            </button>
            <button type="button" class="btn-card-buynow" data-stock-action onclick="handleCardBuyNow(${id})">
              <span>⚡ ${isBn() ? 'অর্ডার করুন' : 'Buy Now'}</span>
            </button>
          </div>
        </div>
      </article>`;
  }).join('');
  products.forEach(refreshProductCard);
}

function refreshVariantControls(element, variant) {
  element.querySelector('[data-sale-price]').textContent = money(variant.price);
  const regular = element.querySelector('[data-regular-price]');
  regular.textContent = money(variant.regular_price);
  regular.hidden = !(variant.regular_price > variant.price);

  const stockLabel = element.querySelector('[data-stock-label]');
  stockLabel.textContent = t(variant.stock > 0 ? 'in_stock' : 'out_of_stock');
  stockLabel.classList.toggle('stock-unavailable', variant.stock === 0);
  element.querySelectorAll('[data-stock-action]').forEach((button) => {
    button.disabled = remainingStock(variant) === 0;
  });
  element.querySelectorAll('[data-variant]').forEach((button) => {
    const active = Number(button.dataset.variant) === variant.id;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', active);
  });
}

function refreshProductCard(product) {
  const card = byId(`product-card-${product.slug}`);
  if (!card) return;
  const variant = currentVariant(product);
  const available = remainingStock(variant);
  const quantity = Math.max(1, Math.min(state.cardQuantities[product.id] || 1, available, 99));
  state.cardQuantities[product.id] = quantity;
  refreshVariantControls(card, variant);
  card.querySelector('[data-card-quantity]').textContent = quantity;
  card.querySelector('[data-quantity-down]').disabled = quantity <= 1;
  card.querySelector('[data-quantity-up]').disabled = quantity >= Math.min(available, 99);
}

window.changeCardQty = function(productId, delta) {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return;
  state.cardQuantities[productId] = (state.cardQuantities[productId] || 1) + delta;
  refreshProductCard(product);
};

window.handleVariantSelect = function(productId, variantId) {
  const product = state.products.find((p) => p.id === productId);
  if (!product?.variants.some((variant) => variant.id === variantId)) return;
  state.selectedVariants[productId] = variantId;
  refreshProductCard(product);
  refreshSetCards();
  if (state.heroId === productId) byId('hero-quick-price').textContent = money(currentVariant(product).price);
};

window.handleCardAddCart = function(productId) {
  addProductToCart(productId, state.cardQuantities[productId] || 1);
};

window.handleCardBuyNow = function(productId) {
  if (addProductToCart(productId, state.cardQuantities[productId] || 1, false)) openCheckoutModal();
};

function setProducts(card) {
  return card.dataset.setProducts.split(' ').map((slug) => state.products.find((product) => product.slug === slug));
}

function setPrices(variants) {
  return variants.reduce((amounts, variant) => ({
    total: amounts.total + variant.price,
    regular: amounts.regular + Math.max(variant.price, variant.regular_price || 0),
  }), { total: 0, regular: 0 });
}

function refreshSetCards() {
  document.querySelectorAll('[data-set-products]').forEach((card) => {
    const products = setProducts(card);
    if (products.some((product) => !product)) {
      card.querySelector('[data-open-set]').disabled = true;
      return;
    }
    const variants = products.map((product) => {
      const preferred = currentVariant(product);
      return remainingStock(preferred) ? preferred : product.variants.find((variant) => remainingStock(variant) > 0) || preferred;
    });
    card.querySelector('[data-open-set]').disabled = variants.some((variant) => remainingStock(variant) === 0);
    card.querySelectorAll('[data-set-item]').forEach((el) => {
      el.textContent = productName(products.find((product) => product.slug === el.dataset.setItem));
    });

    const price = card.querySelector('[data-set-total]');
    if (!price) return;
    const { total, regular } = setPrices(variants);
    const regularElement = card.querySelector('[data-set-regular]');
    const discount = card.querySelector('[data-set-discount]');
    price.textContent = money(total);
    regularElement.textContent = money(regular);
    regularElement.hidden = regular <= total;
    discount.textContent = isBn() ? `${money(regular - total)} ছাড়` : `Save ${money(regular - total)}`;
    discount.hidden = regular <= total;
  });
}

function openSetModal(card) {
  const products = setProducts(card);
  if (products.some((product) => !product)) return;

  byId('modal-product-title').textContent = card.querySelector('.set-title').textContent;
  const body = byId('modal-product-body');
  body.innerHTML = `
    <form class="set-form">
      <p>${isBn() ? 'প্রতিটি পণ্যের সাইজ বেছে নিন।' : 'Choose a size for each piece.'}</p>
      ${products.map((product) => `
        <label class="set-form-row">
          <span>${escapeHtml(productName(product))}</span>
          <select class="form-input" name="size-${product.id}" required>
            ${product.variants.map((variant) => `
              <option value="${variant.id}"${remainingStock(variant) ? '' : ' disabled'}>${escapeHtml(variant.size_label)}${remainingStock(variant) ? '' : ` · ${t('out_of_stock')}`}</option>`
            ).join('')}
          </select>
        </label>`).join('')}
      <div class="set-form-summary">
        <div class="price-line">
          <strong class="price-currency" data-set-form-total></strong>
          <s class="offer-regular-price" data-set-form-regular></s>
        </div>
        <button type="submit" class="btn-primary">${t('set_add_action')}</button>
      </div>
    </form>`;

  const form = body.querySelector('form');
  function selectedItems() {
    return products.map((product) => ({
      product,
      variant: product.variants.find((variant) => variant.id === Number(form.elements[`size-${product.id}`].value)),
      quantity: 1,
    }));
  }

  for (const product of products) {
    const preferred = currentVariant(product);
    if (remainingStock(preferred)) form.elements[`size-${product.id}`].value = preferred.id;
  }
  function refreshPrice() {
    const items = selectedItems();
    const valid = items.every(({ variant }) => variant && remainingStock(variant) > 0);
    form.querySelector('[type=submit]').disabled = !valid;
    if (!valid) return;
    const { total, regular } = setPrices(items.map(({ variant }) => variant));
    form.querySelector('[data-set-form-total]').textContent = money(total);
    const regularElement = form.querySelector('[data-set-form-regular]');
    regularElement.textContent = money(regular);
    regularElement.hidden = regular <= total;
  }

  form.addEventListener('change', refreshPrice);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const message = isBn() ? 'সেটটি ব্যাগে যোগ হয়েছে।' : 'Set added to your bag.';
    if (addItemsToCart(selectedItems(), message)) closeProductModal();
  });
  refreshPrice();
  byId('product-detail-modal').classList.add('active');
}

function addProductToCart(productId, quantity, revealBag = true) {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return false;
  const variant = currentVariant(product);
  const label = `${productName(product)} (${variant.size_label})`;
  const message = isBn() ? `${label} ব্যাগে যোগ হয়েছে।` : `Added ${label} to your bag.`;
  return addItemsToCart([{ product, variant, quantity }], message, revealBag);
}

function addItemsToCart(items, message, revealBag = true) {
  if (items.some(({ variant, quantity }) => !variant || remainingStock(variant) < quantity)) {
    showToast(isBn() ? 'বেছে নেওয়া সাইজে পর্যাপ্ত স্টক নেই।' : 'There is insufficient stock for the selected size.', true);
    return false;
  }

  for (const { product, variant, quantity } of items) {
    const item = state.cart.find((entry) => entry.variantId === variant.id);
    if (item) item.quantity += quantity;
    else state.cart.push(cartItem(product, variant, quantity));
  }
  saveCart();
  showToast(message);
  if (revealBag) openCartDrawer();
  return true;
}

window.changeCartQty = function(variantId, delta) {
  const item = state.cart.find((entry) => entry.variantId === variantId);
  const variant = state.products.flatMap((product) => product.variants).find((v) => v.id === variantId);
  if (!item || !variant || (delta > 0 && remainingStock(variant) < delta)) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    removeFromCart(variantId);
  } else {
    saveCart();
  }
};

window.removeFromCart = function(variantId) {
  state.cart = state.cart.filter((item) => item.variantId !== variantId);
  saveCart();
};

function deliveryFee(zone = state.selectedZone) {
  return Number(state.settings[`delivery_fee_${zone}`] ?? defaults[zone]);
}

function cartSubtotal() {
  return state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function updateCartUI() {
  const totalCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartSubtotal();
  const fee = deliveryFee();
  byId('header-cart-count').textContent = totalCount;
  const container = byId('cart-items-container');

  if (state.cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty-state">
        <div class="empty-icon" aria-hidden="true">🛒</div>
        <p>${t('cart_empty')}</p>
        <button type="button" class="btn-primary" style="margin-top: 18px;" onclick="closeCartDrawer()">
          ${isBn() ? 'শপিং করুন' : 'Start Shopping'}
        </button>
      </div>`;
  } else {
    const variants = state.products.flatMap((product) => product.variants);
    container.innerHTML = state.cart.map((item) => {
      const title = escapeHtml(productName(item));
      const variant = variants.find((v) => v.id === item.variantId);
      return `
        <div class="cart-item-row" id="cart-item-${item.variantId}">
          <div class="cart-item-thumb"><img src="${escapeHtml(item.image)}" alt="${title}"></div>
          <div class="cart-item-info">
            <h4>${title}</h4>
            <span class="cart-item-size">${escapeHtml(item.size_label)}</span>
            <div class="cart-item-price">${money(item.price)} × ${item.quantity} = <strong>${money(item.price * item.quantity)}</strong></div>
            <button type="button" class="remove-item-btn" onclick="removeFromCart(${item.variantId})">
              ${isBn() ? 'মুছে ফেলুন' : 'Remove'}
            </button>
          </div>
          <div class="cart-item-qty">
            <button type="button" class="qty-btn" aria-label="−" onclick="changeCartQty(${item.variantId}, -1)">−</button>
            <span class="qty-val">${item.quantity}</span>
            <button type="button" class="qty-btn" aria-label="+" onclick="changeCartQty(${item.variantId}, 1)"${variant && remainingStock(variant) ? '' : ' disabled'}>+</button>
          </div>
        </div>`;
    }).join('');
  }

  byId('cart-drawer-footer').style.display = totalCount ? 'block' : 'none';
  byId('cart-drawer-subtotal').textContent = money(subtotal);
  byId('cart-drawer-delivery-est').textContent = money(fee);
  byId('cart-drawer-total').textContent = money(subtotal + fee);
  byId('mobile-cart-summary').textContent = `${totalCount} ${isBn() ? 'টি পণ্য' : 'items'} • ${money(subtotal)}`;
  byId('checkout-subtotal').textContent = money(subtotal);
  byId('checkout-delivery-fee').textContent = money(fee);
  byId('checkout-grand-total').textContent = money(subtotal + fee);
}

function openCartDrawer() {
  byId('drawer-backdrop').classList.add('active');
  byId('cart-drawer').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCartDrawer() {
  byId('drawer-backdrop').classList.remove('active');
  byId('cart-drawer').classList.remove('active');
  document.body.style.overflow = '';
}

window.openProductModal = function(productId) {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return;
  const name = productName(product);
  const variant = currentVariant(product);
  const description = isBn() ? product.full_desc_bn : product.full_desc_en;
  byId('modal-product-title').textContent = name;
  const body = byId('modal-product-body');
  body.innerHTML = `
    <div class="product-detail-grid">
      <div class="product-detail-image">
        <img src="${escapeHtml(product.primary_image)}" alt="${escapeHtml(name)}">
      </div>
      <div>
        <span class="product-category-label">${t(`tab_${product.category}`)}</span>
        <h2 class="product-detail-name">${escapeHtml(name)}</h2>
        <p class="product-detail-description">${escapeHtml(description)}</p>
        <p class="form-label">${t('choose_size')}</p>
        <div class="variant-selector">${variantButtons(product, 'handleModalVariantChange')}</div>
        <div class="product-detail-footer">
          <div>
            ${priceMarkup(variant)}
            <div class="stock-tag" data-stock-label></div>
          </div>
          <button type="button" class="btn-primary" data-stock-action onclick="handleModalAddCart(${product.id})">${t('add_btn')}</button>
        </div>
      </div>
    </div>`;
  refreshVariantControls(body, variant);
  byId('product-detail-modal').classList.add('active');
};

window.closeProductModal = function() {
  byId('product-detail-modal').classList.remove('active');
};

window.handleModalVariantChange = function(productId, variantId) {
  handleVariantSelect(productId, variantId);
  const product = state.products.find((p) => p.id === productId);
  if (product) refreshVariantControls(byId('modal-product-body'), currentVariant(product));
};

window.handleModalAddCart = function(productId) {
  if (addProductToCart(productId, 1)) closeProductModal();
};

function openCheckoutModal() {
  if (state.cart.length === 0) {
    showToast(t('cart_empty'), true);
    return;
  }
  updateCartUI();
  byId('checkout-modal').classList.add('active');
}

window.closeCheckoutModal = function() {
  byId('checkout-modal').classList.remove('active');
};

window.handleZoneChange = function(zone) {
  if (!Object.hasOwn(zoneKeys, zone)) return;
  state.selectedZone = zone;
  document.querySelectorAll('[name="delivery_zone"]').forEach((input) => {
    input.checked = input.value === zone;
    input.closest('.radio-card-label').classList.toggle('selected', input.checked);
  });
  updateCartUI();
};

function paymentInstructions(method, number, orderPlaced = false) {
  const name = paymentNames[method];
  if (isBn()) {
    return orderPlaced
      ? `${name} পেমেন্ট নম্বর ${number}। পেমেন্টের পর অর্ডার কোড ও ট্রানজেকশন আইডি WhatsApp-এ পাঠান। যাচাইয়ের পর পেমেন্ট নিশ্চিত হবে।`
      : `${name} পেমেন্ট নম্বর ${number}। অর্ডার দেওয়ার পর পেমেন্ট করে অর্ডার কোড ও ট্রানজেকশন আইডি WhatsApp-এ পাঠান।`;
  }
  return orderPlaced
    ? `${name} payment number ${number}. After paying, send the order code and transaction ID on WhatsApp for verification.`
    : `${name} payment number ${number}. Place the order first, then pay and send the order code and transaction ID on WhatsApp.`;
}

window.selectPaymentMethod = function(method) {
  state.selectedPayment = method;
  document.querySelectorAll('[data-payment-method]').forEach((button) => {
    const selected = button.dataset.paymentMethod === method;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', selected);
  });
  byId('payment-instruction-box').textContent = method === 'cod'
    ? t('payment_cod_instruction')
    : paymentInstructions(method, state.settings.mobile_payment_number);
};

async function handleCheckoutSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = byId('confirm-order-submit-btn');
  const label = submit.querySelector('[data-i18n]');
  submit.disabled = true;
  label.textContent = isBn() ? 'অর্ডার গ্রহণ করা হচ্ছে…' : 'Placing Order…';

  const order = {
    customer_name: byId('checkout-name').value,
    customer_phone: byId('checkout-phone').value,
    delivery_address: byId('checkout-address').value,
    delivery_zone: state.selectedZone,
    payment_method: state.selectedPayment,
    order_notes: byId('checkout-notes').value,
    items: state.cart.map((item) => ({ variant_id: item.variantId, quantity: item.quantity })),
  };

  try {
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to place order');

    byId('success-order-code').textContent = data.order_code;
    byId('success-order-total').textContent = money(data.total_amount);
    byId('success-payment-method').textContent = paymentNames[data.payment_method] || t('pay_cod');
    byId('success-delivery-addr').textContent = `${order.delivery_address} (${t(zoneKeys[data.delivery_zone])})`;
    byId('success-whatsapp-btn').href = data.whatsapp_url;

    const payment = byId('success-payment-instructions');
    payment.hidden = !data.payment_number;
    payment.textContent = data.payment_number ? paymentInstructions(data.payment_method, data.payment_number, true) : '';

    closeCheckoutModal();
    form.reset();
    state.cart = [];
    saveCart();
    handleZoneChange('coxs_bazar');
    selectPaymentMethod('cod');
    byId('order-success-modal').classList.add('active');
    fetchProducts();
  } catch (error) {
    showToast(error.message, true);
  } finally {
    submit.disabled = false;
    label.textContent = t('confirm_order_btn');
  }
}

window.closeSuccessModal = function() {
  byId('order-success-modal').classList.remove('active');
};

async function handleTrackingSubmit(event) {
  event.preventDefault();
  const resultBox = byId('track-result-box');
  const button = byId('track-submit-btn');
  button.disabled = true;
  button.textContent = isBn() ? 'খোঁজা হচ্ছে…' : 'Looking Up Order…';

  try {
    const response = await fetch('/api/orders/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        order_code: byId('track-code-input').value,
        phone: byId('track-phone-input').value,
      }),
    });
    const order = await response.json();
    if (!response.ok) throw new Error(order.error || 'Order could not be found.');

    resultBox.innerHTML = `
      <div class="tracking-result">
        <div class="tracking-result-header">
          <div>
            <small>${t('order_code_label')}</small>
            <strong>${escapeHtml(order.order_code)}</strong>
          </div>
          <span class="tracking-status">${escapeHtml(order.order_status)}</span>
        </div>
        <p><strong>${isBn() ? 'ক্রেতা' : 'Customer'}</strong> · ${escapeHtml(order.customer_name)}</p>
        <p><strong>${t('form_address')}</strong> · ${escapeHtml(order.delivery_address)}</p>
        <p><strong>${t('cart_est_total')}</strong> · ${money(order.total_amount)} (${paymentNames[order.payment_method] || t('pay_cod')}, ${escapeHtml(order.payment_status.replaceAll('_', ' '))})</p>
        <h4>${isBn() ? 'অর্ডারের পণ্য' : 'Order Items'}</h4>
        <ul class="tracking-items">
          ${order.items.map((item) => `
            <li>
              <span>${escapeHtml(isBn() ? item.product_name_bn : item.product_name_en)} (${escapeHtml(item.size_label)}) × ${item.quantity}</span>
              <strong>${money(item.total_price)}</strong>
            </li>`).join('')}
        </ul>
        <h4>${isBn() ? 'অর্ডারের আপডেট' : 'Order History'}</h4>
        <div class="status-timeline">
          ${order.history.map((entry) => `
            <div class="timeline-step active">
              <div class="timeline-status-name">${escapeHtml(entry.new_status)}</div>
              <div class="timeline-time">${escapeHtml(entry.created_at)} · ${escapeHtml(entry.comment)}</div>
            </div>`).join('')}
        </div>
      </div>`;
  } catch (error) {
    resultBox.innerHTML = `<p class="tracking-error">${escapeHtml(error.message)}</p>`;
  } finally {
    resultBox.style.display = 'block';
    button.disabled = false;
    button.textContent = t('track_btn');
  }
}

window.openPolicyModal = function(type) {
  const policies = {
    shipping: [
      isBn() ? 'চেকআউটে ডেলিভারি এলাকা বেছে নিলে মোট মূল্য দেখা যাবে।' : 'Select your delivery area at checkout to see the order total.',
      `${t('zone_inside_title')} · ${money(deliveryFee('coxs_bazar'))}`,
      `${t('zone_outside_title')} · ${money(deliveryFee('outside_coxs_bazar'))}`,
    ],
    refund: [
      isBn() ? 'ভুল বা ত্রুটিপূর্ণ পণ্য পেলে অর্ডার কোড ও পণ্যের ছবি WhatsApp-এ পাঠান। সাইজ পরিবর্তন, ফেরত ও রিফান্ডের শর্ত জানতে Stylife-এর সঙ্গে যোগাযোগ করুন।' : 'If your item is wrong or defective, send your order code and product photos via WhatsApp. Contact Stylife for sizing exchanges, returns, and refund terms.',
    ],
    privacy: [
      isBn() ? 'অর্ডার প্রক্রিয়াকরণ ও ডেলিভারির জন্য নাম, মোবাইল নম্বর, ঠিকানা এবং অর্ডারের তথ্য রাখা হয়।' : 'Stylife stores your name, mobile number, address, and order details to process and deliver your order.',
      isBn() ? 'অর্ডার ট্র্যাক করতে অর্ডার কোড ও অর্ডারের মোবাইল নম্বর লাগবে।' : 'Tracking requires your order code and the phone number used for checkout.',
    ],
    terms: [
      isBn() ? 'অর্ডারের মোট মূল্য পণ্যের দাম, নির্বাচিত সাইজ, পরিমাণ ও ডেলিভারি চার্জের ওপর নির্ভর করে।' : 'The order total includes the price for each selected size, quantity, and delivery.',
      isBn() ? 'ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন। bKash, Nagad বা Rocket পেমেন্ট ট্রানজেকশন আইডি দিয়ে যাচাই করা হয়।' : 'Pay on delivery with cash, or send the transaction ID for manual verification of a bKash, Nagad, or Rocket payment.',
    ],
  };

  byId('policy-modal-title').textContent = t(`policy_${type}`);
  const content = byId('policy-modal-content');
  content.replaceChildren(...policies[type].map((line) => {
    const p = document.createElement('p');
    p.textContent = line;
    return p;
  }));
  byId('policy-modal').classList.add('active');
};

window.closePolicyModal = function() {
  byId('policy-modal').classList.remove('active');
};

// Toast Notifications
function showToast(message, isError = false) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${isError ? 'error' : ''}`;
  toast.innerHTML = `
    <span>${isError ? '⚠️' : '✓'}</span>
    <span>${escapeHtml(message)}</span>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(16px)';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}
