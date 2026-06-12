import { UI_CONFIG } from './constants.js'

// SidePanel - Modern ES6 Module
export class SidePanel {
    constructor() {
        this.openPanels = []
        this.nextId = 1
    }

    open(options = {}) {
        const defaultOptions = {
            width: UI_CONFIG.DEFAULT_PANEL_WIDTH,
            title: 'Panel',
            content: '',
            onClose: null,
            showCloseButton: true,
            fullHeight: true
        }

        const panelOptions = { ...defaultOptions, ...options, id: this.nextId++ }

        this.shiftExistingPanels(-UI_CONFIG.PANEL_SHIFT_OFFSET)
        this.openPanels.push(panelOptions)

        if (this.openPanels.length === 1) {
            document.documentElement.style.overflow = 'hidden'
        }

        this.renderPanel(panelOptions)
        return panelOptions.id
    }

    close(panelId = null) {
        if (panelId) {
            const index = this.openPanels.findIndex(p => p.id === panelId)
            if (index > -1) {
                const panel = this.openPanels[index]
                if (panel.onClose) {
                    panel.onClose({ e: this.popupInstance })
                }
                if (panel.onHidden) {
                    panel.onHidden({ e: this.popupInstance })
                }
                this.destroyPanel(panelId)
                this.openPanels.splice(index, 1)
                this.shiftExistingPanels(UI_CONFIG.PANEL_SHIFT_OFFSET)

                if (this.openPanels.length === 0) {
                    document.documentElement.style.overflow = 'auto'
                }
            }
        } else {
            if (this.openPanels.length > 0) {
                const lastPanel = this.openPanels[this.openPanels.length - 1]
                if (lastPanel.onClose) {
                    lastPanel.onClose({ e: this.popupInstance })
                }
                if (lastPanel.onHidden) {
                    lastPanel.onHidden({ e: this.popupInstance })
                }
                this.destroyPanel(lastPanel.id)
                this.openPanels.pop()
                this.shiftExistingPanels(UI_CONFIG.PANEL_SHIFT_OFFSET)

                if (this.openPanels.length === 0) {
                    document.documentElement.style.overflow = 'auto'
                }
            }
        }
    }

    renderPanel(options) {
        if (!options) return

        const containerId = `side-panel-container-${options.id}`
        let container = document.getElementById(containerId)
        if (!container) {
            container = document.createElement('div')
            container.id = containerId
            document.body.appendChild(container)
        }

        const xOffset = 0
        const buttons = options.buttons || []

        this.popupInstance = window.$(container).dxPopup({
            visible: true,
            width: options.width,
            height: options.fullHeight ? '100%' : 'auto',
            position: {
                my: 'right top',
                at: 'right top',
                of: window,
                offset: `${xOffset} 0`
            },
            showTitle: true,
            title: options.title,
            showCloseButton: options.showCloseButton,
            closeOnOutsideClick: true,
            dragEnabled: false,
            resizeEnabled: true,
            shading: this.openPanels.length === 1,
            shadingColor: 'rgba(0,0,0,0.3)',
            toolbarItems: buttons,
            elementAttr: {
                style: `z-index: ${1000 + this.openPanels.length - 1};`
            },
            animation: {
                show: {
                    type: 'slideIn',
                    direction: 'right',
                    duration: 300
                },
                hide: {
                    type: 'slideOut',
                    direction: 'right',
                    duration: 300
                }
            },
            onHiding: (e) => {
                this.close(options.id)
                if (options.onHiding) {
                    options.onHiding(e)
                }
            },
            onHidden: (e) => {
                if (options.onHidden) {
                    options.onHidden(e)
                }
            },
            onShowing: (e) => {
                if (options.onShowing) {
                    options.onShowing(e)
                }
            },
            onShown: (e) => {
                if (options.onOpen) {
                    options.onOpen()
                }
                if (options.onShown) {
                    options.onShown(e)
                }
            },
            contentTemplate: () => {
                return window.$(`<div style="padding: 0px; height: 100%; overflow-y: auto;">
                    ${options.content}
                </div>`)
            }
        })
    }

    destroyPanel(panelId) {
        const containerId = panelId ? `side-panel-container-${panelId}` : 'side-panel-container'
        const container = document.getElementById(containerId)
        if (container) {
            const popup = window.$(container).dxPopup("instance")
            if (popup) {
              popup.hide().then(x => { popup.dispose() });
              
            }
            container.remove()
        }
    }

    shiftExistingPanels(deltaX) {
        this.openPanels.forEach(panel => {
            const containerId = `side-panel-container-${panel.id}`
            const container = document.getElementById(containerId)
            if (container) {
                const popup = window.$(container).dxPopup("instance")
                if (popup) {
                    const currentPosition = popup.option('position')
                    const currentOffset = currentPosition.offset || '0 0'
                    const [currentX, currentY] = currentOffset.length ? currentOffset : currentOffset.split(' ').map(Number)
                    const newX = currentX + deltaX

                    popup.option('position', {
                        my: 'right top',
                        at: 'right top',
                        of: window,
                        offset: `${newX} ${currentY}`
                    })
                }
            }
        })
    }
}

// Singleton instance export
export const SidePanelManager = new SidePanel()

// Global olarak da erisilir yap
window.SidePanelManager = SidePanelManager
