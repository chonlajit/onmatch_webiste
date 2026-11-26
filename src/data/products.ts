import { ProductEntity } from '../types/product';

export const DEFAULT_PRODUCTS: Record<string, ProductEntity> = {
  'car-match': {
    id: 'prod-001',
    slug: 'car-match',
    name: 'CAR MATCH',
    themeKey: 'car-match',
    themeColor: '#ffca24',
    tagline: 'Your Car Matching Experience',
    headline: 'Matching with Features.',
    description: 'แพลตฟอร์มค้นหาและจับคู่รถยนต์ที่ตอบโจทย์ไลฟ์สไตล์คุณอย่างแท้จริง สะดวก รวดเร็ว และปลอดภัย',
    platformBadges: ['IPHONE', 'ANDROID'],
    heroImage: '/images/products/car-match/hero.png',
    aboutTitle: 'เชื่อมโยงทุกการเดินทางที่ใช่สำหรับคุณ',
    aboutDescription: 'CAR MATCH ช่วยให้การค้นหาและเลือกรถยนต์เป็นเรื่องง่าย ด้วยระบบค้นหาอัจฉริยะที่คัดกรองรถคุณภาพ ข้อมูลโปร่งใส และการจับคู่ระหว่างผู้ซื้อกับผู้ขายโดยตรง',
    aboutImage: '/images/products/car-match/logo.png',
    cardImage: '/images/products/car-match/card.png',
    overviewPhoneImage: '/images/products/car-match/overview-phone.png',
    videoArtworkImage: '/images/products/car-match/video-thumbnail.png',
    advantagesPhoneImage: '/images/products/car-match/advantages-showcase.png?v=2',
    storeUrls: {
      appStore: 'https://apps.apple.com/app/carmatch/id000000000',
      googlePlay: 'https://play.google.com/store/apps/details?id=com.onmatch.carmatch',
    },
    statistics: {
      downloads: '1,000+',
      rating: 4.4,
      source: 'BASELINE_MOCK',
    },
    features: [
      { id: 'cm-f1', title: 'ค้นหารถที่ใช่ตามงบประมาณ', description: 'กรองและเปรียบเทียบรถยนต์หลากหลายรุ่นได้อย่างแม่นยำ พร้อมข้อมูลสเปกที่ครบครัน' },
      { id: 'cm-f2', title: 'ตรวจสอบประวัติโปร่งใส', description: 'ข้อมูลสภาพรถ ประวัติการใช้งาน และเอกสารที่ผ่านการยืนยันความถูกต้อง' },
      { id: 'cm-f3', title: 'ระบบจับคู่ความต้องการ', description: 'AI วิเคราะห์พฤติกรรมและงบประมาณเพื่อแนะนำรถที่เหมาะสมที่สุด' },
      { id: 'cm-f4', title: 'ติดต่อผู้ขายโดยตรง', description: 'สื่อสาร นัดหมายทดลองขับ และเจรจากับเจ้าของหรือตัวแทนได้อย่างสะดวกรวดเร็ว' },
      { id: 'cm-f5', title: 'คำนวณค่างวดเบื้องต้น', description: 'ประเมินแผนการเงิน ค่างวด และอัตราดอกเบี้ยเบื้องต้นก่อนการตัดสินใจ' },
      { id: 'cm-f6', title: 'บริการช่วยเหลือครบวงจร', description: 'ทีมงานมืออาชีพพร้อมดูแลและให้คำแนะนำตั้งแต่เริ่มต้นจนถึงวันส่งมอบ' }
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
          { title: 'ค้นหารถคุณภาพง่ายดาย', description: 'มีรถหลากหลายให้เลือก พร้อมรายละเอียดและภาพจริงรอบคัน' },
          { title: 'ปลอดภัยและน่าเชื่อถือ', description: 'ระบบตรวจสอบความถูกต้องของข้อมูลก่อนลงประกาศ' },
          { title: 'ประหยัดเวลาการค้นหา', description: 'ฟิลเตอร์กรองที่ตรงจุด ไม่ต้องเสียเวลาดูประกาศที่ไม่เกี่ยวข้อง' }
        ]
      },
      {
        targetAudience: 'สำหรับผู้ขาย (Seller)',
        steps: [
          { title: 'ลงประกาศรวดเร็ว', description: 'กรอกข้อมูลรถยนต์และรูปภาพได้ง่ายดายในไม่กี่ขั้นตอน' },
          { title: 'เข้าถึงผู้ซื้อตัวจริง', description: 'นำส่งประกาศไปยังกลุ่มเป้าหมายที่มีกำลังซื้อและสนใจรถจริง' },
          { title: 'จัดการประกาศได้ตลอดเวลา', description: 'อัปเดตราคา สถานะ หรือตอบคำถามผู้สนใจได้แบบเรียลไทม์' }
        ]
      }
    ],
    videoUrl: 'https://assets.onmatch.io/videos/carmatch-overview.mp4',
    status: 'published',
    order: 1,
  }
};
