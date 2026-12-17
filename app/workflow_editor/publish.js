import { app } from "../../scripts/app.js"
import { api } from "../../scripts/api.js"

const command = "RJ.PublishWorkflow"

function add(parent, tag, text) {
  const el = document.createElement(tag)
  if (text) el.textContent = text
  parent.append(el)
  return el
}

async function publish() {
  const { output } = await app.graphToPrompt()
  const dialog = add(document.body, "dialog")
  dialog.style.cssText = "max-width:min(36rem,90vw);border:1px solid #888;border-radius:12px;padding:24px;color:var(--input-text);background:var(--comfy-menu-bg)"
  dialog.onclose = () => dialog.remove()
  const form = add(dialog, "form")
  form.style.cssText = "display:grid;gap:12px"
  add(form, "strong", "Publish workflow API")
  const name = add(form, "input")
  name.required = true
  name.placeholder = "Endpoint name, e.g. studio-render"
  name.pattern = "[a-z](?:[a-z0-9\\-]{0,38}[a-z0-9])?"
  const key = add(form, "input")
  key.type = "password"
  key.autocomplete = "off"
  key.placeholder = "R22 deployment key"
  key.required = true
  add(form, "span", "Select inputs callers can change. All other values stay fixed.")
  const fields = add(form, "div")
  fields.style.cssText = "max-height:35vh;overflow:auto"
  const options = []
  for (const [id, node] of Object.entries(output)) {
    for (const [field, value] of Object.entries(node.inputs)) {
      if (!["string", "number", "boolean"].includes(typeof value) ||
          /secret|token|api[_-]?key|password|auth|filename|directory|path|upload/i.test(field)) continue
      const row = add(fields, "label")
      row.style.cssText = "display:flex;gap:8px;align-items:center;margin:4px 0"
      const check = add(row, "input")
      check.type = "checkbox"
      add(row, "span", node.class_type + " #" + id + " · " + field)
      const alias = add(row, "input")
      alias.style.marginLeft = "auto"
      alias.value = ("n" + id + "_" + field).replace(/[^a-zA-Z0-9_]/g, "_")
      alias.disabled = true
      alias.required = true
      alias.setAttribute("aria-label", "Parameter for " + id + "." + field)
      check.onchange = () => { alias.disabled = !check.checked }
      options.push({ check, alias, id, field })
    }
  }
  const result = add(form, "output")
  result.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere;user-select:text"
  const submit = add(form, "button", "Publish API")
  submit.type = "submit"
  const close = add(form, "button", "Close")
  close.type = "button"
  close.onclick = () => dialog.close()
  form.onsubmit = async (event) => {
    event.preventDefault()
    const inputs = Object.create(null)
    for (const {check, alias, id, field} of options) {
      if (!check.checked) continue
      if (alias.value in inputs) {
        result.textContent = "Use a different name for each input."
        return
      }
      inputs[alias.value] = [id, field]
    }
    submit.disabled = true
    try {
      const response = await api.fetchApi("/r17/v1/" + encodeURIComponent(name.value), {
        method: "POST",
        headers: {"Content-Type": "application/json", "X-API-Key": key.value},
        body: JSON.stringify({prompt: output, inputs})
      })
      if (!response.ok) throw new Error(await response.text())
      const published = await response.json()
      key.value = ""
      result.textContent = "POST " + published.endpoint + "\nOpenAPI " + published.openapi
    } catch (error) {
      result.textContent = error.message
    } finally {
      submit.disabled = false
    }
  }
  dialog.showModal()
}

app.registerExtension({
  name: "RJ.WorkflowAPI",
  commands: [{ id: command, label: "Publish workflow API", function: publish }],
  menuCommands: [{ path: ["Workflow"], commands: [command] }]
})
