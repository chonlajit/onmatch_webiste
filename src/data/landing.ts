import { LandingPageContent } from '../types/landing';

export const DEFAULT_LANDING_CONTENT: LandingPageContent = {
  hero: {
    title: 'Connecting Possibilities Through Digital Innovation',
    subtitle: 'ONMATCH เป็นผู้นำในการสร้างสรรค์ระบบนิเวศดิจิทัลแพลตฟอร์มที่เชื่อมโยงผู้คน โอกาส และอนาคตเข้าไว้ด้วยกันอย่างชาญฉลาด',
    tagline: 'MATCHING THE FUTURE',
    ctaText: 'Explore Products',
    ctaLink: '#products',
  },
  about: {
    eyebrow: 'ABOUT ONMATCH',
    title: 'ขับเคลื่อนนวัตกรรมเพื่อการเชื่อมต่อที่ไร้รอยต่อ',
    description: 'เราพัฒนาแพลตฟอร์มที่ตอบสนองความต้องการในชีวิตประจำวัน ตั้งแต่การหางาน การค้นหายานยนต์ ไปจนถึงที่อยู่อาศัย ด้วยเทคโนโลยีอัจฉริยะและการออกแบบที่คำนึงถึงผู้ใช้เป็นศูนย์กลาง',
    statistics: [
      { value: '3+', label: 'Digital Products' },
      { value: '10K+', label: 'Active Users' },
      { value: '98%', label: 'User Satisfaction' },
      { value: '24/7', label: 'Platform Availability' },
    ],
  },
  mission: {
    eyebrow: 'OUR MISSION & VALUES',
    title: 'พันธกิจ 4 เสาหลักของ ONMATCH',
    description: 'หลักการทำงานที่เรายึดมั่นเพื่อส่งมอบคุณค่าและประสบการณ์ดิจิทัลที่ดีที่สุดแก่ผู้ใช้งานทุกคน',
    pillars: [
      {
        number: '01',
        title: 'User-Centric Innovation',
        description: 'ออกแบบและพัฒนาระบบโดยเริ่มต้นจากความต้องการและประสบการณ์จริงของผู้ใช้งานเสมอ'
      },
      {
        number: '02',
        title: 'Seamless Matching Engine',
        description: 'พัฒนาระบบอัลกอริทึมการจับคู่ที่แม่นยำ โปร่งใส และลดระยะเวลาในการค้นหาข้อมูล'
      },
      {
        number: '03',
        title: 'Security & Trust',
        description: 'รักษามาตรฐานความปลอดภัยสูงสุดในการปกป้องข้อมูลส่วนบุคคลและความโปร่งใสของแพลตฟอร์ม'
      },
      {
        number: '04',
        title: 'Continuous Evolution',
        description: 'ไม่หยุดพัฒนาและขยายขอบเขตการให้บริการเพื่อตอบสนองต่อโลกดิจิทัลที่เปลี่ยนแปลงอย่างรวดเร็ว'
      }
    ],
  },
  products: {
    eyebrow: 'OUR PRODUCTS',
    title: 'ผลิตภัณฑ์ดิจิทัลของเรา',
    description: 'จับคู่ทุกความต้องการ กับโอกาสที่ใช่\nเลือกผลิตภัณฑ์ที่ตอบโจทย์คุณและธุรกิจ',
    bottomTagline: 'หนึ่งแพลตฟอร์มแห่งความเป็นไปได้ · เชื่อมต่อโอกาสใหม่ไปกับ ONMATCH',
    items: [
      {
        id: 'prod-car',
        slug: 'car-match',
        step: '02 / รถที่ใช่ ลูกค้าที่ตรงใจ',
        name: 'CAR MATCH',
        category: 'หารถ / หาลูกค้า',
        tagline: 'หารถ / หาลูกค้า',
        description: 'เชื่อมคนหารถกับผู้ขายและผู้ให้บริการ ให้รถที่ใช่ได้พบกับลูกค้าที่กำลังมองหา',
        hoverDescription: 'เชื่อมคนหารถกับผู้ขายและผู้ให้บริการ ให้รถที่ใช่ได้พบกับลูกค้าที่กำลังมองหา ด้วยรับจับคู่แบบ swipe matching ตัดสินใจง่ายและติดตามผลได้ทีนที',
        link: '/products/car-match',
        badge: 'Official Release',
        image: '/images/products/car-match/card.png',
        videoUrl: '/videos/products/car-match/hover.mp4',
        videoPoster: '/videos/products/car-match/poster.png',
      }
    ],
  },
  news: {
    eyebrow: 'NEWS & INSIGHTS',
    title: 'ข่าวสารและบทความล่าสุดจาก ONMATCH',
    items: [
      {
        id: 'n1',
        title: 'ONMATCH เปิดตัว Master Design System v1.1.0 สู่การเป็นแพลตฟอร์มระดับสากล',
        date: '17 พ.ย. 2026',
        category: 'Company Update',
        summary: 'ยกระดับประสบการณ์ผู้ใช้งานทั่วทุกแพลตฟอร์มด้วยระบบ Design Tokens และมาตรฐาน Multi-Product Theming',
        link: '#',
        videoUrl: '/videos/news/hover.mp4',
        videoPoster: '/videos/news/poster.png',
      },
      {
        id: 'n2',
        title: 'CAR MATCH ฉลองยอดดาวน์โหลดทะลุเป้าหมายในไตรมาสที่ 4',
        date: '10 พ.ย. 2026',
        category: 'Product Milestone',
        summary: 'ผู้ใช้งานให้ความไว้วางใจในการค้นหาและจับคู่รถยนต์อย่างล้นหลาม ด้วยคะแนนรีวิวเฉลี่ย 4.4 ดาว',
        link: '#',
        videoUrl: '/videos/news/hover.mp4',
        videoPoster: '/videos/news/poster.png',
      },
      {
        id: 'n3',
        title: 'เตรียมพบกับ JOB MATCH เวอร์ชันใหม่ เพิ่มฟีเจอร์ AI Match Score',
        date: '02 พ.ย. 2026',
        category: 'Technology',
        summary: 'ช่วยให้ผู้สมัครงานและฝ่ายบุคคลค้นหาตำแหน่งที่ลงตัวได้แม่นยำยิ่งขึ้น ประหยัดเวลาถึง 50%',
        link: '#',
        videoUrl: '/videos/news/hover.mp4',
        videoPoster: '/videos/news/poster.png',
      }
    ],
  },
  contact: {
    title: 'พร้อมร่วมเป็นส่วนหนึ่งของอนาคตดิจิทัลกับเราหรือยัง?',
    subtitle: 'ติดต่อทีมงาน ONMATCH เพื่อสอบถามข้อมูลเพิ่มเติม ร่วมงาน หรือเป็นพันธมิตรทางธุรกิจ',
    email: 'contact@onmatch.io',
    phone: '+66 (0) 2 123 4567',
    address: 'ONMATCH Corporation, Bangkok, Thailand',
  }
};
