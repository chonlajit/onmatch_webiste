import { ProductEntity } from '../types/product';

export const DEFAULT_PRODUCTS: Record<string, ProductEntity> = {
  'car-match': {
    id: 'prod-001',
    slug: 'car-match',
    name: 'CAR MATCH',
    themeKey: 'car-match',
    themeColor: '#ffca24',
    tagline: 'Your Digital Showroom',
    headline: 'Matching with ',
    heroHeadlineAccent: 'Digital Showroom .',
    heroCtaText: 'Features ↗',
    description: 'เปลี่ยนรถทุกคันให้เป็นโชว์รูมดิจิทัลของตัวเอง ค้นหารถที่ใช่ เชื่อมต่อผู้ซื้อและผู้ขายได้ง่ายขึ้น พร้อมประสบการณ์การซื้อขายรถยนต์ที่สะดวก รวดเร็ว และปลอดภัย',
    platformBadges: ['IPHONE', 'ANDROID'],
    heroImage: '/images/products/car-match/hero.png',
    aboutEyebrow: 'ABOUT CAR MATCH',
    aboutTitle: 'เปลี่ยนการซื้อขายรถยนต์ ให้เป็นเรื่องง่ายด้วย Digital Showroom',
    aboutDescription: 'แพลตฟอร์มดิจิทัลที่ช่วยให้การซื้อขายรถยนต์เป็นเรื่องง่าย ด้วยระบบ Matching ที่เชื่อมต่อผู้ซื้อและผู้ขายเข้าด้วยกัน ให้คุณค้นหารถที่ตรงใจ หรือนำรถของคุณมาแสดงบนโชว์รูมออนไลน์ได้อย่างสะดวก',
    aboutImage: '/images/products/car-match/logo.png',
    cardImage: '/images/products/car-match/card.png',
    overviewPhoneImage: '/images/products/car-match/overview-phone.png',
    videoArtworkImage: '/images/products/car-match/video-thumbnail.png',
    advantagesPhoneImage: '/images/products/car-match/advantages-showcase.png?v=2',
    navIcon: 'car',
    benefitsHeadline: 'ค้นหารถที่ใช่ พบรถที่ตรงใจ และเริ่มต้นการเป็น\nเจ้าของรถในฝันได้ง่ายกว่าที่เคย',
    coreBenefits: [
      {
        id: 'search',
        iconName: 'search',
        title: 'ค้นหารถที่ใช่',
        description: 'ค้นหารถยนต์ที่ตรงกับความต้องการ พร้อมตัวเลือกที่หลากหลาย',
      },
      {
        id: 'match',
        iconName: 'matching',
        title: 'จับคู่ตรงใจ',
        description: 'ระบบ Matching ช่วยเชื่อมต่อผู้ซื้อและผู้ขายที่มีความสนใจตรงกัน',
      },
      {
        id: 'chat',
        iconName: 'chat',
        title: 'เชื่อมต่อโดยตรง',
        description: 'ติดต่อพูดคุย สอบถามรายละเอียด และเจรจากับเจ้าของรถได้ง่ายขึ้น',
        isAccent: true,
      },
    ],
    storeUrls: {
      appStore: 'https://apps.apple.com/app/carmatch/id000000000',
      googlePlay: 'https://play.google.com/store/apps/details?id=com.onmatch.carmatch',
    },
    statistics: {
      downloads: '1,000+',
      rating: 4.4,
      source: 'BASELINE_MOCK',
    },
    featuresEyebrow: 'key features',
    featuresTitle: 'ฟีเจอร์หลัก',
    features: [
      { id: 'car-search', iconName: 'search', title: 'ค้นหารถยนต์', description: 'ค้นหารถที่ตรงกับความต้องการ พร้อมสำรวจตัวเลือกที่หลากหลาย' },
      { id: 'swipe-matching', iconName: 'swipe', title: 'Swipe Matching', description: 'เชื่อมต่อผู้ซื้อและผู้ขายที่มีความสนใจตรงกัน ผ่านระบบ Matching' },
      { id: 'car-listing', iconName: 'car', title: 'ลงประกาศขายรถ', description: 'นำรถของคุณมาแสดงบนโชว์รูมออนไลน์ เพื่อให้ผู้ซื้อค้นหาและติดต่อได้สะดวก' },
      { id: 'realtime-chat', iconName: 'chat', title: 'Real-time Chat', description: 'พูดคุย สอบถามรายละเอียด และเจรจากับเจ้าของรถได้โดยตรง' },
      { id: 'search-filters', iconName: 'filter', title: 'ค้นหาด้วยตัวกรอง', description: 'เลือกตัวกรองเพื่อช่วยค้นหารถที่ตรงกับความต้องการของคุณ' },
      { id: 'safety', iconName: 'shield', title: 'รับประกันความปลอดภัย', description: 'ตรวจสอบข้อมูลรถและสอบถามรายละเอียดให้ครบถ้วนก่อนตัดสินใจซื้อขาย' }
    ],
    processSteps: [
      { step: '01', title: 'ค้นหาและเลือกดู', description: 'ระบุรุ่น งบประมาณ หรือฟีเจอร์รถยนต์ที่คุณต้องการ' },
      { step: '02', title: 'จับคู่ตรงใจ', description: 'รับการแนะนำรถยนต์ที่ผ่านการคัดสรรตามเงื่อนไขของคุณ' },
      { step: '03', title: 'เชื่อมต่อโดยตรง', description: 'นัดหมายดูรถ ทดลองขับ และพูดคุยกับผู้ขายได้ทันที' }
    ],
    buyerGuideSteps: [
      {
        step: '01',
        title: 'ระบุเงื่อนไขและค้นหารถที่ใช่',
        description: 'เลือกยี่ห้อ รุ่น งบประมาณ และคุณสมบัติที่คุณต้องการ ระบบจะคัดกรองรถยนต์คุณภาพที่ตรงตามความต้องการให้คุณทันที',
        image: '/images/products/car-match/guide/buyer/step-1.png',
      },
      {
        step: '02',
        title: 'จับคู่ตรงใจด้วยระบบ AI',
        description: 'ระบบจับคู่อัจฉริยะวิเคราะห์ความคุ้มค่าและแนะนำรถยนต์ที่มีประวัติโปร่งใส ตรวจสอบเอกสารครบถ้วน',
        image: '/images/products/car-match/guide/buyer/step-2.png',
      },
      {
        step: '03',
        title: 'ดูรายละเอียดและเปรียบเทียบข้อมูล',
        description: 'ตรวจสอบภาพถ่ายจริงรอบคัน ประวัติการเช็กระยะ และคำนวณแผนผ่อนชำระเบื้องต้นได้อย่างโปร่งใส',
        image: '/images/products/car-match/guide/buyer/step-3.png',
        screenshotsImage: '/images/products/car-match/guide/buyer/step-3-screens.png',
      },
      {
        step: '04',
        title: 'พูดคุยและนัดหมายทดลองขับ',
        description: 'ติดต่อเจ้าของรถหรือตัวแทนจำหน่ายได้โดยตรงผ่านแชท นัดวันเวลาทดลองขับได้สะดวกและปลอดภัย',
        image: '/images/products/car-match/guide/buyer/step-4.png',
      },
      {
        step: '05',
        title: 'ทำสัญญาและส่งมอบรถยนต์',
        description: 'ขั้นตอนการโอนกรรมสิทธิ์และตรวจสอบความพร้อมก่อนส่งมอบรถ พร้อมบริการช่วยเหลือดูแลตลอดการใช้งาน',
        image: '/images/products/car-match/guide/buyer/step-5.png',
      },
    ],
    sellerGuideSteps: [
      {
        step: '01',
        title: 'ลงทะเบียนผู้ขายและลงประกาศรถ',
        description: 'นำรถของคุณมาแสดงบนโชว์รูมออนไลน์ ถ่ายรูปจริงและกรอกรายละเอียดอย่างครบถ้วน',
        image: '/images/products/car-match/guide/seller/step-1.png',
      },
      {
        step: '02',
        title: 'เข้าสู่ระบบและยืนยันตัวตนด้วย OTP',
        description: 'เข้าสู่ระบบด้วยเบอร์โทรศัพท์และยืนยันรหัส OTP เพื่อความปลอดภัยสูงสุดของผู้ขาย',
        image: '/images/products/car-match/guide/seller/step-2.png',
      },
      {
        step: '03',
        title: 'กรอกข้อมูลรถยนต์และกำหนดราคา',
        description: 'ระบุข้อมูลสภาพรถ ราคาที่ต้องการขาย และจุดเด่นของรถเพื่อดึงดูดผู้ซื้อที่ตรงกลุ่มเป้าหมาย',
        image: '/images/products/car-match/guide/seller/step-3.png',
        screenshotsImage: '/images/products/car-match/guide/seller/step-3-screens.png',
      },
      {
        step: '04',
        title: 'รับการจับคู่และพูดคุยกับผู้ซื้อ',
        description: 'ระบบ Matching นำส่งผู้ซื้อที่มีความสนใจตรงกัน พูดคุยสอบถามและนัดหมายดูรถผ่านแชทได้ทันที',
        image: '/images/products/car-match/guide/seller/step-4.png',
      },
      {
        step: '05',
        title: 'ตกลงราคาและส่งมอบรถยนต์สำเร็จ',
        description: 'ดำเนินการโอนกรรมสิทธิ์และรับการชำระเงินอย่างปลอดภัย พร้อมปิดการขายได้รวดเร็ว',
        image: '/images/products/car-match/guide/seller/step-5.png',
      },
    ],
    audienceBenefits: [
      {
        targetAudience: 'สำหรับผู้ซื้อ (Buyer)',
        steps: [
          { title: 'ค้นหารถยนต์', description: 'สำรวจรถที่ตรงกับความต้องการของคุณ' },
          { title: 'Swipe Matching', description: 'ค้นหารถที่ถูกใจผ่านระบบ Matching' },
          { title: 'ติดต่อเจ้าของรถ', description: 'สอบถามข้อมูลและเจรจากับเจ้าของรถ' }
        ]
      },
      {
        targetAudience: 'สำหรับผู้ขาย (Seller)',
        steps: [
          { title: 'ลงประกาศรถ', description: 'นำรถของคุณมาแสดงบนโชว์รูมออนไลน์' },
          { title: 'รับการจับคู่', description: 'เชื่อมต่อกับผู้ซื้อที่มีความสนใจตรงกัน' },
          { title: 'เจรจาซื้อขาย', description: 'พูดคุยรายละเอียดกับผู้ซื้อโดยตรง' }
        ]
      }
    ],
    whyEyebrow: 'WHY CAR MATCH?',
    whyTitle: 'ทำไมต้อง CAR MATCH?',
    whyDescription: 'CAR MATCH ช่วยเปลี่ยนประสบการณ์การซื้อขายรถยนต์แบบเดิม ให้กลายเป็น Digital Showroom ที่รวมการค้นหา การจับคู่ และการติดต่อระหว่างผู้ซื้อและผู้ขายไว้ในแพลตฟอร์มเดียว',
    downloadHeadlinePrefix: 'ช่วยให้คุณค้นหารถที่ตรงใจ และเปิดโอกาสให้รถของคุณ\nเข้าถึงผู้ซื้อที่ใช่ได้ง่ายยิ่งขึ้นด้วย',
    roleTabs: [
      {
        key: 'buyer',
        tabLabel: 'ผู้ซื้อ',
        heading: 'สำหรับผู้ซื้อ',
        steps: [
          {
            step: '01',
            title: 'ระบุเงื่อนไขและค้นหารถที่ใช่',
            description: 'เลือกยี่ห้อ รุ่น งบประมาณ และคุณสมบัติที่คุณต้องการ ระบบจะคัดกรองรถยนต์คุณภาพที่ตรงตามความต้องการให้คุณทันที',
            image: '/images/products/car-match/guide/buyer/step-1.png',
          },
          {
            step: '02',
            title: 'จับคู่ตรงใจด้วยระบบ AI',
            description: 'ระบบจับคู่อัจฉริยะวิเคราะห์ความคุ้มค่าและแนะนำรถยนต์ที่มีประวัติโปร่งใส ตรวจสอบเอกสารครบถ้วน',
            image: '/images/products/car-match/guide/buyer/step-2.png',
          },
          {
            step: '03',
            title: 'ดูรายละเอียดและเปรียบเทียบข้อมูล',
            description: 'ตรวจสอบภาพถ่ายจริงรอบคัน ประวัติการเช็กระยะ และคำนวณแผนผ่อนชำระเบื้องต้นได้อย่างโปร่งใส',
            image: '/images/products/car-match/guide/buyer/step-3.png',
            screenshotsImage: '/images/products/car-match/guide/buyer/step-3-screens.png',
          },
          {
            step: '04',
            title: 'พูดคุยและนัดหมายทดลองขับ',
            description: 'ติดต่อเจ้าของรถหรือตัวแทนจำหน่ายได้โดยตรงผ่านแชท นัดวันเวลาทดลองขับได้สะดวกและปลอดภัย',
            image: '/images/products/car-match/guide/buyer/step-4.png',
          },
          {
            step: '05',
            title: 'ทำสัญญาและส่งมอบรถยนต์',
            description: 'ขั้นตอนการโอนกรรมสิทธิ์และตรวจสอบความพร้อมก่อนส่งมอบรถ พร้อมบริการช่วยเหลือดูแลตลอดการใช้งาน',
            image: '/images/products/car-match/guide/buyer/step-5.png',
          },
        ],
      },
      {
        key: 'seller',
        tabLabel: 'ผู้ขาย',
        heading: 'สำหรับผู้ขาย',
        steps: [
          {
            step: '01',
            title: 'ลงทะเบียนผู้ขายและลงประกาศรถ',
            description: 'นำรถของคุณมาแสดงบนโชว์รูมออนไลน์ ถ่ายรูปจริงและกรอกรายละเอียดอย่างครบถ้วน',
            image: '/images/products/car-match/guide/seller/step-1.png',
          },
          {
            step: '02',
            title: 'เข้าสู่ระบบและยืนยันตัวตนด้วย OTP',
            description: 'เข้าสู่ระบบด้วยเบอร์โทรศัพท์และยืนยันรหัส OTP เพื่อความปลอดภัยสูงสุดของผู้ขาย',
            image: '/images/products/car-match/guide/seller/step-2.png',
          },
          {
            step: '03',
            title: 'กรอกข้อมูลรถยนต์และกำหนดราคา',
            description: 'ระบุข้อมูลสภาพรถ ราคาที่ต้องการขาย และจุดเด่นของรถเพื่อดึงดูดผู้ซื้อที่ตรงกลุ่มเป้าหมาย',
            image: '/images/products/car-match/guide/seller/step-3.png',
            screenshotsImage: '/images/products/car-match/guide/seller/step-3-screens.png',
          },
          {
            step: '04',
            title: 'รับการจับคู่และพูดคุยกับผู้ซื้อ',
            description: 'ระบบ Matching นำส่งผู้ซื้อที่มีความสนใจตรงกัน พูดคุยสอบถามและนัดหมายดูรถผ่านแชทได้ทันที',
            image: '/images/products/car-match/guide/seller/step-4.png',
          },
          {
            step: '05',
            title: 'ตกลงราคาและส่งมอบรถยนต์สำเร็จ',
            description: 'ดำเนินการโอนกรรมสิทธิ์และรับการชำระเงินอย่างปลอดภัย พร้อมปิดการขายได้รวดเร็ว',
            image: '/images/products/car-match/guide/seller/step-5.png',
          },
        ],
      },
    ],
    // Overview video URL intentionally omitted until a verified hosted asset is provided;
    // ProductTemplate falls back cleanly to local videoArtworkImage (/images/products/car-match/video-thumbnail.png).
    status: 'published',
    order: 1,
  }
};
