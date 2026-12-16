export type WeddingSide = 'trai' | 'gai'

export interface TimelineItem {
  time: string
  title: string
  description?: string
}

export interface FamilyInfo {
  title: string
  father: string
  mother: string
}

export interface BankAccount {
  title: string
  accountHolder: string
  bankName: string
  accountNumber: string
  qrImage?: string
}

export interface SwatchColor {
  name: string
  hex: string
}

export interface IntimatePartyInfo {
  title: string
  time: string
  day: string
  month: string
  year: string
  lunarDate: string
  venueTitle: string
  venueAddress: string
}

export interface SideSpecificConfig {
  sideName: string
  invitationTitle: string
  invitationSubtitle: string
  countdownHeader?: string
  partyLabel: string
  // Thứ tự tên cô dâu & chú rể theo từng nhà:
  // Nhà trai: Chú rể trước, Cô dâu sau (Lâm & Trang, Tùng Lâm & Quỳnh Trang)
  // Nhà gái: Cô dâu trước, Chú rể sau (Trang & Lâm, Quỳnh Trang & Tùng Lâm)
  heroNames: string
  firstPersonName: string
  secondPersonName: string
  saveTheDateText: string
  firstFamily: FamilyInfo // Gia đình ở cột trước (bên trái)
  secondFamily: FamilyInfo // Gia đình ở cột sau (bên phải)
  timelineTitle?: string
  timeline: TimelineItem[]
  event: {
    date: string // ISO string for countdown: YYYY-MM-DDTHH:mm:ss
    day: string
    month: string
    year: string
    time: string
    formattedDate: string
    lunarDate: string
    venueTitle: string
    venueAddress: string
    mapUrl: string
  }
  intimateParty: IntimatePartyInfo
  banking: BankAccount
  meta: {
    title: string
    description: string
  }
}

export interface SharedWeddingConfig {
  groom: {
    name: string
    shortName: string
    father: string
    mother: string
  }
  bride: {
    name: string
    shortName: string
    father: string
    mother: string
  }
  meta: {
    ogImage: string
    canonicalUrl: string
  }
  music: {
    title: string
    src: string
    fallbackSrc: string
  }
  wishesApi: {
    endpoint: string
    weddingId: string
  }
}

// 1. THÔNG TIN CHUNG (Áp dụng cho cả Nhà trai & Nhà gái)
export const weddingShared: SharedWeddingConfig = {
  groom: {
    name: 'Mạc Tùng Lâm',
    shortName: 'Tùng Lâm',
    father: 'Ông Mạc Văn Thắng',
    mother: 'Bà Nguyễn Thị Hưng'
  },
  bride: {
    name: 'Vũ Thị Quỳnh Trang',
    shortName: 'Quỳnh Trang',
    father: 'Ông Vũ Văn Kiên',
    mother: 'Bà Đinh Thị Thạo'
  },
  meta: {
    ogImage: 'https://static.ladipage.net/6322a62f2dad980013bb5005/571372648_1401349385330791_7634124945013556421_n-20251031104042-8uzz1.jpg',
    canonicalUrl: 'https://invitations.jmiiwedding.com/doha'
  },
  music: {
    title: 'một đời',
    src: encodeURI('/audio/một đời.mp3'),
    fallbackSrc: encodeURI('/audio/một đời.mp3')
  },
  wishesApi: {
    endpoint: 'https://script.google.com/macros/s/AKfycbyOsdj1vXIdqC0gKKeP_UxqxiTQ_LeM9CeZkzT4c6LUhQM7FFtTn_rG4wUag9gJMTbjNg/exec',
    weddingId: 'lamtrang'
  }
}

