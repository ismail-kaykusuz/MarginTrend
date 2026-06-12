<script>
  import { DxPopup } from 'devextreme-vue/popup'
  import dxPopup from 'devextreme/ui/popup'
  import registerComponent from 'devextreme/core/component_registrator'

  const pxSidePanelClass = dxPopup.inherit({
    NAME: 'dxPopup',
    
    _getDefaultOptions() {
      return {
        ...this.callBase(),
        showTitle: true,
        height: "100vh",
        width: "400px",
        position: { my: 'right', at: 'right', of: window },
        resizeEnabled: true,
        dragEnabled: false,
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
      }
    }
  })

  registerComponent('dxPxSidePanel', pxSidePanelClass)

  export default {
    name: 'PxSidePanel',
    extends: DxPopup,
    beforeCreate() {
      this.$_WidgetClass = pxSidePanelClass
    }
  }
</script>
