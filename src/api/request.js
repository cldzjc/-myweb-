const BASE_URL = 'http://localhost:8080'

export async function request(url, method = 'GET', body = null) {
  const headers = {}

  const token = localStorage.getItem('token')
  if (token) {
    headers['Authorization'] = 'Bearer ' + token
  }

  let options = {
    method,
    headers
  }

  // ✅ 处理 FormData（文件上传）
  if (body instanceof FormData) {
    options.body = body
  } else if (body) {
    headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }

  if (method.toUpperCase() === 'GET' && body) {
    const params = new URLSearchParams(body).toString()
    url += (url.includes('?') ? '&' : '?') + params
    delete options.body
  }

  try {
    const res = await fetch(BASE_URL + url, options)
    if (!res.ok) {
      const text = await res.text()
      throw new Error(`请求失败: ${res.status} - ${text}`)
    }
    return await res.json()
  } catch (err) {
    console.error('❌ request 错误:', err)
    throw err
  }
}//测试git功能