// 2. NỘI DUNG RIÊNG TỪNG NHÀ (Được phân biệt qua param URL ?side=trai hoặc ?side=gai)
export const weddingSides: Record<WeddingSide, SideSpecificConfig> = {
  // ==========================================
  // NHÀ TRAI (?side=trai hoặc không truyền param)
  // ==========================================
  trai: {
    sideName: 'Nhà trai',
    invitationTitle: 'Lễ Thành Hôn',
    invitationSubtitle: 'You’re invited to the wedding of',
    countdownHeader: 'NGÀY TRỌNG ĐẠI SẼ DIỄN RA SAU',
    partyLabel: 'TRÂN TRỌNG MỜI BẠN ĐẾN CHUNG VUI CÙNG GIA ĐÌNH CHÚNG TÔI',
    // Nhà trai: Chú rể trước, Cô dâu sau
    heroNames: 'Lâm&nbsp; &amp;Trang',
    firstPersonName: 'Tùng Lâm',
    secondPersonName: 'Quỳnh Trang',
    saveTheDateText: '17.01.2027',
    firstFamily: {
      title: 'NHÀ TRAI',
      father: 'Ông Mạc Văn Thắng',
      mother: 'Bà Nguyễn Thị Hưng'
    },
    secondFamily: {
      title: 'NHÀ GÁI',
      father: 'Ông Vũ Văn Kiên',
      mother: 'Bà Đinh Thị Thạo'
    },
    timelineTitle: 'Lịch trình buổi tiệc',
    timeline: [
      { time: '10:30', title: 'ĐÓN KHÁCH' },
      { time: '11:00', title: 'LỄ THÀNH HÔN' },
      { time: '11:30', title: 'KHAI TIỆC' }
    ],
    event: {
      date: '2027-01-17T10:45:00+07:00',
      day: '17',
      month: 'tháng 01',
      year: 'năm 2027',
      time: '10:45, CHỦ NHẬT',
      formattedDate: 'Chủ Nhật, ngày 17 tháng 01 năm 2027',
      lunarDate: '(10 THÁNG 12 NĂM BÍNH NGỌ)',
      venueTitle: 'TẠI TƯ GIA NHÀ TRAI',
      venueAddress: 'Thôn Miếu Lãng, Xã Nam Sách, TP. Hải Phòng',
      mapUrl: 'https://maps.app.goo.gl/q8dWGYjqP6bi4o3Y8'
    },
    intimateParty: {
      title: 'Bữa cơm thân mật',
      time: '17:15, THỨ BẢY',
      day: '16',
      month: 'tháng 01',
      year: 'năm 2027',
      lunarDate: '(Tức ngày 09 tháng 12 năm Bính Ngọ)',
      venueTitle: 'TẠI TƯ GIA NHÀ TRAI',
      venueAddress: 'Thôn Miếu Lãng, Xã Nam Sách, TP. Hải Phòng'
    },
    banking: {
      title: 'Chú rể',
      accountHolder: 'Mạc Tùng Lâm',
      bankName: 'Techcombank',
      accountNumber: '9797333333',
      qrImage: '/images/qr_groom.webp'
    },
    meta: {
      title: 'Tùng Lâm & Quỳnh Trang',
      description: 'Thiệp cưới điện tử của Tùng Lâm & Quỳnh Trang'
    }
  },

  // ==========================================
  // NHÀ GÁI (?side=gai)
  // (Sẵn sàng cập nhật nội dung chi tiết theo yêu cầu sau của bạn)
  // ==========================================
  gai: {
    sideName: 'Nhà gái',
    invitationTitle: 'Lễ Vu Quy',
    invitationSubtitle: 'You’re invited to the wedding of',
    countdownHeader: 'NGÀY TRỌNG ĐẠI SẼ DIỄN RA SAU',
    partyLabel: 'TRÂN TRỌNG MỜI BẠN ĐẾN CHUNG VUI CÙNG GIA ĐÌNH CHÚNG TÔI',
    // Nhà gái: Cô dâu trước, Chú rể sau
    heroNames: 'Trang&nbsp; &amp;Lâm',
    firstPersonName: 'Quỳnh Trang',
    secondPersonName: 'Tùng Lâm',
    saveTheDateText: '17.01.2027',
    firstFamily: {
      title: 'NHÀ GÁI',
      father: 'Ông Vũ Văn Kiên',
      mother: 'Bà Đinh Thị Thạo'
    },
    secondFamily: {
      title: 'NHÀ TRAI',
      father: 'Ông Mạc Văn Thắng',
      mother: 'Bà Nguyễn Thị Hưng'
    },
    timelineTitle: 'Lịch trình buổi tiệc',
    timeline: [
      { time: '13:30', title: 'LỄ ĂN HỎI' },
      { time: '15:00', title: 'CHỤP ẢNH LƯU NIỆM' },
      { time: '16:00', title: 'KHAI TIỆC' }
    ],
    event: {
      date: '2027-01-17T09:30:00+07:00',
      day: '17',
      month: 'tháng 01',
      year: 'năm 2027',
      time: '09:30, CHỦ NHẬT',
      formattedDate: 'Chủ Nhật, ngày 17 tháng 01 năm 2027',
      lunarDate: '(10 THÁNG 12 NĂM BÍNH NGỌ)',
      venueTitle: 'TẠI TƯ GIA NHÀ GÁI',
      venueAddress: 'Thôn Bắc Phú, Xã An Phú, TP. Hải Phòng',
      mapUrl: 'https://maps.app.goo.gl/Qahnw1c8b7P5GqDm8'
    },
    intimateParty: {
      title: 'Bữa cơm thân mật',
      time: '16:30, THỨ BẢY',
      day: '16',
      month: 'tháng 01',
      year: 'năm 2027',
      lunarDate: '(Tức ngày 09 tháng 12 năm Bính Ngọ)',
      venueTitle: 'TẠI TƯ GIA NHÀ GÁI',
      venueAddress: 'Thôn Bắc Phú, Xã An Phú, TP. Hải Phòng'
    },
    banking: {
      title: 'Cô dâu',
      accountHolder: 'Vũ Thị Quỳnh Trang',
      bankName: 'Vietcombank',
      accountNumber: '1047738166',
      qrImage: '/images/qr_bride.webp'
    },
    meta: {
      title: 'Quỳnh Trang & Tùng Lâm',
      description: 'Thiệp cưới điện tử của Quỳnh Trang & Tùng Lâm'
    }
  }
}

