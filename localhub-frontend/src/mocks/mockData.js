export const mockLocations = [
  {
    id: 1,
    content_id: 'mock-001',
    title: '성심당 본점',
    address: '대전광역시 중구 대종로480번길 15',
    dong: '은행동',
    lclsSystm2: 'SH01',
    category_name: '식품·굿즈',
    lat: 36.32766,
    lng: 127.42728,
    image_url: null,
    tel: '1588-8069',
  },
  {
    id: 2,
    content_id: 'mock-002',
    title: '은행동 지하상가',
    address: '대전광역시 중구 중앙로 지하',
    dong: '은행동',
    lclsSystm2: 'SH07',
    category_name: '의류·잡화',
    lat: 36.32882,
    lng: 127.42631,
    image_url: null,
    tel: null,
  },
  {
    id: 3,
    content_id: 'mock-003',
    title: '대전 중앙시장',
    address: '대전광역시 동구 대전로783번길 일대',
    dong: '원동',
    lclsSystm2: 'SH03',
    category_name: '전통시장',
    lat: 36.32991,
    lng: 127.43504,
    image_url: null,
    tel: null,
  },
  {
    id: 4,
    content_id: 'mock-004',
    title: '갤러리아 타임월드',
    address: '대전광역시 서구 대덕대로 211',
    dong: '둔산동',
    lclsSystm2: 'SH05',
    category_name: '백화점',
    lat: 36.35196,
    lng: 127.37817,
    image_url: null,
    tel: null,
  },
  {
    id: 5,
    content_id: 'mock-005',
    title: '대전신세계 Art & Science',
    address: '대전광역시 유성구 엑스포로 1',
    dong: '도룡동',
    lclsSystm2: 'SH05',
    category_name: '복합쇼핑몰',
    lat: 36.37529,
    lng: 127.38188,
    image_url: null,
    tel: null,
  },
  {
    id: 6,
    content_id: 'mock-006',
    title: '현대프리미엄아울렛 대전점',
    address: '대전광역시 유성구 테크노중앙로 123',
    dong: '용산동',
    lclsSystm2: 'SH06',
    category_name: '아울렛',
    lat: 36.42293,
    lng: 127.39538,
    image_url: null,
    tel: null,
  },
  {
    id: 7,
    content_id: 'mock-007',
    title: '공주산성시장',
    address: '충청남도 공주시 용당길 22',
    dong: '산성동',
    lclsSystm2: 'SH03',
    category_name: '전통시장',
    lat: 36.45637,
    lng: 127.12138,
    image_url: null,
    tel: null,
  },
  {
    id: 8,
    content_id: 'mock-008',
    title: '청주 성안길',
    address: '충청북도 청주시 상당구 성안로 일대',
    dong: '북문로1가',
    lclsSystm2: 'SH07',
    category_name: '패션거리',
    lat: 36.63594,
    lng: 127.48972,
    image_url: null,
    tel: null,
  },
]

export const mockPostsResponse = {
  items: [
    {
      id: 5,
      title: '성심당 본점 굿즈와 빵 쇼핑 후기',
      content:
        '빵 종류가 다양했고 선물용 굿즈를 함께 구경하기 좋았습니다.',
      location_id: 1,
      location_title: '성심당 본점',
      location_dong: '은행동',
      tag: '식품·굿즈',
      created_at: '2026-07-14T16:30:00',
      views: 42,
    },
    {
      id: 4,
      title: '은행동 지하상가 옷 쇼핑 후기',
      content:
        '주말에는 사람이 많았지만 여러 매장을 한 번에 둘러보기 좋았습니다.',
      location_id: 2,
      location_title: '은행동 지하상가',
      location_dong: '은행동',
      tag: '의류·잡화',
      created_at: '2026-07-14T15:10:00',
      views: 35,
    },
    {
      id: 3,
      title: '중앙시장 먹거리와 쇼핑 동선 추천',
      content:
        '먹거리와 생활용품 매장을 함께 둘러보기 좋은 동선을 공유합니다.',
      location_id: 3,
      location_title: '대전 중앙시장',
      location_dong: '원동',
      tag: '전통시장',
      created_at: '2026-07-13T18:20:00',
      views: 61,
    },
  ],
  pagination: {
    page: 1,
    size: 10,
    total: 3,
    total_pages: 1,
  },
}

export const mockPostDetail = {
  id: 5,
  title: '성심당 본점 굿즈와 빵 쇼핑 후기',
  content:
    '빵 종류가 다양했고 선물용 굿즈를 함께 구경하기 좋았습니다.',
  views: 42,
  created_at: '2026-07-14T16:30:00',
  tag: '식품·굿즈',
  location: {
    ...mockLocations[0],
  },
}

export const mockChatResponse = {
  response:
    '은행동을 중심으로 방문하기 좋은 쇼핑 장소 세 곳과 관련 후기를 찾아봤어요.',
  recommendations: [
    {
      location: mockLocations[0],
      posts: [
        {
          id: 5,
          title: '성심당 본점 굿즈와 빵 쇼핑 후기',
          content_preview:
            '선물용 빵과 굿즈를 한 번에 구경하기 좋았습니다.',
          views: 42,
          created_at: '2026-07-14T16:30:00',
        },
      ],
    },
    {
      location: mockLocations[1],
      posts: [
        {
          id: 4,
          title: '은행동 지하상가 옷 쇼핑 후기',
          content_preview:
            '여러 의류 매장을 한 번에 둘러보기 좋았습니다.',
          views: 35,
          created_at: '2026-07-14T15:10:00',
        },
      ],
    },
    {
      location: mockLocations[2],
      posts: [
        {
          id: 3,
          title: '중앙시장 먹거리와 쇼핑 동선 추천',
          content_preview:
            '먹거리와 생활용품 매장을 함께 둘러보기 좋은 동선입니다.',
          views: 61,
          created_at: '2026-07-13T18:20:00',
        },
      ],
    },
  ],
}
