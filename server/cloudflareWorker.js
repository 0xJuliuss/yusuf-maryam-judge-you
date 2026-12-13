import { comparisonPath, compareInWorker } from './workerComparison.js'

export default {
  fetch(request, env) {
    if (new URL(request.url).pathname === comparisonPath) {
      return compareInWorker(request, env)
    }

    return env.ASSETS.fetch(request)
  },
}
