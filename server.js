import { createServer } from 'node:http'
import { createRequire } from 'node:module'

const load = createRequire(import.meta.url)
const express = load('express')
const RED = load('node-red')

const userDir = process.env.ACDE_APP_DATA
if (!userDir) throw new Error('ACDE_APP_DATA is required')

const app = express()
const server = createServer(app)
const httpNodeRoot = '/endpoints'

app.disable('x-powered-by')
RED.init(server, {
  userDir,
  flowFile: 'flows.json',
  httpAdminRoot: '/',
  httpNodeRoot,
  editorTheme: { codeEditor: { lib: 'basic' }, tours: false },
  externalModules: { palette: { allowInstall: false, allowUpload: false } },
  telemetry: { enabled: false },
})
app.use(httpNodeRoot, RED.httpNode)
app.use('/', RED.httpAdmin)

await RED.start()
server.listen(Number(process.env.PORT ?? 3000), '127.0.0.1')
