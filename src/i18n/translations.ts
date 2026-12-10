export type SupportedLanguage = 'th' | 'en' | 'zh';

export interface LanguageOption {
  code: SupportedLanguage;
  shortLabel: string;
  nativeLabel: string;
  flag: string;
}

export const LANGUAGE_OPTIONS: ReadonlyArray<LanguageOption> = [
  { code: 'th', shortLabel: 'TH', nativeLabel: 'ภาษาไทย', flag: '🇹🇭' },
  { code: 'en', shortLabel: 'EN', nativeLabel: 'English', flag: '🇬🇧' },
  { code: 'zh', shortLabel: '中文', nativeLabel: '简体中文', flag: '🇨🇳' },
];

export type UiTranslationKey =
  | 'nav.home'
  | 'nav.about'
  | 'nav.products'
  | 'nav.news'
  | 'nav.contactUs'
  | 'nav.product'
  | 'nav.features'
  | 'nav.howItWorks'
  | 'nav.video'
  | 'nav.whyUs'
  | 'nav.download'
  | 'nav.backToMain'
  | 'nav.openMenu'
  | 'nav.closeMenu'
  | 'nav.selectLanguage'
  | 'landing.learnMore'
  | 'landing.ecosystemTitlePrefix'
  | 'landing.ecosystemTitleSuffix'
  | 'landing.readFullArticle'
  | 'landing.noNews'
  | 'landing.viewProduct'
  | 'landing.contactTitle'
  | 'landing.contactName'
  | 'landing.contactEmail'
  | 'landing.contactCompany'
  | 'landing.contactMessage'
  | 'landing.contactSend'
  | 'landing.contactSending'
  | 'landing.contactSuccess'
  | 'landing.contactError'
  | 'product.tapForDetails'
  | 'product.details'
  | 'product.expandFullscreen'
  | 'product.zoomRead'
  | 'product.fitScreen'
  | 'product.close'
  | 'product.comingSoon'
  | 'product.downloads'
  | 'product.rating'
  | 'product.noExtraText'
  | 'news.backToAll'
  | 'news.gallery'
  | 'news.relatedLinks'
  | 'news.notFound'
  | 'news.backHome'
  | 'news.loading'
  | 'footer.company'
  | 'footer.products'
  | 'footer.contact'
  | 'footer.allRightsReserved';

