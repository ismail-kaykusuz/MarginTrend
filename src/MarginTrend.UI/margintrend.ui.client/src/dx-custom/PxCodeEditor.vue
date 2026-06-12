<script>
import { DxTextArea } from 'devextreme-vue/text-area'
import dxTextArea from 'devextreme/ui/text_area'
import dxPopup from 'devextreme/ui/popup'
import registerComponent from 'devextreme/core/component_registrator'
import * as monaco from 'monaco-editor'
// Iskelet: script calistirma henuz backend'e bagli degil
function runScriptStub(payload) {
  return Promise.resolve({
    success: true,
    result: { message: 'Mock script calistirildi', scriptKind: payload?.scriptKind }
  })
}

function getCodeButton(instance) {
  return {
    name: 'code',
    location: 'after',
    options: {
      icon: 'fal fa-code',
      stylingMode: 'text',
      hint: 'Kod duzenle',
      onClick: function () {
        instance._openCodePopup()
      }
    }
  }
}

function globalsSuggestions(scriptKind) {
  var Variable = monaco.languages.CompletionItemKind.Variable
  var common = [
    { label: 'Output', kind: Variable, insertText: 'Output', detail: 'string' },
    { label: 'ContentType', kind: Variable, insertText: 'ContentType', detail: 'string' },
    { label: 'Data', kind: Variable, insertText: 'Data', detail: 'object' },
    { label: 'AdditionalInfo', kind: Variable, insertText: 'AdditionalInfo', detail: 'object' },
    { label: 'HttpStatusCode', kind: Variable, insertText: 'HttpStatusCode', detail: 'number' },
    { label: 'CurlBody', kind: Variable, insertText: 'CurlBody', detail: 'string' },
    { label: 'ErrorHttpCodes', kind: Variable, insertText: 'ErrorHttpCodes', detail: 'string' },
    { label: 'JSONX', kind: Variable, insertText: 'JSONX', detail: 'JSONX.parse, JSONX.stringify' },
    { label: 'JSON', kind: Variable, insertText: 'JSON', detail: 'JSON.parse, JSON.stringify' }
  ]
  if (scriptKind === 'PostExecute' || scriptKind === 'Parser') return common
  return []
}

