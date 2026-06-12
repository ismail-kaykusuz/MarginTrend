<script>
import { DxTextBox } from 'devextreme-vue/text-box'
import dxTextBox from 'devextreme/ui/text_box'
import registerComponent from 'devextreme/core/component_registrator'
import { SidePanelManager } from './sidePanelManager.js'

const DEFAULT_COLOR_PALETTES = [
  {
    value: 'material',
    text: 'Material',
    colors: [
      '#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3',
      '#03a9f4', '#00bcd4', '#009688', '#4caf50', '#8bc34a', '#cddc39',
      '#ffeb3b', '#ffc107', '#ff9800', '#ff5722', '#795548', '#9e9e9e',
      '#607d8b'
    ]
  },
  {
    value: 'tailwind',
    text: 'Tailwind',
    colors: [
      '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e',
      '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
      '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#64748b'
    ]
  },
  {
    value: 'temel',
    text: 'Temel',
    colors: [
      '#000000', '#ffffff', '#dc2626', '#ea580c', '#ca8a04', '#16a34a',
      '#0891b2', '#2563eb', '#7c3aed', '#c026d3', '#e11d48', '#64748b'
    ]
  }
]

function getColorButton(instance) {
  return {
    name: 'colorSelector',
    location: 'after',
    options: {
      icon: 'fal fa-palette',
      stylingMode: 'text',
      hint: 'Renk sec',
      elementAttr: {
        class: 'px-color-selector-action'
      },
      onClick: function () {
        instance._openColorPanel()
      }
    }
  }
}

function normalizeColor(value) {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim()
  if (!trimmed) return ''
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(trimmed)) return trimmed.toLowerCase()
  return trimmed
}

function normalizePalettes(value) {
  const source = Array.isArray(value) && value.length ? value : DEFAULT_COLOR_PALETTES
  return source.map((palette, index) => ({
    value: palette?.value || `palette-${index}`,
    text: palette?.text || `Palet ${index + 1}`,
    colors: Array.isArray(palette?.colors) ? palette.colors.map(color => normalizeColor(color)).filter(Boolean) : []
  }))
}

function resolvePaletteValue(value, palettes) {
  const match = palettes.find(palette => palette.value === value)
  return match?.value || palettes[0]?.value || 'material'
}

