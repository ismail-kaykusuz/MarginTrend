<script>
import { DxDataGrid } from 'devextreme-vue/data-grid'
import dxDataGrid from 'devextreme/ui/data_grid'
import registerComponent from 'devextreme/core/component_registrator'


const pxDataGridClass = dxDataGrid.inherit({
  NAME: "dxDataGrid",

  reset() {
    this.clear();
  },

  setAria() { },

  _saveValueChangeEvent(e) {
    this._valueChangeEventInstance = e;
  },

  _createValueChangeAction() {
    this._valueChangeAction = this._createActionByOption("onValueChanged", {
      excludeValidators: ["disabled", "readOnly"]
    });
  },

  _valueChangeArgs(value, previousValue) {
    return {
      value: value,
      previousValue: previousValue,
      event: this._valueChangeEventInstance
    };
  },
  _createOptions(options) {
    this.callBase(options);
    if (options.value) this.setValue(options.value);

  },
  _raiseValueChangeAction(value, previousValue) {
    this._valueChangeAction || this._createValueChangeAction();
    if (this._valueChangeAction) {
      this._valueChangeAction(this._valueChangeArgs(value, previousValue));
    }
  },

  clear() {
    this._setGridDataSource([]);
    this.option('value', []);
  },

  setValue(value) {
    var processedValue = Array.isArray(value) ? value : [];
    this._setGridDataSource(processedValue);
    this.option('value', processedValue);
  },

  getValue() {
    var value;
    try {
      var ds = this.getDataSource();
      if (ds && typeof ds.items === 'function') {
        value = ds.items() || [];
      }
    } catch (e) { }
    if (value === undefined) {
      value = this.option('dataSource');
      if (!Array.isArray(value)) value = this.option('value') || [];
    }
    var onGetValue = this.option('onGetValue');
    if (typeof onGetValue === 'function') {
      try {
        var result = onGetValue({ value: value, component: this, gridInstance: this });
        if (result !== undefined) return result;
      } catch (err) {
        console.error('onGetValue error:', err);
      }
    }
    return value;
  },

  _setGridDataSource(value) {
    var processedValue = value;
    var onSetValue = this.option('onSetValue');
    if (typeof onSetValue === 'function') {
      try {
        var result = onSetValue({ value: value, component: this, gridInstance: this });
        if (result !== undefined) processedValue = result;
      } catch (err) {
        console.error('onSetValue error:', err);
      }
    }
    this.option('dataSource', Array.isArray(processedValue) ? processedValue : []);
  },

  _editorSyncValue() {
    var currentValue = this.getValue();
    var previousValue = this._lastEditorValue;
    this._lastEditorValue = currentValue;
    this.option('value', currentValue);
    this._raiseValueChangeAction(currentValue, previousValue);
  },

  _initializeComponent() {
    this.callBase();
  },
  _getDefaultOptions() {
    var caller = this;
    var baseOptions = this.callBase();

    function applyFormVisibility(form, formData, config) {
      if (!form || !formData || !config) return;

      var formElement = form.$element()[0];
      if (!formElement) return;

      for (var fieldName in config) {
        if (!config.hasOwnProperty(fieldName)) continue;

        var rules = config[fieldName];
        var visible = true;

        if (rules.visibleWhen) {
          for (var dependsOn in rules.visibleWhen) {
            if (!rules.visibleWhen.hasOwnProperty(dependsOn)) continue;

            var currentValue = formData[dependsOn];
            var allowedValues = rules.visibleWhen[dependsOn];

            if (Array.isArray(allowedValues)) {
              visible = visible && allowedValues.includes(currentValue);
            } else {
              visible = visible && currentValue === allowedValues;
            }

            if (!visible) break;
          }
        }



        var className = 'form-item-' + fieldName.split('.').pop();
        var itemElement = formElement.querySelector('.' + className);
        if (itemElement) {
          var fieldElement = itemElement.closest('.dx-item');
          if (fieldElement) {
            if (visible) {
              fieldElement.classList.remove('hidden');
            } else {
              fieldElement.classList.add('hidden');
            }
          }
        }
      }
    }

    var baseLoadPanel = baseOptions.loadPanel || {};
    return {
      ...baseOptions,
      loadingPanelStyle: null,
      loadPanel: {
        ...{
          shading:false,
          wrapperAttr: {
            id: "elementId",
            class: "class-name"
        }
        },
        ...baseLoadPanel,
        onShown: function (e) {
          if (typeof baseLoadPanel.onShowing === 'function') baseLoadPanel.onShowing(e);
          var style = caller.option('loadingPanelStyle');
          if (style === 'minimal') {
            
            var el = caller.element ? caller.element() : caller.$element?.();
            var container = el && (el[0] || el);

            
            if (container) {
              if (!caller._minimalLoadDiv) {
                
                var div = document.createElement('div');
                div.className = 'px-datagrid-load-minimal';
                div.style.cssText = 'position:absolute;top:10px;right:10px;width:30px;height:30px;z-index:9999;display:none;align-items:center;justify-content:center;';
                var spinner = document.createElement('div');
                spinner.className = 'px-datagrid-load-minimal-spinner';
                div.appendChild(spinner);
                var s = container.style.position;
                if (!s || s === 'static') container.style.position = 'relative';
                container.appendChild(div);
                caller._minimalLoadDiv = div;
              }else{
                el.find('.dx-overlay-wrapper').css('display', 'none');

              }
              caller._minimalLoadDiv.style.display = 'flex';
            }
          }
        },
        onHiding: function (e) {
          if (typeof baseLoadPanel.onHiding === 'function') baseLoadPanel.onHiding(e);
          var style = caller.option('loadingPanelStyle');
          if (style === 'minimal' && caller._minimalLoadDiv)
            caller._minimalLoadDiv.style.display = 'none';
        }
      },
      wordWrapEnabled: true,
      focusedRowEnabled: false,
      hoverStateEnabled: false,
      formVisibilityConfig: null,
      onEditStart: null,
      onEditPrepared: null,
      onGetValue: null,
      onSetValue: null,
      editing: {
        ...this.callBase().editing,
        useIcons: true,
        form: {
          ... {
            labelLocation: "top", 
            onInitialized(e) {
              caller.option('editingForm', e.component);

            }
          }, ...this.callBase().editing.form, ...{
            grid: caller,
            colCount: 1,
            customizeItem: function (item) {
              if (item.dataField || item.name) {
                var className = 'px-form-item form-item-' + (item.dataField ?? item.name).replace(/\./g, '-');
                item.cssClass = item.cssClass ? item.cssClass + ' ' + className : className;
              }



            }
          }
        },
        popup: {
          title: "Duzenle",
          showTitle: true,
          height: "100vh",
          width: "400px",
          position: { my: 'right', at: 'right', of: window },
          resizeEnabled: true,
          dragEnabled: false,
          toolbarItems: [
            {
              toolbar: 'bottom',
              location: 'after',
              widget: 'dxButton',
              options: {
                text: 'Kaydet',
                type: 'default',
                stylingMode: 'filled',
                onClick: function(e) {
                  var grid = caller;
                  grid.saveEditData();
                }
              }
            },
            {
              toolbar: 'bottom',
              location: 'after',
              widget: 'dxButton',
              options: {
                text: 'İptal',
                stylingMode: 'text',
                onClick: function(e) {
                  var grid = caller;
                  grid.cancelEditData();
                }
              }
            }
          ],
          animation: {
            show: {
              type: 'slide',
              duration: 300,
              from: {
                position: {
                  my: 'left',
                  at: 'right'
                }
              },
              to: {
                position: {
                  my: 'left top',
                  at: 'left top',
                  of: window,
                  offset: '100 100'
                }
              }
            },
            hide: {
              type: 'slide',
              duration: 300,
              to: {
                position: {
                  my: 'left',
                  at: 'right'
                }
              },
              from: {
                position: {
                  my: 'left top',
                  at: 'left top',
                  of: window,
                  offset: '100 100'
                }
              }
            }
          },
          showCloseButton: true,
          onShowing(e) {
            var onFormInitialized = caller.option('editing.form.options.onFormInitialized');
            var rowData = caller.option('editing.rowData');
            var key = caller.option('editing.key');
            onFormInitialized && onFormInitialized({ grid: caller, rowData });

            // Form visibility'yi set et
            var formVisibilityConfig = caller.option('formVisibilityConfig');

            applyFormVisibility(caller.option('editingForm'), rowData, formVisibilityConfig);

            window.popupStack?.add(e.component);

          },
          onHiding(e) {
            caller.option('editing.rowData', null);
            window.popupStack?.remove(e.component);
          },
          onShown(e) {


          },
          onHidden(e) {
          }
        }
      },
      onEditingStart(e) {
        caller.option('editing.rowData', e.data);
        var ext = caller.option('onEditStart');
        if (typeof ext === 'function') ext(e);

      },
      onEditorPrepared(e) {
        var ext = caller.option('editing.onEditPrepared') || caller.option('onEditPrepared');
        if (typeof ext === 'function') ext(e);
        var parentOk =
          e.parentType === 'dataRow' ||
          e.parentType === 'form' ||
          e.parentType === 'popup';
        if (!parentOk) return;
        var $element = $(e.editorElement);
        var component = $element.data('dxComponents')?.[0];
        if (!component) return;

        var instance = $element[component]('instance');
        var currentOnValueChanged = instance.option('onValueChanged');

        var editorOptions = e.options?.options || {};
        instance.option({
          ...editorOptions,
          onRowDeleted(ex) { },
          onRowUpdated(ex) { },
          onRowInserted(ex) { }
        });

        switch (component) {
          case 'dxDataGrid':
            var dataValue = e.value;
            if (!dataValue || !Array.isArray(dataValue)) {
              dataValue = [];
            }

            instance.option('dataSource', dataValue);

            break;
          default:
        }


        instance.option('onValueChanged', (ev) => {
          currentOnValueChanged(ev);

          var grid = e.component;
          var editingController = grid.getController('editing');
          var rowData = grid.option('editing.rowData');
          var key = editingController._dataController.key();
          var changes = editingController.getChanges();
          var mergedData = { ...rowData, ...(changes?.[0]?.data || {}) };
          if (e.dataField) {
            mergedData[e.dataField] = ev.value;
          }

          var editForm = editingController.getEditForm();

          // Form visibility'yi güncelle
          var formVisibilityConfig = grid.option('formVisibilityConfig');
          if (formVisibilityConfig && editForm && mergedData) {
            applyFormVisibility(editForm, mergedData, formVisibilityConfig);
          }

          var onDataFieldChanged = grid.option('editing.form.options.onDataFieldChanged');
          if (onDataFieldChanged) {
            onDataFieldChanged({
              grid: grid,
              form: editForm,
              data: mergedData,
              fields: grid.option("popup.editors"),
              event: ev,
              value: ev.value,
              dataField: e.dataField
            });
          }

        });


        e.component.option('popup.editors.' + e.dataField, instance);
      },
      onRowUpdated(e) {
        e.component._editorSyncValue && e.component._editorSyncValue();
        e.component.option('popup.editors', {});
      },
      onRowInserted(e) {
        e.component._editorSyncValue && e.component._editorSyncValue();
        e.component.option('popup.editors', {});
      },
      onRowRemoved(e) {
        e.component._editorSyncValue && e.component._editorSyncValue();
      },
      onRowPrepared(e) {
        var rowCssClass = caller.option('rowCssClass');
        if (rowCssClass && e.rowType === 'data') {
          var cssClass = typeof rowCssClass === 'function' ? rowCssClass(e) : rowCssClass;
          if (cssClass) {
            if (typeof cssClass === 'string') {
              e.rowElement.addClass(cssClass);
            } else if (Array.isArray(cssClass)) {
              cssClass.forEach(function (cls) {
                if (cls) e.rowElement.addClass(cls);
              });
            }
          }
        }
        var existingOnRowPrepared = baseOptions.onRowPrepared;
        if (existingOnRowPrepared) {
          existingOnRowPrepared.call(caller, e);
        }



      }
    };
  },

  _optionChanged(e) {
    switch (e.name) {
      case "options":
        this.callBase(e);
        break;
      case "dataSource":
        if (e.value != e.previousValue) {
          this._raiseValueChangeAction(e.value, e.previousValue);
          this.callBase(e);
        }
        break;
      case "value":
        if (e.value !== e.previousValue) {
          if (Array.isArray(e.value)) {
            this._setGridDataSource(e.value);
          }
          this._raiseValueChangeAction(e.value, e.previousValue);
          this.callBase(e);
        }
        break;
      case "rowCssClass":
        this.callBase(e);
        break;
      case "loadingPanelStyle":
        this.callBase(e);
        break;
      default:
        this.callBase(e);
    }
  }
});

registerComponent("pxDataGrid", pxDataGridClass);
registerComponent("dxDataGrid", pxDataGridClass);


// Vue component - DxDataGrid'i extend edip $_WidgetClass'i degistiriyoruz
export default {
  name: 'PxDataGrid',
  extends: DxDataGrid,

  beforeCreate() {
    this.$_WidgetClass = pxDataGridClass;
  },

}</script>

<style>
.px-datagrid-load-minimal-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid #e2e8f0;
  border-top-color: #6366f1;
  border-radius: 50%;
  animation: px-datagrid-load-spin 0.8s linear infinite;
}

@keyframes px-datagrid-load-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