export const UI_TRANSLATIONS: Record<SupportedLanguage, Record<UiTranslationKey, string>> = {
  th: {
    'nav.home': 'Home',
    'nav.about': 'About us',
    'nav.products': 'Products',
    'nav.news': 'News',
    'nav.contactUs': 'Contact us .',
    'nav.product': 'Product',
    'nav.features': 'Features',
    'nav.howItWorks': 'How It Works',
    'nav.video': 'Video',
    'nav.whyUs': 'Why Us',
    'nav.download': 'Download',
    'nav.backToMain': 'กลับสู่หน้าหลัก ONMATCH',
    'nav.openMenu': 'เปิดเมนูนำทาง',
    'nav.closeMenu': 'ปิดเมนูนำทาง',
    'nav.selectLanguage': 'เลือกภาษา',
    'landing.learnMore': 'ดูรายละเอียดเพิ่มเติม',
    'landing.ecosystemTitlePrefix': 'เชื่อมต่อทุกโอกาส ผ่าน',
    'landing.ecosystemTitleSuffix': 'บริการหลัก',
    'landing.readFullArticle': 'อ่านบทความฉบับเต็ม →',
    'landing.noNews': 'ยังไม่มีข่าวสารที่เผยแพร่ในขณะนี้',
    'landing.viewProduct': 'ดูรายละเอียด →',
    'landing.contactTitle': 'ติดต่อเรา',
    'landing.contactName': 'ชื่อ-นามสกุล',
    'landing.contactEmail': 'อีเมล',
    'landing.contactCompany': 'บริษัท / องค์กร (ไม่บังคับ)',
    'landing.contactMessage': 'ข้อความที่ต้องการติดต่อ',
    'landing.contactSend': 'ส่งข้อความ',
    'landing.contactSending': 'กำลังส่ง...',
    'landing.contactSuccess': 'ส่งข้อความเรียบร้อยแล้ว ทีมงานจะติดต่อกลับโดยเร็วที่สุด',
    'landing.contactError': 'ไม่สามารถส่งข้อความได้ กรุณาลองใหม่อีกครั้ง',
    'product.tapForDetails': 'แตะการ์ดเพื่อดูรายละเอียด',
    'product.details': 'รายละเอียด',
    'product.expandFullscreen': 'ขยายเต็มจอ',
    'product.zoomRead': 'ซูมอ่าน',
    'product.fitScreen': 'พอดีจอ',
    'product.close': 'ปิด',
    'product.comingSoon': 'เร็วๆ นี้ (Coming Soon)',
    'product.downloads': 'ดาวน์โหลด',
    'product.rating': 'คะแนนรีวิว',
    'product.noExtraText': 'ไม่มีข้อความเพิ่มเติม',
    'news.backToAll': '← กลับไปยังข่าวสารทั้งหมด',
    'news.gallery': 'แกลเลอรีรูปภาพ',
    'news.relatedLinks': 'ลิงก์ที่เกี่ยวข้อง',
    'news.notFound': '404 — ไม่พบข่าวสารที่คุณต้องการ',
    'news.backHome': 'กลับสู่หน้าหลัก',
    'news.loading': 'กำลังโหลดรายละเอียดข่าวสาร...',
    'footer.company': 'บริษัท',
    'footer.products': 'ผลิตภัณฑ์',
    'footer.contact': 'ติดต่อเรา',
    'footer.allRightsReserved': 'สงวนลิขสิทธิ์',
  },
  en: {
    'nav.home': 'Home',
    'nav.about': 'About Us',
    'nav.products': 'Products',
    'nav.news': 'News',
    'nav.contactUs': 'Contact Us',
    'nav.product': 'Product',
    'nav.features': 'Features',
    'nav.howItWorks': 'How It Works',
    'nav.video': 'Video',
    'nav.whyUs': 'Why Us',
    'nav.download': 'Download',
    'nav.backToMain': 'Back to ONMATCH Home',
    'nav.openMenu': 'Open menu',
    'nav.closeMenu': 'Close menu',
    'nav.selectLanguage': 'Select language',
    'landing.learnMore': 'Learn More',
    'landing.ecosystemTitlePrefix': 'Connecting every opportunity through',
    'landing.ecosystemTitleSuffix': 'core platforms',
    'landing.readFullArticle': 'Read Full Article →',
    'landing.noNews': 'No published news articles yet.',
    'landing.viewProduct': 'Explore Product →',
    'landing.contactTitle': 'Contact Us',
    'landing.contactName': 'Full Name',
    'landing.contactEmail': 'Email Address',
    'landing.contactCompany': 'Company / Organization (Optional)',
    'landing.contactMessage': 'Message',
    'landing.contactSend': 'Send Message',
    'landing.contactSending': 'Sending...',
    'landing.contactSuccess': 'Message sent successfully. Our team will get back to you shortly.',
    'landing.contactError': 'Unable to send message. Please try again.',
    'product.tapForDetails': 'Tap card to view details',
    'product.details': 'Details',
    'product.expandFullscreen': 'Fullscreen',
    'product.zoomRead': 'Zoom In',
    'product.fitScreen': 'Fit Screen',
    'product.close': 'Close',
    'product.comingSoon': 'Coming Soon',
    'product.downloads': 'Downloads',
    'product.rating': 'Rating',
    'product.noExtraText': 'No additional description',
    'news.backToAll': '← Back to All News',
    'news.gallery': 'Photo Gallery',
    'news.relatedLinks': 'Related Links',
    'news.notFound': '404 — Article Not Found',
    'news.backHome': 'Back to Home',
    'news.loading': 'Loading article...',
    'footer.company': 'Company',
    'footer.products': 'Products',
    'footer.contact': 'Contact',
    'footer.allRightsReserved': 'All rights reserved.',
  },
  zh: {
    'nav.home': '首页',
    'nav.about': '关于我们',
    'nav.products': '产品服务',
    'nav.news': '新闻动态',
    'nav.contactUs': '联系我们',
    'nav.product': '产品',
    'nav.features': '核心功能',
    'nav.howItWorks': '使用步骤',
    'nav.video': '产品视频',
    'nav.whyUs': '为什么选择我们',
    'nav.download': '下载应用',
    'nav.backToMain': '返回 ONMATCH 首页',
    'nav.openMenu': '打开菜单',
    'nav.closeMenu': '关闭菜单',
    'nav.selectLanguage': '选择语言',
    'landing.learnMore': '了解更多',
    'landing.ecosystemTitlePrefix': '通过',
    'landing.ecosystemTitleSuffix': '大核心平台连接每个机遇',
    'landing.readFullArticle': '阅读全文 →',
    'landing.noNews': '暂无已发布的新闻',
    'landing.viewProduct': '查看详情 →',
    'landing.contactTitle': '联系我们',
    'landing.contactName': '姓名',
    'landing.contactEmail': '电子邮箱',
    'landing.contactCompany': '公司 / 机构（选填）',
    'landing.contactMessage': '留言内容',
    'landing.contactSend': '发送消息',
    'landing.contactSending': '发送中...',
    'landing.contactSuccess': '消息已发送，我们的团队将尽快与您联系。',
    'landing.contactError': '发送失败，请稍后重试。',
    'product.tapForDetails': '点击卡片查看详情',
    'product.details': '详情',
    'product.expandFullscreen': '全屏查看',
    'product.zoomRead': '放大阅读',
    'product.fitScreen': '适应屏幕',
    'product.close': '关闭',
    'product.comingSoon': '即将推出',
    'product.downloads': '下载量',
    'product.rating': '用户评分',
    'product.noExtraText': '暂无更多说明',
    'news.backToAll': '← 返回全部新闻',
    'news.gallery': '图片集',
    'news.relatedLinks': '相关链接',
    'news.notFound': '404 — 未找到相关新闻',
    'news.backHome': '返回首页',
    'news.loading': '正在加载新闻详情...',
    'footer.company': '关于公司',
    'footer.products': '旗下产品',
    'footer.contact': '联系方式',
    'footer.allRightsReserved': '保留所有权利',
  },
};