const pxColorSelectorClass = dxTextBox.inherit({
  NAME: 'dxTextBox',

  _getDefaultOptions: function () {
    var baseOptions = this.callBase()
    var baseAttr = baseOptions.elementAttr || {}
    return {
      ...baseOptions,
      elementAttr: {
        ...baseAttr,
        class: `${baseAttr.class || ''} px-color-selector`.trim()
      },
      defaultColor: '#6366f1',
      palette: 'material',
      palettes: DEFAULT_COLOR_PALETTES,
      panelTitle: 'Renk sec',
      panelWidth: 420,
      buttons: [...(baseOptions.buttons || []), getColorButton(this)]
    }
  },

  _optionChanged: function (e) {
    if (e.name === 'buttons' && !this._mergingButtons) {
      this._mergingButtons = true
      var userButtons = (e.value || []).filter(function (button) {
        return button && button.name !== 'colorSelector'
      })
      this.option('buttons', [...userButtons, getColorButton(this)])
      this._mergingButtons = false
      return
    }

    if (e.name === 'value') {
      this.callBase(e)
      this._applyPreviewColor(e.value)
      return
    }

    this.callBase(e)
  },

  _render: function () {
    this.callBase()
    this._applyPreviewColor(this.option('value'))
  },

  _applyPreviewColor: function (value) {
    var element = this.element && this.element()
    var domElement = element && element[0] ? element[0] : element
    if (!domElement || !domElement.style) return
    domElement.style.setProperty('--px-color-selector-preview', normalizeColor(value) || 'transparent')
  },

  _openColorPanel: function () {
    var self = this
    if (self._panelId) {
      SidePanelManager.close(self._panelId)
      self._panelId = null
    }

    var uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    var previewId = `px-color-selector-preview-${uniqueId}`
    var valueId = `px-color-selector-value-${uniqueId}`
    var colorBoxId = `px-color-selector-colorbox-${uniqueId}`
    var paletteId = `px-color-selector-palette-${uniqueId}`
    var swatchesId = `px-color-selector-swatches-${uniqueId}`

    var palettes = normalizePalettes(this.option('palettes'))
    var selectedPalette = resolvePaletteValue(this.option('palette'), palettes)
    var selectedColor = normalizeColor(this.option('value')) || normalizeColor(this.option('defaultColor')) || '#6366f1'

    var previewEl = null
    var valueEl = null
    var swatchesEl = null
    var colorBoxInstance = null
    var paletteInstance = null

    function renderSwatches() {
      if (!swatchesEl) return
      const palette = palettes.find(item => item.value === selectedPalette)
      const colors = palette?.colors || []
      swatchesEl.innerHTML = ''

      colors.forEach((color) => {
        const button = document.createElement('button')
        button.type = 'button'
        button.className = `px-color-selector-panel__swatch${selectedColor === color ? ' is-selected' : ''}`
        button.title = color
        button.setAttribute('aria-label', color)

        const sample = document.createElement('span')
        sample.className = 'px-color-selector-panel__swatch-sample'
        sample.style.background = color

        const label = document.createElement('span')
        label.className = 'px-color-selector-panel__swatch-label'
        label.textContent = color

        button.appendChild(sample)
        button.appendChild(label)
        button.addEventListener('click', function () {
          updateSelectedColor(color)
        })
        swatchesEl.appendChild(button)
      })
    }

    function updateSelectedColor(color, syncEditors = true) {
      selectedColor = normalizeColor(color) || selectedColor
      if (previewEl) previewEl.style.background = selectedColor
      if (valueEl) valueEl.textContent = selectedColor

      if (syncEditors && colorBoxInstance && colorBoxInstance.option('value') !== selectedColor) {
        colorBoxInstance.option('value', selectedColor)
      }

      renderSwatches()
    }

    function closePanel() {
      if (self._panelId) {
        SidePanelManager.close(self._panelId)
      }
    }

    function applySelection() {
      self.option('value', selectedColor)
      closePanel()
    }

    const content = `
      <div class="px-color-selector-panel">
        <div class="px-color-selector-panel__preview-row">
          <div id="${previewId}" class="px-color-selector-panel__preview"></div>
          <div class="px-color-selector-panel__preview-text">
            <div class="px-color-selector-panel__section-title">Secilen renk</div>
            <div id="${valueId}" class="px-color-selector-panel__value">${selectedColor}</div>
          </div>
        </div>
        <div class="px-color-selector-panel__section">
          <div class="px-color-selector-panel__section-title">Serbest secim</div>
          <div id="${colorBoxId}"></div>
        </div>
        <div class="px-color-selector-panel__section">
          <div class="px-color-selector-panel__section-title">Hazir palet</div>
          <div id="${paletteId}"></div>
        </div>
        <div id="${swatchesId}" class="px-color-selector-panel__swatches"></div>
      </div>
    `

    self._panelId = SidePanelManager.open({
      title: this.option('panelTitle') || 'Renk sec',
      width: this.option('panelWidth') || 420,
      content,
      buttons: [
        {
          toolbar: 'bottom',
          location: 'after',
          widget: 'dxButton',
          options: {
            text: 'Uygula',
            type: 'default',
            onClick: applySelection
          }
        },
        {
          toolbar: 'bottom',
          location: 'after',
          widget: 'dxButton',
          options: {
            text: 'Iptal',
            onClick: closePanel
          }
        }
      ],
      onShown: function () {
        previewEl = document.getElementById(previewId)
        valueEl = document.getElementById(valueId)
        swatchesEl = document.getElementById(swatchesId)

        const colorBoxElement = document.getElementById(colorBoxId)
        if (colorBoxElement && window.$) {
          colorBoxInstance = window.$(colorBoxElement).dxColorBox({
            value: selectedColor,
            applyValueMode: 'instantly',
            editAlphaChannel: false,
            onValueChanged: function (e) {
              updateSelectedColor(e.value, false)
            }
          }).dxColorBox('instance')
        }

        const paletteElement = document.getElementById(paletteId)
        if (paletteElement && window.$) {
          paletteInstance = window.$(paletteElement).dxSelectBox({
            dataSource: palettes,
            valueExpr: 'value',
            displayExpr: 'text',
            value: selectedPalette,
            onValueChanged: function (e) {
              selectedPalette = resolvePaletteValue(e.value, palettes)
              renderSwatches()
            }
          }).dxSelectBox('instance')
        }

        updateSelectedColor(selectedColor)
      },
      onHidden: function () {
        if (colorBoxInstance) {
          colorBoxInstance.dispose()
          colorBoxInstance = null
        }
        if (paletteInstance) {
          paletteInstance.dispose()
          paletteInstance = null
        }
        self._panelId = null
      }
    })
  }
})

