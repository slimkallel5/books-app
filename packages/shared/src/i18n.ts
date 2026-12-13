import type { Locale } from './constants';

/**
 * UI strings extracted verbatim from the original template so the web and mobile
 * apps keep the exact same wording in all three languages.
 */
export interface Messages {
  h1: string;
  hp: string;
  cta: string;
  ch: string;
  q: string;
  all: string;
  g1: string;
  g2: string;
  g3: string;
  g4: string;
  g5: string;
  g6: string;
  s1: string;
  s2: string;
  s3: string;
  add: string;
  open: string;
  cart: string;
  tot: string;
  co: string;
  nm: string;
  ph: string;
  ct: string;
  ad: string;
  coupon: string;
  ok: string;
  thx: string;
  thx2: string;
  none: string;
  emp: string;
  cl: string;
  bs: string;
  off: string;
  ft: string;
  tip: string;
  orderSummary: string;
  qty: string;
  loading: string;
  error: string;
  retry: string;
  back: string;
  next: string;
  featured: string;
  catalogue: string;
  home: string;
  login: string;
  logout: string;
  email: string;
  password: string;
  admin: string;
  orders: string;
  order: string;
  bookTitle: string;
  bookLevel: string;
  bookPrice: string;
  bookDescription: string;
  save: string;
  cancel: string;
  delete: string;
  edit: string;
  create: string;
  theme: string;
  language: string;
  search: string;
  clear: string;
  results: string;
  books: string;
  revenue: string;
  stock: string;
  inStock: string;
  lowStock: string;
  allStocked: string;
  outOfStock: string;
  status: string;
  actions: string;
  confirmDelete: string;
  confirmDeleteBody: string;
  saved: string;
  created: string;
  updated: string;
  deleted: string;
  addedToCart: string;
  dashboard: string;
  overview: string;
  backToStore: string;
  signInSubtitle: string;
  showPassword: string;
  hidePassword: string;
  recentOrders: string;
  noOrders: string;
  searchOrders: string;
  allStatuses: string;
  quickView: string;
  added: string;
  items: string;
  item: string;
  avgPrice: string;
  statBooks: string;
  statOrders: string;
  statRevenue: string;
  statFeatured: string;
  newBook: string;
  editBook: string;
  customer: string;
  customerDetails: string;
  viewCustomer: string;
  date: string;
  scrollTop: string;
  menu: string;
  levels: string;
  freeDelivery: string;
  skipContent: string;
  pending: string;
  confirmed: string;
  shipped: string;
  cancelled: string;
  coverImage: string;
  backCoverImage: string;
  bookPdf: string;
  arabicBook: string;
  chooseImage: string;
  chooseBackCover: string;
  choosePdf: string;
  viewPdf: string;
  uploadHint: string;
  removeFile: string;
  a3Reader: string;
  fullscreen: string;
  exitFullscreen: string;
  firstPage: string;
  lastPage: string;
  pdfLoading: string;
  pdfError: string;
}

