interface Env {
  AI: {
    run(model: string, inputs: { prompt: string }): Promise<{ image?: string }>
  }
}

const PUBLIC_ORIGIN = 'https://giovannatoco.github.io'
const LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/

const PROMPT_PREFIX =
  'Crie um logotipo original, quadrado e legível, sem mockup. Descrição da marca: '
const MAX_BODY = 6000
const MAX_PROMPT = 700
const PER_IP_DAILY = 10
const GLOBAL_DAILY = 80
const PER_MINUTE = 3

// Contadores por isolado — suficiente para proteger a cota da demo, sem
// depender de KV/Durable Objects. Isolados diferentes podem dividir a cota.
let currentDay = ''
let globalCount = 0
const ipDaily = new Map<string, number>()
const ipMinute = new Map<string, { minute: string; count: number }>()

const dayKey = () => new Date().toISOString().slice(0, 10)
const minuteKey = () => new Date().toISOString().slice(0, 16)

function resetIfNewDay() {
  const day = dayKey()
  if (day !== currentDay) {
    currentDay = day
    globalCount = 0
    ipDaily.clear()
    ipMinute.clear()
  }
}

function allowOrigin(origin: string | null): boolean {
  if (!origin) return false
  return origin === PUBLIC_ORIGIN || LOCAL_ORIGIN.test(origin)
}

function corsHeaders(origin: string): HeadersInit {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin')
    const reply = (status: number, body: object) =>
      Response.json(body, {
        status,
        headers: origin && allowOrigin(origin) ? corsHeaders(origin) : { Vary: 'Origin' },
      })

    if (request.method === 'OPTIONS') {
      if (!allowOrigin(origin)) return reply(403, { error: 'Origem não permitida.' })
      return new Response(null, { status: 204, headers: corsHeaders(origin!) })
    }

    if (request.method !== 'POST') {
      return reply(405, { error: 'Método não permitido.' })
    }
    if (!allowOrigin(origin)) {
      return reply(403, { error: 'Geração disponível apenas no Tramas.' })
    }

    const length = Number(request.headers.get('Content-Length') ?? 0)
    if (length > MAX_BODY) {
      return reply(413, { error: 'A descrição é longa demais.' })
    }

    let prompt: unknown
    try {
      const body = await request.text()
      if (body.length > MAX_BODY) return reply(413, { error: 'A descrição é longa demais.' })
      prompt = JSON.parse(body)?.prompt
    } catch {
      return reply(400, { error: 'Descrição inválida.' })
    }
    if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > MAX_PROMPT) {
      return reply(400, { error: 'Digite uma descrição de até 700 caracteres.' })
    }

    resetIfNewDay()
    const ip = request.headers.get('CF-Connecting-IP') ?? 'desconhecido'
    const minute = minuteKey()
    const burst = ipMinute.get(ip)
    if (burst && burst.minute === minute && burst.count >= PER_MINUTE) {
      return reply(429, { error: 'Muitas gerações em sequência. Aguarde um instante e tente de novo.' })
    }
    if ((ipDaily.get(ip) ?? 0) >= PER_IP_DAILY) {
      return reply(429, { error: 'Limite diário de gerações atingido para este endereço. Tente amanhã.' })
    }
    if (globalCount >= GLOBAL_DAILY) {
      return reply(429, { error: 'O serviço de logos atingiu o limite diário da demo. Tente amanhã.' })
    }

    ipMinute.set(ip, { minute, count: (burst?.minute === minute ? burst.count : 0) + 1 })
    ipDaily.set(ip, (ipDaily.get(ip) ?? 0) + 1)
    globalCount += 1

    try {
      const result = await env.AI.run('@cf/black-forest-labs/flux-1-schnell', {
        prompt: `${PROMPT_PREFIX}${prompt.trim()}`,
      })
      if (!result.image) {
        return reply(502, { error: 'O serviço de imagens não retornou um logo. Tente novamente.' })
      }
      return reply(200, { image: `data:image/jpeg;base64,${result.image}` })
    } catch (error) {
      console.error('flux-1-schnell falhou', error)
      return reply(502, { error: 'O serviço de imagens está indisponível no momento.' })
    }
  },
}
