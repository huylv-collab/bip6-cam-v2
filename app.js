import { BaseApp } from '@zeppos/zml/base-app'

const appOptions = {
  globalData: {},
  onCreate(options) {
    console.log('app on create invoke')
  },
  onDestroy(options) {
    console.log('app on destroy invoke')
  }
}

App(BaseApp(appOptions))