const en: Messages = {
  h1: 'Step into a <em>library</em> that wants to be read.',
  hp: 'Hover the shelves, pull a book out, open it and turn the pages.',
  cta: 'Browse the shelves',
  ch: 'The catalogue',
  q: 'Search books…',
  all: 'All levels',
  g1: 'Primary',
  g2: 'Primary',
  g3: 'Preparatory',
  g4: 'Preparatory',
  g5: 'Secondary',
  g6: 'Exam prep',
  s1: 'Featured',
  s2: 'Price: low to high',
  s3: 'Price: high to low',
  add: 'Add to cart',
  open: 'Open',
  cart: 'Cart',
  tot: 'Total',
  co: 'Checkout',
  nm: 'Full name',
  ph: 'Phone',
  ct: 'City',
  ad: 'Address',
  coupon: 'Promo code',
  ok: 'Place order',
  thx: 'Thank you! Order',
  thx2: 'Your order has been recorded.',
  none: 'No books match.',
  emp: 'Your cart is empty.',
  cl: 'Close',
  bs: 'Best sellers & offers',
  off: 'Offer',
  ft: 'Educational books, beautifully shelved.',
  tip: 'Click to browse this level',
  orderSummary: 'Order summary',
  qty: 'Qty',
  loading: 'Loading…',
  error: 'Something went wrong.',
  retry: 'Retry',
  back: 'Back',
  next: 'Next',
  featured: 'Featured',
  catalogue: 'Catalogue',
  home: 'Home',
  login: 'Sign in',
  logout: 'Sign out',
  email: 'Email',
  password: 'Password',
  admin: 'Admin',
  orders: 'Orders',
  order: 'order',
  bookTitle: 'Title',
  bookLevel: 'Level',
  bookPrice: 'Price',
  bookDescription: 'Description',
  save: 'Save',
  cancel: 'Cancel',
  delete: 'Delete',
  edit: 'Edit',
  create: 'Create',
  theme: 'Theme',
  language: 'Language',
  search: 'Search',
  clear: 'Clear',
  results: 'results',
  books: 'books',
  revenue: 'Revenue',
  stock: 'Stock',
  inStock: 'In stock',
  lowStock: 'Low stock',
  allStocked: 'All books are well stocked.',
  outOfStock: 'Out of stock',
  status: 'Status',
  actions: 'Actions',
  confirmDelete: 'Delete this book?',
  confirmDeleteBody: 'This removes it from the catalogue and cannot be undone.',
  saved: 'Changes saved',
  created: 'Book created',
  updated: 'Book updated',
  deleted: 'Book deleted',
  addedToCart: 'Added to cart',
  dashboard: 'Dashboard',
  overview: 'Overview',
  backToStore: 'Back to store',
  signInSubtitle: 'Sign in to manage the catalogue and orders.',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  recentOrders: 'Recent orders',
  noOrders: 'No orders yet.',
  searchOrders: 'Search orders…',
  allStatuses: 'All statuses',
  quickView: 'Quick view',
  added: 'Added',
  items: 'items',
  item: 'item',
  avgPrice: 'Avg. price',
  statBooks: 'Catalogue',
  statOrders: 'Orders',
  statRevenue: 'Revenue',
  statFeatured: 'Featured',
  newBook: 'New book',
  editBook: 'Edit book',
  customer: 'Customer',
  customerDetails: 'Customer details',
  viewCustomer: 'View customer details',
  date: 'Date',
  scrollTop: 'Back to top',
  menu: 'Menu',
  levels: 'levels',
  freeDelivery: 'Free delivery',
  skipContent: 'Skip to content',
  pending: 'Pending',
  confirmed: 'Confirmed',
  shipped: 'Shipped',
  cancelled: 'Cancelled',
  coverImage: 'Cover image',
  backCoverImage: 'Back cover image',
  bookPdf: 'Book PDF (A3 pages)',
  arabicBook: 'Arabic book (right-to-left)',
  chooseImage: 'Choose image',
  chooseBackCover: 'Choose back cover',
  choosePdf: 'Choose PDF',
  viewPdf: 'View PDF',
  uploadHint: 'Files are uploaded when you save.',
  removeFile: 'Remove',
  a3Reader: 'A3 page view',
  fullscreen: 'Full screen',
  exitFullscreen: 'Exit full screen',
  firstPage: 'First page',
  lastPage: 'Last page',
  pdfLoading: 'Preparing pages…',
  pdfError: 'Could not load the PDF.',
};

