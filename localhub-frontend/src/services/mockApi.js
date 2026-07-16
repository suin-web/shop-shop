import {
  mockChatResponse,
  mockLocations,
  mockPostsResponse,
} from '../mocks/mockData'

const STORAGE_KEY = 'localhub:mock-posts:v1'
const MOCK_DELAY = 250

const SEED_POSTS = [
  {
    id: 5,
    title: '성심당 본점 굿즈와 빵 쇼핑 후기',
    content:
      '빵 종류가 다양했고 선물용 굿즈를 함께 구경하기 좋았습니다.',
    password: '1234',
    views: 42,
    location_id: mockLocations[0]?.id ?? null,
    created_at: '2026-07-14T16:30:00',
  },
  {
    id: 4,
    title: '은행동 지하상가 옷 쇼핑 후기',
    content:
      '주말에는 사람이 많았지만 여러 매장을 한 번에 둘러보기 좋았습니다.',
    password: '1234',
    views: 35,
    location_id: mockLocations[1]?.id ?? null,
    created_at: '2026-07-14T15:10:00',
  },
  {
    id: 3,
    title: '중앙시장 먹거리와 쇼핑 동선 추천',
    content:
      '먹거리와 생활용품 매장을 함께 둘러보기 좋은 동선을 공유합니다.',
    password: '1234',
    views: 61,
    location_id: mockLocations[2]?.id ?? null,
    created_at: '2026-07-13T18:20:00',
  },
]

let storedPosts = []

function clone(value) {
  if (value === null || value === undefined) {
    return value
  }

  return JSON.parse(JSON.stringify(value))
}

function sleep() {
  return new Promise((resolve) => {
    window.setTimeout(resolve, MOCK_DELAY)
  })
}

function comparePosts(left, right) {
  const dateResult = String(right.created_at).localeCompare(
    String(left.created_at),
  )

  if (dateResult !== 0) {
    return dateResult
  }

  return Number(right.id) - Number(left.id)
}

function createLocalDateTime() {
  const now = new Date()
  const timezoneOffset = now.getTimezoneOffset() * 60 * 1000
  const localDate = new Date(now.getTime() - timezoneOffset)

  return localDate
    .toISOString()
    .slice(0, 19)
}

function findLocation(locationId) {
  if (
    locationId === null ||
    locationId === undefined ||
    locationId === ''
  ) {
    return null
  }

  const normalizedId = Number(locationId)

  return (
    mockLocations.find(
      (location) => Number(location.id) === normalizedId,
    ) ?? null
  )
}

function getPostTag(post) {
  const location = findLocation(post.location_id)

  return location?.category_name || '기타'
}

function toPostListItem(post) {
  const location = findLocation(post.location_id)

  return {
    id: post.id,
    title: post.title,

    // 현재 BoardView의 목업 내용 검색도 계속 동작하도록 포함한다.
    // 실제 API에서는 목록 응답에서 생략해도 된다.
    content: post.content,

    location_id: location?.id ?? null,
    location_title: location?.title ?? null,
    location_dong: location?.dong ?? null,
    tag: getPostTag(post),
    created_at: post.created_at,
    views: post.views,
  }
}

function toPostDetail(post) {
  const location = findLocation(post.location_id)

  return {
    id: post.id,
    title: post.title,
    content: post.content,
    views: post.views,
    created_at: post.created_at,
    tag: getPostTag(post),
    location: location
      ? {
          ...clone(location),
          category_name:
            location.category_name || getPostTag(post),
        }
      : null,
  }
}

/*
 * 기존 BoardView가 mockPostsResponse를 직접 사용하고 있어도
 * 작성·수정·삭제 결과가 화면 이동 후 반영되도록 동기화한다.
 */
function syncLegacyMockData(posts) {
  const items = [...posts]
    .sort(comparePosts)
    .map(toPostListItem)

  if (!Array.isArray(mockPostsResponse.items)) {
    mockPostsResponse.items = []
  }

  mockPostsResponse.items.splice(
    0,
    mockPostsResponse.items.length,
    ...clone(items),
  )

  if (!mockPostsResponse.pagination) {
    mockPostsResponse.pagination = {}
  }

  Object.assign(mockPostsResponse.pagination, {
    page: 1,
    size: 10,
    total: items.length,
    total_pages: Math.max(
      1,
      Math.ceil(items.length / 10),
    ),
  })
}

function savePosts(posts) {
  storedPosts = clone(posts)

  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(storedPosts),
      )
    }
  } catch (error) {
    // localStorage를 사용할 수 없는 환경에서는
    // 현재 브라우저 메모리에서만 목업 데이터를 유지한다.
  }

  syncLegacyMockData(storedPosts)
}