/**
 * Hàm phân tích param URL để xác định Nhà trai hay Nhà gái
 * Hỗ trợ các biến thể param phổ biến:
 * - ?side=trai | ?side=gai
 * - ?side=nhatrai | ?side=nhagai
 * - ?side=groom | ?side=bride
 * - ?nha=trai | ?nha=gai
 * - ?t=trai | ?t=gai
 * Mặc định khi không truyền param: 'trai' (Nhà trai)
 */
export function resolveWeddingSide(rawParam?: unknown): WeddingSide {
  if (!rawParam) return 'trai'
  const val = String(rawParam).toLowerCase().trim()
  const brideKeywords = ['gai', 'nhagai', 'nha_gai', 'nha-gai', 'bride', 'nu']
  return brideKeywords.includes(val) ? 'gai' : 'trai'
}

/**
 * Định dạng dòng chữ lời mời khách ở thiệp trong phong bì (HEADLINE7)
 * Cấu trúc 3 dòng riêng biệt:
 * Dòng 1: Trân trọng kính mời
 * Dòng 2: “Tên khách” (hoặc “Quý khách” khi không có param URL)
 * Dòng 3: Đến dự lễ cưới của
 */
export function formatInvitationLead(guestName?: string, side: WeddingSide = 'trai'): string {
  const raw = guestName ? guestName.trim() : ''
  const clean = raw.replace(/^["“'”«]+|["“'”»]+$/g, '').trim()
  const name = clean
    ? clean.split(/\s+/).map(w => (w ? w.charAt(0).toUpperCase() + w.slice(1) : '')).join(' ')
    : 'Quý khách'

  return `Trân trọng kính mời<br><span class="guest-name-highlight">${name}</span><br>Đến dự lễ cưới của`
}
