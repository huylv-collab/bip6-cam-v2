import { BaseSideService } from '@zeppos/zml/base-side'

const BASE_URL = 'http://127.0.0.1:8080/cmd?action='

AppSideService(
  BaseSideService({
    onInit() {
      console.log('Bip6Cam AppSide initialized')
    },

    onRequest(req, res) {
      const { method, params } = req

      if (method === 'SEND_CMD') {
        const action = params?.action || 'status'
        fetch({
          url: BASE_URL + action,
          method: 'GET'
        })
          .then((response) => {
            const body = typeof response.body === 'string'
              ? JSON.parse(response.body)
              : response.body
            res(null, { ok: true, data: body })
          })
          .catch((error) => {
            res(null, { ok: false, error: String(error) })
          })
      }
    },

    onDestroy() {}
  })
)