function initializePosts() {
  try {
    if (typeof window !== 'undefined') {
      const savedValue =
        window.localStorage.getItem(STORAGE_KEY)

      if (savedValue) {
        const parsedValue = JSON.parse(savedValue)

        if (Array.isArray(parsedValue)) {
          savePosts(parsedValue)
          return
        }
      }
    }
  } catch (error) {
    // 저장 데이터가 손상된 경우 초기 데이터로 복구한다.
  }

  savePosts(SEED_POSTS)
}

initializePosts()

async function successResponse(
  data,
  status = 200,
) {
  await sleep()

  return {
    data: clone(data),
    status,
    statusText:
      status === 201
        ? 'Created'
        : 'OK',
    headers: {},
    config: {
      mock: true,
    },
  }
}

async function errorResponse(
  status,
  detail,
) {
  await sleep()

  const error = new Error(detail)

  /*
   * Axios 오류와 같은 구조를 만든다.
   * 기존 화면 코드의 error.response.status,
   * error.response.data.detail 처리가 그대로 동작한다.
   */
  error.response = {
    status,
    statusText: 'Mock API Error',
    data: {
      detail,
    },
    headers: {},
    config: {
      mock: true,
    },
  }

  error.config = {
    mock: true,
  }

  throw error
}

function normalizeLocationId(value) {
  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return null
  }

  const normalizedId = Number(value)

  if (
    !Number.isInteger(normalizedId) ||
    normalizedId <= 0
  ) {
    return Number.NaN
  }

  return normalizedId
}

function validatePostPayload(payload) {
  const title = String(payload?.title ?? '').trim()
  const content = String(payload?.content ?? '').trim()
  const password = String(payload?.password ?? '')
  const locationId = normalizeLocationId(
    payload?.location_id,
  )

  if (!title) {
    return {
      valid: false,
      status: 422,
      message: '제목을 입력해 주세요.',
    }
  }

  if (title.length > 50) {
    return {
      valid: false,
      status: 422,
      message: '제목은 50자 이하로 입력해 주세요.',
    }
  }

  if (!content) {
    return {
      valid: false,
      status: 422,
      message: '내용을 입력해 주세요.',
    }
  }

  if (!/^\d{4,8}$/.test(password)) {
    return {
      valid: false,
      status: 422,
      message: '비밀번호는 숫자 4~8자리로 입력해 주세요.',
    }
  }

  if (Number.isNaN(locationId)) {
    return {
      valid: false,
      status: 400,
      message: '올바르지 않은 장소 번호입니다.',
    }
  }

  if (
    locationId !== null &&
    !findLocation(locationId)
  ) {
    return {
      valid: false,
      status: 400,
      message: '존재하지 않는 장소입니다.',
    }
  }

  return {
    valid: true,
    data: {
      title,
      content,
      password,
      locationId,
    },
  }
}

