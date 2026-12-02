import { expect, test } from 'acdev/test'

const tab = { id: 'a100000000000001', type: 'tab', label: 'Dopame native check', disabled: false, info: '' }
const inject = {
  id: 'a100000000000002', type: 'inject', z: tab.id, name: 'Trigger check',
  props: [{ p: 'payload' }], repeat: '', crontab: '', once: false, payload: 'hello', payloadType: 'str',
  x: 140, y: 120, wires: [['a100000000000003']],
}
const transform = {
  id: 'a100000000000003', type: 'function', z: tab.id, name: 'Transform check',
  func: 'return msg;', outputs: 1, timeout: 0, noerr: 0, initialize: '', finalize: '', libs: [],
  x: 340, y: 120, wires: [['a100000000000004']],
}
const debug = {
  id: 'a100000000000004', type: 'debug', z: tab.id, name: 'Output check',
  active: true, tosidebar: true, console: false, tostatus: false, complete: 'payload', targetType: 'msg',
  x: 540, y: 120, wires: [],
}

test('edits a Function node and receives live Debug output', async ({ app }) => {
  const editor = app!
  await expect(editor.locator('[data-palette-type="function"]')).toHaveCount(1)
  await expect(editor.locator('#red-ui-loading-progress')).not.toBeVisible()

  await editor.locator('#red-ui-header-button-sidemenu').click()
  await editor.locator('#menu-item-import').click()
  const importText = editor.locator('#red-ui-clipboard-dialog-import-text')
  await importText.fill(JSON.stringify([tab, inject, transform, debug]))
  await importText.press('End')
  await editor.locator('#red-ui-clipboard-dialog-ok').click()
  await editor.locator('#red-ui-workspace-chart').click()
  await editor.getByRole('link', { name: tab.label, exact: true }).click()

  await editor.evaluate(`RED.editor.edit(RED.nodes.node(${JSON.stringify(transform.id)}))`)
  await editor.locator('#node-input-func-editor textarea').fill('msg.payload = "Dopame " + msg.payload; return msg;')
  await editor.locator('#node-dialog-ok').click()

  await editor.locator('#red-ui-header-button-deploy').click()
  await expect(editor.locator('#red-ui-header-button-deploy.disabled')).toBeVisible()
  const triggerPath = JSON.stringify(`/inject/${inject.id}`)
  const triggered = await editor.evaluate(`fetch(${triggerPath}, { method: 'POST' }).then(r => r.ok)`)
  expect(triggered).toBe(true)
  await expect(editor.locator('.red-ui-debug-msg-type-string').filter({ hasText: 'Dopame hello' })).toBeVisible()
})
