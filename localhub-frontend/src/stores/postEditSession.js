let editSession = null

export function setPostEditSession({
  postId,
  password,
  post,
}) {
  editSession = {
    postId: Number(postId),
    password,
    post,
  }
}

export function consumePostEditSession(postId) {
  const normalizedPostId = Number(postId)

  if (
    !editSession ||
    editSession.postId !== normalizedPostId
  ) {
    return null
  }

  const currentSession = editSession
  editSession = null

  return currentSession
}

export function clearPostEditSession() {
  editSession = null
}