export function getLocations(params = {}) {
  const dong = String(params.dong ?? '')
    .trim()
    .toLowerCase()

  const categoryCode = String(
    params.lclsSystm2 ?? '',
  )
    .trim()
    .toLowerCase()

  const keyword = String(params.keyword ?? '')
    .trim()
    .toLowerCase()

  const locations = mockLocations.filter((location) => {
    const matchesDong =
      !dong ||
      String(location.dong ?? '')
        .toLowerCase()
        .includes(dong)

    const matchesCategory =
      !categoryCode ||
      String(location.lclsSystm2 ?? '')
        .toLowerCase() === categoryCode

    const searchableText = [
      location.title,
      location.address,
      location.dong,
      location.category_name,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    const matchesKeyword =
      !keyword ||
      searchableText.includes(keyword)

    return (
      matchesDong &&
      matchesCategory &&
      matchesKeyword
    )
  })

  return successResponse(locations)
}

export function getPosts(params = {}) {
  const page = Math.max(
    1,
    Number(params.page) || 1,
  )

  const size = Math.max(
    1,
    Number(params.size) || 10,
  )

  const keyword = String(params.keyword ?? '')
    .trim()
    .toLowerCase()

  const requestedLocationId =
    params.location_id === null ||
    params.location_id === undefined ||
    params.location_id === ''
      ? null
      : Number(params.location_id)

  let filteredPosts = [...storedPosts]

  if (keyword) {
    filteredPosts = filteredPosts.filter((post) => {
      const searchableText = [
        post.title,
        post.content,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return searchableText.includes(keyword)
    })
  }

  if (requestedLocationId !== null) {
    filteredPosts = filteredPosts.filter(
      (post) =>
        Number(post.location_id) ===
        requestedLocationId,
    )
  }

  filteredPosts.sort(comparePosts)

  const total = filteredPosts.length
  const totalPages = Math.max(
    1,
    Math.ceil(total / size),
  )

  const startIndex = (page - 1) * size

  const items = filteredPosts
    .slice(startIndex, startIndex + size)
    .map(toPostListItem)

  return successResponse({
    items,
    pagination: {
      page,
      size,
      total,
      total_pages: totalPages,
    },
  })
}

export function getPost(postId) {
  const normalizedId = Number(postId)

  const postIndex = storedPosts.findIndex(
    (post) => Number(post.id) === normalizedId,
  )

  if (postIndex === -1) {
    return errorResponse(
      404,
      '게시글을 찾을 수 없습니다.',
    )
  }

  const nextPosts = clone(storedPosts)

  nextPosts[postIndex].views =
    Number(nextPosts[postIndex].views ?? 0) + 1

  savePosts(nextPosts)

  return successResponse(
    toPostDetail(nextPosts[postIndex]),
  )
}

export function createPost(payload) {
  const validation = validatePostPayload(payload)

  if (!validation.valid) {
    return errorResponse(
      validation.status,
      validation.message,
    )
  }

  const currentMaxId = storedPosts.reduce(
    (maxId, post) =>
      Math.max(maxId, Number(post.id) || 0),
    0,
  )

  const newPost = {
    id: currentMaxId + 1,
    title: validation.data.title,
    content: validation.data.content,
    password: validation.data.password,
    views: 0,
    location_id: validation.data.locationId,
    created_at: createLocalDateTime(),
  }

  savePosts([
    ...storedPosts,
    newPost,
  ])

  return successResponse(
    {
      status: 'success',
      id: newPost.id,
    },
    201,
  )
}

export function verifyPostPassword(
  postId,
  password,
) {
  const normalizedId = Number(postId)

  const post = storedPosts.find(
    (item) => Number(item.id) === normalizedId,
  )

  if (!post) {
    return errorResponse(
      404,
      '게시글을 찾을 수 없습니다.',
    )
  }

  if (
    post.password !==
    String(password ?? '')
  ) {
    return errorResponse(
      403,
      '비밀번호가 일치하지 않습니다.',
    )
  }

  return successResponse({
    verified: true,
  })
}

export function updatePost(
  postId,
  payload,
) {
  const normalizedId = Number(postId)

  const postIndex = storedPosts.findIndex(
    (post) => Number(post.id) === normalizedId,
  )

  if (postIndex === -1) {
    return errorResponse(
      404,
      '게시글을 찾을 수 없습니다.',
    )
  }

  const currentPost = storedPosts[postIndex]

  if (
    currentPost.password !==
    String(payload?.password ?? '')
  ) {
    return errorResponse(
      403,
      '비밀번호가 일치하지 않습니다.',
    )
  }

  const validation = validatePostPayload(payload)

  if (!validation.valid) {
    return errorResponse(
      validation.status,
      validation.message,
    )
  }

  const nextPosts = clone(storedPosts)

  nextPosts[postIndex] = {
    ...currentPost,
    title: validation.data.title,
    content: validation.data.content,
    location_id: validation.data.locationId,

    // 기존 비밀번호, 조회수, 작성일은 유지한다.
    password: currentPost.password,
    views: currentPost.views,
    created_at: currentPost.created_at,
  }

  savePosts(nextPosts)

  return successResponse({
    status: 'success',
    id: normalizedId,
  })
}

export function deletePost(
  postId,
  password,
) {
  const normalizedId = Number(postId)

  const post = storedPosts.find(
    (item) => Number(item.id) === normalizedId,
  )

  if (!post) {
    return errorResponse(
      404,
      '게시글을 찾을 수 없습니다.',
    )
  }

  if (
    post.password !==
    String(password ?? '')
  ) {
    return errorResponse(
      403,
      '비밀번호가 일치하지 않습니다.',
    )
  }

  savePosts(
    storedPosts.filter(
      (item) => Number(item.id) !== normalizedId,
    ),
  )

  return successResponse({
    status: 'success',
    id: normalizedId,
  })
}

export function sendChat(message) {
  const normalizedMessage = String(
    message ?? '',
  ).trim()

  if (!normalizedMessage) {
    return errorResponse(
      400,
      '메시지를 입력해 주세요.',
    )
  }

  return successResponse(mockChatResponse)
}

export function resetMockData() {
  savePosts(SEED_POSTS)
}