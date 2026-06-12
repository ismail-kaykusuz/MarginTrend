<script>
  import { DxForm } from 'devextreme-vue/form'
  import dxForm from 'devextreme/ui/form'
  import registerComponent from 'devextreme/core/component_registrator'
  import { extend } from 'devextreme/core/utils/extend'

  const pxFormClass = dxForm.inherit({
    NAME: 'dxForm',

    _getDefaultOptions() {
      const base = this.callBase()
      return extend(true, {}, base, {
        value: null,
        onValueChanged: null
      })
    },

    _init() {
      this._skipNextValueChange = false
      this.callBase()
      
    },

    _saveValueChangeEvent(e) {
      this._valueChangeEventInstance = e
    },

    _createValueChangeAction() {
      this._valueChangeAction = this._createActionByOption('onValueChanged', {
        excludeValidators: ['disabled', 'readOnly']
      })
    },

    _valueChangeArgs(value, previousValue) {
      return {
        value,
        previousValue,
        event: this._valueChangeEventInstance
      }
    },
    setValue(value) {
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        this.option('value', value)
      } else {
        this.option('value', {})
      }
    },

    getValue() {
      if (this.formInstance) {
        return this.formInstance.option('formData') || {}
      }
      return this.option('value') || {}
    },

    _createOptions(options) {
      this.callBase(options);
      if (options.value) this.setValue(options.value);

    },
    _raiseValueChangeAction(value, previousValue) {
      this._valueChangeAction || this._createValueChangeAction()
      if (this._valueChangeAction) {
        this._valueChangeAction(this._valueChangeArgs(value, previousValue))
      }
    },

    _triggerOnFieldDataChanged(e) {

      this.callBase(e);

      if (this._skipNextValueChange) return
      this._saveValueChangeEvent(e)
      const formData = this.option('formData')
      const newVal = formData && typeof formData === 'object' ? extend(true, {}, formData) : {}
      this._valueChangeFromFormData = true
      this.option('value', newVal)
      this._valueChangeFromFormData = false
    },

    _optionChanged(args) {
      switch (args.name) {
        case 'value':
          if (args.value !== args.previousValue) {
            if (!this._valueChangeFromFormData) {
              const v = args.value
              const formData = v && typeof v === 'object' ? extend(true, {}, v) : {}
              this._skipNextValueChange = true
              this.option('formData', formData)
              this._skipNextValueChange = false
            }
            this._raiseValueChangeAction(args.value, args.previousValue)
            this.callBase(args)
          }
          break
        default:
          this.callBase(args)
      }
    }
  })

  registerComponent('pxForm', pxFormClass)


  export default {
    name: 'PxForm',
    extends: DxForm,
    props: {
      formData: { type: Object, default: null },
      value: { type: Object, default: null }
    },
    beforeCreate() {
      this.$_WidgetClass = pxFormClass
    }
  }
</script>