const pxCodeEditorClass = dxTextArea.inherit({
  NAME: 'dxTextArea',
  _getDefaultOptions: function () {
    var baseOptions = this.callBase()
    var baseAttr = baseOptions.elementAttr || {}
    return {
      ...baseOptions,
      elementAttr: { ...baseAttr, class: (baseAttr.class || '') + ' px-code-editor' },
      language: 'plaintext',
      scriptKind: null,
      context: null,
      onBeforeOpen: null,
      buttons: [...(baseOptions.buttons || []), getCodeButton(this)]
    }
  },

  _optionChanged: function (e) {
    if (e.name === 'buttons' && !this._mergingButtons) {
      this._mergingButtons = true
      var userButtons = (e.value || []).filter(function (b) { return b && b.name !== 'code' })
      this.option('buttons', [...userButtons, getCodeButton(this)])
      this._mergingButtons = false
      return
    }
    this.callBase(e)
  },

  _configureMonacoForJavaScript: function () {
    if (this._monacoJsConfigured) return
    this._monacoJsConfigured = true
    monaco.typescript.javascriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: true,
      noSyntaxValidation: false,
      noSuggestionDiagnostics: true
    })
    monaco.typescript.javascriptDefaults.setCompilerOptions({
      target: monaco.typescript.ScriptTarget.ES2015,
      allowNonTsExtensions: true
    })
  },

  _openCodePopup: function () {
    var self = this
    var value = this.option('value') || ''
    var language = this.option('language') || 'plaintext'
    var scriptKind = this.option('scriptKind') || null
    var contextData = JSON.parse(JSON.stringify(this.option('context') || {}))
    if (language === 'javascript' || language === 'typescript') {
      this._configureMonacoForJavaScript()
    }
    var popupContainer = document.createElement('div')
    document.body.appendChild(popupContainer)

    var popupInstance = null
    var monacoEditor = null
    var contextMonacoEditor = null
    var resultEl = null
    var completionDisposable = null
    var mainRowEl = null
    var sidePanelEl = null
    var contextPanelVisible = false
    var popupContextData = null

    function getContextForRun() {
      if (contextMonacoEditor) {
        try {
          var parsed = JSON.parse(contextMonacoEditor.getValue())
          if (parsed && typeof parsed === 'object') return parsed
        } catch (e) { }
      }
      return popupContextData || contextData
    }

    function toggleContextPanel() {
      contextPanelVisible = !contextPanelVisible
      if (!mainRowEl || !sidePanelEl) return
      sidePanelEl.style.width = contextPanelVisible ? '520px' : '0'
      sidePanelEl.style.minWidth = contextPanelVisible ? '520px' : '0'
    }

    function doShowPopup(finalContextData) {
      popupContextData = finalContextData

      var toolbarItems = []
      toolbarItems.push({
        toolbar: 'top',
        location: 'before',
        widget: 'dxButton',
        options: {
          icon: 'fal fa-file-code',

          hint: 'Context',

          onClick: toggleContextPanel
        }
      })
      if (scriptKind === 'PostExecute' || scriptKind === 'Parser') {
        toolbarItems.push({
          toolbar: 'top',
          location: 'before',
          widget: 'dxButton',
          options: {
            icon: 'fal fa-play',

            hint: 'Calistir',

            onClick: function () {
              if (!monacoEditor || !resultEl) return
              var script = monacoEditor.getValue()
              resultEl.textContent = 'Calistiriliyor...'
              resultEl.style.display = 'block'
              var payload = { scriptKind: scriptKind, script: script, context: getContextForRun() }
              runScriptStub(payload).then(function (res) {
                if (res.success) {
                  if (res.result != null) {
                    resultEl.textContent = 'Sonuc: ' + (typeof res.result === 'string' ? res.result : JSON.stringify(res.result))
                  } else if (res.metrics != null) {
                    resultEl.textContent = 'Metrikler: ' + JSON.stringify(res.metrics)
                  } else {
                    resultEl.textContent = 'Basarili'
                  }
                } else {
                  resultEl.textContent = 'Hata: ' + (res.result != null ? (typeof res.result === 'string' ? res.result : JSON.stringify(res.result)) : (res.error || res.message || 'Bilinmeyen'))
                }
              }).catch(function (err) {
                resultEl.textContent = 'Hata: ' + (err.message || String(err))
              })
            }
          }
        })
      }
      toolbarItems.push({
        toolbar: 'top',
        location: 'before',
        widget: 'dxButton',
        options: {
          icon: 'fal fa-save',

          hint: 'Kaydet',

          onClick: function () {
            if (monacoEditor) {
              self.option('value', monacoEditor.getValue())
              monacoEditor.dispose()
              monacoEditor = null
            }
            if (contextMonacoEditor) {
              contextMonacoEditor.dispose()
              contextMonacoEditor = null
            }
            if (completionDisposable) {
              completionDisposable.dispose()
              completionDisposable = null
            }
            popupInstance.hide()
          }
        }
      })

      var opts = {
        title: 'Kod duzenle',
        showTitle: true,
        fullScreen: true,
        showCloseButton: true,
        dragEnabled: false,
        contentTemplate: function (contentElement) {
          var el = contentElement && contentElement[0] ? contentElement[0] : contentElement
          mainRowEl = document.createElement('div')
          mainRowEl.style.cssText = 'display:flex;flex-direction:row;width:100%;height:100%;min-height:280px;overflow:hidden;'

          var leftPart = document.createElement('div')
          leftPart.style.cssText = 'flex:1;display:flex;flex-direction:column;min-width:0;'
          var wrapper = document.createElement('div')
          wrapper.style.cssText = 'display:flex;flex-direction:column;flex:1;min-height:200px;'
          var editorDiv = document.createElement('div')
          editorDiv.style.cssText = 'flex:1;min-height:200px;'
          resultEl = document.createElement('div')
          resultEl.style.cssText = 'padding:8px;margin-top:8px;background:var(--dx-color-border, #eee);border-radius:4px;font-size:12px;white-space:pre-wrap;display:none;max-height:120px;overflow:auto;'
          wrapper.appendChild(editorDiv)
          wrapper.appendChild(resultEl)
          leftPart.appendChild(wrapper)
          mainRowEl.appendChild(leftPart)

          sidePanelEl = document.createElement('div')
          sidePanelEl.style.cssText = 'width:0;min-width:0;overflow:hidden;border-left:1px solid var(--dx-color-border, #ddd);display:flex;flex-direction:column;transition:width 0.2s, min-width 0.2s;background:#fff;'
          var sidePanelHeader = document.createElement('div')
          sidePanelHeader.style.cssText = 'padding:8px 12px;border-bottom:1px solid var(--dx-color-border, #ddd);font-weight:600;display:flex;align-items:center;justify-content:space-between;flex-shrink:0;'
          sidePanelHeader.textContent = 'Context'
          var closeContextBtn = document.createElement('button')
          closeContextBtn.type = 'button'
          closeContextBtn.textContent = '\u00D7'
          closeContextBtn.style.cssText = 'background:none;border:none;font-size:20px;cursor:pointer;line-height:1;padding:0 4px;'
          closeContextBtn.onclick = toggleContextPanel
          sidePanelHeader.appendChild(closeContextBtn)
          sidePanelEl.appendChild(sidePanelHeader)
          var contextEditorContainer = document.createElement('div')
          contextEditorContainer.className = 'px-code-editor-context-editor'
          contextEditorContainer.style.cssText = 'flex:1;min-height:200px;'
          sidePanelEl.appendChild(contextEditorContainer)
          mainRowEl.appendChild(sidePanelEl)

          el.appendChild(mainRowEl)

          contextMonacoEditor = monaco.editor.create(contextEditorContainer, {
            value: JSON.stringify(popupContextData, null, 2),
            language: 'json',
            theme: 'vs',
            automaticLayout: true,
            minimap: { enabled: false }
          })

          monacoEditor = monaco.editor.create(editorDiv, {
            value: value,
            language: language,
            theme: 'vs',
            automaticLayout: true,
            minimap: { enabled: false }
          })
          if ((language === 'javascript' || language === 'typescript') && scriptKind) {
            var suggestions = globalsSuggestions(scriptKind)
            if (suggestions.length) {
              completionDisposable = monaco.languages.registerCompletionItemProvider('javascript', {
                provideCompletionItems: function () {
                  return { suggestions: suggestions }
                }
              })
            }
          }
        },
        toolbarItems: toolbarItems,
        onHidden: function () {
          if (monacoEditor) {
            monacoEditor.dispose()
            monacoEditor = null
          }
          if (contextMonacoEditor) {
            contextMonacoEditor.dispose()
            contextMonacoEditor = null
          }
          if (completionDisposable) {
            completionDisposable.dispose()
            completionDisposable = null
          }
          popupInstance.dispose()
          if (popupContainer.parentNode) {
            popupContainer.parentNode.removeChild(popupContainer)
          }
        }
      }

      popupInstance = new dxPopup(popupContainer, opts)
      popupInstance.show()
    }

    var onBeforeOpen = self.option('onBeforeOpen')
    if (typeof onBeforeOpen === 'function') {
      var setContext = function (v) { contextData = v }
      var result = onBeforeOpen({ context: contextData, setContext: setContext })
      if (result && typeof result.then === 'function') {
        result.then((result)=> { setContext(result); doShowPopup(contextData) })
        return
      }
    }
    doShowPopup(contextData)
  }
})

registerComponent('pxCodeEditor', pxCodeEditorClass)

export default {
  name: 'PxCodeEditor',
  extends: DxTextArea,
  props: {
    language: { type: String, default: 'plaintext' },
    scriptKind: { type: String, default: null },
    context: { type: Object, default: null },
    onBeforeOpen: { type: Function, default: null }
  },
  beforeCreate() {
    this.$_WidgetClass = pxCodeEditorClass
  }
}
</script>

<style>
.px-code-editor .dx-texteditor-buttons-container {
  display: flex;
  width: 40px;
  flex-grow: 0;
  flex-basis: content;
  position: absolute;
  right: 0;
  bottom: 0;
  background: transparent;
  border-radius: 50%;
  height: 40px;
  text-align: center;
  align-content: center;
  flex-direction: row;
  align-items: center;
  justify-content: center;
}
</style>
