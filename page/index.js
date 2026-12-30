import * as hmUI from '@zos/ui'
import { setPageBrightTime, resetPageBrightTime } from '@zos/display'
import { BasePage } from '@zeppos/zml/base-page'

let currentMode = 'PHOTO'
let isFlashOn = false
let isRecording = false

let modeBtn, flashBtn, shutterBtn, statusText

Page(
  BasePage({
    state: {},

    sendCmd(action) {
      this.request({
        method: 'SEND_CMD',
        params: { action }
      })
        .then((res) => {
          if (res && res.ok && res.data) {
            currentMode = res.data.mode || currentMode
            if (action === 'status') {
              isFlashOn = !!res.data.flash
              isRecording = !!res.data.recording
            }
            this.updateUI()
          } else {
            if (statusText) {
              statusText.setProperty(hmUI.prop.TEXT, 'Mo app Bip6Cam!')
            }
          }
        })
        .catch(() => {
          if (statusText) {
            statusText.setProperty(hmUI.prop.TEXT, 'Loi ket noi!')
          }
        })
    },

    updateUI() {
      if (modeBtn) {
        modeBtn.setProperty(
          hmUI.prop.TEXT,
          currentMode === 'PHOTO' ? 'CHẾ ĐỘ: ẢNH' : 'CHẾ ĐỘ: VIDEO'
        )
        modeBtn.setProperty(
          hmUI.prop.NORMAL_COLOR,
          currentMode === 'PHOTO' ? 0x1e88e5 : 0x8e24aa
        )
      }
      if (flashBtn) {
        flashBtn.setProperty(
          hmUI.prop.TEXT,
          isFlashOn ? 'FLASH: BẬT' : 'FLASH: TẮT'
        )
        flashBtn.setProperty(
          hmUI.prop.NORMAL_COLOR,
          isFlashOn ? 0xf9a825 : 0x424242
        )
      }
      if (shutterBtn) {
        if (currentMode === 'PHOTO') {
          shutterBtn.setProperty(hmUI.prop.TEXT, 'CHỤP')
          shutterBtn.setProperty(hmUI.prop.NORMAL_COLOR, 0xe53935)
        } else {
          shutterBtn.setProperty(hmUI.prop.TEXT, isRecording ? 'DỪNG' : 'QUAY')
          shutterBtn.setProperty(
            hmUI.prop.NORMAL_COLOR,
            isRecording ? 0x43a047 : 0xe53935
          )
        }
      }
      if (statusText) {
        statusText.setProperty(
          hmUI.prop.TEXT,
          isRecording ? 'Đang quay...' : 'Sẵn sàng'
        )
      }
    },

    build() {
      // Giữ sáng màn hình tối đa khi đang mở app (600000 ms = 10 phút)
      try {
        setPageBrightTime({ brightTime: 600000 })
      } catch (e) {}

      statusText = hmUI.createWidget(hmUI.widget.TEXT, {
        x: 20,
        y: 36,
        w: 350,
        h: 40,
        color: 0xffffff,
        text_size: 26,
        align_h: hmUI.align.CENTER_H,
        align_v: hmUI.align.CENTER_V,
        text: 'Đang kết nối...'
      })

      modeBtn = hmUI.createWidget(hmUI.widget.BUTTON, {
        x: 40,
        y: 100,
        w: 310,
        h: 72,
        radius: 16,
        normal_color: 0x1e88e5,
        press_color: 0x1565c0,
        text: 'CHẾ ĐỘ: ẢNH',
        text_size: 26,
        click_func: () => {
          const nextAction = currentMode === 'PHOTO' ? 'mode_video' : 'mode_photo'
          currentMode = currentMode === 'PHOTO' ? 'VIDEO' : 'PHOTO'
          isRecording = false
          this.updateUI()
          this.sendCmd(nextAction)
        }
      })

      flashBtn = hmUI.createWidget(hmUI.widget.BUTTON, {
        x: 40,
        y: 192,
        w: 310,
        h: 72,
        radius: 16,
        normal_color: 0x424242,
        press_color: 0x616161,
        text: 'FLASH: TẮT',
        text_size: 26,
        click_func: () => {
          const nextAction = isFlashOn ? 'flash_off' : 'flash_on'
          isFlashOn = !isFlashOn
          this.updateUI()
          this.sendCmd(nextAction)
        }
      })

      shutterBtn = hmUI.createWidget(hmUI.widget.BUTTON, {
        x: 75,
        y: 290,
        w: 240,
        h: 100,
        radius: 50,
        normal_color: 0xe53935,
        press_color: 0xb71c1c,
        text: 'CHỤP',
        text_size: 32,
        click_func: () => {
          if (currentMode === 'VIDEO') {
            isRecording = !isRecording
            this.updateUI()
          }
          this.sendCmd('shutter')
        }
      })

      this.sendCmd('status')
    },

    onDestroy() {
      // Trả lại chế độ tự tắt màn hình bình thường khi thoát app
      try {
        resetPageBrightTime()
      } catch (e) {}
    }
  })
)
