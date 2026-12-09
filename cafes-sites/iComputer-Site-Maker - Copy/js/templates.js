/**
 * iComputer Site Maker - Template Library & Industry Registry
 * Developer: iComputer Urban Tech DZ
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SiteTemplates = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DEFAULT_SECTION_ORDER = [
    'header',
    'hero',
    'about',
    'services',
    'products',
    'gallery',
    'contact',
    'footer'
  ];

  const SITE_I18N = {
    ar: {
      dir: 'rtl',
      nav: { about: 'من نحن', services: 'الخدمات', products: 'المنتجات', gallery: 'المعرض', contact: 'اتصل بنا' },
      whatsappBtn: 'تواصل عبر واتساب',
      callBtn: 'اتصل الآن',
      orderBtn: 'اطلب عبر واتساب',
      contactTitle: 'معلومات الاتصال',
      phoneLabel: 'الهاتف',
      emailLabel: 'البريد الإلكتروني',
      addressLabel: 'العنوان',
      hoursLabel: 'أوقات العمل',
      formName: 'الاسم الكامل',
      formPhone: 'رقم الهاتف',
      formMsg: 'رسالتك',
      formSend: 'إرسال عبر واتساب',
      rights: 'جميع الحقوق محفوظة'
    },
    fr: {
      dir: 'ltr',
      nav: { about: 'À propos', services: 'Services', products: 'Produits', gallery: 'Galerie', contact: 'Contact' },
      whatsappBtn: 'Contacter sur WhatsApp',
      callBtn: 'Appeler',
      orderBtn: 'Commander sur WhatsApp',
      contactTitle: 'Informations de contact',
      phoneLabel: 'Téléphone',
      emailLabel: 'E-mail',
      addressLabel: 'Adresse',
      hoursLabel: 'Horaires',
      formName: 'Nom complet',
      formPhone: 'Téléphone',
      formMsg: 'Votre message',
      formSend: 'Envoyer via WhatsApp',
      rights: 'Tous droits réservés'
    },
    en: {
      dir: 'ltr',
      nav: { about: 'About', services: 'Services', products: 'Products', gallery: 'Gallery', contact: 'Contact' },
      whatsappBtn: 'Chat on WhatsApp',
      callBtn: 'Call Now',
      orderBtn: 'Order via WhatsApp',
      contactTitle: 'Contact Information',
      phoneLabel: 'Phone',
      emailLabel: 'Email',
      addressLabel: 'Address',
      hoursLabel: 'Opening Hours',
      formName: 'Full Name',
      formPhone: 'Phone Number',
      formMsg: 'Your Message',
      formSend: 'Send via WhatsApp',
      rights: 'All rights reserved'
    }
  };

  const INDUSTRIES = [
    {
      id: 'restaurant',
      mvpComplete: true,
      layoutVariant: 'restaurant',
      icon: '🍽️',
      names: { ar: 'مطعم', fr: 'Restaurant', en: 'Restaurant' },
      descriptions: {
        ar: 'قالب مطعم احترافي مع قائمة الطعام، قصة المطعم، معرض الأطباق، وحجز أو طلب عبر واتساب.',
        fr: 'Modèle restaurant avec carte des plats, histoire, galerie et réservation WhatsApp.',
        en: 'Full restaurant layout with menu highlights, story, dish gallery, and WhatsApp ordering.'
      },
      colors: { primary: '#9A3412', secondary: '#1C1917', accent: '#D97706', background: '#FFFBF7', text: '#1C1917' },
      sectionOrder: ['header', 'hero', 'about', 'products', 'services', 'gallery', 'contact', 'footer']
    },
    {
      id: 'clothing-store',
      mvpComplete: true,
      layoutVariant: 'clothing',
      icon: '👕',
      names: { ar: 'متجر ملابس', fr: 'Boutique de vêtements', en: 'Clothing Store' },
      descriptions: {
        ar: 'قالب أزياء عصري يعرض التشكيلات والأسعار والمقاسات مع معرض صور أنيق وزر طلب مباشر.',
        fr: 'Modèle mode moderne avec catalogue produits, prix, galerie lookbook et commande WhatsApp.',
        en: 'Modern fashion boutique layout with product catalog, pricing, lookbook gallery, and WhatsApp order.'
      },
      colors: { primary: '#111827', secondary: '#374151', accent: '#BE185D', background: '#FFFFFF', text: '#111827' },
      sectionOrder: ['header', 'hero', 'products', 'gallery', 'about', 'services', 'contact', 'footer']
    },
    {
      id: 'service-company',
      mvpComplete: true,
      layoutVariant: 'services',
      icon: '🛠️',
      names: { ar: 'شركة خدمات', fr: 'Entreprise de services', en: 'Service Company' },
      descriptions: {
        ar: 'قالب مؤسسي موجه للشركات لعرض الخدمات، الباقات، خطوات العمل، وطلب عرض سعر سريع.',
        fr: 'Modèle corporate pour présenter vos services, tarifs, expertise et demande de devis.',
        en: 'Corporate service layout for showcasing services, packages, company profile, and quote requests.'
      },
      colors: { primary: '#0F4C81', secondary: '#0F172A', accent: '#0EA5E9', background: '#F8FAFC', text: '#0F172A' },
      sectionOrder: ['header', 'hero', 'services', 'about', 'products', 'gallery', 'contact', 'footer']
    },
    {
      id: 'mobile-shop',
      mvpComplete: false,
      layoutVariant: 'clothing',
      icon: '📱',
      names: { ar: 'محل هواتف', fr: 'Magasin de téléphonie', en: 'Mobile Shop' },
      descriptions: {
        ar: 'قالب قابل للتخصيص لبيع الهواتف والإكسسوارات وخدمات الصيانة.',
        fr: 'Modèle personnalisable pour vente de smartphones, accessoires et réparation.',
        en: 'Customizable starter layout for smartphones, accessories, and repair services.'
      },
      colors: { primary: '#1D4ED8', secondary: '#0F172A', accent: '#06B6D4', background: '#F8FAFC', text: '#0F172A' },
      sectionOrder: DEFAULT_SECTION_ORDER
    },
    {
      id: 'barbershop',
      mvpComplete: false,
      layoutVariant: 'services',
      icon: '✂️',
      names: { ar: 'صالون حلاقة', fr: 'Salon de coiffure', en: 'Barbershop' },
      descriptions: {
        ar: 'قالب أنيق لعرض خدمات الحلاقة والعناية والأسعار وحجز المواعيد.',
        fr: 'Modèle élégant pour prestations coiffure, tarifs et prise de rendez-vous.',
        en: 'Clean starter layout for grooming services, pricing, and appointment booking.'
      },
      colors: { primary: '#27272A', secondary: '#18181B', accent: '#B45309', background: '#FAFAFA', text: '#18181B' },
      sectionOrder: DEFAULT_SECTION_ORDER
    },
    {
      id: 'computer-shop',
      mvpComplete: false,
      layoutVariant: 'clothing',
      icon: '💻',
      names: { ar: 'محل حواسيب', fr: 'Boutique informatique', en: 'Computer Shop' },
      descriptions: {
        ar: 'قالب تقني لعرض الحواسيب والملحقات وخدمات الصيانة والشبكات.',
        fr: 'Modèle tech pour PC, périphériques, maintenance et solutions réseau.',
        en: 'Tech retail starter layout for PCs, hardware, and IT maintenance services.'
      },
      colors: { primary: '#0F172A', secondary: '#1E293B', accent: '#2563EB', background: '#F8FAFC', text: '#0F172A' },
      sectionOrder: DEFAULT_SECTION_ORDER
    },
    {
      id: 'cafe',
      mvpComplete: false,
      layoutVariant: 'restaurant',
      icon: '☕',
      names: { ar: 'مقهى', fr: 'Café & Salon de thé', en: 'Café' },
      descriptions: {
        ar: 'قالب دافئ لعرض قائمة المشروبات والحلويات وأجواء المقهى.',
        fr: 'Modèle chaleureux pour carte des boissons, pâtisseries et ambiance.',
        en: 'Warm starter layout for beverages, pastries, and café atmosphere.'
      },
      colors: { primary: '#5C4033', secondary: '#2C1E18', accent: '#C27803', background: '#FDF8F5', text: '#2C1E18' },
      sectionOrder: DEFAULT_SECTION_ORDER
    },
    {
      id: 'real-estate',
      mvpComplete: false,
      layoutVariant: 'services',
      icon: '🏢',
      names: { ar: 'وكالة عقارية', fr: 'Agence immobilière', en: 'Real Estate' },
      descriptions: {
        ar: 'قالب عقاري لعرض العقارات المتاحة للبيع أو الإيجار وخدمات الوساطة.',
        fr: 'Modèle immobilier pour biens à vendre ou à louer et accompagnement.',
        en: 'Real estate starter layout for property listings and brokerage services.'
      },
      colors: { primary: '#065F46', secondary: '#064E3B', accent: '#D97706', background: '#F9FAFB', text: '#111827' },
      sectionOrder: DEFAULT_SECTION_ORDER
    },
    {
      id: 'accounting-office',
      mvpComplete: false,
      layoutVariant: 'services',
      icon: '📊',
      names: { ar: 'مكتب محاسبة', fr: 'Cabinet comptable', en: 'Accounting Office' },
      descriptions: {
        ar: 'قالب مهني لمكاتب المحاسبة والتدقيق والاستشارات الجبائية.',
        fr: 'Modèle professionnel pour comptabilité, audit et conseil fiscal.',
        en: 'Professional starter layout for accounting, audit, and tax advisory.'
      },
      colors: { primary: '#1E3A5F', secondary: '#0F172A', accent: '#0D9488', background: '#F8FAFC', text: '#0F172A' },
      sectionOrder: DEFAULT_SECTION_ORDER
    },
    {
      id: 'training-center',
      mvpComplete: false,
      layoutVariant: 'services',
      icon: '🎓',
      names: { ar: 'مركز تدريب', fr: 'Centre de formation', en: 'Training Center' },
      descriptions: {
        ar: 'قالب تعليمي لعرض الدورات التدريبية، البرامج، والتسجيل المباشر.',
        fr: 'Modèle éducatif pour formations, programmes et inscriptions.',
        en: 'Training center starter layout for courses, programs, and enrollment.'
      },
      colors: { primary: '#4338CA', secondary: '#1E1B4B', accent: '#F59E0B', background: '#F8FAFC', text: '#1E1B4B' },
      sectionOrder: DEFAULT_SECTION_ORDER
    }
  ];

  function getIndustry(id) {
    return INDUSTRIES.find((t) => t.id === id) || INDUSTRIES[0];
  }

  function createStarterProject(options = {}) {
    const template = getIndustry(options.templateId || options.industry || 'restaurant');
    const lang = options.language || 'ar';
    const isAr = lang === 'ar';
    const isFr = lang === 'fr';
    const businessName = (options.businessName || '').trim() || (
      isAr ? '[اسم نشاط الزبون]' : (isFr ? '[Nom de l’entreprise]' : '[Client Business Name]')
    );

    const starterTexts = {
      ar: {
        heroTitle: businessName,
        heroSubtitle: `مرحباً بكم في ${businessName} — أضف وصفاً موجزاً يعرّف الزبائن بقيمة خدماتك ومنتجاتك.`,
        heroCta: 'اطلب أو استفسر عبر واتساب',
        aboutTitle: 'من نحن',
        aboutText: 'اكتب هنا نبذة حقيقية عن نشاط الزبون، خبرته، وما يميز خدماته أو منتجاته في السوق المحلي.',
        servicesTitle: 'خدماتنا',
        productsTitle: template.id === 'restaurant' ? 'قائمة الطعام' : (template.id === 'clothing-store' ? 'التشكيلة والمنتجات' : 'الباقات والمنتجات'),
        galleryTitle: 'معرض الصور',
        contactTitle: 'تواصل معنا',
        footerNote: `تم تطوير الموقع بواسطة ${options.agencyName || 'iComputer Urban Tech DZ'}`
      },
      fr: {
        heroTitle: businessName,
        heroSubtitle: `Bienvenue chez ${businessName} — ajoutez une présentation claire de votre activité et de votre valeur ajoutée.`,
        heroCta: 'Contacter sur WhatsApp',
        aboutTitle: 'À propos de nous',
        aboutText: 'Rédigez ici une présentation authentique de l’entreprise, de son savoir-faire et de ses engagements.',
        servicesTitle: 'Nos Services',
        productsTitle: template.id === 'restaurant' ? 'Notre Carte' : 'Nos Produits',
        galleryTitle: 'Galerie',
        contactTitle: 'Contactez-nous',
        footerNote: `Site réalisé avec ${options.agencyName || 'iComputer Urban Tech DZ'}`
      },
      en: {
        heroTitle: businessName,
        heroSubtitle: `Welcome to ${businessName} — add a concise headline describing what you offer your customers.`,
        heroCta: 'Message on WhatsApp',
        aboutTitle: 'About Us',
        aboutText: 'Write an authentic overview of the client business, experience, and what makes their offer stand out.',
        servicesTitle: 'Our Services',
        productsTitle: template.id === 'restaurant' ? 'Our Menu' : 'Our Products',
        galleryTitle: 'Gallery',
        contactTitle: 'Contact Us',
        footerNote: `Built with ${options.agencyName || 'iComputer Urban Tech DZ'}`
      }
    }[lang] || {};

    return {
      id: options.id || null,
      businessName,
      industry: template.id,
      templateId: template.id,
      layoutVariant: template.layoutVariant,
      language: lang,
      currency: options.currency || 'DZD',
      colors: { ...template.colors, ...(options.colors || {}) },
      whatsapp: options.whatsapp || '',
      contact: {
        phone: options.phone || '',
        email: options.email || '',
        address: options.address || '',
        hours: options.hours || ''
      },
      assets: {
        logo: options.logo || '',
        heroImage: options.heroImage || '',
        aboutImage: options.aboutImage || '',
        gallery: Array.isArray(options.gallery) ? options.gallery : []
      },
      sectionOrder: [...template.sectionOrder],
      sections: {
        header: {
          visible: true,
          tagline: options.tagline || ''
        },
        hero: {
          visible: true,
          title: options.heroTitle || starterTexts.heroTitle,
          subtitle: options.heroSubtitle || starterTexts.heroSubtitle,
          ctaText: options.heroCta || starterTexts.heroCta
        },
        about: {
          visible: true,
          title: starterTexts.aboutTitle,
          description: starterTexts.aboutText
        },
        services: {
          visible: true,
          title: starterTexts.servicesTitle,
          items: Array.isArray(options.services) ? options.services : []
        },
        products: {
          visible: true,
          title: starterTexts.productsTitle,
          items: Array.isArray(options.products) ? options.products : []
        },
        gallery: {
          visible: true,
          title: starterTexts.galleryTitle
        },
        contact: {
          visible: true,
          title: starterTexts.contactTitle,
          subtitle: ''
        },
        footer: {
          visible: true,
          note: starterTexts.footerNote
        }
      }
    };
  }

  return {
    INDUSTRIES,
    SITE_I18N,
    DEFAULT_SECTION_ORDER,
    getIndustry,
    createStarterProject
  };
}));
