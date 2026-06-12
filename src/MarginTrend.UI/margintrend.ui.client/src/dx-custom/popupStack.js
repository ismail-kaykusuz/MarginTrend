import dxPopup from 'devextreme/ui/popup'

// popupStack - popup'larin stack yonetimi
if (!window.popupStack) {
  window.popupStack = Object.assign([], {
    add(e) {
      window.popupStack.push(e);
      window.popupStack.update();
    },
    remove(e) {
      window.popupStack.pop();
      window.popupStack.update();
    },
    update() {
      var i = 0;
      window.popupStack.toReversed().forEach(x => {
        x.option('position.offset', [-1 * (i++ * 10), 0]);
      });
    }
  });
}

// dxPopup prototype patching
const origShow = dxPopup.prototype._show;
dxPopup.prototype._show = function(...args) {
  window.popupStack.add(this);
  return origShow.apply(this, args);
};

const origHide = dxPopup.prototype._hide;
dxPopup.prototype._hide = function(...args) {
  window.popupStack.remove(this);
  return origHide.apply(this, args);
};