registerComponent('pxColorSelector', pxColorSelectorClass)

export default {
  name: 'PxColorSelector',
  extends: DxTextBox,
  props: {
    defaultColor: { type: String, default: '#6366f1' },
    palette: { type: String, default: 'material' },
    palettes: { type: Array, default: () => DEFAULT_COLOR_PALETTES },
    panelTitle: { type: String, default: 'Renk sec' },
    panelWidth: { type: Number, default: 420 }
  },
  beforeCreate() {
    this.$_WidgetClass = pxColorSelectorClass
  }
}
</script>

<style>
.px-color-selector {
  --px-color-selector-preview: transparent;
}

.px-color-selector .dx-texteditor-buttons-container {
  display: flex;
  width: 40px;
  flex-grow: 0;
  flex-basis: content;
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  height: 32px;
  align-items: center;
  justify-content: center;
}

.px-color-selector .dx-texteditor-input {
  padding-right: 44px;
}

.px-color-selector .px-color-selector-action .dx-button-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0;
}

.px-color-selector .px-color-selector-action .dx-button-content::before {
  content: '';
  width: 12px;
  height: 12px;
  border-radius: 999px;
  background: var(--px-color-selector-preview);
  border: 1px solid var(--dx-color-border, #cbd5e1);
  box-sizing: border-box;
}

.px-color-selector .px-color-selector-action .dx-icon {
  font-size: 14px;
}

.px-color-selector-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  height: 100%;
  box-sizing: border-box;
}

.px-color-selector-panel__preview-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid var(--dx-color-border, #d0d7de);
  border-radius: 10px;
  background: var(--dx-color-main-bg, #fff);
}

.px-color-selector-panel__preview {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  border: 1px solid var(--dx-color-border, #d0d7de);
  background: transparent;
  flex-shrink: 0;
}

.px-color-selector-panel__preview-text {
  min-width: 0;
}

.px-color-selector-panel__section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.px-color-selector-panel__section-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--dx-color-text, #1f2937);
}

.px-color-selector-panel__value {
  font-size: 13px;
  color: var(--dx-color-text-muted, #64748b);
  word-break: break-all;
}

.px-color-selector-panel__swatches {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.px-color-selector-panel__swatch {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid var(--dx-color-border, #d0d7de);
  background: var(--dx-color-main-bg, #fff);
  color: var(--dx-color-text, #1f2937);
  cursor: pointer;
  text-align: left;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.px-color-selector-panel__swatch:hover,
.px-color-selector-panel__swatch.is-selected {
  border-color: var(--primary-color, #6366f1);
  box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.12);
}

.px-color-selector-panel__swatch-sample {
  width: 18px;
  height: 18px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  flex-shrink: 0;
}

.px-color-selector-panel__swatch-label {
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