const fr: Messages = {
  h1: 'Entrez dans une <em>bibliothèque</em> qui donne envie de lire.',
  hp: 'Survolez les étagères, sortez un livre, ouvrez-le et tournez les pages.',
  cta: 'Parcourir les étagères',
  ch: 'Le catalogue',
  q: 'Rechercher…',
  all: 'Tous niveaux',
  g1: 'Primaire',
  g2: 'Primaire',
  g3: 'Préparatoire',
  g4: 'Préparatoire',
  g5: 'Secondaire',
  g6: 'Examens',
  s1: 'En vedette',
  s2: 'Prix croissant',
  s3: 'Prix décroissant',
  add: 'Ajouter',
  open: 'Ouvrir',
  cart: 'Panier',
  tot: 'Total',
  co: 'Commander',
  nm: 'Nom complet',
  ph: 'Téléphone',
  ct: 'Ville',
  ad: 'Adresse',
  coupon: 'Code promo',
  ok: 'Valider la commande',
  thx: 'Merci ! Commande',
  thx2: 'Votre commande a été enregistrée.',
  none: 'Aucun livre.',
  emp: 'Panier vide.',
  cl: 'Fermer',
  bs: 'Meilleures ventes & offres',
  off: 'Offre',
  ft: 'Des livres scolaires joliment rangés.',
  tip: 'Cliquez pour voir ce niveau',
  orderSummary: 'Récapitulatif',
  qty: 'Qté',
  loading: 'Chargement…',
  error: 'Une erreur est survenue.',
  retry: 'Réessayer',
  back: 'Retour',
  next: 'Suivant',
  featured: 'En vedette',
  catalogue: 'Catalogue',
  home: 'Accueil',
  login: 'Connexion',
  logout: 'Déconnexion',
  email: 'E-mail',
  password: 'Mot de passe',
  admin: 'Administration',
  orders: 'Commandes',
  order: 'commande',
  bookTitle: 'Titre',
  bookLevel: 'Niveau',
  bookPrice: 'Prix',
  bookDescription: 'Description',
  save: 'Enregistrer',
  cancel: 'Annuler',
  delete: 'Supprimer',
  edit: 'Modifier',
  create: 'Créer',
  theme: 'Thème',
  language: 'Langue',
  search: 'Rechercher',
  clear: 'Effacer',
  results: 'résultats',
  books: 'livres',
  revenue: 'Chiffre d’affaires',
  stock: 'Stock',
  inStock: 'En stock',
  lowStock: 'Stock faible',
  allStocked: 'Tous les livres sont bien approvisionnés.',
  outOfStock: 'Épuisé',
  status: 'Statut',
  actions: 'Actions',
  confirmDelete: 'Supprimer ce livre ?',
  confirmDeleteBody: 'Il sera retiré du catalogue. Cette action est irréversible.',
  saved: 'Modifications enregistrées',
  created: 'Livre créé',
  updated: 'Livre mis à jour',
  deleted: 'Livre supprimé',
  addedToCart: 'Ajouté au panier',
  dashboard: 'Tableau de bord',
  overview: 'Vue d’ensemble',
  backToStore: 'Retour à la boutique',
  signInSubtitle: 'Connectez-vous pour gérer le catalogue et les commandes.',
  showPassword: 'Afficher le mot de passe',
  hidePassword: 'Masquer le mot de passe',
  recentOrders: 'Commandes récentes',
  noOrders: 'Aucune commande pour le moment.',
  searchOrders: 'Rechercher une commande…',
  allStatuses: 'Tous les statuts',
  quickView: 'Aperçu',
  added: 'Ajouté',
  items: 'articles',
  item: 'article',
  avgPrice: 'Prix moyen',
  statBooks: 'Catalogue',
  statOrders: 'Commandes',
  statRevenue: 'Chiffre d’affaires',
  statFeatured: 'En vedette',
  newBook: 'Nouveau livre',
  editBook: 'Modifier le livre',
  customer: 'Client',
  customerDetails: 'Détails du client',
  viewCustomer: 'Voir les détails du client',
  date: 'Date',
  scrollTop: 'Haut de page',
  menu: 'Menu',
  levels: 'niveaux',
  freeDelivery: 'Livraison offerte',
  skipContent: 'Aller au contenu',
  pending: 'En attente',
  confirmed: 'Confirmée',
  shipped: 'Expédiée',
  cancelled: 'Annulée',
  coverImage: 'Image de couverture',
  backCoverImage: 'Image de 4e de couverture',
  bookPdf: 'Livre PDF (pages A3)',
  arabicBook: 'Livre arabe (de droite à gauche)',
  chooseImage: 'Choisir une image',
  chooseBackCover: 'Choisir la 4e de couverture',
  choosePdf: 'Choisir un PDF',
  viewPdf: 'Voir le PDF',
  uploadHint: 'Les fichiers sont envoyés à l’enregistrement.',
  removeFile: 'Retirer',
  a3Reader: 'Lecture A3',
  fullscreen: 'Plein écran',
  exitFullscreen: 'Quitter le plein écran',
  firstPage: 'Première page',
  lastPage: 'Dernière page',
  pdfLoading: 'Préparation des pages…',
  pdfError: 'Impossible de charger le PDF.',
};

