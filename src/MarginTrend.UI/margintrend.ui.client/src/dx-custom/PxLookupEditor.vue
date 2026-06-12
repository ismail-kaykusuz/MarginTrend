<script>
  import { DxTextBox } from 'devextreme-vue/text-box'
  import dxTextBox from 'devextreme/ui/text_box'
  import registerComponent from 'devextreme/core/component_registrator'
  import { SidePanelManager } from './sidePanelManager.js'

  function getElipsisButton(instance) {
    return {
      name: 'elipsis',
      location: 'after',
      options: {
        icon: 'overflow',
        stylingMode: 'text',
        hint: 'Listeden sec',
        onClick: function () {
          instance._openLookupPanel()
        }
      }
    }
  }

  const pxLookupEditorClass = dxTextBox.inherit({
    NAME: 'dxTextBox',

    _getDefaultOptions: function () {
      var baseOptions = this.callBase()
      var baseAttr = baseOptions.elementAttr || {}
      return {
        ...baseOptions,
        elementAttr: { ...baseAttr, class: (baseAttr.class || '') + ' px-lookup-editor' },
        readOnly: true,
        dataSource: null,
        keyExpr: 'id',
        displayExpr: 'name',
        gridOptions: {},
        buttons: [...(baseOptions.buttons || []), getElipsisButton(this)]
      }
    },

    _init: function () {
      this.callBase()
      this._displayText = null
      this._panelId = null
      this._gridInstance = null
    },

    _optionChanged: function (e) {
      if (e.name === 'buttons' && !this._mergingButtons) {
        this._mergingButtons = true
        var userButtons = (e.value || []).filter(function (b) { return b && b.name !== 'elipsis' })
        this.option('buttons', [...userButtons, getElipsisButton(this)])
        this._mergingButtons = false
        return
      }
      if (e.name === 'value') {
        this._loadDisplayText(e.value)
        this.callBase(e)
        return
      }
      if (e.name === 'dataSource' || e.name === 'displayExpr' || e.name === 'keyExpr') {
        this._loadDisplayText(this.option('value'))
        this.callBase(e)
        return
      }
      this.callBase(e)
    },

    _render: function () {
      this.callBase()
      this._loadDisplayText(this.option('value'))
    },

    _loadDisplayText: function (key) {
      var self = this
      if (key == null || key === '') {
        self._displayText = ''
        self._updateInputValue()
        return
      }

      var dataSource = this.option('dataSource')
      var keyExpr = this.option('keyExpr') || 'id'
      var displayExpr = this.option('displayExpr') || 'name'

      if (!dataSource) {
        self._displayText = key
        self._updateInputValue()
        return
      }

      // Check if dataSource is an array
      if (Array.isArray(dataSource)) {
        var item = dataSource.find(function (d) {
          return d[keyExpr] === key
        })
        self._displayText = item ? (item[displayExpr] || key) : key
        self._updateInputValue()
        return
      }

      // Check if dataSource is a DevExtreme DataSource or Store
      if (dataSource.byKey && typeof dataSource.byKey === 'function') {
        dataSource.byKey(key).then(function (item) {
          if (item) {
            self._displayText = item[displayExpr] || key
          } else {
            self._displayText = key
          }
          self._updateInputValue()
        }).catch(function () {
          self._displayText = key
          self._updateInputValue()
        })
        return
      }

      // If dataSource has load method (DataSource), load all and find
      if (dataSource.load && typeof dataSource.load === 'function') {
        dataSource.load().then(function (items) {
          var item = items.find(function (d) {
            return d[keyExpr] === key
          })
          self._displayText = item ? (item[displayExpr] || key) : key
          self._updateInputValue()
        }).catch(function () {
          self._displayText = key
          self._updateInputValue()
        })
        return
      }

      // Fallback
      self._displayText = key
      self._updateInputValue()
    },

    _updateInputValue: function () {
      var input = this._input()
      if (input && input.length) {
        input.val(this._displayText != null ? this._displayText : (this.option('value') || ''))
      }
    },

    _openLookupPanel: function () {
      var self = this
      var uniqueId = Date.now()
      var gridContainerId = 'lookup-grid-' + uniqueId
      var dataSource = this.option('dataSource')
      var keyExpr = this.option('keyExpr') || 'id'
      var displayExpr = this.option('displayExpr') || 'name'
      var gridOptions = this.option('gridOptions') || {}

      var content = '<div id="' + gridContainerId + '" style="width:100%;height:100%;min-height:300px;"></div>'

      self._panelId = SidePanelManager.open({
        title: gridOptions.title || 'Listeden Sec',
        width: gridOptions.panelWidth || 500,
        content: content,
        onShown: function () {
          var container = document.getElementById(gridContainerId)
          if (!container) return

          var finalGridOptions = {
            dataSource: dataSource,
            keyExpr: keyExpr,
            showBorders: true,
            hoverStateEnabled: true,
            height: '100%',
            selection: {
              mode: 'single'
            },
            paging: {
              enabled: true,
              pageSize: 20
            },
            filterRow: {
              visible: true
            },
            searchPanel: {
              visible: true,
              placeholder: 'Ara...'
            },
            ...gridOptions,
            // Override dataSource and keyExpr from widget options
            dataSource: dataSource,
            keyExpr: keyExpr,
            onRowClick: function (e) {
              if (e.rowType !== 'data' || !e.data) return
              var newValue = e.data[keyExpr]
              self._displayText = e.data[displayExpr] || newValue
              self.option('value', newValue)
              self._updateInputValue()
              if (self._panelId) {
                SidePanelManager.close(self._panelId)
                self._panelId = null
              }
            }
          }

          // Create the grid
          self._gridInstance = window.$(container).dxDataGrid(finalGridOptions).dxDataGrid('instance')
        },
        onHidden: function () {
          // Dispose grid instance
          if (self._gridInstance) {
            self._gridInstance.dispose()
            self._gridInstance = null
          }
          self._panelId = null
        }
      })
    }
  })

  registerComponent('pxLookupEditor', pxLookupEditorClass)

  export default {
    name: 'PxLookupEditor',
    extends: DxTextBox,
    props: {
      dataSource: { type: [Array, Object], default: null },
      keyExpr: { type: String, default: 'id' },
      displayExpr: { type: String, default: 'name' },
      gridOptions: { type: Object, default: () => ({}) }
    },
    beforeCreate() {
      this.$_WidgetClass = pxLookupEditorClass
    }
  }
</script>

<style>
.px-lookup-editor .dx-texteditor-buttons-container {
  display: flex;
  width: 32px;
  flex-grow: 0;
  flex-basis: content;
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  height: 32px;
  text-align: center;
  align-content: center;
  flex-direction: row;
  align-items: center;
  justify-content: center;
}

.px-lookup-editor .dx-texteditor-input {
  padding-right: 36px;
}

.px-lookup-editor .dx-button .dx-icon {
  font-size: 16px;
  color: #666;
}

.px-lookup-editor .dx-button:hover .dx-icon {
  color: #333;
}

/* Metrik Sec lookup: uzun metrik adlarini satira sigdir, kolon genisligi icerige gore */
.dx-datagrid .px-lookup-metric-value-cell {
  word-break: break-all;
}
</style>
