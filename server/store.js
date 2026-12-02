function deliveryFee(value, fallback) {
  const amount = value === undefined || value === '' ? NaN : Number(value);
  return Number.isSafeInteger(amount) && amount >= 0 ? amount : fallback;
}

const deliveryFees = {
  coxs_bazar: deliveryFee(process.env.DELIVERY_FEE_COXS_BAZAR, 70),
  outside_coxs_bazar: deliveryFee(process.env.DELIVERY_FEE_OUTSIDE_COXS_BAZAR, 150),
};

const deliveryZoneNames = {
  coxs_bazar: 'কক্সবাজার শহর',
  outside_coxs_bazar: 'কক্সবাজার শহরের বাইরে',
};

const contactSettings = {
  contact_phone: process.env.HOTLINE_PHONE || '01711237482',
  contact_whatsapp: process.env.WHATSAPP_PHONE || '8801711237482',
  contact_email: process.env.SUPPORT_EMAIL || 'shafiulazam7482@gmail.com',
  mobile_payment_number: process.env.MOBILE_PAYMENT_NUMBER || '01313602221',
};

const settings = {
  brand_name_bn: 'Stylife',
  brand_name_en: 'Stylife',
  brand_slogan_bn: 'হোলসেল, আউটলেট ও এক্সপোর্ট',
  business_address: 'এন্ডারসন রোড, ইউজানা সেন্টার, নিচতলা, ১ম গলি, কক্সবাজার',
  facebook_url: 'https://facebook.com/ea.arnob.07',
  instagram_url: 'https://www.instagram.com/estiuk_arnob_?avpt=bGdqdDIxNmRnNzc1&utm_source=qr',
};

const runtimeSettings = {
  ...contactSettings,
  delivery_fee_coxs_bazar: String(deliveryFees.coxs_bazar),
  delivery_fee_outside_coxs_bazar: String(deliveryFees.outside_coxs_bazar),
};

module.exports = { deliveryFees, deliveryZoneNames, settings, runtimeSettings };
