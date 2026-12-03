import {
  type REXConfiguration,
  type REXMessageResponse,
  type REXWaitForConfigurationMessage,
  type REXWaitForConfigurationMessageResponse,
} from '@bric/rex-core/types'
import rexCorePlugin, { REXServiceWorkerModule, registerREXModule } from '@bric/rex-core/service-worker'

import { CONFIGURATION_DETAILS, CONFIGURATION_KEY } from './configuration.mjs'
import { REXContentProcessingUrlRedactionProcessor } from './processor.mjs'
import { type REXContentProcessingUrlRedactionConfiguration } from './types.mjs'

const CONFIGURATION_TIMEOUT_MS = 10000

class REXContentProcessingUrlRedactionModule extends REXServiceWorkerModule {
  config: REXContentProcessingUrlRedactionConfiguration | null = null
  processor: REXContentProcessingUrlRedactionProcessor = new REXContentProcessingUrlRedactionProcessor()

  moduleName() {
    return 'ContentProcessingUrlRedactionModule'
  }

  setup() {
    this.processor.enable()
    this.refreshConfiguration()
  }

  configurationDetails() {
    return CONFIGURATION_DETAILS
  }

  refreshConfiguration() {
    const message: REXWaitForConfigurationMessage = {
      messageType: 'waitForConfiguration',
      timeoutMs: CONFIGURATION_TIMEOUT_MS,
    }

    rexCorePlugin.handleMessage(message, null, (responses: REXMessageResponse[]) => {
      const reply = responses.find((response) => response.messageType === 'waitForConfiguration')

      if (reply?.outcome === 'success') {
        this.applyConfiguration((reply as REXWaitForConfigurationMessageResponse).configuration)
      }
    })
  }

  private applyConfiguration(configuration: REXConfiguration | undefined) {
    const redactionConfig = configuration?.[CONFIGURATION_KEY] as REXContentProcessingUrlRedactionConfiguration | undefined

    if (redactionConfig === undefined) {
      return
    }

    this.config = redactionConfig

    if (redactionConfig.enabled === true) {
      this.processor.config = redactionConfig
      this.processor.enable()
    } else {
      this.processor.disable()
    }
  }
}

const plugin = new REXContentProcessingUrlRedactionModule()

registerREXModule(plugin)

export default plugin
