// برنامه‌های پیش‌فرض (landing + فرم ثبت‌نام داینامیک). تا وقتی سرور/کش داده‌ای ندارد.
// هر برنامه یک صفحهٔ عمومی روی davinclimb.com/<slug> دارد و از پنل ادمین قابل مدیریت است.
//
// شکل فیلد فرم:
//   { key, type: 'text'|'textarea'|'number'|'tel'|'radio'|'select', label, placeholder,
//     required, fullWidth, options: [] }   // options فقط برای radio/select
//
// شکل برنامه در پایین این فایل مستند شده است.

export const programs = [
  {
    id: 1,
    slug: 'nature-kids',
    name: 'سنگ‌نوردی طبیعت ویژه کودکان',
    published: true,
    createdAt: '2026-08-01T00:00:00.000Z',

    seo: {
      title: 'ثبت‌نام سنگ‌نوردی طبیعت کودکان | آکادمی داوینو',
      description: 'ثبت‌نام برنامه آموزشی سنگ‌نوردی طبیعت ویژه کودکان — دوشنبه ۲ شهریور، منطقه گسیل، جاده چالوس.',
      keywords: 'سنگ‌نوردی کودکان, سنگ‌نوردی طبیعت, داوینو, گسیل, جاده چالوس',
    },

    hero: {
      badge: 'برنامه آموزشی کودکان',
      title: 'سنگ‌نوردی طبیعت ویژه کودکان',
      subtitle: '',
      description: 'آکادمی سنگ‌نوردی داوینو در نظر دارد برنامه آموزشی سنگ‌نوردی طبیعت ویژه کودکان را برگزار کند. در این برنامه، کودکان در کنار تجربه حضور در طبیعت، با اصول اولیه سنگ‌نوردی در طبیعت آشنا می‌شوند.',
    },

    metaCards: [
      { label: 'زمان برنامه', value: 'دوشنبه ۲ شهریورماه', full: false },
      { label: 'محل برگزاری', value: 'منطقه گسیل، جاده چالوس', full: false },
      { label: 'پذیرایی', value: 'یک وعده صبحانه مختصر برای شرکت‌کنندگان در نظر گرفته شده است.', full: true },
      { label: 'هزینه ثبت‌نام', value: '۱،۲۵۰،۰۰۰ تومان — برای هر کودک', full: true },
    ],

    infoSections: [
      {
        title: 'فهرست وسایل مورد نیاز',
        items: [
          'لباس مناسب و راحت برای فعالیت ورزشی',
          'کفش مناسب',
          'کوله‌پشتی کوچک',
          'بطری آب',
          'کلاه و عینک آفتابی',
          'کرم ضدآفتاب',
          'لباس اضافه',
          'زیرانداز کوچک',
          'میان‌وعده شخصی در صورت نیاز',
          'داروهای شخصی در صورت مصرف',
        ],
      },
      {
        title: 'نکات مهم',
        items: [
          'حضور کودکان با هماهنگی و رضایت والدین انجام می‌شود.',
          'برنامه تحت نظر مربیان و با رعایت اصول ایمنی برگزار خواهد شد.',
          'لطفاً وسایل مورد نیاز را از شب قبل آماده کنید.',
          'ظرفیت برنامه محدود است و اولویت با افرادی است که زودتر ثبت‌نام خود را نهایی کنند.',
        ],
      },
    ],

    formSections: [
      {
        title: 'اطلاعات کودک',
        fields: [
          { key: 'childName', type: 'text', label: 'نام و نام خانوادگی کودک', placeholder: 'مثلاً آوا احمدی', required: true, fullWidth: true },
          { key: 'childAge', type: 'number', label: 'سن کودک', placeholder: 'مثلاً ۸', required: true, fullWidth: false, min: 1, max: 17 },
          { key: 'childGender', type: 'radio', label: 'جنسیت', required: true, fullWidth: false, options: ['پسر', 'دختر'] },
          { key: 'isMember', type: 'radio', label: 'آیا کودک در باشگاه داوینو عضو است؟', required: true, fullWidth: true, options: ['بله', 'خیر'] },
        ],
      },
      {
        title: 'اطلاعات والدین',
        fields: [
          { key: 'parentName', type: 'text', label: 'نام و نام خانوادگی والد / ولی', placeholder: 'مثلاً مریم احمدی', required: true, fullWidth: true },
          { key: 'parentPhone', type: 'tel', label: 'شماره موبایل', placeholder: '09123456789', required: true, fullWidth: false },
          { key: 'relation', type: 'radio', label: 'نسبت با کودک', required: true, fullWidth: false, options: ['پدر', 'مادر', 'ولی'] },
          { key: 'medicalNotes', type: 'textarea', label: 'داروها یا شرایط پزشکی خاص (اختیاری)', placeholder: 'در صورت مصرف دارو یا حساسیت، بنویسید…', required: false, fullWidth: true },
          { key: 'notes', type: 'textarea', label: 'توضیحات بیشتر (اختیاری)', placeholder: 'اگر نکته‌ای برای هماهنگی دارید بنویسید…', required: false, fullWidth: true },
        ],
      },
      {
        title: 'از کجا با این برنامه آشنا شدید؟',
        fields: [
          { key: 'heardFrom', type: 'radio', label: 'منبع آشنایی', required: true, fullWidth: true, options: ['اینستاگرام', 'دوستان و آشنایان', 'سایت داوینو', 'کانال تلگرام', 'سایر'] },
          { key: 'heardOther', type: 'text', label: 'اگر «سایر» است، بنویسید', placeholder: 'توضیح دهید…', required: false, fullWidth: true },
        ],
      },
    ],

    consentText: 'به‌عنوان والد / ولی، رضایت خود را برای حضور کودک در این برنامه اعلام می‌کنم و فهرست وسایل و نکات ایمنی را مطالعه کرده‌ام.',

    price: '۱،۲۵۰،۰۰۰',
    priceNote: 'برای هر کودک',

    showBankCard: true,
    contactPhoneDisplay: '0920 124 6057',
    contactPhone: '09201246057',
    successTitle: 'ثبت‌نام با موفقیت انجام شد',
  },
]

/* شکل کامل یک برنامه (مرجع):
{
  id, slug, name, published, createdAt,
  seo: { title, description, keywords },
  hero: { badge, title, subtitle, description },
  metaCards: [{ label, value, full }],
  infoSections: [{ title, items: [string] }],
  formSections: [{ title, fields: [Field] }],
  consentText, price, priceNote,
  showBankCard, contactPhone, contactPhoneDisplay, successTitle,
}
*/
