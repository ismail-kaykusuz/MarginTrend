import DropDownButton from 'devextreme/ui/drop_down_button'
import { data as elementData } from 'devextreme/core/element_data'
import templatesService from '@/services/templatesService'

function toDomElement(container) {
  if (!container) return null
  if (container.nodeType) return container
  if (typeof container.get === 'function') return container.get(0)
  return null
}

function findFieldItemRoot(labelEl) {
  return labelEl && labelEl.closest ? labelEl.closest('.dx-field-item') : null
}

function devExtremeInstanceOnElement(element) {
  if (!element) return null
  const el = element.nodeType ? element : element.get?.(0)
  if (!el) return null
  const store = elementData(el)
  const names = store?.dxComponents
  if (!Array.isArray(names)) return null
  for (let i = names.length - 1; i >= 0; i--) {
    const inst = store[names[i]]
    if (inst && typeof inst.option === 'function') return inst
  }
  return null
}

function setEditorValueInField(fieldRoot, value) {
  if (!fieldRoot) return
  const content = fieldRoot.querySelector('.dx-field-item-content')
  if (!content) return
  const editorEl = content.querySelector('.dx-texteditor')
  if (!editorEl) return
  const inst = devExtremeInstanceOnElement(editorEl)
  if (inst) inst.option('value', value)
}

/**
 * Form label satirina sagda sablon (dropdown) ekler; secimde ilgili editor alanini doldurur.
 * @param {string} labelText Gosterilecek etiket metni
 * @param {string} templateCategory templates.json anahtari (testPostExecute, metricCollectorParser, widgetParser, widgetNumberFormat)
 */
export function formLabelTemplateWithDropdown(labelText, templateCategory) {
  return function labelTemplate(data, container) {
    const c = toDomElement(container)
    if (!c) return

    c.textContent = ''
    c.classList.add('px-form-label-dropdown-root')

    const row = document.createElement('div')
    row.className = 'px-form-label-dropdown-row'

    const span = document.createElement('span')
    span.className = 'px-form-label-dropdown-text'
    span.textContent = labelText || data?.text || ''

    const ddWrap = document.createElement('div')
    ddWrap.className = 'px-form-label-dropdown-dd'

    row.appendChild(span)
    row.appendChild(ddWrap)
    c.appendChild(row)

    const buildItems = () =>
      templatesService.getCategory(templateCategory).map((entry) => ({
        id: entry.id,
        text: entry.label || entry.id
      }))

    const ddb = new DropDownButton(ddWrap, {
      text: '',
      icon: 'copy',
      stylingMode: 'text',
      hint: 'Sablon',
      showArrowIcon: true,
      dropDownOptions: { width: 260 },
      items: buildItems(),
      onItemClick: (e) => {
        const entry = templatesService.getCategory(templateCategory).find((x) => x.id === e.itemData?.id)
        const body = entry?.text ?? ''
        const fieldItem = findFieldItemRoot(c)
        setEditorValueInField(fieldItem, body)
      }
    })

    templatesService.ensureLoaded().then(() => {
      ddb.option('items', buildItems())
    })
  }
}
