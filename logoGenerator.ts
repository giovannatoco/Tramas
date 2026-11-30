import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'

export function logoGenerator(accountId: string | undefined, apiToken: string | undefined): Plugin {
  let generating = false

  const handler = async (request: IncomingMessage, response: ServerResponse) => {
    const reply = (status: number, body: object) => {
      response.writeHead(status, { 'Content-Type': 'application/json' })
      response.end(JSON.stringify(body))
    }

    const origin = request.headers.origin
    const host = request.headers.host
    if (request.method !== 'POST' || !origin || origin !== `http://${host}` ||
        !/^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(host ?? '')) {
      return reply(403, { error: 'Geração disponível no Tramas local.' })
    }
    if (!accountId || !apiToken) {
      return reply(503, { error: 'Configure o ID da conta e o token do Cloudflare Workers AI no arquivo .env.local.' })
    }
    if (!/^[a-f0-9]{32}$/i.test(accountId)) {
      return reply(503, { error: 'Confira o ID da conta do Cloudflare em .env.local.' })
    }
    if (generating) return reply(429, { error: 'Já existe um logo sendo gerado. Tente novamente em instantes.' })

    generating = true
    try {
      let body = ''
      for await (const chunk of request) {
        body += chunk.toString()
        if (body.length > 6000) return reply(413, { error: 'A descrição é longa demais.' })
      }

      let prompt: unknown
      try {
        prompt = JSON.parse(body)?.prompt
      } catch {
        return reply(400, { error: 'Descrição inválida.' })
      }
      if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 700) {
        return reply(400, { error: 'Digite uma descrição de até 700 caracteres.' })
      }

      const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`
      const generated = await fetch(endpoint, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Crie um logotipo original, quadrado e legível, sem mockup. Descrição da marca: ${prompt.trim()}`,
        }),
        signal: AbortSignal.timeout(60000),
      })
      if (generated.status === 401 || generated.status === 403) {
        return reply(502, { error: 'O Cloudflare recusou o acesso. Confira se o token tem permissão para Workers AI nessa conta.' })
      }
      if (generated.status === 429) {
        return reply(429, { error: 'O Cloudflare atingiu um limite de geração. Tente novamente mais tarde.' })
      }
      if (!generated.ok) {
        return reply(502, { error: 'O Cloudflare não conseguiu gerar a imagem. Tente novamente.' })
      }

      const payload = await generated.json() as { success?: boolean; result?: { image?: string } }
      const image = payload.result?.image
      if (!payload.success || !image) return reply(502, { error: 'O Cloudflare retornou sem imagem. Tente novamente.' })
      reply(200, { image: `data:image/jpeg;base64,${image}` })
    } catch {
      reply(502, { error: 'Não foi possível concluir a geração. Tente novamente.' })
    } finally {
      generating = false
    }
  }

  return {
    name: 'tramas-logo-generator',
    configureServer(server) {
      server.middlewares.use('/api/logo', handler)
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/logo', handler)
    },
  }
}