const ar: Messages = {
  h1: 'ادخل <em>مكتبة</em> تدعوك إلى القراءة.',
  hp: 'مرّر الفأرة على الرفوف، اسحب كتابًا، افتحه وقلّب صفحاته.',
  cta: 'تصفّح الرفوف',
  ch: 'الكتالوج',
  q: 'ابحث عن كتاب…',
  all: 'كل المستويات',
  g1: 'ابتدائي',
  g2: 'ابتدائي',
  g3: 'إعدادي',
  g4: 'إعدادي',
  g5: 'ثانوي',
  g6: 'تحضير الامتحانات',
  s1: 'المميّزة',
  s2: 'السعر: من الأقل',
  s3: 'السعر: من الأعلى',
  add: 'أضف إلى السلة',
  open: 'افتح',
  cart: 'السلة',
  tot: 'المجموع',
  co: 'إتمام الطلب',
  nm: 'الاسم الكامل',
  ph: 'الهاتف',
  ct: 'المدينة',
  ad: 'العنوان',
  coupon: 'رمز الخصم',
  ok: 'تأكيد الطلب',
  thx: 'شكرًا! الطلب',
  thx2: 'تم تسجيل طلبك.',
  none: 'لا توجد كتب.',
  emp: 'السلة فارغة.',
  cl: 'إغلاق',
  bs: 'الأكثر مبيعًا والعروض',
  off: 'عرض',
  ft: 'كتب تعليمية مرتّبة بأناقة.',
  tip: 'انقر لعرض هذا المستوى',
  orderSummary: 'ملخّص الطلب',
  qty: 'الكمية',
  loading: 'جارٍ التحميل…',
  error: 'حدث خطأ ما.',
  retry: 'إعادة المحاولة',
  back: 'رجوع',
  next: 'التالي',
  featured: 'المميّزة',
  catalogue: 'الكتالوج',
  home: 'الرئيسية',
  login: 'تسجيل الدخول',
  logout: 'تسجيل الخروج',
  email: 'البريد الإلكتروني',
  password: 'كلمة المرور',
  admin: 'الإدارة',
  orders: 'الطلبات',
  order: 'طلب',
  bookTitle: 'العنوان',
  bookLevel: 'المستوى',
  bookPrice: 'السعر',
  bookDescription: 'الوصف',
  save: 'حفظ',
  cancel: 'إلغاء',
  delete: 'حذف',
  edit: 'تعديل',
  create: 'إنشاء',
  theme: 'المظهر',
  language: 'اللغة',
  search: 'بحث',
  clear: 'مسح',
  results: 'نتيجة',
  books: 'كتب',
  revenue: 'الإيرادات',
  stock: 'المخزون',
  inStock: 'متوفر',
  lowStock: 'مخزون منخفض',
  allStocked: 'كل الكتب متوفرة بكميات كافية.',
  outOfStock: 'غير متوفر',
  status: 'الحالة',
  actions: 'الإجراءات',
  confirmDelete: 'هل تريد حذف هذا الكتاب؟',
  confirmDeleteBody: 'سيُحذف من الكتالوج ولا يمكن التراجع عن ذلك.',
  saved: 'تم حفظ التغييرات',
  created: 'تم إنشاء الكتاب',
  updated: 'تم تحديث الكتاب',
  deleted: 'تم حذف الكتاب',
  addedToCart: 'أُضيف إلى السلة',
  dashboard: 'لوحة التحكم',
  overview: 'نظرة عامة',
  backToStore: 'العودة إلى المتجر',
  signInSubtitle: 'سجّل الدخول لإدارة الكتالوج والطلبات.',
  showPassword: 'إظهار كلمة المرور',
  hidePassword: 'إخفاء كلمة المرور',
  recentOrders: 'أحدث الطلبات',
  noOrders: 'لا توجد طلبات بعد.',
  searchOrders: 'ابحث في الطلبات…',
  allStatuses: 'كل الحالات',
  quickView: 'عرض سريع',
  added: 'تمت الإضافة',
  items: 'عناصر',
  item: 'عنصر',
  avgPrice: 'متوسط السعر',
  statBooks: 'الكتالوج',
  statOrders: 'الطلبات',
  statRevenue: 'الإيرادات',
  statFeatured: 'المميّزة',
  newBook: 'كتاب جديد',
  editBook: 'تعديل الكتاب',
  customer: 'العميل',
  customerDetails: 'بيانات العميل',
  viewCustomer: 'عرض بيانات العميل',
  date: 'التاريخ',
  scrollTop: 'إلى الأعلى',
  menu: 'القائمة',
  levels: 'مستويات',
  freeDelivery: 'توصيل مجاني',
  skipContent: 'تجاوز إلى المحتوى',
  pending: 'قيد الانتظار',
  confirmed: 'مؤكّد',
  shipped: 'تم الشحن',
  cancelled: 'ملغى',
  coverImage: 'صورة الغلاف',
  backCoverImage: 'صورة الغلاف الخلفي',
  bookPdf: 'كتاب PDF (صفحات A3)',
  arabicBook: 'كتاب عربي (من اليمين إلى اليسار)',
  chooseImage: 'اختيار صورة',
  chooseBackCover: 'اختيار الغلاف الخلفي',
  choosePdf: 'اختيار ملف PDF',
  viewPdf: 'عرض PDF',
  uploadHint: 'يتم رفع الملفات عند الحفظ.',
  removeFile: 'إزالة',
  a3Reader: 'عرض A3',
  fullscreen: 'ملء الشاشة',
  exitFullscreen: 'الخروج من ملء الشاشة',
  firstPage: 'الصفحة الأولى',
  lastPage: 'الصفحة الأخيرة',
  pdfLoading: 'جارٍ تجهيز الصفحات…',
  pdfError: 'تعذّر تحميل ملف PDF.',
};

export const MESSAGES: Record<Locale, Messages> = { en, fr, ar };

/** Prefix used by the template when rendering a level label, e.g. "Primary grade 1". */
export const LEVEL_PREFIX: Record<Locale, string> = {
  en: 'Primary grade ',
  fr: 'Primaire – année ',
  ar: 'الابتدائي – السنة ',
};

/**
 * The template renders every level as `PREFIX + digit` (e.g. "Primary grade 1"),
 * even on the filter dropdown, so we reproduce that here exactly.
 */
export function levelLabel(level: string, locale: Locale): string {
  const match = /^g(\d)$/.exec(level);
  if (match) return `${LEVEL_PREFIX[locale]}${match[1]}`;
  const key = level as keyof Messages;
  return key in MESSAGES[locale] ? MESSAGES[locale][key] : level;
}
