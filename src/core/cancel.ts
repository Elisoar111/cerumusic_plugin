/** 可取消请求的基础工具：AbortController 管理、中止竞速与错误识别。 */

export function isAbortError(reason: unknown): boolean {
  const value = reason as { name?: unknown; code?: unknown } | null | undefined
  return !!value && (value.name === 'AbortError' || value.code === 'ABORT_ERR')
}

/** 把任意中止原因统一成 Error（保留 AbortError 语义），供 Promise 拒绝使用。 */
export function abortError(reason?: unknown, fallback = '请求已取消'): Error {
  if (reason instanceof Error && reason.name === 'AbortError') return reason
  let message = fallback
  if (typeof reason === 'string' && reason.trim()) message = reason
  else if (reason && typeof reason === 'object' && typeof (reason as { message?: unknown }).message === 'string') {
    const text = String((reason as { message?: unknown }).message).trim()
    if (text) message = text
  }
  const error = new Error(message)
  error.name = 'AbortError'
  return error
}

/** 已中止则立即抛出 AbortError。 */
export function throwIfAborted(signal?: AbortSignal | null): void {
  if (signal?.aborted) throw abortError(signal.reason)
}

/** 把底层 Promise 与 AbortSignal 竞速：signal 一中止，调用方立即结束等待，不再消费结果。 */
export function raceAbort<T>(promise: Promise<T>, signal?: AbortSignal | null): Promise<T> {
  if (!signal) return promise
  throwIfAborted(signal)
  return new Promise<T>((resolve, reject) => {
    let settled = false
    const onAbort = () => {
      if (settled) return
      settled = true
      reject(abortError(signal.reason))
    }
    signal.addEventListener('abort', onAbort, { once: true })
    promise.then(
      value => {
        if (settled) return
        settled = true
        signal.removeEventListener('abort', onAbort)
        resolve(value)
      },
      reason => {
        if (settled) return
        settled = true
        signal.removeEventListener('abort', onAbort)
        reject(reason)
      },
    )
  })
}

export interface CancelTask {
  readonly id: number
  readonly slot: string
  readonly label: string
  readonly controller: AbortController
  readonly signal: AbortSignal
  /** 传给 ctx.http.request / 各音源函数的派生 operation：保留原字段，替换 signal 为本次任务专属信号。 */
  readonly operation: any
  dispose(): void
}

/**
 * 任务中心：每个 slot 同时只存在一个当前任务；start 会先中止同 slot 的旧任务，
 * 并派生独立 operation（含新的 id 与 signal）。isCurrent 用于阻止旧任务回写状态。
 */
export class TaskHub {
  private sequence = 0
  private readonly tasks = new Map<string, CancelTask>()

  start(slot: string, label: string, parent?: any): CancelTask {
    this.cancel(slot, '已被新的请求取代')
    const controller = new AbortController()
    const id = ++this.sequence
    const parentSignal = parent && parent.signal && typeof parent.signal.addEventListener === 'function'
      ? (parent.signal as AbortSignal)
      : null
    let detach = () => {}
    if (parentSignal) {
      if (parentSignal.aborted) {
        controller.abort(abortError(parentSignal.reason, '操作已取消'))
      } else {
        const onParentAbort = () => controller.abort(abortError(parentSignal.reason, '操作已取消'))
        parentSignal.addEventListener('abort', onParentAbort, { once: true })
        detach = () => parentSignal.removeEventListener('abort', onParentAbort)
      }
    }
    const operation = {
      ...(parent && typeof parent === 'object' ? parent : {}),
      id: String(parent?.id ?? 'lyric') + ':' + slot + ':' + id,
      signal: controller.signal,
    }
    let disposed = false
    const task: CancelTask = {
      id,
      slot,
      label,
      controller,
      signal: controller.signal,
      operation,
      dispose: () => {
        if (disposed) return
        disposed = true
        detach()
        if (this.tasks.get(slot) === task) this.tasks.delete(slot)
      },
    }
    this.tasks.set(slot, task)
    return task
  }

  /** 中止并移除指定 slot 的任务。 */
  cancel(slot: string, reason = '请求已取消'): boolean {
    const task = this.tasks.get(slot)
    if (!task) return false
    this.tasks.delete(slot)
    task.dispose()
    if (!task.controller.signal.aborted) task.controller.abort(abortError(reason))
    return true
  }

  /** 中止满足条件的所有任务（例如所有预览任务）。 */
  cancelWhere(predicate: (task: CancelTask) => boolean, reason = '请求已取消'): number {
    let count = 0
    for (const [slot, task] of [...this.tasks]) {
      if (!predicate(task)) continue
      this.cancel(slot, reason)
      count += 1
    }
    return count
  }

  cancelAll(reason = '请求已取消'): void {
    for (const slot of [...this.tasks.keys()]) this.cancel(slot, reason)
  }

  /** 当前仍在运行的任务列表（供设置页/选择器展示）。 */
  list(): Array<{ slot: string; label: string }> {
    return [...this.tasks.values()].map(task => ({ slot: task.slot, label: task.label }))
  }

  /** 是否存在任何正在运行的任务。 */
  hasRunning(): boolean {
    return this.tasks.size > 0
  }

  current(slot: string): CancelTask | undefined {
    return this.tasks.get(slot)
  }

  isCurrent(task: CancelTask): boolean {
    return this.tasks.get(task.slot) === task && !task.signal.aborted
  }

  /** 任务结束时释放监听与登记；不会误删同 slot 后续启动的新任务。 */
  finish(task: CancelTask): void {
    if (this.tasks.get(task.slot) === task) this.tasks.delete(task.slot)
    task.dispose()
  }
}
