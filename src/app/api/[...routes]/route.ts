import { createRouteHandler } from '@payloadcms/next'
import config from '@/payload.config'

const handlers = createRouteHandler(config)

export const GET = handlers
export const POST = handlers
export const DELETE = handlers
export const PUT = handlers
